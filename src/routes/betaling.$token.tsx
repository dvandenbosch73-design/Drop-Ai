import { Link, createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { ShopShell } from "~/components/ShopShell";
import { formatCents, type OrderWithDetails } from "~/lib/order-types";
import { failTestPayment, getOrder, payTestOrder } from "~/lib/orders";

/**
 * Payment step — SIMULATED.
 *
 * ============================================================================
 * THIS ROUTE IS THE STRIPE SWAP POINT.
 *
 * Everything about taking money lives here and in `payTestOrder` /
 * `failTestPayment` in src/lib/orders.ts. To go live with real payments:
 *   1. replace the two buttons below with a redirect to a Stripe Checkout
 *      Session created by a new server function,
 *   2. add a webhook route that calls `updateOrderStatus(token, "paid", …)`,
 *   3. delete `payTestOrder` and `failTestPayment`.
 * The order table, the event log, the confirmation page and the console need
 * no change: they only care that the status moved to `paid_test`/`paid`.
 * Until that swap happens, no money can move from this page — by construction,
 * because there is no payment provider call anywhere in this codebase.
 * ============================================================================
 */
export const Route = createFileRoute("/betaling/$token")({
  head: () => ({
    meta: [
      { title: "Betaling (simulatie) — DropAI" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ params }): Promise<OrderWithDetails> => {
    const order = await getOrder({ data: { token: params.token } });
    if (!order) throw notFound();
    return order;
  },
  component: PaymentPage,
});

function PaymentPage() {
  const initial = Route.useLoaderData();
  const { token } = Route.useParams();
  const router = useRouter();

  const [pending, setPending] = useState<null | "pay" | "fail">(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const order = initial.order;
  const alreadyHandled = order.status !== "pending_payment";

  async function handlePay() {
    if (pending) return;
    setPending("pay");
    setError(null);
    try {
      const result = await payTestOrder({ data: { token } });
      if (!result.ok) {
        setError(result.error);
        setPending(null);
        return;
      }
      await router.navigate({ to: "/order/$token", params: { token } });
    } catch {
      setError("De testbetaling kon niet worden vastgelegd. Probeer het nog eens.");
      setPending(null);
    }
  }

  async function handleFail() {
    if (pending) return;
    setPending("fail");
    setError(null);
    try {
      const result = await failTestPayment({ data: { token } });
      if (!result.ok) {
        setError(result.error);
        setPending(null);
        return;
      }
      setFailure(
        "De testbetaling is mislukt. Er is niets afgeschreven en de bestelling staat nog op 'wacht op betaling'.",
      );
      await router.invalidate();
    } catch {
      setError("De mislukte betaling kon niet worden vastgelegd. Probeer het nog eens.");
    } finally {
      setPending(null);
    }
  }

  return (
    <ShopShell>
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        {/* The sentence that must never be missed. */}
        <div
          role="alert"
          className="rounded-2xl border-2 border-warn/50 bg-warn/[0.12] p-5 sm:p-6"
        >
          <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-warn uppercase">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-warn" />
            Simulatie
          </p>
          <p className="mt-2 text-[15px] font-semibold leading-relaxed text-warn sm:text-base">
            Dit is een gesimuleerde betaling: er wordt geen geld afgeschreven, er wordt geen kaart
            belast en er gaat niets naar een betaalprovider.
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-warn/90">
            Er is geen Stripe, iDEAL of Bancontact aangesloten. De knop hieronder zet alleen de
            status van je bestelling in de database op &ldquo;testbetaling gesimuleerd&rdquo;.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-line bg-panel/70 p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                Bestelling
              </p>
              <p className="mt-1 text-[16px] font-semibold text-ink tnum">{order.orderNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                Te betalen (in de simulatie)
              </p>
              <p className="mt-1 text-[18px] font-semibold text-ink tnum">
                {formatCents(order.totalCents)}
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-1.5 border-t border-line-soft pt-3 text-[13px] text-muted">
            {initial.items.map((item) => (
              <li key={item.sku} className="flex items-start justify-between gap-3">
                <span>
                  {item.productName} <span className="text-faint">× {item.qty}</span>
                </span>
                <span className="shrink-0 text-ink tnum">
                  {formatCents(item.unitPriceCents * item.qty)}
                </span>
              </li>
            ))}
          </ul>

          {failure ? (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-bad/40 bg-bad/[0.10] p-4"
            >
              <p className="text-[13px] font-semibold text-bad">Betaling mislukt (simulatie)</p>
              <p className="mt-1 text-[13px] leading-relaxed text-bad/90">{failure}</p>
              <p className="mt-2 text-[12px] leading-relaxed text-bad/80">
                Je kunt het opnieuw proberen. Er is geen geld afgeschreven en er is niets naar een
                leverancier gestuurd.
              </p>
            </div>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-bad/30 bg-bad/[0.08] px-4 py-3 text-[13px] text-bad"
            >
              {error}
            </p>
          ) : null}

          {alreadyHandled ? (
            <div className="mt-5 rounded-xl border border-line-soft bg-canvas/60 p-4">
              <p className="text-[13px] text-muted">
                Deze bestelling wacht niet meer op een betaling (status:{" "}
                <strong className="font-semibold text-ink">{order.status}</strong>). Je kunt de
                bestelling bekijken op de bevestigingspagina.
              </p>
              <Link
                to="/order/$token"
                params={{ token }}
                className="mt-3 inline-flex rounded-xl bg-accent px-4 py-2.5 text-[13px] font-semibold text-white hover:opacity-90"
              >
                Naar de bestelling
              </Link>
            </div>
          ) : (
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handlePay}
                disabled={pending !== null}
                className="flex-1 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pending === "pay" ? "Bezig…" : "Testbetaling uitvoeren (simulatie)"}
              </button>
              <button
                type="button"
                onClick={handleFail}
                disabled={pending !== null}
                className="rounded-xl border border-line bg-panel px-5 py-3 text-sm font-semibold text-muted transition-colors hover:border-bad/40 hover:text-bad disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pending === "fail" ? "Bezig…" : "Betaling mislukt (simulatie)"}
              </button>
            </div>
          )}

          <p className="mt-4 text-[12px] leading-relaxed text-faint">
            Beide knoppen zijn testpaden. &ldquo;Betaling mislukt&rdquo; laat de bestelling bewust
            op &ldquo;wacht op betaling&rdquo; staan en schrijft alleen een regel in het logboek.
          </p>
        </div>

        {/* Audit trail, so the walkthrough is visible while it happens. */}
        <div className="mt-6 rounded-2xl border border-line bg-panel/50 p-5">
          <h2 className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
            Logboek van deze bestelling
          </h2>
          <ul className="mt-3 space-y-2">
            {initial.events.map((event, index) => (
              <li key={`${event.at}-${index}`} className="text-[12.5px] leading-relaxed text-muted">
                <span className="text-faint tnum">
                  {new Date(event.at).toLocaleString("nl-NL")}
                </span>{" "}
                — {event.note ?? `${event.fromStatus ?? "—"} → ${event.toStatus}`}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-6 text-center text-[12px] text-faint">
          <Link to="/checkout" className="text-muted hover:text-ink hover:underline">
            Terug naar afrekenen
          </Link>
        </p>
      </div>
    </ShopShell>
  );
}
