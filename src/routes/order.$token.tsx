import { Link, createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { DELIVERY_UNCONFIRMED } from "~/components/Concept";
import { HonestStatePanel } from "~/components/HonestState";
import { ShopShell } from "~/components/ShopShell";
import {
  ORDER_STATUS_LABEL_NL,
  RETURN_REASONS,
  formatAddress,
  formatCents,
  returnReasonLabelNl,
  type OrderStatus,
  type OrderWithDetails,
} from "~/lib/order-types";
import { getOrder, requestReturn } from "~/lib/orders";

/**
 * Order page — rendered from SQLite on the server, so a hard refresh (or
 * opening the link on another device) shows the same order.
 *
 * The page follows the stored status exactly. Every step shown here was
 * recorded by a human in the console (or, for the payment, by the simulation);
 * nothing on this page is fetched from a carrier or a payment provider.
 */
export const Route = createFileRoute("/order/$token")({
  head: () => ({
    meta: [
      { title: "Bestelling — DropAI" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ params }): Promise<OrderWithDetails> => {
    const order = await getOrder({ data: { token: params.token } });
    if (!order) throw notFound();
    return order;
  },
  component: OrderPage,
});

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const STATUS_TONE: Record<OrderStatus, string> = {
  pending_payment: "border-warn/40 bg-warn/10 text-warn",
  paid_test: "border-warn/40 bg-warn/10 text-warn",
  supplier_ordered: "border-line bg-white/[0.05] text-ink",
  shipped: "border-good/30 bg-good/10 text-good",
  delivered: "border-good/40 bg-good/15 text-good",
  return_requested: "border-warn/40 bg-warn/10 text-warn",
  returned: "border-line bg-white/[0.05] text-muted",
  cancelled: "border-bad/30 bg-bad/10 text-bad",
};

/** One line per status explaining what it does and does not mean. */
const STATUS_EXPLAINER_NL: Record<OrderStatus, string> = {
  pending_payment: "De bestelling staat klaar. Er is nog niets betaald.",
  paid_test:
    "De testbetaling is vastgelegd. Er is geen geld ontvangen: dit is een simulatie zonder betaalprovider.",
  supplier_ordered:
    "De winkel heeft de inkoopstap bij de leverancier als gestart geregistreerd. Dat is een handmatige stap van de winkel — er is geen koppeling met de leverancier.",
  shipped:
    "De winkel heeft de bestelling als verzonden geregistreerd. Er is geen koppeling met een vervoerder: de winkel heeft dit zelf vastgelegd.",
  delivered:
    "De winkel heeft de bestelling als bezorgd geregistreerd. Er is geen bevestiging van een vervoerder — dit is wat de winkel zelf heeft vastgelegd.",
  return_requested:
    "Je retouraanvraag is ontvangen en opgeslagen. De winkel bekijkt hem en rondt de retour af.",
  returned: "De retour is afgerond en vastgelegd. Er is geen geld terugbetaald, want er is nooit geld ontvangen.",
  cancelled: "De bestelling is geannuleerd. Er is niets betaald en er is niets verzonden.",
};

function OrderPage() {
  const data = Route.useLoaderData();
  const { token } = Route.useParams();
  const { order, items, events, returnRequests } = data;

  const shipped = order.status === "shipped" || order.status === "delivered";
  const openReturn = returnRequests.find((request) => request.state === "requested");
  const resolvedReturn = returnRequests.find((request) => request.state === "approved");

  return (
    <ShopShell>
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
          Bestelling
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink tnum sm:text-3xl">
          {order.orderNumber}
        </h1>
        <p className="mt-1 text-[13px] text-muted">
          Aangemaakt op {formatDate(order.createdAt)}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span
            className={[
              "inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-[13px] font-semibold",
              STATUS_TONE[order.status],
            ].join(" ")}
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
            {ORDER_STATUS_LABEL_NL[order.status]}
          </span>
          {order.trackingNumber ? (
            <span className="rounded-xl border border-line bg-panel px-3 py-1.5 text-[12px] text-muted">
              Track &amp; trace: <span className="text-ink tnum">{order.trackingNumber}</span>
            </span>
          ) : null}
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-muted">
          {STATUS_EXPLAINER_NL[order.status]}
        </p>

        {/* The badge this page must always carry. */}
        <p className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl border border-warn/40 bg-warn/[0.12] px-4 py-3 text-[13px] font-semibold leading-relaxed text-warn">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-warn" />
          Betaling: gesimuleerd — er is geen geld ontvangen.
        </p>

        <div className="mt-6">
          <HonestStatePanel
            kind="order"
            orderNumber={order.orderNumber}
            status={order.status}
            hasTrackingNumber={Boolean(order.trackingNumber)}
          />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
          <div className="space-y-6">
            {/* Line items */}
            <section className="rounded-2xl border border-line bg-panel/70 p-5">
              <h2 className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                Producten
              </h2>
              <ul className="mt-3 divide-y divide-line-soft">
                {items.map((item) => (
                  <li key={item.sku} className="flex items-start justify-between gap-3 py-3">
                    <div>
                      <p className="text-[13.5px] font-medium leading-snug text-ink">
                        {item.productName}
                      </p>
                      <p className="mt-0.5 text-[12px] text-faint tnum">
                        {item.qty} × {formatCents(item.unitPriceCents)} · incl. 21% btw
                      </p>
                    </div>
                    <p className="shrink-0 text-[13.5px] font-medium text-ink tnum">
                      {formatCents(item.unitPriceCents * item.qty)}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="mt-2 space-y-2 border-t border-line-soft pt-3 text-[13px]">
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Subtotaal</dt>
                  <dd className="text-ink tnum">{formatCents(order.subtotalCents)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Verzendkosten (voorlopig tarief)</dt>
                  <dd className="text-ink tnum">{formatCents(order.shippingCents)}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-line-soft pt-2">
                  <dt className="font-semibold text-ink">Totaal</dt>
                  <dd className="text-[16px] font-semibold text-ink tnum">
                    {formatCents(order.totalCents)}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <dt className="text-faint">Waarvan btw (21%)</dt>
                  <dd className="text-faint tnum">{formatCents(order.vatCents)}</dd>
                </div>
              </dl>

              <p className="mt-3 text-[12px] leading-relaxed text-faint">
                Dit bedrag is niet afgeschreven. {DELIVERY_UNCONFIRMED}.
              </p>
            </section>

            {/* Timeline */}
            <section className="rounded-2xl border border-line bg-panel/70 p-5">
              <h2 className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                Wat er met deze bestelling is gebeurd
              </h2>
              <ol className="mt-3 space-y-3">
                {events.map((event, index) => (
                  <li key={`${event.at}-${index}`} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className={[
                        "mt-[5px] h-2 w-2 shrink-0 rounded-full",
                        index === events.length - 1 ? "bg-accent" : "bg-accent/40",
                      ].join(" ")}
                    />
                    <div>
                      <p className="text-[13px] font-medium text-ink">
                        {ORDER_STATUS_LABEL_NL[event.toStatus]}
                        {event.fromStatus && event.fromStatus !== event.toStatus ? (
                          <span className="font-normal text-faint">
                            {" "}
                            (vanuit {ORDER_STATUS_LABEL_NL[event.fromStatus]})
                          </span>
                        ) : null}
                      </p>
                      <p className="text-[12px] text-faint tnum">{formatDate(event.at)}</p>
                      {event.note ? (
                        <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">
                          {event.note}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>

              <p className="mt-4 rounded-xl border border-line-soft bg-canvas/60 px-3 py-2.5 text-[12px] leading-relaxed text-faint">
                {order.status === "pending_payment"
                  ? "Nog niet gebeurd: er is niets betaald, de bestelling is niet naar een leverancier gestuurd en er is geen pakket verzonden."
                  : order.status === "paid_test"
                    ? "Nog niet gebeurd: de bestelling is niet naar een leverancier gestuurd, er is geen pakket verzonden, er is geen track-and-trace en er is geen levertijd bevestigd."
                    : order.status === "supplier_ordered"
                      ? "Nog niet gebeurd: er is geen pakket verzonden, er is geen track-and-trace en er is geen levertijd bevestigd."
                      : order.status === "cancelled"
                        ? "Deze bestelling is geannuleerd. Er is niets betaald en er is niets verzonden."
                        : "Deze stappen zijn door de winkel zelf vastgelegd. Er is geen koppeling met een vervoerder en er is geen levertijd bevestigd."}
              </p>
            </section>

            {/* Return request — only once something has shipped */}
            {shipped ? (
              <section
                id="retour"
                className="rounded-2xl border border-line bg-panel/70 p-5"
              >
                <h2 className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                  Retour aanmelden
                </h2>
                <p className="mt-3 text-[13px] leading-relaxed text-muted">
                  Je hebt <strong className="font-semibold text-ink">14 dagen</strong> na ontvangst
                  van je bestelling om je aanmelding te doen. Dat is je wettelijke
                  herroepingsrecht (artikel 6:230o BW). Je hoeft geen reden op te geven, maar met
                  een reden kunnen we je sneller helpen.
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">
                  Zo werkt het: kies hieronder een reden, meld je retour aan, en je ziet meteen dat
                  je aanmelding is opgeslagen. De winkel rondt de retour daarna af en neemt contact
                  op over het terugsturen.
                </p>

                {openReturn ? (
                  <div className="mt-4 rounded-xl border border-warn/30 bg-warn/[0.08] px-4 py-3">
                    <p className="text-[13px] font-semibold text-warn">
                      Retouraanvraag #{openReturn.id} is opgeslagen
                    </p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-warn/90">
                      Ontvangen op {formatDate(openReturn.createdAt)} · reden:{" "}
                      {returnReasonLabelNl(openReturn.reason)}. De winkel bekijkt je aanmelding. Er
                      is nog niets terugbetaald — er is nooit geld ontvangen.
                    </p>
                  </div>
                ) : (
                  <ReturnForm token={token} />
                )}

                <p className="mt-3 text-[12px] leading-relaxed text-faint">
                  Terugbetalen kan niet automatisch: er is geen betaalprovider aangesloten en er is
                  voor deze bestelling nooit geld ontvangen. Wat je hier aanmeldt, wordt wél echt
                  opgeslagen bij je bestelling.
                </p>
              </section>
            ) : null}

            {/* Return requested — shown after the form was used */}
            {order.status === "return_requested" && openReturn ? (
              <section className="rounded-2xl border border-warn/30 bg-warn/[0.07] p-5">
                <h2 className="text-[11px] font-semibold tracking-[0.12em] text-warn uppercase">
                  Je retour is aangemeld
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-warn/90">
                  Retouraanvraag #{openReturn.id} · {returnReasonLabelNl(openReturn.reason)} ·{" "}
                  {formatDate(openReturn.createdAt)}
                </p>
                {openReturn.note ? (
                  <p className="mt-1 text-[12.5px] leading-relaxed text-warn/80">
                    Jouw toelichting: {openReturn.note}
                  </p>
                ) : null}
                <p className="mt-2 text-[12.5px] leading-relaxed text-warn/80">
                  De winkel rondt de retour af. Er is nog niets terugbetaald: er is nooit geld
                  ontvangen voor deze bestelling.
                </p>
              </section>
            ) : null}

            {order.status === "returned" ? (
              <section className="rounded-2xl border border-line bg-panel/70 p-5">
                <h2 className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                  Retour afgerond
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">
                  {resolvedReturn
                    ? `Retouraanvraag #${resolvedReturn.id} · ${returnReasonLabelNl(resolvedReturn.reason)} · afgerond op ${formatDate(resolvedReturn.resolvedAt ?? resolvedReturn.createdAt)}.`
                    : "Deze bestelling staat als geretourneerd geregistreerd."}{" "}
                  Er is niets terugbetaald, want er is voor deze bestelling nooit geld ontvangen.
                </p>
              </section>
            ) : null}
          </div>

          {/* Address + links */}
          <aside className="space-y-4">
            <section className="rounded-2xl border border-line bg-panel/70 p-5">
              <h2 className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                Bezorgadres
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-ink">
                {order.firstName} {order.lastName}
                <br />
                {formatAddress(order)}
              </p>
              <p className="mt-2 text-[12px] break-all text-muted">{order.email}</p>
              {order.phone ? <p className="text-[12px] text-muted">{order.phone}</p> : null}
            </section>

            {order.trackingNumber ? (
              <section className="rounded-2xl border border-line bg-panel/70 p-5">
                <h2 className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                  Track &amp; trace
                </h2>
                <p className="mt-2 text-[15px] font-semibold text-ink tnum">
                  {order.trackingNumber}
                </p>
                <p className="mt-2 text-[12px] leading-relaxed text-faint">
                  Dit nummer is door de winkel zelf ingevoerd. Er is geen koppeling met een
                  vervoerder, dus je ziet hier geen live status en geen bezorgmoment.
                </p>
              </section>
            ) : null}

            <section className="rounded-2xl border border-line bg-panel/70 p-5">
              <h2 className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                Deze pagina
              </h2>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                Bewaar de link naar deze pagina: hij werkt ook na een herlaadbeurt en op een ander
                apparaat. Er is geen e-mail met deze link verstuurd.
              </p>
              <p className="mt-3 text-[11px] break-all text-faint">/order/{order.id}</p>
              <Link
                to="/legal/returns"
                className="mt-3 inline-flex text-[12px] text-accent-soft hover:underline"
              >
                Retourvoorwaarden →
              </Link>
            </section>

            <Link
              to="/shop"
              className="block rounded-xl border border-line bg-panel px-4 py-3 text-center text-[13px] font-semibold text-ink hover:border-line-soft hover:bg-raised"
            >
              Terug naar de shop
            </Link>
          </aside>
        </div>
      </div>
    </ShopShell>
  );
}

/* ------------------------------------------------------------------ *
 * Return form — creates a real return_requests row
 * ------------------------------------------------------------------ */

function ReturnForm({ token }: { token: string }) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      const result = await requestReturn({ data: { token, reason, note } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      await router.invalidate();
    } catch {
      setError("Je retouraanvraag kon niet worden opgeslagen. Probeer het nog eens.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3">
      <div>
        <label
          htmlFor="return-reason"
          className="block text-[12px] font-semibold text-ink"
        >
          Reden van je retour
        </label>
        <select
          id="return-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          required
          className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-[13px] text-ink focus:border-accent/60 focus:outline-none"
        >
          <option value="">Kies een reden…</option>
          {RETURN_REASONS.map((entry) => (
            <option key={entry.key} value={entry.key}>
              {entry.labelNl}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="return-note" className="block text-[12px] font-semibold text-ink">
          Toelichting <span className="font-normal text-faint">(niet verplicht)</span>
        </label>
        <textarea
          id="return-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Wat ging er mis?"
          className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-[13px] text-ink placeholder:text-faint focus:border-accent/60 focus:outline-none"
        />
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-bad/40 bg-bad/[0.10] px-3 py-2 text-[12.5px] leading-relaxed text-bad"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending || reason === ""}
        className="w-full rounded-xl bg-accent px-4 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Bezig…" : "Retour aanmelden"}
      </button>
    </form>
  );
}
