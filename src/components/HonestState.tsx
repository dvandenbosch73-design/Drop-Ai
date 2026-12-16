/**
 * Honest-state panel: what actually happened, and what did not.
 *
 * Used on /checkout (before an order exists) and on /order/<token> (after one
 * does). Deliberately two short columns of bullets — scannable, not prose.
 *
 * The lists are derived from the order's real status, so the panel can never
 * claim a step happened that the database has not recorded, and never claim a
 * step did not happen once it has.
 */

import { hasShipped, type OrderStatus } from "~/lib/order-types";

type Kind = "checkout" | "order";

export function HonestStatePanel({
  kind,
  orderNumber,
  status,
  hasTrackingNumber,
}: {
  kind: Kind;
  /** Shown in the "what happened" column once an order exists. */
  orderNumber?: string;
  /** The stored status — the panel follows it exactly. */
  status?: OrderStatus;
  /** True when a tracking number was recorded by the operator. */
  hasTrackingNumber?: boolean;
}) {
  const orderStatus: OrderStatus = status ?? "pending_payment";
  const paid = orderStatus !== "pending_payment" && orderStatus !== "cancelled";
  const ordered = (
    ["supplier_ordered", "shipped", "delivered", "return_requested", "returned"] as OrderStatus[]
  ).includes(orderStatus);
  const shipped = hasShipped(orderStatus);
  const returnRequested = orderStatus === "return_requested" || orderStatus === "returned";

  const happened =
    kind === "order"
      ? [
          "Bestelling opgeslagen in de database van deze winkel",
          orderNumber ? `Bestelnummer uitgegeven: ${orderNumber}` : "Bestelnummer uitgegeven",
          "Bezorgadres opgeslagen bij de bestelling",
          paid ? "Testbetaling vastgelegd in het logboek van de bestelling" : null,
          ordered ? "Inkoopstap bij de leverancier als gestart geregistreerd (handmatige stap)" : null,
          shipped ? "Verzending als verzonden geregistreerd door de winkel" : null,
          hasTrackingNumber
            ? "Track & trace-nummer door de winkel ingevoerd (handmatig, niet van een vervoerder)"
            : null,
          orderStatus === "delivered" || returnRequested
            ? "Levering als bezorgd geregistreerd door de winkel"
            : null,
          returnRequested ? "Retouraanvraag opgeslagen bij deze bestelling" : null,
          orderStatus === "returned" ? "Retour afgerond en vastgelegd" : null,
          orderStatus === "cancelled" ? "Annulering vastgelegd met een reden" : null,
        ]
      : [
          "Het adresformulier controleert je gegevens echt",
          "Bij versturen wordt de bestelling in de database opgeslagen",
          "Je krijgt een bestelnummer en een eigen orderpagina",
        ];

  const didNotHappen = [
    "Er is geen betaling ontvangen — geen kaart belast, geen geld afgeschreven",
    "Er is geen e-mail verstuurd (ook geen orderbevestiging en geen verzendmail)",
    ...(shipped
      ? [
          hasTrackingNumber
            ? "Het trackingnummer is door de winkel overgetypt; er is geen koppeling met een vervoerder"
            : "Er is geen trackingnummer vastgelegd en er is geen koppeling met een vervoerder",
        ]
      : ["Er is geen pakket verzonden en er is geen levertijd bevestigd"]),
    ...(returnRequested
      ? ["Er is niets terugbetaald: er is nooit geld ontvangen"]
      : []),
  ];

  return (
    <section
      aria-label="Wat er echt is gebeurd en wat niet"
      className="rounded-2xl border border-line bg-panel/70 p-4 sm:p-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-good uppercase">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-good" />
            Echt gebeurd
          </p>
          <ul className="mt-2.5 space-y-1.5">
            {happened
              .filter((line): line is string => Boolean(line))
              .map((line) => (
                <li key={line} className="flex gap-2 text-[12.5px] leading-relaxed text-muted">
                  <span aria-hidden="true" className="mt-[3px] shrink-0 text-good">
                    ✓
                  </span>
                  <span>{line}</span>
                </li>
              ))}
          </ul>
        </div>

        <div>
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-faint" />
            Niet gebeurd
          </p>
          <ul className="mt-2.5 space-y-1.5">
            {didNotHappen.map((line) => (
              <li key={line} className="flex gap-2 text-[12.5px] leading-relaxed text-faint">
                <span aria-hidden="true" className="mt-[3px] shrink-0 text-bad">
                  ✕
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
