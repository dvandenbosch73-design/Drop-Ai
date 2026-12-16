/**
 * Order server functions — the ONLY way the browser touches order data.
 *
 * These are TanStack Start `createServerFn`s: the client calls them like a
 * normal async function and they execute on the server. The SQLite code lives
 * in `orders.server.ts` and is loaded *inside* each handler, so no database
 * code (and no `bun:sqlite` import) can ever end up in the client bundle.
 *
 * PRICES ARE NEVER TAKEN FROM THE CLIENT. The browser sends `{ sku, qty }` only;
 * every amount below is recomputed here from `src/lib/catalog.ts`.
 */

import { createServerFn } from "@tanstack/react-start";

import { adminGate } from "~/lib/admin-auth";
import { LAUNCH_PRODUCTS, PRODUCT_BY_SLUG, SHIPPING_FEE_EUR } from "~/lib/catalog";
import {
  ORDER_STATUS_LABEL_EN,
  ORDER_STATUS_LABEL_NL,
  PLACEHOLDER_SUPPLIER_NAME,
  centsFromEur,
  isReturnReason,
  validateOrderInput,
  type CreateOrderInput,
  type OrderItemRecord,
  type OrderStatus,
  type OrderSummary,
  type OrderWithDetails,
  type ReturnReason,
} from "~/lib/order-types";

/* ------------------------------------------------------------------ *
 * Pricing — integer cents only
 * ------------------------------------------------------------------ */

/** 21% NL VAT, included in every price on the shop. */
const VAT_RATE_BASIS_POINTS = 2100; // 21.00%

export interface PricedOrder {
  items: OrderItemRecord[];
  subtotalCents: number;
  shippingCents: number;
  vatCents: number;
  totalCents: number;
}

/**
 * Price a cart server-side. `vatCents` is the VAT *included* in the total
 * (the shop shows VAT-inclusive prices), so it is carved out of the total
 * rather than added to it.
 */
export function priceOrder(items: { sku: string; qty: number }[]): PricedOrder {
  const lines: OrderItemRecord[] = [];

  for (const line of items) {
    const product = PRODUCT_BY_SLUG[line.sku];
    if (!product) continue;
    lines.push({
      sku: product.slug,
      productName: product.name,
      qty: line.qty,
      unitPriceCents: centsFromEur(product.sellPriceEur),
      supplierName: PLACEHOLDER_SUPPLIER_NAME,
      supplierCostUsdCents: centsFromEur(product.costUsd),
      costVerified: product.costVerified,
    });
  }

  const subtotalCents = lines.reduce((sum, line) => sum + line.unitPriceCents * line.qty, 0);
  // Flat provisional shipping fee — still a placeholder rate, see catalog.ts.
  const shippingCents = lines.length > 0 ? centsFromEur(SHIPPING_FEE_EUR) : 0;
  const totalCents = subtotalCents + shippingCents;
  const netCents = Math.round((totalCents * 10_000) / (10_000 + VAT_RATE_BASIS_POINTS));
  const vatCents = totalCents - netCents;

  return { items: lines, subtotalCents, shippingCents, vatCents, totalCents };
}

/* ------------------------------------------------------------------ *
 * Results
 * ------------------------------------------------------------------ */

export type CreateOrderResult =
  | { ok: true; token: string; orderNumber: string; totalCents: number }
  | { ok: false; error: string };

export type PaymentResult =
  | { ok: true; status: OrderStatus; orderNumber: string }
  | { ok: false; error: string };

/* ------------------------------------------------------------------ *
 * Server functions
 * ------------------------------------------------------------------ */

/**
 * Validate the address form, price the cart, and store the order with status
 * `pending_payment`. Returns the opaque token the browser uses for the payment
 * step and the confirmation page.
 *
 * Bad input is returned as `{ ok: false, error }` with a readable Dutch
 * sentence — never as a thrown error, so the form can show it inline.
 */
