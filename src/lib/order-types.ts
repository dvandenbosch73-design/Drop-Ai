/**
 * Order types, labels and validation — shared by the server (SQLite layer and
 * server functions) and by the client (forms, confirmation page, console).
 *
 * Nothing in this file touches a database or the network, so it is safe to
 * import from a component.
 *
 * MONEY RULE: every amount in the order pipeline is an INTEGER NUMBER OF CENTS.
 * No floats anywhere — not in the database, not in the server functions, not in
 * the payloads between them. `formatCents()` is the only place cents become a
 * decimal string, and that is display only.
 */

import { PRODUCT_BY_SLUG } from "~/lib/catalog";

/* ------------------------------------------------------------------ *
 * Statuses
 * ------------------------------------------------------------------ */

/**
 * The journey an order can walk.
 *
 *   pending_payment → paid_test → supplier_ordered → shipped → delivered
 *                                                        ↓
 *                                          return_requested → returned
 *
 * with `cancelled` as a side exit. `paid_test` is deliberately named for what
 * it is: a TEST payment. No money exists behind it.
 *
 * EVERY transition below is performed by a human clicking a button in the
 * console (or, for `pending_payment → paid_test`, by the simulated payment
 * page) — there is no supplier API, no carrier API and no payment provider.
 * The status column in SQLite is the single source of truth; see
 * ALLOWED_TRANSITIONS for what may follow what.
 */
export type OrderStatus =
  | "pending_payment"
  | "paid_test"
  | "supplier_ordered"
  | "shipped"
  | "delivered"
  | "return_requested"
  | "returned"
  | "cancelled";

export const ORDER_STATUSES: readonly OrderStatus[] = [
  "pending_payment",
  "paid_test",
  "supplier_ordered",
  "shipped",
  "delivered",
  "return_requested",
  "returned",
  "cancelled",
];

/** Customer-facing (Dutch) labels. */
export const ORDER_STATUS_LABEL_NL: Record<OrderStatus, string> = {
  pending_payment: "Wacht op betaling",
  paid_test: "Testbetaling gesimuleerd",
  supplier_ordered: "Inkoop gestart bij leverancier",
  shipped: "Verzonden",
  delivered: "Bezorgd",
  return_requested: "Retour aangevraagd",
  returned: "Geretourneerd",
  cancelled: "Geannuleerd",
};

/** Operator-facing (English) labels for the console. */
export const ORDER_STATUS_LABEL_EN: Record<OrderStatus, string> = {
  pending_payment: "Pending payment",
  paid_test: "Test payment (simulated)",
  supplier_ordered: "Supplier ordered",
  shipped: "Shipped",
  delivered: "Delivered",
  return_requested: "Return requested",
  returned: "Returned",
  cancelled: "Cancelled",
};

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && (ORDER_STATUSES as readonly string[]).includes(value);
}

/* ------------------------------------------------------------------ *
 * State machine
 * ------------------------------------------------------------------ */

/**
 * The ONLY legal moves. Enforced in `orders.server.ts` (the write path) — a
 * request that skips the browser still has to pass this check.
 *
 *   pending_payment  → paid_test (simulated payment) | cancelled
 *   paid_test        → supplier_ordered | cancelled
 *   supplier_ordered → shipped | cancelled
 *   shipped          → delivered | return_requested | returned
 *   delivered        → return_requested | returned
 *   return_requested → returned
 *   returned         → (terminal)
 *   cancelled        → (terminal)
 *
 * `shipped → returned` and `delivered → returned` are the operator's direct
 * "Registreer retour" action, for a return that never came through the
 * customer form. `return_requested → returned` is the operator resolving a
 * return the customer did request.
 *
 * Re-walking the journey after a mistake is done with `resetOrderStatus()`
 * (one step back), not by allowing backwards transitions here.
 */
export const ALLOWED_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending_payment: ["paid_test", "cancelled"],
  paid_test: ["supplier_ordered", "cancelled"],
  supplier_ordered: ["shipped", "cancelled"],
  shipped: ["delivered", "return_requested", "returned"],
  delivered: ["return_requested", "returned"],
  return_requested: ["returned"],
  returned: [],
  cancelled: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return (ALLOWED_TRANSITIONS[from] ?? []).includes(to);
}

/** True once a parcel has been handed to a carrier (by the operator). */
export function hasShipped(status: OrderStatus): boolean {
  return (
    status === "shipped" ||
    status === "delivered" ||
    status === "return_requested" ||
    status === "returned"
  );
}

