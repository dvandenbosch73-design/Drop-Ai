import { createFileRoute } from "@tanstack/react-router";

import { InterestForm } from "~/components/InterestForm";
import { CONTACT_EMAIL, InterestNotice, PublicShell } from "~/components/PublicShell";
import { DEMO_META, DEMO_MODE } from "~/lib/demo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      ...DEMO_META,
      { title: "DropAI — vervangingsonderdelen voor je trampoline, op exacte maat" },
      {
        name: "description",
        content:
          "Na een paar seizoenen is het net, de randafdekking of de hoes van je trampoline versleten. DropAI werkt aan één set per exacte configuratie: dezelfde diameter, hetzelfde aantal palen. Nog niet te koop — meld je aan voor jouw maat.",
      },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "DropAI — trampoline-onderdelen op exacte maat" },
      {
        property: "og:description",
        content:
          "Veiligheidsnet en randafdekking in dezelfde diameter en met hetzelfde aantal palen. Nog niet te koop: dit is een interessepagina.",
      },
      { property: "og:image", content: "/hero-trampoline.png" },
      { property: "og:locale", content: "nl_NL" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const SECTION = "mx-auto w-full max-w-5xl px-4 sm:px-6";
const H2 = "text-xl font-semibold tracking-tight text-paper-ink sm:text-2xl";
const BODY = "mt-3 text-[15px] leading-relaxed text-paper-muted";

function HomePage() {
  return (
    <PublicShell>
      {/* Hero */}
      <section className="border-b border-paper-line bg-paper-soft/50">
        <div className={`${SECTION} py-10 sm:py-14`}>
          <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            <div>
              <InterestNotice />

              <h1 className="mt-6 text-[28px] leading-[1.15] font-semibold tracking-tight text-paper-ink sm:text-4xl lg:text-[42px]">
                Vervangingsonderdelen voor je trampoline, op jouw exacte maat.
              </h1>

              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-paper-muted sm:text-base">
                Het frame van je trampoline is nog prima, maar het net is broos, de randafdekking is
                doorgesleten of de hoes is vergaan. DropAI wil één set per configuratie maken:
                veiligheidsnet en randafdekking in dezelfde diameter en met hetzelfde aantal palen.
                Zover is het nog niet — eerst kijken we welke maten er echt nodig zijn.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#aanmelden"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark"
                >
                  Meld je aan voor jouw maat
                  <span aria-hidden="true">→</span>
                </a>
                <a
                  href="/trampoline-onderdeel"
                  className="inline-flex items-center justify-center rounded-xl border border-paper-line bg-paper-card px-5 py-3 text-[15px] font-semibold text-paper-ink transition-colors hover:bg-paper-soft"
                >
                  Wat zit er in de set?
                </a>
              </div>
            </div>

            <figure className="m-0">
              <img
                src="/hero-trampoline.png"
                alt="Illustratie van een ronde trampoline met veiligheidsnet en randafdekking in een tuin."
                width={1536}
                height={1024}
                className="w-full rounded-2xl border border-paper-line object-cover"
              />
              <figcaption className="mt-2 text-[12px] text-paper-faint">
                Illustratie — geen productfoto.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Wat er aan de hand is */}
      <section className={`${SECTION} py-12 sm:py-16`}>
        <h2 className={H2}>Wat er aan de hand is</h2>
        <p className={BODY}>
          Na twee tot vier seizoenen in de tuin is bij veel trampolines het veiligheidsnet, de
          randafdekking of de hoes versleten. Dat zijn precies de onderdelen die het meest te lijden
          hebben van zon, regen en gebruik. Ze zijn bij dezelfde trampoline vaak in hetzelfde seizoen
          aan vervanging toe: het frame is nog goed, maar drie onderdelen zijn op.
        </p>
        <p className="mt-3 text-[13px] leading-relaxed text-paper-faint">
          Dit is wat wij zelf in de markt zien en horen, geen gemeten onderzoek. Hoe vaak het
          precies samenvalt, weten we niet.
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Veiligheidsnet",
              body: "Wordt bros van uv-licht en scheurt bij de ophangpunten. Het is het eerste onderdeel dat vervangen wordt.",
            },
            {
              title: "Randafdekking",
              body: "Slijt op de hoeken waar kinderen op- en afstappen, en verkleurt door regen en zon.",
            },
            {
              title: "Hoes",
              body: "Beschermt de hele trampoline buiten het seizoen. Trekt na een paar winters vaak scheuren.",
            },
          ].map((card) => (
            <div key={card.title} className="rounded-xl border border-paper-line bg-paper-card p-4">
              <p className="text-[14px] font-semibold text-paper-ink">{card.title}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-paper-muted">{card.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Wat DropAI van plan is */}
      <section className="border-y border-paper-line bg-paper-soft/50">
        <div className={`${SECTION} py-12 sm:py-16`}>
          <h2 className={H2}>Wat DropAI van plan is</h2>
          <p className={BODY}>
            Eén set per exacte configuratie: een veiligheidsnet én een randafdekking in dezelfde
            diameter en met hetzelfde aantal palen, met de hoes los erbij. Niet één onderdeel dat
            &ldquo;ongeveer past&rdquo;, maar de configuratie als uitgangspunt. Een trampoline van
            305 cm met 6 palen is een andere set dan een van 305 cm met 8 palen.
          </p>

          <ul className="mt-7 grid gap-4 sm:grid-cols-3">
            {[
              {
                title: "In de set",
                body: "Veiligheidsnet + randafdekking, beide in de gekozen diameter en met het gekozen aantal palen.",
              },
              {
                title: "Los erbij",
                body: "De hoes bestel je apart, in dezelfde maat — niet iedereen heeft er een nodig.",
              },
              {
                title: "Wat je kiest",
                body: "Diameter en paalaantal, niet een merk of een jaar. Die twee gegevens bepalen of het past.",
              },
            ].map((item) => (
              <li key={item.title} className="rounded-xl border border-paper-line bg-paper-card p-4">
                <p className="text-[14px] font-semibold text-paper-ink">{item.title}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-paper-muted">{item.body}</p>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-[13px] leading-relaxed text-paper-faint">
            Een set bestaat nog niet: er is geen leverancier, geen voorraad en geen leverdatum. Wat
            je hieronder achterlaat, bepaalt of en wanneer we beginnen.
          </p>
        </div>
      </section>

      {/* Aanmelden — the point of the page */}
      <div className={`${SECTION} py-12 sm:py-16`}>
        <InterestForm />

        <div className="mt-6 rounded-xl border border-paper-line bg-paper-card p-4 sm:p-5">
          <p className="text-[13px] leading-relaxed text-paper-muted">
            {DEMO_MODE ? (
              <>
                <strong className="font-semibold text-paper-ink">
                  Wat we met je aanmelding doen:
                </strong>{" "}
                in deze demo niets. Wat je invult wordt niet verstuurd en niet opgeslagen; het
                blijft in je browser staan tot je de pagina sluit. In een echte toetspagina wordt je
                e-mailadres met de gekozen configuratie bewaard en zie je de aanmelding terug in de
                console van de eigenaar — hoe dat werkt staat op de{" "}
                <a href="/privacy" className="font-medium text-brand hover:underline">
                  privacypagina
                </a>
                .
              </>
            ) : (
              <>
                <strong className="font-semibold text-paper-ink">
                  Wat we met je aanmelding doen:
                </strong>{" "}
                we bewaren je e-mailadres en de configuratie die je kiest, en mailen je als die maat
                leverbaar wordt. Niet vaker. Je kunt je aanmelding altijd laten verwijderen — mail
                daarvoor{" "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="font-medium text-brand hover:underline"
                >
                  {CONTACT_EMAIL}
                </a>
                . Zie ook de{" "}
                <a href="/privacy" className="font-medium text-brand hover:underline">
                  privacypagina
                </a>
                .
              </>
            )}
          </p>
        </div>
      </div>

      {/* Waarom maat + paalaantal */}
      <section className="border-y border-paper-line bg-paper-soft/50">
        <div className={`${SECTION} py-12 sm:py-16`}>
          <h2 className={H2}>Waarom maat én paalaantal</h2>
          <p className={BODY}>
            Bestaande aanbiedingen zijn hier aantoonbaar slordig. In bestaande aanbiedingen op
            bol.com staat de configuratie niet altijd goed: één listing noemt 8 palen in de titel en
            3 in de specificaties, en een koper meldt een verkeerd geleverd paalaantal.
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-paper-faint">
            Bron: eigen observatie van DropAI op bol.com, 4 november 2026. Eén listing en één
            review — niet meer dan dat.
          </p>
          <p className={BODY}>
            Wie een net bestelt dat niet bij het aantal palen van zijn frame hoort, houdt een
            onderdeel over dat niet past of niet goed aansluit. Daarom vragen we allebei: de
            diameter én het aantal palen. Weet je het niet zeker? Kies dan &ldquo;weet ik
            niet&rdquo; — dan nemen we contact op om het samen uit te zoeken.
          </p>
        </div>
      </section>

      {/* Eerlijke vergelijking */}
      <section className={`${SECTION} py-12 sm:py-16`}>
        <h2 className={H2}>Hoe de markt eruitziet</h2>
        <p className={BODY}>
          We zijn niet de eersten en we zijn niet de goedkoopste. Dit is wat er nu te koop is — de
          prijzen hieronder zijn gelezen op 4 november 2026 en kunnen inmiddels anders zijn.
        </p>

        <div className="mt-7 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-paper-line bg-paper-card p-5">
            <p className="text-[14px] font-semibold text-paper-ink">Amazon.nl</p>
            <ul className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-paper-muted">
              <li>
                <span className="font-medium text-paper-ink">Veiligheidsnetten</span> — € 32,99 tot
                € 59,90. KIDUKU 1.857 beoordelingen (4,5★), MONZANA 1.562 (4,4★), Arebos 1.336
                (4,6★).
              </li>
              <li>
                <span className="font-medium text-paper-ink">Randafdekking</span> — € 38,79 bij
                2.479 beoordelingen.
              </li>
              <li>
                <span className="font-medium text-paper-ink">Hoes</span> — € 39,95 bij 1.574
                beoordelingen.
              </li>
            </ul>
            <p className="mt-3 text-[12px] leading-relaxed text-paper-faint">
              Dat zijn beoordelingen van die verkopers, niet van ons. Ze laten zien dat er vraag is,
              niet dat wij het goed zouden doen.
            </p>
          </div>

          <div className="rounded-xl border border-paper-line bg-paper-card p-5">
            <p className="text-[14px] font-semibold text-paper-ink">trampolinexl.nl</p>
            <p className="mt-3 text-[13px] leading-relaxed text-paper-muted">
              Een bestaande Nederlandse specialist verkoopt onderdelen per diameter, van € 19,95 tot
              € 129 — met 1 dag levertijd, gratis verzending en retour, en 100 dagen op zicht.
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-paper-muted">
              Dat is eerlijk gezegd beter dan wat wij vandaag kunnen bieden. Zij leveren morgen; wij
              hebben nog geen leverancier. Ons enige mogelijke voordeel is nauwkeurigheid: de
              configuratie klopt, of we verkopen niets.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-paper-line bg-paper-soft/70 p-5">
          <p className="text-[14px] font-semibold text-paper-ink">Onze prijsindicatie</p>
          <p className="mt-2 text-[13px] leading-relaxed text-paper-muted">
            Voor de set (net + randafdekking) denken we aan{" "}
            <span className="font-semibold text-paper-ink">€ 89</span>. Dat is een{" "}
            <strong className="font-semibold text-paper-ink">indicatie, geen aanbieding</strong>:
            er is nog geen inkoopprijs en er is nog niets te koop. De prijs kan hoger of lager
            uitvallen zodra we weten wat een leverancier rekent.
          </p>
        </div>
      </section>

      {/* Wat we nog niet weten */}
      <section className="border-t border-paper-line bg-paper-soft/50">
        <div className={`${SECTION} py-12 sm:py-16`}>
          <h2 className={H2}>Wat we nog niet weten</h2>
          <p className={BODY}>
            Bijna alles wat je nodig hebt om te kunnen bestellen, ontbreekt nog. We noemen het
            liever hardop dan dat we het mooier maken dan het is:
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              { title: "Leverancier", body: "Nog niet gevonden. Er is geen account en geen afspraak." },
              {
                title: "Inkoopprijs",
                body: "Onbekend. Zonder offerte weten we niet of € 89 haalbaar is.",
              },
              { title: "Levertijd", body: "Onbekend. Daarom noemen we nergens een aantal dagen." },
              { title: "Eindprijs", body: "Onbekend. € 89 is een indicatie, geen toezegging." },
            ].map((item) => (
              <li
                key={item.title}
                className="rounded-xl border border-paper-line bg-paper-card p-4"
              >
                <p className="text-[14px] font-semibold text-paper-ink">{item.title}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-paper-muted">{item.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-2xl text-[13px] leading-relaxed text-paper-faint">
            En één ding dat deze pagina zelf ook niet kan bewijzen: of er echt verkocht wordt. Een
            interessepagina meet aandacht, geen koopgedrag.
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
