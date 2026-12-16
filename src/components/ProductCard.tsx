import { Link } from "@tanstack/react-router";

import { ConceptBadge } from "~/components/Concept";
import { ProductTile } from "~/components/ShopShell";
import {
  CATALOG_CATEGORY_LABEL,
  DELIVERY_UNCONFIRMED,
  eur,
  type CatalogProduct,
} from "~/lib/catalog";

export function ProductCard({ product }: { product: CatalogProduct }) {
  return (
    <Link
      to="/shop/$slug"
      params={{ slug: product.slug }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-panel/60 transition-colors hover:border-accent/40 hover:bg-panel"
    >
      <div className="relative">
        <ProductTile
          name={product.name}
          category={CATALOG_CATEGORY_LABEL[product.category]}
          className="aspect-[4/3] w-full rounded-none border-0 border-b border-line"
        />
        <ConceptBadge className="absolute left-3 top-3 bg-canvas/90" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold tracking-[0.1em] text-faint uppercase">
          {CATALOG_CATEGORY_LABEL[product.category]}
        </p>
        <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-ink group-hover:text-ink">
          {product.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">
          {product.tagline}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-[15px] font-semibold text-ink tnum">{eur(product.sellPriceEur)}</p>
            <p className="text-[11px] text-faint">incl. 21% btw · conceptprijs</p>
          </div>
          <p className="max-w-[110px] text-right text-[11px] leading-snug text-faint">
            {DELIVERY_UNCONFIRMED}
          </p>
        </div>
      </div>
    </Link>
  );
}
