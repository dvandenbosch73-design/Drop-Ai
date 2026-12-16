import { Link, createFileRoute } from "@tanstack/react-router";

import { ShopShell } from "~/components/ShopShell";
import { LEGAL_DOCS, LEGAL_ORDER } from "~/lib/legal";

export const Route = createFileRoute("/legal/")({
  head: () => ({
    meta: [
      { title: "Juridische informatie — DropAI" },
      {
        name: "description",
        content: "Voorwaarden, privacy, herroepingsrecht, verzending en colofon van DropAI.",
      },
    ],
  }),
  component: LegalIndex,
});

function LegalIndex() {
  return (
    <ShopShell>
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Juridische informatie
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          Alles wat je moet weten voordat je bestelt: voorwaarden, privacy, je 14 dagen
          bedenktijd en hoe wij verzenden.
        </p>

        <ul className="mt-8 space-y-3">
          {LEGAL_ORDER.map((key) => {
            const doc = LEGAL_DOCS[key];
            return (
              <li key={key}>
                <Link
                  to={`/legal/${key}` as string}
                  className="block rounded-xl border border-line bg-panel/60 p-4 transition-colors hover:border-accent/40 hover:bg-panel"
                >
                  <p className="text-[15px] font-semibold text-ink">{doc.title}</p>
                  <p className="mt-1 text-[13px] text-muted">{doc.summary}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </ShopShell>
  );
}
