import { Link, createFileRoute } from "@tanstack/react-router";

import { ProductTile, ShopShell } from "~/components/ShopShell";
import { useCart } from "~/lib/cart";
import { CATALOG_CATEGORY_LABEL, SHIPPING_FEE_EUR, eur, vatIncluded } from "~/lib/catalog";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Winkelwagen — DropAI" },
      { name: "description", content: "Je winkelwagen bij DropAI. Prijzen inclusief btw." },
    ],
  }),
  component: CartPage,
});

function QtyControl({
  qty,
  onChange,
}: {
  qty: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="inline-flex items-center rounded-lg border border-line bg-canvas">
      <button
        type="button"
        onClick={() => onChange(qty - 1)}
        aria-label="Aantal verlagen"
        className="h-9 w-9 rounded-l-lg text-muted transition-colors hover:bg-white/5 hover:text-ink"
      >
        −
      </button>
      <input
        type="number"
        min={1}
        max={99}
        value={qty}
        aria-label="Aantal"
        onChange={(e) => {
          const next = Number.parseInt(e.target.value, 10);
          onChange(Number.isFinite(next) ? next : 1);
        }}
        className="h-9 w-12 border-x border-line bg-transparent text-center text-[13px] text-ink outline-none tnum [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => onChange(qty + 1)}
        aria-label="Aantal verhogen"
        className="h-9 w-9 rounded-r-lg text-muted transition-colors hover:bg-white/5 hover:text-ink"
      >
        +
      </button>
    </div>
  );
}

function CartPage() {
  const { lines, subtotal, shipping, total, hydrated, setQty, remove, isEmpty } = useCart();

  return (
    <ShopShell>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Winkelwagen</h1>

        {!hydrated ? (
          <p className="mt-6 text-[14px] text-muted">Winkelwagen laden…</p>
        ) : isEmpty ? (
          <div className="mt-8 rounded-2xl border border-line bg-panel/60 p-8 text-center">
            <p className="text-[15px] font-medium text-ink">Je winkelwagen is nog leeg.</p>
            <p className="mt-1 text-[13px] text-muted">
              Bekijk de zes producten in de winkel om te beginnen.
            </p>
            <Link
              to="/shop"
              className="mt-5 inline-flex rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
            >
              Naar de shop
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
            {/* Lines */}
            <ul className="space-y-3">
              {lines.map((line) => (
                <li
                  key={line.slug}
                  className="flex flex-col gap-4 rounded-2xl border border-line bg-panel/60 p-4 sm:flex-row sm:items-center"
                >
                  <ProductTile
                    name={line.product.name}
                    category={CATALOG_CATEGORY_LABEL[line.product.category]}
                    className="h-24 w-24 shrink-0"
                    compact
                  />

                  <div className="min-w-0 flex-1">
                    <Link
                      to="/shop/$slug"
                      params={{ slug: line.slug }}
                      className="text-[15px] font-semibold text-ink hover:underline"
                    >
                      {line.product.name}
                    </Link>
                    <p className="mt-0.5 text-[12px] text-muted">
                      {eur(line.product.sellPriceEur)} per stuk · incl. btw
                    </p>
                    <button
                      type="button"
                      onClick={() => remove(line.slug)}
                      className="mt-2 text-[12px] text-faint underline-offset-2 hover:text-bad hover:underline"
                    >
                      Verwijderen
                    </button>
                  </div>

                  <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
                    <QtyControl qty={line.qty} onChange={(next) => setQty(line.slug, next)} />
                    <p className="text-[15px] font-semibold text-ink tnum">
                      {eur(line.lineTotal)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {/* Summary */}
            <aside className="rounded-2xl border border-line bg-panel/80 p-5 lg:sticky lg:top-24">
              <h2 className="text-[15px] font-semibold text-ink">Overzicht</h2>

              <dl className="mt-4 space-y-2 text-[13px]">
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Subtotaal</dt>
                  <dd className="text-ink tnum">{eur(subtotal)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Verzendkosten (schatting)</dt>
                  <dd className="text-ink tnum">{eur(shipping)}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-line-soft pt-2">
                  <dt className="font-semibold text-ink">Totaal</dt>
                  <dd className="text-[16px] font-semibold text-ink tnum">{eur(total)}</dd>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <dt className="text-faint">Waarvan btw (21%)</dt>
                  <dd className="text-faint tnum">{eur(vatIncluded(total))}</dd>
                </div>
              </dl>

              <Link
                to="/checkout"
                className="mt-5 flex w-full items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Naar afrekenen
              </Link>

              <p className="mt-3 text-[12px] leading-relaxed text-faint">
                De verzendkosten van {eur(SHIPPING_FEE_EUR)} zijn een voorlopige schatting. Een
                echte vervoerderstarief voor Nederland is nog niet bevestigd. Alle prijzen zijn
                inclusief 21% btw.
              </p>

              <p className="mt-3 rounded-lg border border-warn/25 bg-warn/[0.07] px-3 py-2 text-[12px] leading-relaxed text-warn">
                Je kunt de bestelling doorlopen, maar de betaling is een simulatie: er wordt geen
                geld afgeschreven en er gaat niets naar een leverancier.
              </p>

              <Link
                to="/shop"
                className="mt-4 block text-center text-[13px] text-muted hover:text-ink hover:underline"
              >
                Verder winkelen
              </Link>
            </aside>
          </div>
        )}
      </div>
    </ShopShell>
  );
}