/* ------------------------------------------------------------------ *
 * Return requests
 * ------------------------------------------------------------------ */

/** The five reasons in the customer form. Keys are stored in SQLite. */
export const RETURN_REASONS = [
  { key: "niet_ontvangen", labelNl: "Niet ontvangen", labelEn: "Not received" },
  { key: "beschadigd", labelNl: "Beschadigd", labelEn: "Damaged" },
  { key: "verkeerd_artikel", labelNl: "Verkeerd artikel", labelEn: "Wrong item" },
  { key: "niet_naar_verwachting", labelNl: "Niet naar verwachting", labelEn: "Not as expected" },
  { key: "anders", labelNl: "Anders", labelEn: "Other" },
] as const;

export type ReturnReason = (typeof RETURN_REASONS)[number]["key"];

export function isReturnReason(value: unknown): value is ReturnReason {
  return typeof value === "string" && RETURN_REASONS.some((reason) => reason.key === value);
}

export function returnReasonLabelNl(reason: string): string {
  return RETURN_REASONS.find((entry) => entry.key === reason)?.labelNl ?? reason;
}

export function returnReasonLabelEn(reason: string): string {
  return RETURN_REASONS.find((entry) => entry.key === reason)?.labelEn ?? reason;
}

/** `requested` → open; `approved` → operator resolved it to `returned`; `withdrawn` → order reset. */
export type ReturnRequestState = "requested" | "approved" | "withdrawn";

export interface ReturnRequestRecord {
  id: number;
  orderId: string;
  createdAt: string;
  reason: ReturnReason;
  note: string | null;
  state: ReturnRequestState;
  resolvedAt: string | null;
  /** "customer" (form on /order/<token>) or "admin" (console button). */
  source: "customer" | "admin";
}

/* ------------------------------------------------------------------ *
 * Records (mirror the SQLite columns 1:1)
 * ------------------------------------------------------------------ */

export interface OrderRecord {
  /** Opaque random token — the public identifier used in /order/<token>. */
  id: string;
  /** Human-readable DROP-YYYYMMDD-XXXX, also random, never sequential. */
  orderNumber: string;
  /** ISO-8601 UTC timestamp. */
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
  /**
   * The supplier's own order id, typed in by the operator after placing the
   * purchase by hand at the supplier's website. There is no supplier API, so
   * this is the only link between our order and theirs. Null until recorded.
   */
  supplierOrderRef: string | null;
  /**
   * Tracking number typed in by the operator when marking the order shipped.
   * Free text: it is NOT read from a carrier API and it is NOT verified. Null
   * means "no tracking number recorded", which is stated as such on the
   * customer page — never replaced with an invented number.
   */
  trackingNumber: string | null;
}

export interface OrderItemRecord {
  sku: string;
  productName: string;
  qty: number;
  unitPriceCents: number;
  supplierName: string;
  /** Supplier cost in US cents. Integer, like every other money value. */
  supplierCostUsdCents: number;
  /** False until a supplier has quoted this variant for a Dutch address. */
  costVerified: boolean;
}

export interface OrderEventRecord {
  at: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  note: string | null;
}

export interface OrderWithDetails {
  order: OrderRecord;
  items: OrderItemRecord[];
  events: OrderEventRecord[];
  /** Return requests linked to this order, oldest first. */
  returnRequests: ReturnRequestRecord[];
}

export interface OrderSummary {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  totalCents: number;
  email: string;
  itemCount: number;
}

/* ------------------------------------------------------------------ *
 * Supplier attribution
 * ------------------------------------------------------------------ */

/**
 * Every SKU in the launch catalog was researched on AliExpress listing pages
 * (see /home/team/shared/research/product-candidates-2026-10-31.md). That is
 * the source of the listed cost — it is NOT a fulfilment agreement, so the
 * name says so. Replace with the real partner once an account exists.
 */
export const PLACEHOLDER_SUPPLIER_NAME = "AliExpress (niet bevestigd)";

/* ------------------------------------------------------------------ *
 * Money
 * ------------------------------------------------------------------ */

/** EUR (as used in the catalog) → integer cents. */
export function centsFromEur(value: number): number {
  return Math.round(value * 100);
}

/** Integer cents → Dutch euro string, e.g. 8494 → "€ 84,94". Display only. */
export function formatCents(cents: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}

