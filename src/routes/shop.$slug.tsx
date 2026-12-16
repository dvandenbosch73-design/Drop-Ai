import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ConceptBadge, ConceptProductNote, DELIVERY_UNCONFIRMED } from "~/components/Concept";
import { ProductTile, ShopShell, TrustStrip } from "~/components/ShopShell";
import { useCart } from "~/lib/cart";
import {
  CATALOG_CATEGORY_LABEL,
  LAUNCH_PRODUCTS,
  eur,
  findProduct,
  vatIncluded,
} from "~/lib/catalog";

export const Route = createFileRoute("/shop/$slug")({
  head: ({ params }) => {
    const product = findProduct(params.slug);
    return {
      meta: [
        { title: product ? `${product.name} — DropAI` : "Product niet gevonden — DropAI" },
        {
          name: "description",
          content: product ? product.tagline : "Dit product bestaat niet (meer) in onze winkel.",
        },
      ],
    };
  },
  component: ProductDetail,
});

function AddToCartButton({ slug }: { slug: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => {
          add(slug, 1);
          setAdded(true);
          window.setTimeout(() => setAdded(false), 2200);
        }}
        className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
      >
        {added ? "Toegevoegd aan winkelwagen" : "In winkelwagen"}
      </button>
      <Link
        to="/cart"
        className="inline-flex items-center rounded-xl border border-line bg-panel/70 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-line-soft hover:bg-raised"
      >
        Naar winkelwagen
      </Link>
    </div>
  );
}

function ProductDetail() {
  const { slug } = Route.useParams();
  const product = findProduct(slug);

  if (!product) {
    return (
      <ShopShell>
        <div className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
          <h1 className="text-xl font-semibold text-ink">Dit product bestaat niet</h1>
          <p className="mt-2 text-[14px] text-muted">
            Misschien is de link oud of het product uit de selectie gehaald.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
          >
            Terug naar de shop
          </Link>
        </div>
      </ShopShell>
    );
  }

  const others = LAUNCH_PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 3);

  return (
    <ShopShell>
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <nav aria-label="Kruimelpad" className="text-[12px] text-faint">
          <Link to="/" className="hover:text-muted hover:underline">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <Link to="/shop" className="hover:text-muted hover:underline">
            Shop
          </Link>
          <span className="mx-1.5">/</span>
          <span className="text-muted">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Image placeholder */}
          <div>
            <ProductTile
              name={product.name}
              category={CATALOG_CATEGORY_LABEL[product.category]}
              className="aspect-square w-full"
            />
            <p className="mt-2 text-[11px] text-faint">
              Nog geen productfoto: dit is een tijdelijke weergave tot de leveranciersfoto's zijn
              gecontroleerd.
            </p>
          </div>

          {/* Buy box */}
          <div>
            <ConceptBadge />

            <p className="mt-3 text-[11px] font-semibold tracking-[0.1em] text-faint uppercase">
              {CATALOG_CATEGORY_LABEL[product.category]}
            </p>
            <h1 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="text-2xl font-semibold text-ink tnum">{eur(product.sellPriceEur)}</p>
              <p className="text-[12px] text-muted">
                inclusief 21% btw ({eur(vatIncluded(product.sellPriceEur))} btw)
              </p>
            </div>

            <p className="mt-2 text-[13px] text-muted">
              {DELIVERY_UNCONFIRMED}. Er is nog geen EU-verzendtijd en geen verzendtarief bij een
              leverancier bevestigd, dus noemen we geen aantal dagen.
            </p>

            <div className="mt-6">
              <AddToCartButton slug={product.slug} />
            </div>

            <ConceptProductNote />

            <p className="mt-4 text-[13px] leading-relaxed text-muted">
              <strong className="font-semibold text-ink">Retourneren:</strong> je hebt 14 dagen
              bedenktijd na ontvangst (herroepingsrecht).{" "}
              <Link to="/legal/returns" className="text-accent-soft hover:underline">
                Zo werkt retourneren
              </Link>
              .
            </p>

            <p className="mt-6 text-[14px] leading-relaxed text-muted">{product.description}</p>
          </div>
        </div>

        {/* Specs */}
        <section className="mt-12">
          <h2 className="text-lg font-semibold tracking-tight text-ink">Specificaties</h2>
          <dl className="mt-4 overflow-hidden rounded-2xl border border-line">
            {product.specs.map((spec, i) => (
              <div
                key={spec.label}
                className={[
                  "grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[220px_1fr] sm:gap-4",
                  i % 2 === 0 ? "bg-panel/60" : "bg-panel/30",
                ].join(" ")}
              >
                <dt className="text-[13px] font-medium text-muted">{spec.label}</dt>
                <dd className="text-[13px] text-ink">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-10">
          <TrustStrip />
        </section>

        {/* Other products */}
        <section className="mt-12">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-ink">Ook in de winkel</h2>
            <Link to="/shop" className="text-[13px] font-semibold text-accent-soft hover:underline">
              Alles bekijken →
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {others.map((p) => (
              <Link
                key={p.slug}
                to="/shop/$slug"
                params={{ slug: p.slug }}
                className="rounded-xl border border-line bg-panel/60 p-4 transition-colors hover:border-accent/40"
              >
                <p className="text-[14px] font-semibold text-ink">{p.name}</p>
                <p className="mt-1 text-[13px] text-muted tnum">{eur(p.sellPriceEur)} · concept</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </ShopShell>
  );
}
