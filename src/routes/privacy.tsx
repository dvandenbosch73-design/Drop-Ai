import { createFileRoute } from "@tanstack/react-router";

import { CONTACT_EMAIL, InterestNotice, PublicShell } from "~/components/PublicShell";
import { DEMO_META, DEMO_MODE } from "~/lib/demo";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      ...DEMO_META,
      { title: "Privacy — DropAI" },
      {
        name: "description",
        content:
          "Wat DropAI opslaat als je je aanmeldt: je e-mailadres, de gekozen diameter, het paalaantal, het onderdeel en de datum. Waarom, hoe lang, en hoe je het laat verwijderen.",
      },
      { property: "og:type", content: "article" },
      { property: "og:title", content: "Privacy — DropAI" },
      {
        property: "og:description",
        content:
          "We bewaren je e-mailadres en de configuratie die je kiest, om je één keer te melden wanneer die maat leverbaar is. Verder niets.",
      },
      { property: "og:image", content: "/hero-trampoline.png" },
      { property: "og:locale", content: "nl_NL" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrivacyPage,
});

const SECTION = "mx-auto w-full max-w-3xl px-4 sm:px-6";
const H2 = "text-lg font-semibold tracking-tight text-paper-ink sm:text-xl";
const BODY = "mt-2 text-[15px] leading-relaxed text-paper-muted";

function PrivacyPage() {
  return (
    <PublicShell>
      <div className={`${SECTION} py-10 sm:py-14`}>
        <InterestNotice />

        <h1 className="mt-6 text-[28px] leading-tight font-semibold tracking-tight text-paper-ink sm:text-4xl">
          Privacy
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-paper-muted sm:text-base">
          DropAI verzamelt zo weinig mogelijk: alleen wat nodig is om je te kunnen mailen als jouw
          maat leverbaar is. Hieronder staat precies wat dat is.
        </p>

        {DEMO_MODE ? (
          <div className="mt-6 rounded-xl border border-brand/30 bg-brand-tint/60 p-4 sm:p-5">
            <p className="text-[14px] leading-relaxed text-paper-muted">
              <strong className="font-semibold text-paper-ink">Deze pagina is nu een demo.</strong>{" "}
              Er wordt op dit moment niets opgeslagen en er gaat geen e-mail de deur uit: wat je in
              het formulier invult, blijft in je eigen browser. De tekst hieronder beschrijft wat een
              echte toetspagina met je gegevens zou doen.
            </p>
          </div>
        ) : null}

        <div className="mt-8 space-y-4">
          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>Wat we opslaan als je je aanmeldt</h2>
            <ul className="mt-2 space-y-2 text-[15px] leading-relaxed text-paper-muted">
              <li>je e-mailadres;</li>
              <li>de gekozen diameter;</li>
              <li>het gekozen aantal palen;</li>
              <li>het gekozen onderdeel (net, randafdekking, hoes of de set);</li>
              <li>de datum en tijd van je aanmelding;</li>
              <li>
                de vraag die je eventueel in het vrije tekstveld typt — dat veld is niet verplicht.
              </li>
            </ul>
            <p className="mt-3 text-[13px] leading-relaxed text-paper-faint">
              Meer niet. Geen naam, geen adres, geen telefoonnummer, geen betaalgegevens — die
              vragen we nergens.
            </p>
          </section>

          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>Waarom we dat opslaan</h2>
            <p className={BODY}>
              Om je één keer te kunnen mailen wanneer de maat die jij koos leverbaar is. En om te
              zien welke maten en paalaantallen mensen echt nodig hebben, zodat we weten wat we
              zouden moeten inkopen.
            </p>
            <p className={BODY}>
              Grondslag: je meldt je zelf aan, dus met je toestemming. Je kunt die toestemming
              altijd intrekken door je aanmelding te laten verwijderen.
            </p>
          </section>

          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>Wat we niet doen</h2>
            <ul className="mt-2 space-y-2 text-[15px] leading-relaxed text-paper-muted">
              <li>We delen je gegevens met niemand. Niet met leveranciers, niet met adverteerders.</li>
              <li>We verkopen je gegevens niet.</li>
              <li>
                We sturen je geen nieuwsbrief en geen reclame. Je hoort van ons als jouw maat
                leverbaar is — daar ging je aanmelding over.
              </li>
              <li>
                Op deze pagina&rsquo;s staan geen advertentie- of analysediensten van derden en we
                plaatsen geen tracking-cookies.
              </li>
            </ul>
          </section>

          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>Hoe lang we het bewaren</h2>
            <p className={BODY}>
              Tot we je hebben gemeld dat je maat leverbaar is, of tot je je afmeldt of je
              aanmelding laat verwijderen — wat eerder komt. Daarna gaat de aanmelding weg. Blijkt
              een maat niet leverbaar te worden, dan laten we het je weten en verwijderen we de
              aanmelding.
            </p>
          </section>

          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>Je aanmelding verwijderen</h2>
            <p className={BODY}>
              Mail naar{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-medium break-all text-brand hover:underline"
              >
                {CONTACT_EMAIL}
              </a>{" "}
              met het e-mailadres waarmee je je hebt aangemeld. Je hoeft geen reden op te geven. We
              verwijderen de aanmelding en laten je weten dat het gebeurd is.
            </p>
            <p className={BODY}>
              Je kunt op hetzelfde adres ook vragen welke gegevens we van je hebben, of vragen om ze
              te corrigeren.
            </p>
          </section>

          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>Twee praktische details</h2>
            <p className={BODY}>
              Om te voorkomen dat iemand het formulier automatisch volspamt, houden we het IP-adres
              van een aanmelding maximaal één minuut in het geheugen bij. Dat adres wordt niet
              opgeslagen en niet aan je aanmelding gekoppeld.
            </p>
            <p className={BODY}>
              De lettertypes op deze site worden geladen vanaf Google Fonts. Daarbij wordt je
              IP-adres aan Google doorgegeven. Er worden daarbij geen cookies van Google geplaatst.
            </p>
          </section>

          <section className="rounded-xl border border-paper-line bg-paper-card p-5">
            <h2 className={H2}>Wie is verantwoordelijk</h2>
            <p className={BODY}>
              DropAI is een klein project in de interessefase; er zijn nog geen bedrijfsgegevens om
              te vermelden. Voor alles rond je gegevens gebruik je het e-mailadres hierboven.
            </p>
          </section>
        </div>

        <p className="mt-6 text-[12px] text-paper-faint">Laatst bijgewerkt: 6 november 2026.</p>
      </div>
    </PublicShell>
  );
}
