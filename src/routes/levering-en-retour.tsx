import { createFileRoute } from "@tanstack/react-router";

import { InterestNotice, PublicShell } from "~/components/PublicShell";
import { DEMO_META } from "~/lib/demo";

export const Route = createFileRoute("/levering-en-retour")({
  head: () => ({
    meta: [
      ...DEMO_META,
      { title: "Levering en retour — DropAI" },
      {
        name: "description",
        content:
          "Er wordt vandaag niets verzonden: DropAI heeft nog geen leverancier en geen voorraad. Zodra dat er is, staan levertijd, verzendkosten en retourtermijn hier.",
      },
      { property: "og:type", content: "article" },
      { property: "og:title", content: "Levering en retour — DropAI" },
      {
        property: "og:description",
        content:
          "Vandaag wordt er niets verzonden en er is geen retourtermijn. Wat je nu wél kunt doen: je aanmelden of je vraag mailen.",
      },
      { property: "og:image", content: "/hero-trampoline.png" },
      { property: "og:locale", content: "nl_NL" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DeliveryPage,
});

const SECTION = "mx-auto w-full max-w-3xl px-4 sm:px-6";
const H2 = "text-lg font-semibold tracking-tight text-paper-ink sm:text-xl";
const BODY = "mt-2 text-[15px] leading-relaxed text-paper-muted";

function DeliveryPage() {
  return (
    <PublicShell>
      <div className={`${SECTION} py-10 sm:py-14`}>
        <InterestNotice />

        <h1 className="mt-6 text-[28px] leading-tight font-semibold tracking-tight text-paper-ink sm:text-4xl">
          Levering en retour
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-paper-muted sm:text-base">
          Kort en eerlijk: er valt hier nog niets te leveren en niets te retourneren.
        </p>

        <div className="mt-8 space-y-4">
          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>Er wordt vandaag niets verzonden</h2>
            <p className={BODY}>
              DropAI heeft nog geen leverancier, geen voorraad en geen verzendafspraak. Daarom staat
              er nergens op deze site een levertijd, een verzendprijs of een belofte als
              &ldquo;morgen in huis&rdquo;. Die zouden we niet kunnen nakomen.
            </p>
          </section>

          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>Zodra er een leverancier is</h2>
            <p className={BODY}>
              Dan staan op deze pagina de levertijd, de verzendkosten en de retourtermijn — concreet
              en per maat, voordat je iets kunt bestellen. Tot die tijd laten we het veld leeg in
              plaats van het te vullen met een schatting.
            </p>
          </section>

          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>Wat je nu wél kunt doen</h2>
            <ul className="mt-2 space-y-2 text-[15px] leading-relaxed text-paper-muted">
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-brand">
                  →
                </span>
                <span>
                  Je aanmelden voor je maat, zodat je een bericht krijgt zodra die leverbaar is.{" "}
                  <a href="/#aanmelden" className="font-medium text-brand hover:underline">
                    Naar het aanmeldformulier
                  </a>
                  .
                </span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-brand">
                  →
                </span>
                <span>
                  Je vraag mailen. Dat kan naar{" "}
                  <a
                    href="mailto:dropai-6ff2b335@ctomail.io"
                    className="font-medium break-all text-brand hover:underline"
                  >
                    dropai-6ff2b335@ctomail.io
                  </a>
                  . Er is geen klantenservice-team: je krijgt antwoord van degene die de winkel
                  bouwt.
                </span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-brand">
                  →
                </span>
                <span>
                  Je aanmelding laten verwijderen. Dat werkt via hetzelfde e-mailadres; hoe het
                  precies gaat staat op de{" "}
                  <a href="/privacy" className="font-medium text-brand hover:underline">
                    privacypagina
                  </a>
                  .
                </span>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
