import { Link } from "@tanstack/react-router";

import { ShopShell } from "~/components/ShopShell";
import { LEGAL_DOCS, LEGAL_ORDER, legalDoc, type LegalBlock } from "~/lib/legal";

function Block({ block }: { block: LegalBlock }) {
  if (Array.isArray(block)) {
    return (
      <ul className="mt-2 space-y-1.5">
        {block.map((item) => (
          <li key={item} className="flex gap-2 text-[14px] leading-relaxed text-muted">
            <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-faint" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  }
  return <p className="mt-2 text-[14px] leading-relaxed text-muted">{block}</p>;
}

export function LegalPage({ slug }: { slug: string }) {
  const doc = legalDoc(slug);

  if (!doc) {
    return (
      <ShopShell>
        <div className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
          <h1 className="text-xl font-semibold text-ink">Deze pagina bestaat niet</h1>
          <Link to="/legal" className="mt-4 inline-flex text-[13px] text-accent-soft hover:underline">
            Alle juridische informatie
          </Link>
        </div>
      </ShopShell>
    );
  }

  return (
    <ShopShell>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <nav aria-label="Kruimelpad" className="text-[12px] text-faint">
          <Link to="/" className="hover:text-muted hover:underline">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <Link to="/legal" className="hover:text-muted hover:underline">
            Juridisch
          </Link>
          <span className="mx-1.5">/</span>
          <span className="text-muted">{doc.title}</span>
        </nav>

        <div className="mt-5 grid gap-10 lg:grid-cols-[1fr_260px] lg:items-start">
          <article>
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {doc.title}
            </h1>
            <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">{doc.summary}</p>

            <div className="mt-5 rounded-xl border border-warn/25 bg-warn/[0.07] px-4 py-3 text-[12px] leading-relaxed text-warn">
              <strong className="font-semibold">Concepttekst.</strong> Alle bedrijfsgegevens staan
              als <span className="font-semibold">[INVULLEN: …]</span> in de tekst en moeten worden
              ingevuld voordat de winkel open gaat. Deze tekst is nog niet juridisch gecontroleerd.
            </div>

            <div className="mt-8 space-y-8">
              {doc.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="text-[16px] font-semibold text-ink">{section.heading}</h2>
                  {section.blocks.map((block, i) => (
                    <Block key={i} block={block} />
                  ))}
                </section>
              ))}
            </div>

            <p className="mt-10 border-t border-line-soft pt-4 text-[12px] text-faint">
              Laatst bijgewerkt: [INVULLEN: datum]. Vragen over deze tekst? Mail{" "}
              [INVULLEN: e-mailadres klantenservice].
            </p>
          </article>

          <aside className="rounded-2xl border border-line bg-panel/60 p-4 lg:sticky lg:top-24">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
              Juridische informatie
            </p>
            <ul className="mt-3 space-y-1">
              {LEGAL_ORDER.map((key) => {
                const item = LEGAL_DOCS[key];
                const active = key === doc.slug;
                return (
                  <li key={key}>
                    <Link
                      to={`/legal/${key}` as string}
                      className={[
                        "block rounded-lg px-2.5 py-2 text-[13px] transition-colors",
                        active
                          ? "bg-white/[0.06] font-semibold text-ink"
                          : "text-muted hover:bg-white/[0.04] hover:text-ink",
                      ].join(" ")}
                    >
                      {item.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 border-t border-line-soft pt-3 text-[12px] leading-relaxed text-faint">
              Betalen is nog niet actief. Je kunt de bestelstroom doorlopen, maar de betaling is
              een simulatie: er wordt geen geld ontvangen en er wordt niets bij een leverancier
              besteld.
            </p>
          </aside>
        </div>
      </div>
    </ShopShell>
  );
}
