import { createFileRoute } from "@tanstack/react-router";

import { InterestNotice, PublicShell } from "~/components/PublicShell";
import { DEMO_META } from "~/lib/demo";

export const Route = createFileRoute("/over-dropai")({
  head: () => ({
    meta: [
      ...DEMO_META,
      { title: "Over DropAI — waar het project nu staat" },
      {
        name: "description",
        content:
          "DropAI is een klein Nederlands project dat werkt aan vervangingsonderdelen voor trampolines. De winkel is nog niet open: dit is de interessefase.",
      },
      { property: "og:type", content: "article" },
      { property: "og:title", content: "Over DropAI — waar het project nu staat" },
      {
        property: "og:description",
        content:
          "Een klein project in de interessefase. Geen voorraad, geen leverancier, geen betalingen — nog geen winkel.",
      },
      { property: "og:image", content: "/hero-trampoline.png" },
      { property: "og:locale", content: "nl_NL" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const SECTION = "mx-auto w-full max-w-3xl px-4 sm:px-6";
const H2 = "text-lg font-semibold tracking-tight text-paper-ink sm:text-xl";
const BODY = "mt-2 text-[15px] leading-relaxed text-paper-muted";

function AboutPage() {
  return (
    <PublicShell>
      <div className={`${SECTION} py-10 sm:py-14`}>
        <InterestNotice />

        <h1 className="mt-6 text-[28px] leading-tight font-semibold tracking-tight text-paper-ink sm:text-4xl">
          Over DropAI
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-paper-muted sm:text-base">
          DropAI is een klein Nederlands project met één doel: vervangingsonderdelen voor
          trampolines leveren die écht bij jouw trampoline passen — dezelfde diameter, hetzelfde
          aantal palen.
        </p>

        <div className="mt-8 space-y-4">
          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>Waarom dit onderwerp</h2>
            <p className={BODY}>
              Een trampoline gaat jaren mee, maar het net, de randafdekking en de hoes slijten
              sneller. Wie dan een vervangend onderdeel zoekt, moet zelf uitzoeken of het past — en
              in bestaande aanbiedingen staat de configuratie niet altijd goed. Daar begint dit
              project.
            </p>
          </section>

          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>In welke fase we zitten</h2>
            <p className={BODY}>
              In de interessefase. Dat betekent concreet: er is geen leverancier, geen voorraad,
              geen leverdatum en geen betaalmogelijkheid. Er zijn ook geen bedrijfsgegevens om te
              vermelden: geen KvK-nummer, geen btw-nummer en geen bezoekadres — dit is nog geen
              winkel.
            </p>
            <p className={BODY}>
              Wat er wél is: deze pagina&rsquo;s en een formulier. Daarmee kijken we welke maten en
              paalaantallen mensen nodig hebben, voordat we iets inkopen.
            </p>
          </section>

          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>De winkel is nog niet open</h2>
            <p className={BODY}>
              Je kunt je aanmelden, en je kunt ons mailen. Bestellen kan niet: er is geen
              winkelwagen, geen afrekenpagina en geen betaling. Als dat verandert, staat het hier —
              en krijg je van ons bericht als je je voor die maat hebt aangemeld.
            </p>
          </section>

          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>Contact</h2>
            <p className={BODY}>
              Vragen, opmerkingen of je aanmelding verwijderen:{" "}
              <a
                href="mailto:dropai-6ff2b335@ctomail.io"
                className="font-medium break-all text-brand hover:underline"
              >
                dropai-6ff2b335@ctomail.io
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