export const createOrder = createServerFn({ method: "POST" })
  .validator((input: unknown) => input as CreateOrderInput)
  .handler(async ({ data }): Promise<CreateOrderResult> => {
    const validated = validateOrderInput(data);
    if (!validated.ok) return { ok: false, error: validated.error };

    const priced = priceOrder(validated.value.items);
    if (priced.items.length === 0) {
      return { ok: false, error: "Je winkelwagen is leeg. Voeg eerst een product toe." };
    }

    const { insertOrder, newOrderToken } = await import("./orders.server");

    const createdAt = new Date().toISOString();
    const token = newOrderToken();

    const order = insertOrder(
      {
        id: token,
        createdAt,
        status: "pending_payment",
        firstName: validated.value.customer.firstName,
        lastName: validated.value.customer.lastName,
        email: validated.value.customer.email,
        phone: validated.value.customer.phone,
        street: validated.value.address.street,
        houseNumber: validated.value.address.houseNumber,
        streetExtra: validated.value.address.streetExtra,
        postcode: validated.value.address.postcode,
        city: validated.value.address.city,
        country: validated.value.address.country,
        subtotalCents: priced.subtotalCents,
        shippingCents: priced.shippingCents,
        vatCents: priced.vatCents,
        totalCents: priced.totalCents,
      },
      priced.items,
      "Bestelling opgeslagen in de database. Er is nog niets betaald.",
    );

    return { ok: true, token: order.id, orderNumber: order.orderNumber, totalCents: order.totalCents };
  });

/** One order with its line items and event log. Null when the token is unknown. */
export const getOrder = createServerFn({ method: "GET" })
  .validator((input: { token: string }) => input)
  .handler(async ({ data }): Promise<OrderWithDetails | null> => {
    const token = typeof data?.token === "string" ? data.token.trim() : "";
    if (!/^[a-f0-9]{8,64}$/i.test(token)) return null;
    const { getOrderByToken } = await import("./orders.server");
    return getOrderByToken(token);
  });

/**
 * Real orders in this database, newest first — the console table.
 *
 * OPERATOR ONLY. The list contains every customer's name and e-mail address,
 * so an unauthenticated call is refused here as well as at the route guard.
 */
export const listOrders = createServerFn({ method: "GET" })
  .validator((input: { limit?: number } | undefined) => input ?? {})
  .handler(async ({ data }): Promise<OrderSummary[]> => {
    const denied = await adminGate();
    if (denied) throw new Error("Not signed in to the operator console.");
    const { listOrders: readOrders } = await import("./orders.server");
    const limit = typeof data?.limit === "number" && data.limit > 0 ? Math.min(data.limit, 500) : 100;
    return readOrders(limit);
  });

/**
 * SIMULATED payment. There is no payment provider behind this call: it flips
 * the order from `pending_payment` to `paid_test` and writes an event. No money
 * moves and nothing is sent anywhere.
 *
 * When real Stripe Checkout is wired up, this function and the route that calls
 * it are what get replaced — see the note in src/routes/betaling.$token.tsx.
 */
export const payTestOrder = createServerFn({ method: "POST" })
  .validator((input: { token: string }) => input)
  .handler(async ({ data }): Promise<PaymentResult> => {
    const token = typeof data?.token === "string" ? data.token.trim() : "";
    if (!token) return { ok: false, error: "Onbekende bestelling." };

    const { getOrderByToken, applyTransition } = await import("./orders.server");
    const existing = getOrderByToken(token);
    if (!existing) return { ok: false, error: "Deze bestelling bestaat niet (meer)." };
    if (existing.order.status !== "pending_payment") {
      return {
        ok: false,
        error:
          existing.order.status === "paid_test"
            ? "Deze bestelling is al als test betaald."
            : "Deze bestelling wacht niet meer op een betaling.",
      };
    }

    const updated = applyTransition(
      token,
      "paid_test",
      "Testbetaling uitgevoerd in de simulatie. Er is geen geld ontvangen en er is geen betaalprovider aangesproken.",
    );
    if (!updated.ok) return { ok: false, error: "De bestelling kon niet worden bijgewerkt." };
    return { ok: true, status: updated.order.status, orderNumber: updated.order.orderNumber };
  });

/**
 * SIMULATED failure. Leaves the order in `pending_payment` (nothing changed
 * financially) and records the failed attempt so the retry state is visible and
 * the audit trail shows what happened.
 */
