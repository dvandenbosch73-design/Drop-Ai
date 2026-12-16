import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { AppShell } from "~/components/AppShell";
import { IconSearch } from "~/components/icons";
import {
  ActiveBadge,
  Card,
  EmptyState,
  ProductThumb,
  StatCard,
  TableShell,
  Td,
  Th,
} from "~/components/ui";
import {
  CATEGORIES,
  catalogStats,
  products,
  type CategoryId,
  type Product,
} from "~/lib/data";
import { num, pct, usd } from "~/lib/format";

export const Route = createFileRoute("/admin/products")({
  head: () => ({
    meta: [
      { title: "Products — DropAI admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProductsPage,
});

type SortKey = "name" | "sellPrice" | "profitPerUnit" | "marginPct" | "unitsSold";

const SORTERS: Record<SortKey, (a: Product, b: Product) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  sellPrice: (a, b) => a.sellPrice - b.sellPrice,
  profitPerUnit: (a, b) => a.profitPerUnit - b.profitPerUnit,
  marginPct: (a, b) => a.marginPct - b.marginPct,
  unitsSold: (a, b) => a.unitsSold - b.unitsSold,
};

function ProductsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [sortKey, setSortKey] = useState<SortKey>("unitsSold");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory = category === "all" || product.category === category;
      if (!matchesCategory) return false;
      if (!needle) return true;
      return (
        product.name.toLowerCase().includes(needle) ||
        product.description.toLowerCase().includes(needle) ||
        product.supplierName.toLowerCase().includes(needle) ||
        product.categoryLabel.toLowerCase().includes(needle)
      );
    });
    const sorted = [...filtered].sort(SORTERS[sortKey]);
    return sortDir === "desc" ? sorted.reverse() : sorted;
  }, [query, category, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((dir) => (dir === "desc" ? "asc" : "desc"));
      return;
    }
    setSortKey(key);
    setSortDir("desc");
  }

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    for (const cat of CATEGORIES) {
      counts[cat.id] = products.filter((p) => p.category === cat.id).length;
    }
    return counts;
  }, []);

  return (
    <AppShell
      title="Products"
      subtitle="Every product in the catalog with its real cost, sell price and margin per unit."
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Active products"
          value={num(catalogStats.activeProducts)}
          hint={`of ${num(catalogStats.totalProducts)} in catalog`}
        />
        <StatCard
          label="Avg margin"
          value={pct(catalogStats.avgMarginPct)}
          hint="across all products"
        />
        <StatCard
          label="Avg profit / unit"
          value={usd(catalogStats.avgProfitPerUnit)}
          hint="before ad spend"
        />
        <StatCard
          label="Profit booked"
          value={usd(catalogStats.totalProfitBooked)}
          hint={`${num(catalogStats.totalUnitsSold)} units sold`}
        />
      </div>

      <Card className="mt-4 sm:mt-5">
        <div className="flex flex-col gap-3 border-b border-line-soft px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products, suppliers…"
              aria-label="Search products"
              className="w-full rounded-xl border border-line bg-canvas/70 py-2 pl-9 pr-3 text-sm text-ink placeholder:text-faint focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <FilterChip
              label="All"
              count={categoryCounts.all ?? 0}
              active={category === "all"}
              onClick={() => setCategory("all")}
            />
            {CATEGORIES.map((cat) => (
              <FilterChip
                key={cat.id}
                label={cat.label}
                count={categoryCounts[cat.id] ?? 0}
                active={category === cat.id}
                onClick={() => setCategory(cat.id)}
              />
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <EmptyState message={`No products match “${query.trim()}”.`} />
        ) : (
          <TableShell>
            <thead>
              <tr>
                <SortableTh
                  label="Product"
                  sortKey="name"
                  active={sortKey}
                  dir={sortDir}
                  onSort={toggleSort}
                />
                <Th className="hidden lg:table-cell">Category</Th>
                <Th className="hidden 2xl:table-cell">Supplier</Th>
                <Th align="right" className="hidden sm:table-cell">
                  Cost
                </Th>
                <SortableTh
                  label="Sell price"
                  shortLabel="Sell"
                  sortKey="sellPrice"
                  active={sortKey}
                  dir={sortDir}
                  onSort={toggleSort}
                  align="right"
                />
                <SortableTh
                  label="Profit / unit"
                  shortLabel="Profit"
                  sortKey="profitPerUnit"
                  active={sortKey}
                  dir={sortDir}
                  onSort={toggleSort}
                  align="right"
                />
                <SortableTh
                  label="Margin"
                  sortKey="marginPct"
                  active={sortKey}
                  dir={sortDir}
                  onSort={toggleSort}
                  align="right"
                  className="hidden sm:table-cell"
                />
                <SortableTh
                  label="Units"
                  sortKey="unitsSold"
                  active={sortKey}
                  dir={sortDir}
                  onSort={toggleSort}
                  align="right"
                  className="hidden md:table-cell"
                />
                <Th className="hidden sm:table-cell">Status</Th>
              </tr>
            </thead>
            <tbody>
              {visible.map((product) => (
                <tr key={product.id} className="group transition-colors hover:bg-white/[0.025]">
                  <Td>
                    <div className="flex items-center gap-3">
                      <ProductThumb emoji={product.emoji} category={product.category} />
                      <div className="max-w-[108px] min-w-0 overflow-hidden sm:max-w-[240px]">
                        <p className="truncate text-[13px] font-medium text-ink sm:text-sm">
                          {product.name}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-faint">
                          <span className="lg:hidden">{product.categoryLabel} · </span>
                          {product.supplierName}
                        </p>
                      </div>
                    </div>
                  </Td>
                  <Td className="hidden lg:table-cell">
                    <span className="text-[13px] whitespace-nowrap text-muted">
                      {product.categoryLabel}
                    </span>
                  </Td>
                  <Td className="hidden 2xl:table-cell">
                    <span className="text-[13px] whitespace-nowrap text-muted">
                      {product.supplierName}
                    </span>
                  </Td>
                  <Td align="right" className="hidden sm:table-cell">
                    <span className="text-[13px] text-muted tnum">{usd(product.costPrice)}</span>
                  </Td>
                  <Td align="right">
                    <span className="text-[13px] font-medium text-ink tnum">
                      {usd(product.sellPrice)}
                    </span>
                  </Td>
                  <Td align="right">
                    <span className="text-[13px] font-semibold text-good tnum">
                      {usd(product.profitPerUnit)}
                    </span>
                  </Td>
                  <Td align="right" className="hidden sm:table-cell">
                    <span className="inline-flex min-w-[52px] justify-center rounded-md border border-line bg-white/[0.03] px-1.5 py-0.5 text-[11px] font-medium text-muted tnum">
                      {pct(product.marginPct)}
                    </span>
                  </Td>
                  <Td align="right" className="hidden md:table-cell">
                    <span className="text-[13px] text-muted tnum">{num(product.unitsSold)}</span>
                  </Td>
                  <Td className="hidden sm:table-cell">
                    <ActiveBadge active={product.active} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft px-4 py-3 text-[11px] text-faint sm:px-5">
          <span>
            Showing {num(visible.length)} of {num(products.length)} products
          </span>
          <span>Profit and margin are derived from cost and sell price</span>
        </div>
      </Card>
    </AppShell>
  );
}

function FilterChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        "flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
        active
          ? "border-accent/40 bg-accent/15 text-ink"
          : "border-line bg-white/[0.02] text-muted hover:border-line hover:bg-white/[0.05] hover:text-ink",
      ].join(" ")}
    >
      {label}
      <span className={active ? "text-accent-soft tnum" : "text-faint tnum"}>{count}</span>
    </button>
  );
}

function SortableTh({
  label,
  shortLabel,
  sortKey,
  active,
  dir,
  onSort,
  align = "left",
  className = "",
}: {
  label: string;
  shortLabel?: string;
  sortKey: SortKey;
  active: SortKey;
  dir: "asc" | "desc";
  onSort: (key: SortKey) => void;
  align?: "left" | "right";
  className?: string;
}) {
  const isActive = active === sortKey;
  return (
    <th
      scope="col"
      aria-sort={isActive ? (dir === "asc" ? "ascending" : "descending") : "none"}
      className={[
        "border-b border-line-soft bg-panel/60 px-4 py-2.5 text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap",
        align === "right" ? "text-right" : "text-left",
        className,
      ].join(" ")}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={[
          "inline-flex items-center gap-1 uppercase transition-colors",
          isActive ? "text-ink" : "text-faint hover:text-muted",
        ].join(" ")}
      >
        <span className="sm:hidden">{shortLabel ?? label}</span>
        <span className="hidden sm:inline">{label}</span>
        <span className={isActive ? "text-accent-soft" : "text-faint/50"}>
          {isActive ? (dir === "asc" ? "↑" : "↓") : "↕"}
        </span>
      </button>
    </th>
  );
}
