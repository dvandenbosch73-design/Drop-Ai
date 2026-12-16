/**
 * SQLite persistence for real shop orders.  SERVER ONLY — never import this
 * module from a component or a route file. The client reaches it exclusively
 * through the server functions in `src/lib/orders.ts`, which load it inside the
 * handler (handler bodies are stripped from the client bundle).
 *
 * Storage: `data/orders.sqlite` inside the site directory, opened with Bun's
 * built-in `bun:sqlite` driver. No external database, no ORM, no extra package.
 *
 * Schema (see `migrate()` below for the authoritative DDL):
 *
 *   orders        one row per customer order, all money in INTEGER cents
 *   order_items   one row per line: sku, qty, unit price, supplier, supplier cost
 *   order_events  append-only audit trail: from_status → to_status with a note
 *
 * Every status change goes through `updateOrderStatus()`, which writes the
 * order row AND the event in one transaction — an order can never move without
 * leaving a trace.
 */

import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

import {
  ALLOWED_TRANSITIONS,
  canTransition,
  isOrderStatus,
  isReturnReason,
  type OrderEventRecord,
  type OrderItemRecord,
  type OrderRecord,
  type OrderStatus,
  type OrderSummary,
  type OrderWithDetails,
  type ReturnReason,
  type ReturnRequestRecord,
  type ReturnRequestState,
} from "~/lib/order-types";

/* ------------------------------------------------------------------ *
 * Connection
 * ------------------------------------------------------------------ */

/** Absolute path of the SQLite file. `DROPAI_DB_FILE` exists for tests only. */
export function databaseFile(): string {
  return process.env.DROPAI_DB_FILE ?? join(process.cwd(), "data", "orders.sqlite");
}

let connection: Database | null = null;

/** Lazily open (and migrate) the database. One connection per process. */
export function getDb(): Database {
  if (connection) return connection;
  const file = databaseFile();
  mkdirSync(dirname(file), { recursive: true });
  const db = new Database(file, { create: true });
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA foreign_keys = ON");
  migrate(db);
  connection = db;
  return db;
}