export const failTestPayment = createServerFn({ method: "POST" })
  .validator((input: { token: string }) => input)
  .handler(async ({ data }): Promise<PaymentResult> => {
    const token = typeof data?.token === "string" ? data.token.trim() : "";
    if (!token) return { ok: false, error: "Onbekende bestelling." };

    const { appendOrderEvent, getOrderByToken } = await import("./orders.server");
    const existing = getOrderByToken(token);
    if (!existing) return { ok: false, error: "Deze bestelling bestaat niet (meer)." };
    if (existing.order.status !== "pending_payment") {
      return { ok: false, error: "Deze bestelling wacht niet meer op een betaling." };
    }

    appendOrderEvent(
      token,
      "pending_payment",
      "pending_payment",
      "Testbetaling mislukt in de simulatie. De bestelling blijft staan als 'wacht op betaling' en er is niets afgeschreven.",
    );
    return { ok: true, status: "pending_payment", orderNumber: existing.order.orderNumber };
  });

/* ------------------------------------------------------------------ *
 * Admin actions — the second half of the journey
 * ------------------------------------------------------------------ *
 *
 * WHAT IS REAL HERE: each of these writes the order row and appends a row to
 * `order_events` in one SQLite transaction. The status machine in
 * ALLOWED_TRANSITIONS is enforced inside that transaction, so an illegal move
 * is rejected with a readable message and nothing is written.
 *
 * WHAT IS NOT REAL: nothing leaves this server. No supplier is contacted when
 * the purchase is started, no carrier is contacted when the order is marked
 * shipped, and no e-mail is sent at any point. Each action records what the
 * operator says they did by hand.
 * ------------------------------------------------------------------ */

export type AdminActionResult =
  | { ok: true; status: OrderStatus; message: string }
  | { ok: false; error: string };

/** Readable English sentence for a rejected transition (console copy). */
function describeAdminFailure(failure: {
  code: "not_found" | "invalid_transition";
  from?: OrderStatus;
  to?: OrderStatus;
  allowed?: OrderStatus[];
}): string {
  if (failure.code === "not_found" || !failure.from || !failure.to) {
    return "This order does not exist (any more).";
  }
  const from = ORDER_STATUS_LABEL_EN[failure.from];
  const to = ORDER_STATUS_LABEL_EN[failure.to];
  const allowed = (failure.allowed ?? []).map((status) => ORDER_STATUS_LABEL_EN[status]);
  if (allowed.length === 0) {
    return `"${from}" is a final status — it cannot move to "${to}". Use “Reset to previous status” if you are re-walking the journey.`;
  }
  return `Cannot move from "${from}" to "${to}". Allowed from here: ${allowed.join(", ")}.`;
}

const TRACKING_RE = /^[A-Za-z0-9][A-Za-z0-9 .\-/]{2,59}$/;
const TOKEN_RE = /^[a-f0-9]{8,64}$/i;

function cleanToken(raw: unknown): string {
  return typeof raw === "string" ? raw.trim() : "";
}

/**
 * "Inkoop starten bij leverancier" — paid_test → supplier_ordered.
 *
 * Records that the operator has started the manual purchase. No order is placed
 * with any supplier by this call; there is no supplier API. The optional
 * supplier reference is stored on the same row.
 */
export const adminStartSupplierPurchase = createServerFn({ method: "POST" })
  .validator((input: { token: string; supplierOrderRef?: string }) => input)
  .handler(async ({ data }): Promise<AdminActionResult> => {
    const denied = await adminGate();
    if (denied) return { ok: false, error: denied };
    const token = cleanToken(data?.token);
    if (!TOKEN_RE.test(token)) return { ok: false, error: "Unknown order." };

    const refRaw = typeof data?.supplierOrderRef === "string" ? data.supplierOrderRef.trim() : "";
    if (refRaw.length > 80) {
      return { ok: false, error: "Supplier order reference is too long (max 80 characters)." };
    }

    const { applyTransition } = await import("./orders.server");
    const result = applyTransition(
      token,
      "supplier_ordered",
      refRaw
        ? `Supplier purchase started manually in the console. Supplier order reference recorded: ${refRaw}. No order was placed by this app — there is no supplier API.`
        : "Supplier purchase started manually in the console. No supplier order reference recorded yet. No order was placed by this app — there is no supplier API.",
      refRaw ? { supplierOrderRef: refRaw } : {},
    );
    if (!result.ok) return { ok: false, error: describeAdminFailure(result) };
    return {
      ok: true,
      status: result.order.status,
      message: "Marked as supplier-ordered. The purchase itself is still a manual step.",
    };
  });

