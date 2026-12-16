import type { ReactNode } from "react";

/**
 * Concept / preview markers.
 *
 * The six SKUs on the shop are CONCEPTS: researched candidates with an
 * unverified supplier cost, no confirmed EU delivery time and no product
 * photography. Nothing on the shop is for sale yet, and every surface that
 * shows a product says so — on the home page, in the /shop grid and on each
 * product page.
 */

/** Compact pill for a card, a product title or a page header. */
export function ConceptBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border border-warn/40 bg-warn/[0.12] px-2.5 py-1",
        "text-[10px] font-bold tracking-[0.14em] text-warn uppercase",
        className,
      ].join(" ")}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-warn" />
      Concept · geen echte winkel
    </span>
  );
}

/** Block-level notice, used at the top of the home page and the /shop grid. */
export function ConceptBanner({ children }: { children?: ReactNode }) {
  return (
    <div
      role="note"
      className="rounded-2xl border border-warn/30 bg-warn/[0.08] p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-warn/40 text-[13px] font-bold text-warn"
        >
          i
        </span>
        <div>
          <p className="text-[14px] font-semibold text-warn">
            Dit is een conceptwinkel — de producten zijn voorbeelden, niet te koop
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-warn/90">
            De zes producten hieronder zijn onderzochte kandidaten: inkoopprijzen zijn nog niet
            bevestigd voor Nederlandse adressen, levertijden zijn nog niet bevestigd en er zijn nog
            geen productfoto&apos;s. Prijzen zijn indicatief. Er wordt niets verkocht of verzonden.
          </p>
          {children ? <div className="mt-2 text-[13px] text-warn/90">{children}</div> : null}
        </div>
      </div>
    </div>
  );
}

/** Short line for the product page, right under the title. */
export function ConceptProductNote() {
  return (
    <p className="mt-3 rounded-xl border border-warn/25 bg-warn/[0.07] px-4 py-3 text-[13px] leading-relaxed text-warn">
      <strong className="font-semibold">Conceptproduct.</strong> Dit product staat nog niet te
      koop: de inkoopprijs is niet bevestigd voor Nederlandse adressen, de levertijd is niet
      bevestigd en er is nog geen productfoto. Je kunt de bestelstroom wel helemaal doorlopen — met
      een gesimuleerde betaling.
    </p>
  );
}

/** The one line that must never be missing where a delivery time would go. */
export { DELIVERY_UNCONFIRMED } from "~/lib/catalog";
