import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { AppShell } from "~/components/AppShell";
import { IconSearch } from "~/components/icons";
import {
  Card,
  EmptyState,
  StatCard,
  StatusPill,
  TableShell,
  Td,
  Th,
} from "~/components/ui";
import {
  ORDER_STATUSES,
  formatDay,
  formatDayFull,
  metricsForWindow,
  orders,
  type OrderStatus,
} from "~/lib/data";
import { num, pct, usd } from "~/lib/format";
import {
  ORDER_STATUS_LABEL_EN,
  formatCents,
  type OrderStatus as RealOrderStatus,
  type OrderSummary,
} from "~/lib/order-types";
import { listOrders } from "~/lib/orders";

export const Route = createFileRoute("/admin/orders/")({
  head: () => ({
    meta: [
      { title: "Orders — DropAI admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async (): Promise<{ realOrders: OrderSummary[]; readError: boolean }> => {
    try {
      const realOrders = await listOrders({ data: { limit: 100 } });
      return { realOrders, readError: false };
    } catch {
      return { realOrders: [], readError: true };
    }
  },
  component: OrdersPage,
});

const STATUS_LABEL: Record<OrderStatus, string> = {
  paid: "Paid",
  fulfilled: "Fulfilled",
  shipped: "Shipped",
  delivered: "Delivered",
  returned: "Returned",
  refunded: "Refunded",
};

const REAL_STATUS_TONE: Record<RealOrderStatus, string> = {
  pending_payment: "border-warn/40 bg-warn/10 text-warn",
  paid_test: "border-accent/40 bg-accent/15 text-accent-soft",
  supplier_ordered: "border-line-soft bg-white/[0.04] text-muted",
  shipped: "border-good/30 bg-good/10 text-good",
  delivered: "border-good/40 bg-good/15 text-good",
  return_requested: "border-warn/40 bg-warn/10 text-warn",
  returned: "border-bad/30 bg-bad/10 text-bad",
  cancelled: "border-bad/30 bg-bad/10 text-bad",
};

function RealStatusBadge({ status }: { status: RealOrderStatus }) {
  return (
    <span
      className={[
        "inline-flex whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium",
        REAL_STATUS_TONE[status],
      ].join(" ")}
    >
      {ORDER_STATUS_LABEL_EN[status]}
    </span>
  );
}

function formatRealDate(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Real rows in data/orders.sqlite — the only orders that actually exist. */
function RealOrdersSection({
  realOrders,
  readError,
}: {
  realOrders: OrderSummary[];
  readError: boolean;
}) {
  return (
    <Card className="border-accent/25">
      <div className="flex flex-col gap-1 border-b border-line-soft px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">Real orders (this database)</h2>
          <span className="rounded-md border border-accent/40 bg-accent/15 px-2 py-0.5 text-[11px] font-medium text-accent-soft tnum">
            {num(realOrders.length)} {realOrders.length === 1 ? "row" : "rows"} in SQLite
          </span>
        </div>
        <p className="text-xs leading-relaxed text-muted">
          Written by the shop&apos;s checkout into <code className="text-faint">data/orders.sqlite</code>.
          Payment is simulated — no money was taken for any of these. Everything in the table below
          this section is generated demo data.
        </p>
      </div>

      {readError ? (
        <div className="px-4 py-10 text-center sm:px-5">
          <p className="text-sm font-medium text-bad">Could not read the order database.</p>
          <p className="mt-1 text-xs text-faint">The demo table below still works.</p>
        </div>
      ) : realOrders.length === 0 ? (
        <div className="px-4 py-10 text-center sm:px-5">
          <p className="text-sm font-medium text-muted">No real orders yet.</p>
          <p className="mt-1 text-xs text-faint">
            Complete the checkout at{" "}
            <Link to="/checkout" className="text-accent-soft hover:underline">
              /checkout
            </Link>{" "}
            to create one — the row will appear here.
          </p>
        </div>
      ) : (
        <TableShell>
          <thead>
            <tr>
              <Th>Order</Th>
              <Th className="hidden sm:table-cell">Date</Th>
              <Th className="hidden md:table-cell">Customer</Th>
              <Th>Status</Th>
              <Th align="right">Total</Th>
              <Th align="right"> </Th>
            </tr>
          </thead>
          <tbody>
            {realOrders.map((order) => (
              <tr key={order.id} className="transition-colors hover:bg-white/[0.025]">
                <Td>
                  <Link
                    to="/admin/orders/$id"
                    params={{ id: order.id }}
                    className="text-[13px] font-medium whitespace-nowrap text-ink tnum hover:text-accent-soft hover:underline"
                  >
                    {order.orderNumber}
                  </Link>
                  <p className="mt-0.5 text-[11px] text-faint sm:hidden">
                    {formatRealDate(order.createdAt)}
                  </p>
                </Td>
                <Td className="hidden sm:table-cell">
                  <span className="text-[13px] whitespace-nowrap text-muted">
                    {formatRealDate(order.createdAt)}
                  </span>
                </Td>
                <Td className="hidden md:table-cell">
                  <span className="text-[13px] text-muted">{order.email}</span>
                </Td>
                <Td>
                  <RealStatusBadge status={order.status} />
                </Td>
                <Td align="right">
                  <span className="text-[13px] font-medium whitespace-nowrap text-ink tnum">
                    {formatCents(order.totalCents)}
                  </span>
                </Td>
                <Td align="right">
                  <Link
                    to="/admin/orders/$id"
                    params={{ id: order.id }}
                    className="text-[12px] whitespace-nowrap text-accent-soft hover:underline"
                  >
                    View →
                  </Link>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </Card>
  );
}

function OrdersPage() {
  const { realOrders, readError } = Route.useLoaderData();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");

  const period = useMemo(() => metricsForWindow(90), []);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: orders.length };
    for (const s of ORDER_STATUSES) {
      counts[s] = orders.filter((o) => o.status === s).length;
    }
    return counts;
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (status !== "all" && order.status !== status) return false;
      if (!needle) return true;
      return (
        order.id.toLowerCase().includes(needle) ||
        order.customerFirstName.toLowerCase().includes(needle) ||
        order.productName.toLowerCase().includes(needle) ||
        order.country.toLowerCase().includes(needle) ||
        order.supplierName.toLowerCase().includes(needle)
      );
    });
  }, [query, status]);

  return (
    <AppShell
      title="Orders"
      subtitle="Real orders from this database first, then the seeded demo set the dashboard is built on."
    >
      <RealOrdersSection realOrders={realOrders} readError={readError} />

      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">
          Demo orders <span className="font-normal text-faint">(generated data — not real)</span>
        </h2>
        <p className="max-w-xl text-[11px] leading-relaxed text-faint">
          These {num(orders.length)} orders are produced by <code>src/lib/data.ts</code> for the
          dashboard demo. They were never placed, paid or shipped. Statuses below are invented.
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Demo orders"
          value={num(period.orderCount)}
          period={`last ${period.days} days`}
          hint={`${num(period.netOrderCount)} kept · ${num(period.orderCount - period.netOrderCount)} returned`}
        />
        <StatCard
          label="Demo net revenue"
          value={usd(period.revenue)}
          hint="excludes returns & refunds"
        />
        <StatCard
          label="Demo net profit"
          value={usd(period.profit)}
          hint={`${pct(period.profitMarginPct)} margin`}
        />
        <StatCard
          label="Demo return rate"
          value={pct(period.returnRatePct)}
          hint={`${num(period.orderCount - period.netOrderCount)} returned or refunded`}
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
              placeholder="Search order ID, customer, product…"
              aria-label="Search orders"
              className="w-full rounded-xl border border-line bg-canvas/70 py-2 pl-9 pr-3 text-sm text-ink placeholder:text-faint focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <StatusChip
              label="All"
              count={statusCounts.all ?? 0}
              active={status === "all"}
              onClick={() => setStatus("all")}
            />
            {ORDER_STATUSES.map((s) => (
              <StatusChip
                key={s}
                label={STATUS_LABEL[s]}
                count={statusCounts[s] ?? 0}
                active={status === s}
                onClick={() => setStatus(s)}
              />
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            message={
              query.trim()
                ? `No orders match “${query.trim()}”.`
                : "No orders with that status yet."
            }
          />
        ) : (
          <TableShell>
            <thead>
              <tr>
                <Th>Order</Th>
                <Th className="hidden sm:table-cell">Customer</Th>
                <Th className="hidden lg:table-cell">Country</Th>
                <Th>Product</Th>
                <Th align="right" className="hidden sm:table-cell">
                  Qty
                </Th>
                <Th align="right">Revenue</Th>
                <Th align="right" className="hidden md:table-cell">
                  Profit
                </Th>
                <Th className="hidden sm:table-cell">Status</Th>
                <Th className="hidden 2xl:table-cell">Supplier</Th>
              </tr>
            </thead>
            <tbody>
              {visible.map((order) => (
                <tr key={order.id} className="transition-colors hover:bg-white/[0.025]">
                  <Td>
                    <p className="text-[13px] font-medium whitespace-nowrap text-ink tnum">
                      {order.id}
                    </p>
                    <p className="mt-0.5 text-[11px] whitespace-nowrap text-faint">
                      {formatDay(order.createdAt)}
                      <span className="sm:hidden"> · {order.customerFirstName}</span>
                    </p>
                  </Td>
                  <Td className="hidden sm:table-cell">
                    <span className="text-[13px] text-ink/90">{order.customerFirstName}</span>
                  </Td>
                  <Td className="hidden lg:table-cell">
                    <span className="text-[13px] whitespace-nowrap text-muted">{order.country}</span>
                  </Td>
                  <Td>
                    <p className="max-w-[150px] truncate text-[13px] text-ink/90 sm:max-w-[220px]">
                      {order.productName}
                    </p>
                    <div className="mt-1 sm:hidden">
                      <StatusPill status={order.status} />
                    </div>
                  </Td>
                  <Td align="right" className="hidden sm:table-cell">
                    <span className="text-[13px] text-muted tnum">{order.quantity}</span>
                  </Td>
                  <Td align="right">
                    <span className="text-[13px] font-medium whitespace-nowrap text-ink tnum">
                      {usd(order.revenue)}
                    </span>
                  </Td>
                  <Td align="right" className="hidden md:table-cell">
                    <span
                      className={[
                        "text-[13px] whitespace-nowrap tnum",
                        order.countsTowardRevenue ? "text-good" : "text-faint line-through",
                      ].join(" ")}
                    >
                      {usd(order.profit)}
                    </span>
                  </Td>
                  <Td className="hidden sm:table-cell">
                    <StatusPill status={order.status} />
                  </Td>
                  <Td className="hidden 2xl:table-cell">
                    <span className="text-[13px] whitespace-nowrap text-muted">
                      {order.supplierName}
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft px-4 py-3 text-[11px] text-faint sm:px-5">
          <span>
            Showing {num(visible.length)} of {num(orders.length)} demo orders
          </span>
          {orders.length > 0 ? (
            <span>
              {formatDayFull(orders[orders.length - 1]!.createdAt)} –{" "}
              {formatDayFull(orders[0]!.createdAt)}
            </span>
          ) : null}
        </div>
      </Card>
    </AppShell>
  );
}

function StatusChip({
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
          : "border-line bg-white/[0.02] text-muted hover:bg-white/[0.05] hover:text-ink",
      ].join(" ")}
    >
      {label}
      <span className={active ? "text-accent-soft tnum" : "text-faint tnum"}>{count}</span>
    </button>
  );
}