/**
 * "Markeer als verzonden" — supplier_ordered → shipped.
 *
 * The tracking number is free text typed by the operator. It is NOT looked up
 * at a carrier and it is NOT verified. Leaving it empty is allowed and is
 * recorded as "no tracking number recorded" — the customer page says the same.
 */
export const adminMarkShipped = createServerFn({ method: "POST" })
  .validator((input: { token: string; trackingNumber?: string }) => input)
  .handler(async ({ data }): Promise<AdminActionResult> => {
    const denied = await adminGate();
    if (denied) return { ok: false, error: denied };
    const token = cleanToken(data?.token);
    if (!TOKEN_RE.test(token)) return { ok: false, error: "Unknown order." };

    const raw = typeof data?.trackingNumber === "string" ? data.trackingNumber.trim() : "";
    if (raw.length > 0 && !TRACKING_RE.test(raw)) {
      return {
        ok: false,
        error:
          "That tracking number does not look right: use 3–60 characters, letters, digits, spaces, dashes, dots or slashes.",
      };
    }
    const trackingNumber = raw.length > 0 ? raw : null;

    const { applyTransition } = await import("./orders.server");
    const result = applyTransition(
      token,
      "shipped",
      trackingNumber
        ? `Marked as shipped in the console. Tracking number recorded by hand: ${trackingNumber} (typed by the operator, not read from a carrier).`
        : "Marked as shipped in the console. No tracking number recorded — no carrier supplied one.",
      { trackingNumber },
    );
    if (!result.ok) return { ok: false, error: describeAdminFailure(result) };
    return {
      ok: true,
      status: result.order.status,
      message: trackingNumber
        ? "Marked as shipped with the tracking number you entered."
        : "Marked as shipped. No tracking number recorded.",
    };
  });

/** "Markeer als geleverd" — shipped → delivered. */
export const adminMarkDelivered = createServerFn({ method: "POST" })
  .validator((input: { token: string }) => input)
  .handler(async ({ data }): Promise<AdminActionResult> => {
    const denied = await adminGate();
    if (denied) return { ok: false, error: denied };
    const token = cleanToken(data?.token);
    if (!TOKEN_RE.test(token)) return { ok: false, error: "Unknown order." };

    const { applyTransition } = await import("./orders.server");
    const result = applyTransition(
      token,
      "delivered",
      "Marked as delivered in the console by the operator. No carrier confirmation was received — there is no carrier integration.",
    );
    if (!result.ok) return { ok: false, error: describeAdminFailure(result) };
    return {
      ok: true,
      status: result.order.status,
      message: "Marked as delivered.",
    };
  });

/**
 * "Registreer retour" — shipped/delivered → returned, with a required reason.
 *
 * Writes the return request row (source `admin`, resolved immediately) and
 * moves the order to `returned`. When the order is already `return_requested`
 * (the customer asked for it), this just resolves that request.
 */