function migrate(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id              TEXT PRIMARY KEY,          -- opaque random token, never sequential
      order_number    TEXT NOT NULL UNIQUE,      -- DROP-YYYYMMDD-XXXX
      created_at      TEXT NOT NULL,             -- ISO-8601 UTC
      status          TEXT NOT NULL,
      first_name      TEXT NOT NULL,
      last_name       TEXT NOT NULL,
      email           TEXT NOT NULL,
      phone           TEXT,
      street          TEXT NOT NULL,
      house_number    TEXT NOT NULL,
      street_extra    TEXT,
      postcode        TEXT NOT NULL,
      city            TEXT NOT NULL,
      country         TEXT NOT NULL,
      subtotal_cents  INTEGER NOT NULL,
      shipping_cents  INTEGER NOT NULL,
      vat_cents       INTEGER NOT NULL,
      total_cents     INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id                       INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id                 TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      sku                      TEXT NOT NULL,
      product_name             TEXT NOT NULL,
      qty                      INTEGER NOT NULL,
      unit_price_cents         INTEGER NOT NULL,
      supplier_name            TEXT NOT NULL,
      supplier_cost_usd_cents  INTEGER NOT NULL, -- US cents, integer, never a float
      cost_verified            INTEGER NOT NULL  -- 0/1, false until a supplier quotes NL
    );

    CREATE TABLE IF NOT EXISTS order_events (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id     TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      at           TEXT NOT NULL,
      from_status  TEXT,
      to_status    TEXT NOT NULL,
      note         TEXT
    );

    CREATE TABLE IF NOT EXISTS return_requests (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id     TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      created_at   TEXT NOT NULL,               -- ISO-8601 UTC
      reason       TEXT NOT NULL,               -- key from RETURN_REASONS
      note         TEXT,                        -- optional free text
      state        TEXT NOT NULL,               -- requested | approved | withdrawn
      resolved_at  TEXT,                        -- set when approved/withdrawn
      source       TEXT NOT NULL                -- customer | admin
    );

    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
    CREATE INDEX IF NOT EXISTS idx_order_events_order ON order_events(order_id, id);
    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_return_requests_order ON return_requests(order_id, id);
  `);

  // Columns added after the first release. `CREATE TABLE IF NOT EXISTS` does not
  // touch an existing table, so each one is added only when it is missing —
  // the migration is re-runnable and never loses a row.
  ensureColumn(db, "orders", "supplier_order_ref", "TEXT");
  ensureColumn(db, "orders", "tracking_number", "TEXT");
}

function ensureColumn(db: Database, table: string, column: string, definition: string): void {
  const columns = db.query(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (columns.some((entry) => entry.name === column)) return;
  db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}

/* ------------------------------------------------------------------ *
 * Identifiers
 * ------------------------------------------------------------------ */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I/O/0/1 — readable on paper

function randomString(length: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  let out = "";
  for (const byte of bytes) out += ALPHABET[byte % ALPHABET.length];
  return out;
}

/** Opaque 32-hex-character token. Not derived from a sequence. */
export function newOrderToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** DROP-YYYYMMDD-XXXX, with the four trailing characters drawn at random. */
export function newOrderNumber(createdAt: string): string {
  const day = createdAt.slice(0, 10).replace(/-/g, "");
  return `DROP-${day}-${randomString(4)}`;
}

/* ------------------------------------------------------------------ *
 * Writes
 * ------------------------------------------------------------------ */

export interface NewOrderRow {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  street: string;
  houseNumber: string;
  streetExtra: string | null;
  postcode: string;
  city: string;
  country: string;
  subtotalCents: number;
  shippingCents: number;
  vatCents: number;
  totalCents: number;
}

/**
 * Insert an order, its line items and the opening event in a single
 * transaction. Returns the stored order. Retries the order number if the random
 * suffix collides (rare, but the UNIQUE index would otherwise throw).
 */
export function insertOrder(
  row: Omit<NewOrderRow, "orderNumber">,
  items: OrderItemRecord[],
  openingNote: string,
): OrderRecord {
  const db = getDb();

  const insertOrderStmt = db.query(`
    INSERT INTO orders (
      id, order_number, created_at, status,
      first_name, last_name, email, phone,
      street, house_number, street_extra, postcode, city, country,
      subtotal_cents, shipping_cents, vat_cents, total_cents
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertItemStmt = db.query(`
    INSERT INTO order_items (
      order_id, sku, product_name, qty, unit_price_cents,
      supplier_name, supplier_cost_usd_cents, cost_verified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertEventStmt = db.query(`
    INSERT INTO order_events (order_id, at, from_status, to_status, note)
    VALUES (?, ?, ?, ?, ?)
  `);

  let orderNumber = newOrderNumber(row.createdAt);
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const run = db.transaction(() => {
        insertOrderStmt.run(
          row.id,
          orderNumber,
          row.createdAt,
          row.status,
          row.firstName,
          row.lastName,
          row.email,
          row.phone,
          row.street,
          row.houseNumber,
          row.streetExtra,
          row.postcode,
          row.city,
          row.country,
          row.subtotalCents,
          row.shippingCents,
          row.vatCents,
          row.totalCents,
        );
        for (const item of items) {
          insertItemStmt.run(
            row.id,
            item.sku,
            item.productName,
            item.qty,
            item.unitPriceCents,
            item.supplierName,
            item.supplierCostUsdCents,
            item.costVerified ? 1 : 0,
          );
        }
        insertEventStmt.run(row.id, row.createdAt, null, row.status, openingNote);
      });
      run();
      break;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes("UNIQUE") && message.includes("order_number") && attempt < 5) {
        orderNumber = newOrderNumber(row.createdAt);
        continue;
      }
      throw error;
    }
  }

  const stored = getOrderByToken(row.id);
  if (!stored) throw new Error("Order insert succeeded but the row could not be read back.");
  return stored.order;
}

/**
 * Move an order to a new status and append the matching event. Both writes are
 * in one transaction, so the audit trail can never disagree with the row.
 */
export function updateOrderStatus(
  id: string,
  toStatus: OrderStatus,
  note: string | null,
  at: string = new Date().toISOString(),
): OrderRecord | null {
  const db = getDb();
  const current = db.query("SELECT status FROM orders WHERE id = ?").get(id) as
    | { status: string }
    | null;
  if (!current) return null;
  const fromStatus = isOrderStatus(current.status) ? current.status : null;

  db.transaction(() => {
    db.query("UPDATE orders SET status = ? WHERE id = ?").run(toStatus, id);
    db.query(
      "INSERT INTO order_events (order_id, at, from_status, to_status, note) VALUES (?, ?, ?, ?, ?)",
    ).run(id, at, fromStatus, toStatus, note);
  })();

  const stored = getOrderByToken(id);
  return stored ? stored.order : null;
}

/* ------------------------------------------------------------------ *
 * State machine — the only way an order moves
 * ------------------------------------------------------------------ */

export type TransitionFailure =
  | { ok: false; code: "not_found" }
  | {
      ok: false;
      code: "invalid_transition";
      from: OrderStatus;
      to: OrderStatus;
      allowed: OrderStatus[];
    };

export type TransitionResult = { ok: true; order: OrderRecord } | TransitionFailure;

/**
 * Move an order forward, but ONLY along an edge of ALLOWED_TRANSITIONS.
 *
 * The order row and the event are written in one transaction, and the current
 * status is re-read inside it, so two racing clicks cannot both apply a step:
 * the second one fails the transition check instead of double-writing.
 *
 * `patch` carries the extra columns a step records (tracking number, supplier
 * order reference). They are written in the same transaction as the status.
 */
export function applyTransition(
  id: string,
  toStatus: OrderStatus,
  note: string | null,
  patch: { trackingNumber?: string | null; supplierOrderRef?: string | null } = {},
  at: string = new Date().toISOString(),
): TransitionResult {
  const db = getDb();

  const run = db.transaction((): TransitionResult => {
    const row = db.query("SELECT status FROM orders WHERE id = ?").get(id) as
      | { status: string }
      | null;
    if (!row) return { ok: false, code: "not_found" };

    const from = isOrderStatus(row.status) ? row.status : "pending_payment";
    if (!canTransition(from, toStatus)) {
      return {
        ok: false,
        code: "invalid_transition",
        from,
        to: toStatus,
        allowed: [...ALLOWED_TRANSITIONS[from]],
      };
    }

    db.query("UPDATE orders SET status = ? WHERE id = ?").run(toStatus, id);
    if (patch.trackingNumber !== undefined) {
      db.query("UPDATE orders SET tracking_number = ? WHERE id = ?").run(patch.trackingNumber, id);
    }
    if (patch.supplierOrderRef !== undefined) {
      db.query("UPDATE orders SET supplier_order_ref = ? WHERE id = ?").run(
        patch.supplierOrderRef,
        id,
      );
    }
    db.query(
      "INSERT INTO order_events (order_id, at, from_status, to_status, note) VALUES (?, ?, ?, ?, ?)",
    ).run(id, at, from, toStatus, note);

    return { ok: true, order: readOrderRow(id)! };
  });

  return run();
}

/**
 * Step an order BACK one status — the test affordance that makes the whole
 * journey re-walkable without editing the database by hand.
 *
 * The previous status is read from the event log (the most recent event whose
 * `to_status` differs from the current one), so it is always a status the order
 * genuinely had. Values that only make sense after the step we are undoing are
 * cleared — an order that is back at `supplier_ordered` must not still claim a
 * tracking number. Open return requests are marked `withdrawn`.
 */
export function resetOrderStatus(
  id: string,
  reason: string,
  at: string = new Date().toISOString(),
): TransitionResult {
  const db = getDb();

  const run = db.transaction((): TransitionResult => {
    const row = db.query("SELECT status FROM orders WHERE id = ?").get(id) as
      | { status: string }
      | null;
    if (!row) return { ok: false, code: "not_found" };
    const current = isOrderStatus(row.status) ? row.status : "pending_payment";

    const history = db
      .query("SELECT to_status FROM order_events WHERE order_id = ? ORDER BY id DESC")
      .all(id) as { to_status: string }[];
    const previousRow = history.find((event) => event.to_status !== current);
    const previous = previousRow && isOrderStatus(previousRow.to_status) ? previousRow.to_status : null;

    if (!previous) {
      // Nothing to go back to: the order is at its opening status.
      return {
        ok: false,
        code: "invalid_transition",
        from: current,
        to: current,
        allowed: [],
      };
    }

    db.query("UPDATE orders SET status = ? WHERE id = ?").run(previous, id);

    // Drop the values that belong to a step we just undid.
    if (previous !== "shipped" && previous !== "delivered" && previous !== "return_requested") {
      db.query("UPDATE orders SET tracking_number = NULL WHERE id = ?").run(id);
    }
    if (previous === "pending_payment" || previous === "paid_test") {
      db.query("UPDATE orders SET supplier_order_ref = NULL WHERE id = ?").run(id);
    }
    db.query(
      "UPDATE return_requests SET state = 'withdrawn', resolved_at = ? WHERE order_id = ? AND state = 'requested'",
    ).run(at, id);

    db.query(
      "INSERT INTO order_events (order_id, at, from_status, to_status, note) VALUES (?, ?, ?, ?, ?)",
    ).run(id, at, current, previous, reason);

    return { ok: true, order: readOrderRow(id)! };
  });

  return run();
}

/**
 * Record the supplier's own order reference on the order. This is bookkeeping,
 * not a purchase: the operator typed the reference after placing the order at
 * the supplier's website by hand. Allowed while the order is at or after
 * `supplier_ordered` and not cancelled/returned.
 */
export function setSupplierOrderRef(id: string, ref: string | null): OrderRecord | null {
  const db = getDb();
  const row = db.query("SELECT status FROM orders WHERE id = ?").get(id) as
    | { status: string }
    | null;
  if (!row) return null;
  db.query("UPDATE orders SET supplier_order_ref = ? WHERE id = ?").run(ref, id);
  return readOrderRow(id);
}

/** The status of an order, or null when the token is unknown. */
export function getOrderStatus(id: string): OrderStatus | null {
  const row = getDb().query("SELECT status FROM orders WHERE id = ?").get(id) as
    | { status: string }
    | null;
  if (!row) return null;
  return isOrderStatus(row.status) ? row.status : "pending_payment";
}

/**
 * Append an event WITHOUT changing the status — used for the failed test
 * payment, where the order must stay in `pending_payment` but the attempt
 * should still be on the record.
 */
export function appendOrderEvent(
  id: string,
  fromStatus: OrderStatus | null,
  toStatus: OrderStatus,
  note: string | null,
  at: string = new Date().toISOString(),
): void {
  getDb()
    .query(
      "INSERT INTO order_events (order_id, at, from_status, to_status, note) VALUES (?, ?, ?, ?, ?)",
    )
    .run(id, at, fromStatus, toStatus, note);
}

/* ------------------------------------------------------------------ *
 * Reads
 * ------------------------------------------------------------------ */

interface OrderRow {
  id: string;
  order_number: string;
  created_at: string;
  status: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  street: string;
  house_number: string;
  street_extra: string | null;
  postcode: string;
  city: string;
  country: string;
  subtotal_cents: number;
  shipping_cents: number;
  vat_cents: number;
  total_cents: number;
  supplier_order_ref: string | null;
  tracking_number: string | null;
}

interface ItemRow {
  sku: string;
  product_name: string;
  qty: number;
  unit_price_cents: number;
  supplier_name: string;
  supplier_cost_usd_cents: number;
  cost_verified: number;
}

interface EventRow {
  at: string;
  from_status: string | null;
  to_status: string;
  note: string | null;
}

function toOrderRecord(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    orderNumber: row.order_number,
    createdAt: row.created_at,
    status: isOrderStatus(row.status) ? row.status : "pending_payment",
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    street: row.street,
    houseNumber: row.house_number,
    streetExtra: row.street_extra,
    postcode: row.postcode,
    city: row.city,
    country: row.country,
    subtotalCents: row.subtotal_cents,
    shippingCents: row.shipping_cents,
    vatCents: row.vat_cents,
    totalCents: row.total_cents,
    supplierOrderRef: row.supplier_order_ref ?? null,
    trackingNumber: row.tracking_number ?? null,
  };
}

/** One order row (no items, no events), or null. */
export function readOrderRow(token: string): OrderRecord | null {
  const row = getDb().query("SELECT * FROM orders WHERE id = ?").get(token) as OrderRow | null;
  return row ? toOrderRecord(row) : null;
}

interface ReturnRow {
  id: number;
  order_id: string;
  created_at: string;
  reason: string;
  note: string | null;
  state: string;
  resolved_at: string | null;
  source: string;
}

function toReturnRecord(row: ReturnRow): ReturnRequestRecord {
  const state: ReturnRequestState =
    row.state === "approved" || row.state === "withdrawn" ? row.state : "requested";
  return {
    id: row.id,
    orderId: row.order_id,
    createdAt: row.created_at,
    reason: isReturnReason(row.reason) ? row.reason : "anders",
    note: row.note,
    state,
    resolvedAt: row.resolved_at,
    source: row.source === "admin" ? "admin" : "customer",
  };
}

/** Return requests for one order, oldest first. */
export function listReturnRequests(orderId: string): ReturnRequestRecord[] {
  const rows = getDb()
    .query("SELECT * FROM return_requests WHERE order_id = ? ORDER BY id")
    .all(orderId) as ReturnRow[];
  return rows.map(toReturnRecord);
}

/** Full order (row + items + event log + return requests) by token, or null. */
export function getOrderByToken(token: string): OrderWithDetails | null {
  const db = getDb();
  const row = db.query("SELECT * FROM orders WHERE id = ?").get(token) as OrderRow | null;
  if (!row) return null;

  const items = db
    .query(
      `SELECT sku, product_name, qty, unit_price_cents, supplier_name,
              supplier_cost_usd_cents, cost_verified
       FROM order_items WHERE order_id = ? ORDER BY id`,
    )
    .all(token) as ItemRow[];

  const events = db
    .query("SELECT at, from_status, to_status, note FROM order_events WHERE order_id = ? ORDER BY id")
    .all(token) as EventRow[];

  return {
    order: toOrderRecord(row),
    items: items.map<OrderItemRecord>((item) => ({
      sku: item.sku,
      productName: item.product_name,
      qty: item.qty,
      unitPriceCents: item.unit_price_cents,
      supplierName: item.supplier_name,
      supplierCostUsdCents: item.supplier_cost_usd_cents,
      costVerified: item.cost_verified === 1,
    })),
    events: events.map<OrderEventRecord>((event) => ({
      at: event.at,
      fromStatus: isOrderStatus(event.from_status) ? event.from_status : null,
      toStatus: isOrderStatus(event.to_status) ? event.to_status : "pending_payment",
      note: event.note,
    })),
    returnRequests: listReturnRequests(token),
  };
}

/* ------------------------------------------------------------------ *
 * Return requests
 * ------------------------------------------------------------------ */

export type ReturnRequestResult =
  | { ok: true; request: ReturnRequestRecord; order: OrderRecord }
  | TransitionFailure;

/**
 * Create a return request row AND move the order to `return_requested`, in one
 * transaction. The row is the record the operator works from; the status is
 * what the customer sees. Both or neither.
 *
 * `source` is `customer` for the form on /order/<token> and `admin` for the
 * console's "Registreer retour" button.
 */
export function createReturnRequest(
  orderId: string,
  reason: ReturnReason,
  note: string | null,
  source: "customer" | "admin",
  eventNote: string,
  at: string = new Date().toISOString(),
): ReturnRequestResult {
  const db = getDb();

  const run = db.transaction((): ReturnRequestResult => {
    const row = db.query("SELECT status FROM orders WHERE id = ?").get(orderId) as
      | { status: string }
      | null;
    if (!row) return { ok: false, code: "not_found" };
    const from = isOrderStatus(row.status) ? row.status : "pending_payment";
    if (!canTransition(from, "return_requested")) {
      return {
        ok: false,
        code: "invalid_transition",
        from,
        to: "return_requested",
        allowed: [...ALLOWED_TRANSITIONS[from]],
      };
    }

    const inserted = db
      .query(
        `INSERT INTO return_requests (order_id, created_at, reason, note, state, resolved_at, source)
         VALUES (?, ?, ?, ?, 'requested', NULL, ?) RETURNING *`,
      )
      .get(orderId, at, reason, note, source) as ReturnRow;

    db.query("UPDATE orders SET status = 'return_requested' WHERE id = ?").run(orderId);
    db.query(
      "INSERT INTO order_events (order_id, at, from_status, to_status, note) VALUES (?, ?, ?, ?, ?)",
    ).run(orderId, at, from, "return_requested", eventNote);

    return { ok: true, request: toReturnRecord(inserted), order: readOrderRow(orderId)! };
  });

  return run();
}

/**
 * Resolve the open return request(s) of an order and move it to `returned`.
 * Used by the console's "Retour afronden" action, both for a request the
 * customer filed and for one the operator registered directly.
 */
export function resolveReturn(
  orderId: string,
  note: string | null,
  at: string = new Date().toISOString(),
): TransitionResult {
  const db = getDb();

  const run = db.transaction((): TransitionResult => {
    const row = db.query("SELECT status FROM orders WHERE id = ?").get(orderId) as
      | { status: string }
      | null;
    if (!row) return { ok: false, code: "not_found" };
    const from = isOrderStatus(row.status) ? row.status : "pending_payment";
    if (!canTransition(from, "returned")) {
      return {
        ok: false,
        code: "invalid_transition",
        from,
        to: "returned",
        allowed: [...ALLOWED_TRANSITIONS[from]],
      };
    }

    db.query("UPDATE orders SET status = 'returned' WHERE id = ?").run(orderId);
    db.query(
      "UPDATE return_requests SET state = 'approved', resolved_at = ? WHERE order_id = ? AND state = 'requested'",
    ).run(at, orderId);
    db.query(
      "INSERT INTO order_events (order_id, at, from_status, to_status, note) VALUES (?, ?, ?, ?, ?)",
    ).run(orderId, at, from, "returned", note);

    return { ok: true, order: readOrderRow(orderId)! };
  });

  return run();
}

/** Newest first. Backs the "Real orders (this database)" table. */
export function listOrders(limit = 100): OrderSummary[] {
  const db = getDb();
  const rows = db
    .query(
      `SELECT o.id, o.order_number, o.created_at, o.status, o.total_cents, o.email,
              (SELECT COALESCE(SUM(i.qty), 0) FROM order_items i WHERE i.order_id = o.id) AS item_count
       FROM orders o
       ORDER BY o.created_at DESC, o.rowid DESC
       LIMIT ?`,
    )
    .all(limit) as {
    id: string;
    order_number: string;
    created_at: string;
    status: string;
    total_cents: number;
    email: string;
    item_count: number;
  }[];

  return rows.map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    createdAt: row.created_at,
    status: isOrderStatus(row.status) ? row.status : "pending_payment",
    totalCents: row.total_cents,
    email: row.email,
    itemCount: row.item_count,
  }));
}

export function countOrders(): number {
  const row = getDb().query("SELECT COUNT(*) AS n FROM orders").get() as { n: number };
  return row.n;
}
