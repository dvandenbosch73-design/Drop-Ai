import { createFileRoute } from "@tanstack/react-router";

import { InterestForm } from "~/components/InterestForm";
import { InterestNotice, PublicShell } from "~/components/PublicShell";
import { DEMO_META } from "~/lib/demo";

export const Route = createFileRoute("/trampoline-onderdeel")({
  head: () => ({
    meta: [
      ...DEMO_META,
      { title: "De set: veiligheidsnet + randafdekking — DropAI" },
      {
        name: "description",
        content:
          "Wat er in de set zit, de volledige maattabel, de prijsindicatie van € 89 en waarom diameter én paalaantal samen bepalen of een onderdeel past. Nog niet te koop: meld je aan voor jouw maat.",
      },
      { property: "og:type", content: "article" },
      { property: "og:title", content: "De set: veiligheidsnet + randafdekking — DropAI" },
      {
        property: "og:description",
        content:
          "Eén set per exacte configuratie: dezelfde diameter, hetzelfde aantal palen. Nog niet te koop — dit is een interessepagina.",
      },
      { property: "og:image", content: "/hero-trampoline.png" },
      { property: "og:locale", content: "nl_NL" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductPage,
});

const SECTION = "mx-auto w-full max-w-5xl px-4 sm:px-6";
const H2 = "text-xl font-semibold tracking-tight text-paper-ink sm:text-2xl";
const BODY = "mt-3 text-[15px] leading-relaxed text-paper-muted";

/** The diameters that exist in the Dutch market, read 4 November 2026. */
const SIZE_TABLE = [
  { diameter: "183 cm", poles: "6 of 8 palen" },
  { diameter: "213 cm", poles: "6 of 8 palen" },
  { diameter: "244 cm", poles: "6 of 8 palen" },
  { diameter: "251 cm", poles: "6 of 8 palen" },
  { diameter: "305 cm", poles: "6 of 8 palen" },
  { diameter: "366 cm", poles: "6 of 8 palen" },
  { diameter: "396 cm", poles: "6 of 8 palen" },
  { diameter: "427 cm", poles: "6 of 8 palen" },
  { diameter: "Rechthoekig", poles: "Anders — geef het door in het formulier" },
  { diameter: "Weet ik niet", poles: "We zoeken het samen met je uit" },
];

function ProductPage() {
  return (
    <PublicShell>
      <section className="border-b border-paper-line bg-paper-soft/50">
        <div className={`${SECTION} py-10 sm:py-14`}>
          <InterestNotice />
          <h1 className="mt-6 max-w-2xl text-[28px] leading-[1.15] font-semibold tracking-tight text-paper-ink sm:text-4xl">
            De set: veiligheidsnet + randafdekking
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-paper-muted sm:text-base">
            Eén set per exacte configuratie: beide onderdelen in dezelfde diameter en met hetzelfde
            aantal palen. De hoes komt er los bij. Dit is wat de set zou moeten zijn — hij bestaat
            nog niet, want er is geen leverancier en geen voorraad.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#aanmelden"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark"
            >
              Meld je aan voor jouw maat
              <span aria-hidden="true">→</span>
            </a>
            <p className="text-[12px] leading-relaxed text-paper-faint">
              Geen bestelknop, geen winkelwagen, geen voorraad.
            </p>
          </div>
        </div>
      </section>

      {/* Wat zit er in de set */}
      <section className={`${SECTION} py-12 sm:py-16`}>
        <h2 className={H2}>Wat er in de set zit</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Veiligheidsnet",
              body: "Voor de gekozen diameter, met de ophangpunten op het gekozen aantal palen.",
            },
            {
              title: "Randafdekking",
              body: "Dezelfde diameter als het net, zodat de rand in één keer weer dicht is.",
            },
            {
              title: "Hoes (los)",
              body: "Past bij dezelfde maat, maar zit niet in de set — niet iedereen heeft er een nodig.",
            },
          ].map((item) => (
            <li key={item.title} className="rounded-xl border border-paper-line bg-paper-card p-5">
              <p className="text-[14px] font-semibold text-paper-ink">{item.title}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-paper-muted">{item.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[13px] leading-relaxed text-paper-faint">
          Wat er níet in zit: een frame, springveren, een ladder of gereedschap. De set vervangt
          alleen de onderdelen die slijten.
        </p>
      </section>

      {/* Maattabel */}
      <section className="border-y border-paper-line bg-paper-soft/50">
        <div className={`${SECTION} py-12 sm:py-16`}>
          <h2 className={H2}>De maten waar we aanmeldingen voor verzamelen</h2>
          <p className={BODY}>
            Deze diameters en paalaantallen zagen we op 4 november 2026 in het Nederlandse aanbod.
            Het is een momentopname, geen garantie dat jouw trampoline er precies bij zit — daarom
            kun je ook &ldquo;weet ik niet&rdquo; kiezen.
          </p>

          <div className="mt-6 overflow-x-auto rounded-xl border border-paper-line bg-paper-card">
            <table className="w-full border-collapse text-left text-[14px]">
              <caption className="sr-only">
                Diameters en paalaantallen waarvoor DropAI aanmeldingen verzamelt
              </caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="border-b border-paper-line bg-paper-soft/70 px-4 py-3 text-[11px] font-semibold tracking-[0.08em] text-paper-faint uppercase"
                  >
                    Diameter
                  </th>
                  <th
                    scope="col"
                    className="border-b border-paper-line bg-paper-soft/70 px-4 py-3 text-[11px] font-semibold tracking-[0.08em] text-paper-faint uppercase"
                  >
                    Paalaantal
                  </th>
                </tr>
              </thead>
              <tbody>
                {SIZE_TABLE.map((row) => (
                  <tr key={row.diameter}>
                    <th
                      scope="row"
                      className="border-b border-paper-line-soft px-4 py-3 font-medium whitespace-nowrap text-paper-ink"
                    >
                      {row.diameter}
                    </th>
                    <td className="border-b border-paper-line-soft px-4 py-3 text-paper-muted">
                      {row.poles}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-[13px] leading-relaxed text-paper-faint">
            Hoe je de diameter meet: van buitenkant frame tot buitenkant frame, over het midden. Tel
            de palen waar het net aan vastzit — dat zijn er meestal 6 of 8.
          </p>
        </div>
      </section>

      {/* Prijsindicatie */}
      <section className={`${SECTION} py-12 sm:py-16`}>
        <h2 className={H2}>Prijsindicatie</h2>
        <div className="mt-5 rounded-xl border border-paper-line bg-paper-card p-5 sm:p-6">
          <p className="text-[13px] font-semibold tracking-[0.08em] text-paper-faint uppercase">
            Indicatie — geen aanbieding
          </p>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-paper-ink">€ 89</p>
          <p className="mt-1 text-[13px] text-paper-muted">
            voor de set: veiligheidsnet + randafdekking, in jouw maat en met jouw paalaantal.
          </p>
          <p className="mt-4 text-[13px] leading-relaxed text-paper-muted">
            Dit bedrag is een schatting, geen prijs. We hebben nog geen inkoopprijs van een
            leverancier, dus we weten niet of het haalbaar is. Zodra dat wel zo is, staat de echte
            prijs hier — en pas dan kun je iets bestellen.
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-paper-muted">
            Voor de vergelijking: op amazon.nl kosten veiligheidsnetten € 32,99 tot € 59,90, een
            randafdekking € 38,79 en een hoes € 39,95 (gelezen 4 november 2026). Bij
            trampolinexl.nl lopen de onderdelen van € 19,95 tot € 129.
          </p>
        </div>
      </section>

      {/* Waarom maat + paalaantal */}
      <section className="border-y border-paper-line bg-paper-soft/50">
        <div className={`${SECTION} py-12 sm:py-16`}>
          <h2 className={H2}>Waarom exacte maat én paalaantal</h2>
          <p className={BODY}>
            Een net hangt aan de palen van jouw frame. Zit er een verschil tussen het aantal palen in
            de beschrijving en het aantal op je trampoline, dan past het net niet goed of sluit het
            niet aan. De diameter alleen is dus niet genoeg.
          </p>
          <p className={BODY}>
            Dat het misgaat, is te zien in bestaande aanbiedingen: op bol.com noemt één listing 8
            palen in de titel en 3 in de specificaties, en een koper meldt een verkeerd geleverd
            paalaantal.{" "}
            <span className="text-paper-faint">
              (Eigen observatie van DropAI op bol.com, 4 november 2026.)
            </span>
          </p>
          <p className={BODY}>
            Daarom vragen we beide gegevens, en daarom is de configuratie het product — niet het
            onderdeel.
          </p>
        </div>
      </section>

      <div className={`${SECTION} py-12 sm:py-16`}>
        <InterestForm />
      </div>
    </PublicShell>
  );
}