/** Integer US cents → "$29.61". Display only. */
export function formatUsdCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}$${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/* ------------------------------------------------------------------ *
 * Checkout input + validation
 * ------------------------------------------------------------------ */

export const EU_COUNTRIES = [
  "Nederland",
  "België",
  "Duitsland",
  "Frankrijk",
  "Luxemburg",
  "Oostenrijk",
  "Denemarken",
  "Ierland",
  "Italië",
  "Spanje",
  "Portugal",
  "Polen",
  "Tsjechië",
  "Zweden",
  "Finland",
  "Estland",
  "Letland",
  "Litouwen",
  "Slowakije",
  "Slovenië",
  "Hongarije",
  "Roemenië",
  "Bulgarije",
  "Kroatië",
  "Griekenland",
  "Malta",
  "Cyprus",
] as const;

export interface CreateOrderInput {
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    emailConfirm: string;
    phone?: string;
  };
  address: {
    street: string;
    houseNumber: string;
    streetExtra?: string;
    postcode: string;
    city: string;
    country: string;
  };
  /** Only sku + qty are taken from the client. Prices are re-read server-side. */
  items: { sku: string; qty: number }[];
}

export interface ValidatedOrderInput {
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
  };
  address: {
    street: string;
    houseNumber: string;
    streetExtra: string | null;
    postcode: string;
    city: string;
    country: string;
  };
  items: { sku: string; qty: number }[];
}

export type ValidationResult =
  | { ok: true; value: ValidatedOrderInput }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const NL_POSTCODE_RE = /^\d{4}\s?[A-Za-z]{2}$/;
const HOUSE_NUMBER_RE = /^\d{1,5}[A-Za-z0-9\-/ ]{0,8}$/;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Server-side validation. The client runs the same function before posting so
 * the message appears instantly, but the server result is the one that decides:
 * a request that skips the browser still has to pass here.
 *
 * Every message is a complete Dutch sentence the customer can act on.
 */
export function validateOrderInput(raw: unknown): ValidationResult {
  const input = (raw ?? {}) as Partial<CreateOrderInput>;
  const customer = (input.customer ?? {}) as Partial<CreateOrderInput["customer"]>;
  const address = (input.address ?? {}) as Partial<CreateOrderInput["address"]>;
  const items = Array.isArray(input.items) ? input.items : [];

  const firstName = text(customer.firstName);
  if (firstName.length < 1) return { ok: false, error: "Vul je voornaam in." };
  if (firstName.length > 60) return { ok: false, error: "Je voornaam is te lang (maximaal 60 tekens)." };

  const lastName = text(customer.lastName);
  if (lastName.length < 1) return { ok: false, error: "Vul je achternaam in." };
  if (lastName.length > 60) return { ok: false, error: "Je achternaam is te lang (maximaal 60 tekens)." };

  const email = text(customer.email);
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "Vul een geldig e-mailadres in, bijvoorbeeld naam@voorbeeld.nl." };
  }
  const emailConfirm = text(customer.emailConfirm);
  if (emailConfirm.toLowerCase() !== email.toLowerCase()) {
    return { ok: false, error: "De twee e-mailadressen zijn niet gelijk. Controleer ze allebei." };
  }

  const phone = text(customer.phone);
  if (phone.length > 40) return { ok: false, error: "Je telefoonnummer is te lang." };

  const street = text(address.street);
  if (street.length < 2) return { ok: false, error: "Vul je straatnaam in." };

  const houseNumber = text(address.houseNumber);
  if (!HOUSE_NUMBER_RE.test(houseNumber)) {
    return {
      ok: false,
      error: "Vul een geldig huisnummer in: cijfers, eventueel met een toevoeging (bijvoorbeeld 12A).",
    };
  }

  const streetExtra = text(address.streetExtra);

  const postcode = text(address.postcode);
  const country = text(address.country);
  if (!(EU_COUNTRIES as readonly string[]).includes(country)) {
    return { ok: false, error: "Kies een land uit de lijst. Wij leveren alleen binnen de EU." };
  }
  if (country === "Nederland") {
    if (!NL_POSTCODE_RE.test(postcode)) {
      return { ok: false, error: "Vul een geldige Nederlandse postcode in, bijvoorbeeld 1234 AB." };
    }
  } else if (postcode.replace(/\s/g, "").length < 3) {
    return { ok: false, error: "Vul een geldige postcode in." };
  }

  const city = text(address.city);
  if (city.length < 2) return { ok: false, error: "Vul je plaatsnaam in." };

  const cleanItems: { sku: string; qty: number }[] = [];
  for (const line of items) {
    const sku = text((line as { sku?: unknown })?.sku);
    const qtyRaw = (line as { qty?: unknown })?.qty;
    const qty = typeof qtyRaw === "number" && Number.isFinite(qtyRaw) ? Math.floor(qtyRaw) : NaN;
    if (!PRODUCT_BY_SLUG[sku]) {
      return { ok: false, error: "Er zit een product in je winkelwagen dat niet meer bestaat." };
    }
    if (!Number.isFinite(qty) || qty < 1) {
      return { ok: false, error: "Kies voor elk product een aantal van minimaal 1." };
    }
    if (qty > 99) return { ok: false, error: "Je kunt per product maximaal 99 stuks bestellen." };
    const existing = cleanItems.find((i) => i.sku === sku);
    if (existing) existing.qty = Math.min(existing.qty + qty, 99);
    else cleanItems.push({ sku, qty });
  }
  if (cleanItems.length === 0) {
    return { ok: false, error: "Je winkelwagen is leeg. Voeg eerst een product toe." };
  }

  return {
    ok: true,
    value: {
      customer: {
        firstName,
        lastName,
        email,
        phone: phone.length > 0 ? phone : null,
      },
      address: {
        street,
        houseNumber,
        streetExtra: streetExtra.length > 0 ? streetExtra : null,
        postcode: country === "Nederland" ? postcode.toUpperCase().replace(/\s+/g, " ") : postcode,
        city,
        country,
      },
      items: cleanItems,
    },
  };
}

