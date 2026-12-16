import { Link, createFileRoute } from "@tanstack/react-router";

import { ConceptBanner } from "~/components/Concept";
import { ProductCard } from "~/components/ProductCard";
import { ShopShell } from "~/components/ShopShell";
import { LAUNCH_PRODUCTS } from "~/lib/catalog";

export const Route = createFileRoute("/shop/")({
  head: () => ({
    meta: [
      { title: "Shop — DropAI" },
      {
        name: "description",
        content:
          "De zes conceptproducten van DropAI: audio, verzorging en wonen. Conceptwinkel — nog niet te koop.",
      },
    ],
  }),
  component: ShopIndex,
});

function ShopIndex() {
  return (
    <ShopShell>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <nav aria-label="Kruimelpad" className="text-[12px] text-faint">
          <Link to="/" className="hover:text-muted hover:underline">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span className="text-muted">Shop</span>
        </nav>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Alle concepten
        </h1>
        <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-muted">
          Zes onderzochte kandidaten, allemaal met een indicatieve prijs inclusief 21% btw. Er is nog
          geen levertijd bevestigd en er zijn nog geen productfoto&apos;s.
        </p>

        <div className="mt-5">
          <ConceptBanner />
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LAUNCH_PRODUCTS.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>

        <p className="mt-8 rounded-xl border border-line bg-panel/60 px-4 py-3 text-[13px] leading-relaxed text-muted">
          Je kunt de bestelstroom volledig doorlopen: de bestelling wordt echt opgeslagen, de
          betaling is een simulatie — er wordt geen geld ontvangen.{" "}
          <Link to="/legal/returns" className="text-accent-soft hover:underline">
            Lees meer over retourneren
          </Link>
          .
        </p>
      </div>
    </ShopShell>
  );
}