export const adminRegisterReturn = createServerFn({ method: "POST" })
  .validator((input: { token: string; reason: string; note?: string }) => input)
  .handler(async ({ data }): Promise<AdminActionResult> => {
    const denied = await adminGate();
    if (denied) return { ok: false, error: denied };
    const token = cleanToken(data?.token);
    if (!TOKEN_RE.test(token)) return { ok: false, error: "Unknown order." };
    if (!isReturnReason(data?.reason)) {
      return { ok: false, error: "Choose a return reason from the list." };
    }
    const reason = data.reason as ReturnReason;
    const noteRaw = typeof data?.note === "string" ? data.note.trim() : "";
    if (noteRaw.length > 500) return { ok: false, error: "The note is too long (max 500 characters)." };
    const note = noteRaw.length > 0 ? noteRaw : null;

    const { createReturnRequest, resolveReturn, getOrderStatus } = await import("./orders.server");
    const status = getOrderStatus(token);
    if (!status) return { ok: false, error: "This order does not exist (any more)." };

    const reasonLabel = reason;

    if (status === "shipped" || status === "delivered") {
      const created = createReturnRequest(
        token,
        reason,
        note,
        "admin",
        `Return registered in the console by the operator. Reason: ${reasonLabel}.${note ? ` Note: ${note}` : ""}`,
      );
      if (!created.ok) return { ok: false, error: describeAdminFailure(created) };
    }

    const resolved = resolveReturn(
      token,
      `Return resolved in the console: the order is recorded as returned.${note ? ` Note: ${note}` : ""} No refund was issued — there is no payment provider and no money was ever received.`,
    );
    if (!resolved.ok) return { ok: false, error: describeAdminFailure(resolved) };
    return {
      ok: true,
      status: resolved.order.status,
      message: "Return registered. No refund was issued: no money was ever received.",
    };
  });

/**
 * "Retour afronden" — return_requested → returned. Resolves the open request.
 */
export const adminResolveReturn = createServerFn({ method: "POST" })
  .validator((input: { token: string; note?: string }) => input)
  .handler(async ({ data }): Promise<AdminActionResult> => {
    const denied = await adminGate();
    if (denied) return { ok: false, error: denied };
    const token = cleanToken(data?.token);
    if (!TOKEN_RE.test(token)) return { ok: false, error: "Unknown order." };
    const noteRaw = typeof data?.note === "string" ? data.note.trim() : "";
    if (noteRaw.length > 500) return { ok: false, error: "The note is too long (max 500 characters)." };

    const { resolveReturn } = await import("./orders.server");
    const result = resolveReturn(
      token,
      `Return resolved in the console: the order is recorded as returned.${noteRaw ? ` Note: ${noteRaw}` : ""} No refund was issued — no money was ever received.`,
    );
    if (!result.ok) return { ok: false, error: describeAdminFailure(result) };
    return { ok: true, status: result.order.status, message: "Return resolved." };
  });

/** "Annuleren" — any open status → cancelled, with a reason. */
export const adminCancelOrder = createServerFn({ method: "POST" })
  .validator((input: { token: string; reason: string }) => input)
  .handler(async ({ data }): Promise<AdminActionResult> => {
    const denied = await adminGate();
    if (denied) return { ok: false, error: denied };
    const token = cleanToken(data?.token);
    if (!TOKEN_RE.test(token)) return { ok: false, error: "Unknown order." };
    const reason = typeof data?.reason === "string" ? data.reason.trim() : "";
    if (reason.length < 3) {
      return { ok: false, error: "Give a reason for cancelling (at least 3 characters)." };
    }
    if (reason.length > 300) return { ok: false, error: "The reason is too long (max 300 characters)." };

    const { applyTransition } = await import("./orders.server");
    const result = applyTransition(
      token,
      "cancelled",
      `Order cancelled in the console. Reason: ${reason}. No money was ever received, so there is nothing to refund.`,
    );
    if (!result.ok) return { ok: false, error: describeAdminFailure(result) };
    return { ok: true, status: result.order.status, message: "Order cancelled." };
  });

/**
 * "Reset to previous status" — one step back, so the whole journey can be
 * walked again. The step is itself an event in the log; values that belong to
 * the step being undone (tracking number, supplier reference) are cleared.
 */
export const adminResetStatus = createServerFn({ method: "POST" })
  .validator((input: { token: string }) => input)
  .handler(async ({ data }): Promise<AdminActionResult> => {
    const denied = await adminGate();
    if (denied) return { ok: false, error: denied };
    const token = cleanToken(data?.token);
    if (!TOKEN_RE.test(token)) return { ok: false, error: "Unknown order." };

    const { resetOrderStatus } = await import("./orders.server");
    const result = resetOrderStatus(
      token,
      "TEST STEP BACK: the previous status was restored so the journey can be walked again. Values recorded for the undone step (tracking number and/or supplier reference) were cleared.",
    );
    if (!result.ok) return { ok: false, error: describeAdminFailure(result) };
    return {
      ok: true,
      status: result.order.status,
      message: "One step back. The change is in the event log too.",
    };
  });