/** Full delivery address on one line, for the confirmation page and console. */
export function formatAddress(order: OrderRecord): string {
  const extra = order.streetExtra ? ` ${order.streetExtra}` : "";
  return `${order.street} ${order.houseNumber}${extra}, ${order.postcode} ${order.city}, ${order.country}`;
}

/* ------------------------------------------------------------------ *
 * Supplier purchase sheet (console)
 * ------------------------------------------------------------------ */

export interface PurchaseLine {
  sku: string;
  productName: string;
  qty: number;
  supplierName: string;
  unitCostUsdCents: number;
  lineCostUsdCents: number;
  costVerified: boolean;
}

/**
 * The per-line sheet the operator copies into the supplier's checkout. All
 * amounts are integers; `totalCostUsdCents` is recomputed here from the stored
 * line rows, never taken from the browser.
 */
export function buildPurchaseSheet(items: OrderItemRecord[]): {
  lines: PurchaseLine[];
  totalCostUsdCents: number;
  anyCostVerified: boolean;
} {
  const lines = items.map<PurchaseLine>((item) => ({
    sku: item.sku,
    productName: item.productName,
    qty: item.qty,
    supplierName: item.supplierName,
    unitCostUsdCents: item.supplierCostUsdCents,
    lineCostUsdCents: item.supplierCostUsdCents * item.qty,
    costVerified: item.costVerified,
  }));
  return {
    lines,
    totalCostUsdCents: lines.reduce((sum, line) => sum + line.lineCostUsdCents, 0),
    anyCostVerified: lines.some((line) => line.costVerified),
  };
}

/** Dutch country name → the English name supplier checkouts expect. */
const COUNTRY_EN: Record<string, string> = {
  Nederland: "Netherlands",
  België: "Belgium",
  Duitsland: "Germany",
  Frankrijk: "France",
  Luxemburg: "Luxembourg",
  Oostenrijk: "Austria",
  Denemarken: "Denmark",
  Ierland: "Ireland",
  Italië: "Italy",
  Spanje: "Spain",
  Portugal: "Portugal",
  Polen: "Poland",
  Tsjechië: "Czechia",
  Zweden: "Sweden",
  Finland: "Finland",
  Estland: "Estonia",
  Letland: "Latvia",
  Litouwen: "Lithuania",
  Slowakije: "Slovakia",
  Slovenië: "Slovenia",
  Hongarije: "Hungary",
  Roemenië: "Romania",
  Bulgarije: "Bulgaria",
  Kroatië: "Croatia",
  Griekenland: "Greece",
  Malta: "Malta",
  Cyprus: "Cyprus",
};

/**
 * The delivery address exactly as it should be pasted into the supplier's
 * checkout: one block, one field per line, nothing to misread. The country is
 * spelled in English because supplier forms almost always list it that way.
 */
export function formatDeliveryBlock(order: OrderRecord): string {
  const lines = [
    `${order.firstName} ${order.lastName}`,
    order.streetExtra
      ? `${order.street} ${order.houseNumber} ${order.streetExtra}`
      : `${order.street} ${order.houseNumber}`,
    `${order.postcode} ${order.city}`,
    COUNTRY_EN[order.country] ?? order.country,
    order.phone ?? "",
    order.email,
  ];
  return lines.filter((line) => line.trim().length > 0).join("\n");
}
