import { Link, createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import { AppShell } from "~/components/AppShell";
import { CopyButton } from "~/components/CopyButton";
import { Card, TableShell, Td, Th } from "~/components/ui";
import {
  ALLOWED_TRANSITIONS,
  ORDER_STATUS_LABEL_EN,
  RETURN_REASONS,
  buildPurchaseSheet,
  formatAddress,
  formatCents,
  formatDeliveryBlock,
  formatUsdCents,
  hasShipped,
  returnReasonLabelEn,
  type OrderStatus as RealOrderStatus,
  type OrderWithDetails,
} from "~/lib/order-types";
import {
  adminCancelOrder,
  adminMarkDelivered,
  adminMarkShipped,
  adminRegisterReturn,
  adminResetStatus,
  adminResolveReturn,
  adminSetSupplierOrderRef,
  adminStartSupplierPurchase,
  getOrder,
  type AdminActionResult,
} from "~/lib/orders";
import { buildShippingEmail, shippingEmailAsText } from "~/lib/shipping-email";

/**
 * One real order from SQLite — the operator's work surface for the second half
 * of the journey: buying from the supplier by hand, marking it shipped,
 * marking it delivered, and registering a return.
 *
 * Every button below performs a REAL write: one row update plus one appended
 * `order_events` row, in a single transaction, with the transition checked
 * server-side. None of them contacts a supplier, a carrier or a mail server.
 */
export const Route = createFileRoute("/admin/orders/$id")({
  head: () => ({
    meta: [
      { title: "Order — DropAI admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ params }): Promise<OrderWithDetails> => {
    const order = await getOrder({ data: { token: params.id } });
    if (!order) throw notFound();
    return order;
  },
  component: AdminOrderDetail,
});

const TONE: Record<RealOrderStatus, string> = {
  pending_payment: "border-warn/40 bg-warn/10 text-warn",
  paid_test: "border-accent/40 bg-accent/15 text-accent-soft",
  supplier_ordered: "border-accent/30 bg-accent/10 text-accent-soft",
  shipped: "border-good/30 bg-good/10 text-good",
  delivered: "border-good/40 bg-good/15 text-good",
  return_requested: "border-warn/40 bg-warn/10 text-warn",
  returned: "border-bad/30 bg-bad/10 text-bad",
  cancelled: "border-bad/30 bg-bad/10 text-bad",
};

function AdminOrderDetail() {
  const { order, items, events, returnRequests } = Route.useLoaderData();
  const { id } = Route.useParams();
  const router = useRouter();

  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function run(key: string, action: () => Promise<AdminActionResult>) {
    if (busy) return;
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      const result = await action();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNotice(result.message);
      await router.invalidate();
    } catch {
      setError("The action could not be saved. Nothing was written — try again.");
    } finally {
      setBusy(null);
    }
  }

  const allowed = ALLOWED_TRANSITIONS[order.status] ?? [];
  const purchaseSheet = buildPurchaseSheet(items);
  const supplierCostTotalUsdCents = purchaseSheet.totalCostUsdCents;
  const revenueCents = order.subtotalCents;
  const showPurchasePanel = order.status === "paid_test" || order.status === "supplier_ordered";
  const shippedEvent = events.find((event) => event.toStatus === "shipped");
  const openReturn = returnRequests.find((request) => request.state === "requested");

  return (
    <AppShell
      title={order.orderNumber}
      subtitle={`Real order from data/orders.sqlite · created ${new Date(order.createdAt).toLocaleString("en-GB")}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={[
            "inline-flex rounded-md border px-2.5 py-1 text-[12px] font-medium",
            TONE[order.status],
          ].join(" ")}
        >
          {ORDER_STATUS_LABEL_EN[order.status]}
        </span>
        <span className="rounded-md border border-warn/40 bg-warn/10 px-2.5 py-1 text-[12px] font-medium text-warn">
          Payment simulated — no money received
        </span>
        {openReturn ? (
          <span className="rounded-md border border-warn/40 bg-warn/10 px-2.5 py-1 text-[12px] font-medium text-warn">
            Open return request #{openReturn.id}
          </span>
        ) : null}
        <Link
          to="/admin/orders"
          className="ml-auto text-[12px] text-muted hover:text-ink hover:underline"
        >
          ← All orders
        </Link>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-bad/40 bg-bad/[0.10] px-4 py-3 text-[13px] leading-relaxed text-bad"
        >
          <strong className="font-semibold">Rejected:</strong> {error}
        </p>
      ) : null}
      {notice ? (
        <p
          role="status"
          className="mt-4 rounded-xl border border-good/40 bg-good/[0.10] px-4 py-3 text-[13px] leading-relaxed text-good"
        >
          {notice}
        </p>
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="space-y-4">
          {/* ---------------------------------------------------------- *
           * Actions
           * ---------------------------------------------------------- */}
          <Card className="border-accent/25">
            <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
              <h2 className="text-sm font-semibold text-ink">Order actions</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                Each action writes the status to SQLite and appends one row to{" "}
                <code className="text-faint">order_events</code>, in one transaction. Illegal moves
                are rejected by the server, not hidden by the UI.
              </p>
            </div>
            <div className="space-y-4 px-4 py-4 sm:px-5">
              <ActionRow
                title="Start supplier purchase"
                state={order.status}
                target="supplier_ordered"
                allowed={allowed}
                hint="Records that you started the manual purchase. It does NOT place an order anywhere — there is no supplier API."
              >
                <SupplierRefInput
                  token={id}
                  busy={busy}
                  initial={order.supplierOrderRef ?? ""}
                  onRun={run}
                />
                <button
                  type="button"
                  disabled={busy !== null || !allowed.includes("supplier_ordered")}
                  onClick={() =>
                    run("supplier", () =>
                      adminStartSupplierPurchase({
                        data: { token: id, supplierOrderRef: order.supplierOrderRef ?? "" },
                      }),
                    )
                  }
                  className="rounded-lg bg-accent px-3 py-1.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {busy === "supplier" ? "Saving…" : "Inkoop starten bij leverancier"}
                </button>
              </ActionRow>

              <ActionRow
                title="Mark shipped"
                state={order.status}
                target="shipped"
                allowed={allowed}
                hint="The tracking number is free text you type in. Nothing is looked up at a carrier."
              >
                <ShippingInput token={id} busy={busy} onRun={run} />
              </ActionRow>

              <ActionRow
                title="Mark delivered"
                state={order.status}
                target="delivered"
                allowed={allowed}
                hint="No carrier confirmation exists — this records your own observation."
              >
                <button
                  type="button"
                  disabled={busy !== null || !allowed.includes("delivered")}
                  onClick={() => run("delivered", () => adminMarkDelivered({ data: { token: id } }))}
                  className="rounded-lg bg-accent px-3 py-1.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {busy === "delivered" ? "Saving…" : "Markeer als geleverd"}
                </button>
              </ActionRow>

              <ActionRow
                title="Register return"
                state={order.status}
                target="returned"
                allowed={allowed}
                hint="A reason is required. The return request row is written and the order goes to “returned”. No refund is issued — no money was ever received."
              >
                <ReturnInput token={id} busy={busy} mode="admin" onRun={run} />
              </ActionRow>

              {openReturn ? (
                <ActionRow
                  title="Resolve open return"
                  state={order.status}
                  target="returned"
                  allowed={allowed}
                  hint={`Customer requested a return on ${new Date(openReturn.createdAt).toLocaleString("en-GB")} — reason: ${returnReasonLabelEn(openReturn.reason)}.`}
                >
                  <button
                    type="button"
                    disabled={busy !== null || !allowed.includes("returned")}
                    onClick={() =>
                      run("resolve", () => adminResolveReturn({ data: { token: id } }))
                    }
                    className="rounded-lg bg-accent px-3 py-1.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {busy === "resolve" ? "Saving…" : "Retour afronden (→ returned)"}
                  </button>
                </ActionRow>
              ) : null}

              <ActionRow
                title="Cancel order"
                state={order.status}
                target="cancelled"
                allowed={allowed}
                hint="A reason is required. Nothing is refunded: no money was ever received."
              >
                <CancelInput token={id} busy={busy} onRun={run} />
              </ActionRow>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-3">
                <div>
                  <p className="text-[12px] font-semibold text-ink">Reset to previous status</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-faint">
                    Test affordance: one step back, so the journey can be walked again. The step
                    back is itself in the event log, and the tracking number / supplier reference of
                    the undone step are cleared.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => run("reset", () => adminResetStatus({ data: { token: id } }))}
                  className="rounded-lg border border-line bg-white/[0.03] px-3 py-1.5 text-[12px] font-medium text-muted transition-colors hover:border-warn/40 hover:text-warn disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {busy === "reset" ? "Saving…" : "← Reset one step"}
                </button>
              </div>

              <p className="rounded-lg border border-line-soft bg-canvas/50 px-3 py-2 text-[11px] leading-relaxed text-faint">
                Nothing on this page sends an e-mail, contacts a supplier or contacts a carrier. The
                status column in <code>data/orders.sqlite</code> is the single source of truth; the
                customer page at <code>/order/{order.id}</code> reads exactly this row.
              </p>
            </div>
          </Card>

          {/* ---------------------------------------------------------- *
           * Supplier purchase panel — the manual work surface
           * ---------------------------------------------------------- */}
          {showPurchasePanel ? (
            <Card className="border-warn/30">
              <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold text-ink">Inkopen bij leverancier</h2>
                  <span className="rounded-md border border-warn/40 bg-warn/10 px-2 py-0.5 text-[10px] font-bold tracking-[0.1em] text-warn uppercase">
                    Manual workflow · no supplier API
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  You place this purchase yourself at the supplier&apos;s website. This panel gives
                  you the lines, the cost and the address to paste in, and stores the supplier&apos;s
                  order reference back on our order.
                </p>
              </div>

              <TableShell>
                <thead>
                  <tr>
                    <Th>Product</Th>
                    <Th>SKU</Th>
                    <Th align="right">Qty</Th>
                    <Th className="hidden sm:table-cell">Supplier</Th>
                    <Th align="right">Unit cost</Th>
                    <Th align="right">Line cost</Th>
                  </tr>
                </thead>
                <tbody>
                  {purchaseSheet.lines.map((line) => (
                    <tr key={line.sku}>
                      <Td>
                        <span className="text-[13px] text-ink">{line.productName}</span>
                      </Td>
                      <Td>
                        <span className="text-[11px] text-faint">{line.sku}</span>
                      </Td>
                      <Td align="right">
                        <span className="text-[13px] text-muted tnum">{line.qty}</span>
                      </Td>
                      <Td className="hidden sm:table-cell">
                        <span className="text-[12px] text-muted">{line.supplierName}</span>
                      </Td>
                      <Td align="right">
                        <span className="text-[12px] text-muted tnum">
                          {formatUsdCents(line.unitCostUsdCents)}
                        </span>
                      </Td>
                      <Td align="right">
                        <span className="text-[13px] text-ink tnum">
                          {formatUsdCents(line.lineCostUsdCents)}
                        </span>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </TableShell>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft px-4 py-3 sm:px-5">
                <span className="text-[11px] text-faint">
                  Total purchase cost (unverified): {purchaseSheet.lines.length} line
                  {purchaseSheet.lines.length === 1 ? "" : "s"}
                </span>
                <span className="text-[13px] font-semibold text-ink tnum">
                  {formatUsdCents(purchaseSheet.totalCostUsdCents)}
                </span>
              </div>

              <div className="space-y-4 px-4 py-4 sm:px-5">
                {/* The honesty block — this is not a fulfilment agreement */}
                <div className="rounded-xl border border-warn/30 bg-warn/[0.07] px-3.5 py-3">
                  <p className="text-[12px] font-semibold text-warn">
                    Supplier: {items[0]?.supplierName ?? "AliExpress (niet bevestigd)"} — a research
                    source, not a fulfilment agreement.
                  </p>
                  <ul className="mt-2 space-y-1 text-[12px] leading-relaxed text-warn/90">
                    <li>
                      • Every price is the cheapest-variant &ldquo;from&rdquo; price seen on a public
                      listing under a <strong>US</strong> ship-to address. It is a floor, not a
                      quote.
                    </li>
                    <li>
                      • Every cost on this order is unverified (<code>cost_verified = 0</code>). No
                      supplier has quoted this variant for a Dutch address.
                    </li>
                    <li>
                      • No EU warehouse, EU delivery time or EU shipping fee has been confirmed. The
                      supplier may refuse the address, quote a different price, or not ship at all.
                    </li>
                  </ul>
                </div>

                {/* Address block */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[12px] font-semibold text-ink">
                      Delivery address for the supplier&apos;s checkout
                    </p>
                    <CopyButton text={formatDeliveryBlock(order)} label="Copy address" copiedLabel="Address copied" />
                  </div>
                  <pre className="mt-2 overflow-x-auto rounded-lg border border-line-soft bg-canvas/70 px-3 py-2.5 font-mono text-[12px] leading-relaxed whitespace-pre-wrap text-ink">
{formatDeliveryBlock(order)}
                  </pre>
                  <p className="mt-1.5 text-[11px] text-faint">
                    Paste this as-is. The country is spelled in English because supplier forms list
                    it that way.
                  </p>
                </div>

                {/* Manual checklist */}
                <ManualChecklist hasRef={Boolean(order.supplierOrderRef)} />

                {/* Supplier order reference */}
                <div>
                  <label
                    htmlFor="supplier-ref"
                    className="text-[12px] font-semibold text-ink"
                  >
                    Supplier order reference
                  </label>
                  <p className="mt-0.5 text-[11px] text-faint">
                    After paying at the supplier, copy their order id here. It is stored on this
                    order and shown in the event log. Typed in by hand — nothing is fetched.
                  </p>
                  <SupplierRefForm token={id} busy={busy} initial={order.supplierOrderRef ?? ""} onRun={run} />
                </div>
              </div>
            </Card>
          ) : null}

          {/* ---------------------------------------------------------- *
           * Shipping e-mail PREVIEW — never sent
           * ---------------------------------------------------------- */}
          {hasShipped(order.status) ? (
            <ShippingEmailPanel
              order={order}
              items={items}
              shippedAt={shippedEvent?.at ?? null}
            />
          ) : null}

          {/* ---------------------------------------------------------- *
           * Return requests
           * ---------------------------------------------------------- */}
          {returnRequests.length > 0 ? (
            <Card>
              <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
                <h2 className="text-sm font-semibold text-ink">Return requests</h2>
                <p className="mt-0.5 text-xs text-muted">
                  Rows in <code className="text-faint">return_requests</code>, linked to this order.
                </p>
              </div>
              <ol className="divide-y divide-line-soft">
                {returnRequests.map((request) => (
                  <li key={request.id} className="px-4 py-3 sm:px-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-medium text-ink">
                        #{request.id} · {returnReasonLabelEn(request.reason)}
                      </span>
                      <span
                        className={[
                          "rounded border px-1.5 py-0.5 text-[10px] font-medium",
                          request.state === "requested"
                            ? "border-warn/40 bg-warn/10 text-warn"
                            : request.state === "approved"
                              ? "border-good/40 bg-good/10 text-good"
                              : "border-line bg-white/[0.03] text-faint",
                        ].join(" ")}
                      >
                        {request.state}
                      </span>
                      <span className="rounded border border-line bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-faint">
                        {request.source === "customer" ? "customer form" : "console"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-faint tnum">
                      {new Date(request.createdAt).toLocaleString("en-GB")}
                      {request.resolvedAt
                        ? ` · resolved ${new Date(request.resolvedAt).toLocaleString("en-GB")}`
                        : ""}
                    </p>
                    {request.note ? (
                      <p className="mt-1 text-[12px] leading-relaxed text-muted">{request.note}</p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </Card>
          ) : null}

          {/* ---------------------------------------------------------- *
           * Line items
           * ---------------------------------------------------------- */}
          <Card>
            <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
              <h2 className="text-sm font-semibold text-ink">Line items</h2>
              <p className="mt-0.5 text-xs text-muted">
                Supplier cost is the unverified &ldquo;from&rdquo; price seen on the public listing —
                not a quote.
              </p>
            </div>
            <TableShell>
              <thead>
                <tr>
                  <Th>Product</Th>
                  <Th align="right">Qty</Th>
                  <Th align="right">Unit</Th>
                  <Th align="right">Line</Th>
                  <Th className="hidden sm:table-cell">Supplier</Th>
                  <Th align="right" className="hidden sm:table-cell">
                    Supplier cost
                  </Th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.sku}>
                    <Td>
                      <p className="text-[13px] text-ink">{item.productName}</p>
                      <p className="mt-0.5 text-[11px] text-faint">{item.sku}</p>
                    </Td>
                    <Td align="right">
                      <span className="text-[13px] text-muted tnum">{item.qty}</span>
                    </Td>
                    <Td align="right">
                      <span className="text-[13px] text-muted tnum">
                        {formatCents(item.unitPriceCents)}
                      </span>
                    </Td>
                    <Td align="right">
                      <span className="text-[13px] text-ink tnum">
                        {formatCents(item.unitPriceCents * item.qty)}
                      </span>
                    </Td>
                    <Td className="hidden sm:table-cell">
                      <span className="text-[12px] text-muted">{item.supplierName}</span>
                      <span
                        className={[
                          "ml-1.5 inline-flex rounded border px-1.5 py-0.5 text-[10px] font-medium",
                          item.costVerified
                            ? "border-good/40 bg-good/10 text-good"
                            : "border-warn/40 bg-warn/10 text-warn",
                        ].join(" ")}
                      >
                        {item.costVerified ? "verified" : "unverified"}
                      </span>
                    </Td>
                    <Td align="right" className="hidden sm:table-cell">
                      <span className="text-[13px] text-muted tnum">
                        {formatUsdCents(item.supplierCostUsdCents * item.qty)}
                      </span>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft px-4 py-3 text-[11px] text-faint sm:px-5">
              <span>
                Supplier cost total {formatUsdCents(supplierCostTotalUsdCents)} (unverified) · revenue{" "}
                {formatCents(revenueCents)}
              </span>
              <span>
                {order.supplierOrderRef
                  ? `Supplier order ref: ${order.supplierOrderRef}`
                  : "No supplier order reference recorded."}
              </span>
            </div>
          </Card>

          {/* ---------------------------------------------------------- *
           * Event log
           * ---------------------------------------------------------- */}
          <Card>
            <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
              <h2 className="text-sm font-semibold text-ink">Event log</h2>
              <p className="mt-0.5 text-xs text-muted">
                Append-only: every status change writes one row.
              </p>
            </div>
            <ol className="divide-y divide-line-soft">
              {events.map((event, index) => (
                <li key={`${event.at}-${index}`} className="flex gap-3 px-4 py-3 sm:px-5">
                  <span
                    aria-hidden="true"
                    className="mt-[6px] h-2 w-2 shrink-0 rounded-full bg-accent"
                  />
                  <div>
                    <p className="text-[13px] text-ink">
                      {event.fromStatus && event.fromStatus !== event.toStatus
                        ? `${ORDER_STATUS_LABEL_EN[event.fromStatus]} → ${ORDER_STATUS_LABEL_EN[event.toStatus]}`
                        : ORDER_STATUS_LABEL_EN[event.toStatus]}
                    </p>
                    <p className="text-[11px] text-faint tnum">
                      {new Date(event.at).toLocaleString("en-GB")}
                    </p>
                    {event.note ? (
                      <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{event.note}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
              <h2 className="text-sm font-semibold text-ink">Totals</h2>
            </div>
            <dl className="space-y-2 px-4 py-3.5 text-[13px] sm:px-5">
              <Row label="Subtotal" value={formatCents(order.subtotalCents)} />
              <Row label="Shipping (provisional)" value={formatCents(order.shippingCents)} />
              <Row label="VAT 21% (included)" value={formatCents(order.vatCents)} />
              <div className="flex items-center justify-between border-t border-line-soft pt-2">
                <dt className="font-semibold text-ink">Total</dt>
                <dd className="font-semibold text-ink tnum">{formatCents(order.totalCents)}</dd>
              </div>
              <p className="pt-1 text-[11px] leading-relaxed text-faint">
                Stored as integer cents. Nothing was charged — this is the amount a real payment
                would have been.
              </p>
            </dl>
          </Card>

          <Card>
            <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
              <h2 className="text-sm font-semibold text-ink">Fulfilment</h2>
            </div>
            <div className="space-y-3 px-4 py-3.5 text-[12px] sm:px-5">
              <div>
                <p className="text-faint">Supplier order reference</p>
                <p className="break-all text-ink">
                  {order.supplierOrderRef ?? "— none recorded —"}
                </p>
              </div>
              <div>
                <p className="text-faint">Tracking number</p>
                <p className="break-all text-ink">
                  {order.trackingNumber ?? "— none recorded —"}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-faint">
                  Free text typed by the operator. Not read from a carrier API and not verified.
                </p>
              </div>
              <div>
                <p className="text-faint">Carrier</p>
                <p className="text-ink">— no carrier connected —</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
              <h2 className="text-sm font-semibold text-ink">Customer</h2>
            </div>
            <div className="px-4 py-3.5 text-[13px] leading-relaxed sm:px-5">
              <p className="text-ink">
                {order.firstName} {order.lastName}
              </p>
              <p className="mt-1 break-all text-muted">{order.email}</p>
              {order.phone ? <p className="text-muted">{order.phone}</p> : null}
              <p className="mt-3 text-muted">{formatAddress(order)}</p>
              <p className="mt-2 text-[11px] text-faint">
                No e-mail has been sent to this address. The shipping confirmation below is a
                preview only.
              </p>
            </div>
          </Card>

          <Card>
            <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
              <h2 className="text-sm font-semibold text-ink">Identifiers</h2>
            </div>
            <div className="px-4 py-3.5 text-[12px] sm:px-5">
              <p className="text-faint">Order number</p>
              <p className="text-ink tnum">{order.orderNumber}</p>
              <p className="mt-2 text-faint">Token (opaque, public URL)</p>
              <p className="break-all text-ink">{order.id}</p>
              <Link
                to="/order/$token"
                params={{ token: order.id }}
                className="mt-3 inline-flex text-[12px] text-accent-soft hover:underline"
              >
                Open the customer view →
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

/* ------------------------------------------------------------------ *
 * Action building blocks
 * ------------------------------------------------------------------ */

function ActionRow({
  title,
  state,
  target,
  allowed,
  hint,
  children,
}: {
  title: string;
  state: RealOrderStatus;
  target: RealOrderStatus;
  allowed: readonly RealOrderStatus[];
  hint: string;
  children: ReactNode;
}) {
  const permitted = allowed.includes(target);
  return (
    <div
      className={[
        "rounded-xl border px-3.5 py-3",
        permitted ? "border-line-soft bg-white/[0.02]" : "border-line-soft/60 bg-transparent",
      ].join(" ")}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className={["text-[12px] font-semibold", permitted ? "text-ink" : "text-faint"].join(" ")}>
          {title}
        </p>
        <span className="text-[10px] tracking-wide text-faint uppercase">
          {ORDER_STATUS_LABEL_EN[state]} → {ORDER_STATUS_LABEL_EN[target]}
          {permitted ? "" : " · not allowed now"}
        </span>
      </div>
      <p className="mt-0.5 text-[11px] leading-relaxed text-faint">{hint}</p>
      <div className="mt-2 flex flex-wrap items-end gap-2">{children}</div>
    </div>
  );
}

function SupplierRefInput({
  token,
  busy,
  initial,
  onRun,
}: {
  token: string;
  busy: string | null;
  initial: string;
  onRun: (key: string, action: () => Promise<AdminActionResult>) => Promise<void>;
}) {
  const [value, setValue] = useState(initial);
  return (
    <input
      type="text"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      placeholder="Supplier order reference (optional)"
      aria-label="Supplier order reference"
      className="min-w-[220px] flex-1 rounded-lg border border-line bg-canvas/70 px-2.5 py-1.5 text-[12px] text-ink placeholder:text-faint focus:border-accent/60 focus:outline-none"
      disabled={busy !== null}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          void onRun("supplier", () =>
            adminStartSupplierPurchase({ data: { token, supplierOrderRef: value } }),
          );
        }
      }}
    />
  );
}

function SupplierRefForm({
  token,
  busy,
  initial,
  onRun,
}: {
  token: string;
  busy: string | null;
  initial: string;
  onRun: (key: string, action: () => Promise<AdminActionResult>) => Promise<void>;
}) {
  const [value, setValue] = useState(initial);
  return (
    <form
      className="mt-2 flex flex-wrap items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        void onRun("ref", () => adminSetSupplierOrderRef({ data: { token, ref: value } }));
      }}
    >
      <input
        id="supplier-ref"
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="e.g. 8192000123456789"
        className="min-w-[220px] flex-1 rounded-lg border border-line bg-canvas/70 px-2.5 py-1.5 text-[12px] text-ink placeholder:text-faint focus:border-accent/60 focus:outline-none"
        disabled={busy !== null}
      />
      <button
        type="submit"
        disabled={busy !== null}
        className="rounded-lg border border-line bg-white/[0.04] px-3 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-accent/50 hover:text-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy === "ref" ? "Saving…" : "Save reference"}
      </button>
    </form>
  );
}

function ShippingInput({
  token,
  busy,
  onRun,
}: {
  token: string;
  busy: string | null;
  onRun: (key: string, action: () => Promise<AdminActionResult>) => Promise<void>;
}) {
  const [tracking, setTracking] = useState("");
  return (
    <>
      <input
        type="text"
        value={tracking}
        onChange={(event) => setTracking(event.target.value)}
        placeholder="Tracking number (optional — leave empty if none)"
        aria-label="Tracking number"
        className="min-w-[240px] flex-1 rounded-lg border border-line bg-canvas/70 px-2.5 py-1.5 text-[12px] text-ink placeholder:text-faint focus:border-accent/60 focus:outline-none"
        disabled={busy !== null}
      />
      <button
        type="button"
        disabled={busy !== null}
        onClick={() =>
          void onRun("shipped", () =>
            adminMarkShipped({ data: { token, trackingNumber: tracking } }),
          )
        }
        className="rounded-lg bg-accent px-3 py-1.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy === "shipped" ? "Saving…" : "Markeer als verzonden"}
      </button>
    </>
  );
}

/* (the action runner lives in AdminOrderDetail as `run`) */

function ReturnInput({
  token,
  busy,
  mode,
  onRun,
}: {
  token: string;
  busy: string | null;
  mode: "admin";
  onRun: (key: string, action: () => Promise<AdminActionResult>) => Promise<void>;
}) {
  const [reason, setReason] = useState<string>("");
  const [note, setNote] = useState("");
  return (
    <form
      className="w-full space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        void onRun("return", () =>
          adminRegisterReturn({ data: { token, reason, note } }),
        );
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          aria-label="Return reason"
          className="rounded-lg border border-line bg-canvas/70 px-2.5 py-1.5 text-[12px] text-ink focus:border-accent/60 focus:outline-none"
          disabled={busy !== null}
        >
          <option value="">Choose a reason…</option>
          {RETURN_REASONS.map((entry) => (
            <option key={entry.key} value={entry.key}>
              {entry.labelEn}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Note (optional)"
          aria-label="Return note"
          className="min-w-[180px] flex-1 rounded-lg border border-line bg-canvas/70 px-2.5 py-1.5 text-[12px] text-ink placeholder:text-faint focus:border-accent/60 focus:outline-none"
          disabled={busy !== null}
        />
        <button
          type="submit"
          disabled={busy !== null || reason === ""}
          className="rounded-lg border border-bad/40 bg-bad/10 px-3 py-1.5 text-[12px] font-semibold text-bad transition-colors hover:bg-bad/15 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy === "return" ? "Saving…" : mode === "admin" ? "Registreer retour" : "Submit"}
        </button>
      </div>
    </form>
  );
}

function CancelInput({
  token,
  busy,
  onRun,
}: {
  token: string;
  busy: string | null;
  onRun: (key: string, action: () => Promise<AdminActionResult>) => Promise<void>;
}) {
  const [reason, setReason] = useState("");
  return (
    <form
      className="flex w-full flex-wrap items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        void onRun("cancel", () => adminCancelOrder({ data: { token, reason } }));
      }}
    >
      <input
        type="text"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder="Reason for cancelling (required)"
        aria-label="Cancellation reason"
        className="min-w-[220px] flex-1 rounded-lg border border-line bg-canvas/70 px-2.5 py-1.5 text-[12px] text-ink placeholder:text-faint focus:border-accent/60 focus:outline-none"
        disabled={busy !== null}
      />
      <button
        type="submit"
        disabled={busy !== null || reason.trim().length < 3}
        className="rounded-lg border border-bad/40 bg-bad/10 px-3 py-1.5 text-[12px] font-semibold text-bad transition-colors hover:bg-bad/15 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy === "cancel" ? "Saving…" : "Annuleren"}
      </button>
    </form>
  );
}

function ManualChecklist({ hasRef }: { hasRef: boolean }) {
  const [ticked, setTicked] = useState<Record<string, boolean>>({});
  const steps = [
    {
      key: "open",
      label: "Open the product at the supplier's website (the listing the cost came from).",
    },
    {
      key: "order",
      label: "Add the line(s) above and set the delivery address to the block on this page.",
    },
    {
      key: "pay",
      label: "Pay at the supplier. The amount will differ from the listed cost — it is unverified.",
    },
    {
      key: "ref",
      label: "Copy the supplier's order id into “Supplier order reference” below.",
    },
  ];
  return (
    <div className="rounded-xl border border-line-soft bg-canvas/50 px-3.5 py-3">
      <p className="text-[12px] font-semibold text-ink">What you do by hand</p>
      <p className="mt-0.5 text-[11px] text-faint">
        Nothing here is automated. These ticks are a scratchpad for this browser session and are not
        saved.
      </p>
      <ul className="mt-2 space-y-1.5">
        {steps.map((step) => (
          <li key={step.key}>
            <label className="flex cursor-pointer items-start gap-2 text-[12px] leading-relaxed text-muted">
              <input
                type="checkbox"
                checked={Boolean(ticked[step.key]) || (step.key === "ref" && hasRef)}
                onChange={(event) =>
                  setTicked((current) => ({ ...current, [step.key]: event.target.checked }))
                }
                className="mt-[2px] h-3.5 w-3.5 shrink-0 accent-[color:var(--color-accent,#6366f1)]"
              />
              <span>{step.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Shipping e-mail preview — a preview, never a send
 * ------------------------------------------------------------------ */

function ShippingEmailPanel({
  order,
  items,
  shippedAt,
}: {
  order: OrderWithDetails["order"];
  items: OrderWithDetails["items"];
  shippedAt: string | null;
}) {
  // The link inside the e-mail needs an origin. On the server there is no
  // window, so the first render shows the path and hydration fills in the host.
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);

  const preview = buildShippingEmail({
    order,
    items,
    shippedAt,
    orderUrl: `${origin}/order/${order.id}`,
  });
  const asText = shippingEmailAsText(preview);

  return (
    <Card className="border-line-soft">
      <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold text-ink">Shipping confirmation e-mail</h2>
          <span className="rounded-md border border-bad/40 bg-bad/10 px-2 py-0.5 text-[10px] font-bold tracking-[0.1em] text-bad uppercase">
            Not sent
          </span>
          <CopyButton text={asText} label="Copy e-mail text" copiedLabel="E-mail copied" className="ml-auto" />
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          This is what the customer <em>would</em> receive. It was NOT sent: no e-mail provider is
          connected to this shop, no SMTP credentials exist and nothing left this server. To:{" "}
          <span className="break-all text-faint">{order.email}</span>
        </p>
      </div>
      <div className="px-4 py-4 sm:px-5">
        <div className="rounded-xl border border-dashed border-line-soft bg-canvas/40 p-3.5">
          <p className="text-[10px] font-bold tracking-[0.12em] text-faint uppercase">
            Preview · not delivered
          </p>
          <p className="mt-2 text-[12px] text-faint">Subject</p>
          <p className="text-[13px] font-semibold text-ink">{preview.subject}</p>
          <pre className="mt-3 overflow-x-auto border-t border-line-soft pt-3 font-mono text-[12px] leading-relaxed whitespace-pre-wrap text-muted">
{preview.body}
          </pre>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-faint">
          No delivery date and no delivery window appear in this e-mail, because no carrier has
          quoted one. If no tracking number was recorded when the order was marked shipped, the
          e-mail says so instead of inventing one.
        </p>
      </div>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink tnum">{value}</dd>
    </div>
  );
}