/** Record (or clear) the supplier's own order reference. Bookkeeping only. */
export const adminSetSupplierOrderRef = createServerFn({ method: "POST" })
  .validator((input: { token: string; ref: string }) => input)
  .handler(async ({ data }): Promise<AdminActionResult> => {
    const denied = await adminGate();
    if (denied) return { ok: false, error: denied };
    const token = cleanToken(data?.token);
    if (!TOKEN_RE.test(token)) return { ok: false, error: "Unknown order." };
    const ref = typeof data?.ref === "string" ? data.ref.trim() : "";
    if (ref.length > 80) {
      return { ok: false, error: "Supplier order reference is too long (max 80 characters)." };
    }

    const { getOrderStatus, setSupplierOrderRef, appendOrderEvent } = await import(
      "./orders.server"
    );
    const status = getOrderStatus(token);
    if (!status) return { ok: false, error: "This order does not exist (any more)." };
    if (status === "pending_payment" || status === "paid_test" || status === "cancelled") {
      return {
        ok: false,
        error: `A supplier order reference only makes sense after the purchase is started (this order is "${ORDER_STATUS_LABEL_EN[status]}").`,
      };
    }

    const stored = setSupplierOrderRef(token, ref.length > 0 ? ref : null);
    if (!stored) return { ok: false, error: "The order could not be updated." };
    appendOrderEvent(
      token,
      stored.status,
      stored.status,
      ref.length > 0
        ? `Supplier order reference recorded by the operator: ${ref}. Typed in by hand — no supplier API.`
        : "Supplier order reference cleared by the operator.",
    );
    return {
      ok: true,
      status: stored.status,
      message: ref.length > 0 ? "Supplier order reference saved." : "Supplier order reference cleared.",
    };
  });

/**
 * CUSTOMER action — the return form on /order/<token>.
 *
 * Creates a real `return_requests` row and moves the order to
 * `return_requested`, which the console then shows and resolves. Only possible
 * once the order is shipped or delivered: before that there is nothing to send
 * back, and the message says so in Dutch.
 */
export const requestReturn = createServerFn({ method: "POST" })
  .validator((input: { token: string; reason: string; note?: string }) => input)
  .handler(async ({ data }): Promise<{ ok: true; status: OrderStatus } | { ok: false; error: string }> => {
    const token = cleanToken(data?.token);
    if (!TOKEN_RE.test(token)) return { ok: false, error: "Deze bestelling bestaat niet (meer)." };
    if (!isReturnReason(data?.reason)) {
      return { ok: false, error: "Kies een reden voor je retour." };
    }
    const reason = data.reason as ReturnReason;
    const noteRaw = typeof data?.note === "string" ? data.note.trim() : "";
    if (noteRaw.length > 500) {
      return { ok: false, error: "Je toelichting is te lang (maximaal 500 tekens)." };
    }

    const { createReturnRequest, getOrderByToken } = await import("./orders.server");
    const existing = getOrderByToken(token);
    if (!existing) return { ok: false, error: "Deze bestelling bestaat niet (meer)." };

    const created = createReturnRequest(
      token,
      reason,
      noteRaw.length > 0 ? noteRaw : null,
      "customer",
      `Retouraanvraag van de klant via de orderpagina. Reden: ${reason}.${noteRaw ? ` Toelichting: ${noteRaw}` : ""} Er is nog niets terugbetaald en er is geen geld ontvangen.`,
    );
    if (!created.ok) {
      if (created.code === "not_found") {
        return { ok: false, error: "Deze bestelling bestaat niet (meer)." };
      }
      return {
        ok: false,
        error: `Je kunt nu geen retour aanmelden: de bestelling staat op “${ORDER_STATUS_LABEL_NL[created.from]}”. Retour aanmelden kan zodra de bestelling verzonden of bezorgd is.`,
      };
    }
    return { ok: true, status: created.order.status };
  });

/** The six launch SKUs, for the console's "what could be ordered" reference. */
export const launchSkuCount = LAUNCH_PRODUCTS.length;
