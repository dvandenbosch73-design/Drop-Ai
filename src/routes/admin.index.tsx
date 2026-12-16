import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "~/components/AppShell";
import { RevenueChart } from "~/components/RevenueChart";
import { Card, CardHeader, Delta, ProductThumb, StatCard, StatusPill } from "~/components/ui";
import {
  currentPeriod,
  dailySeries,
  formatDay,
  orders,
  percentChange,
  previousPeriod,
  recentOrders,
  topProductsByProfit,
  topTrafficChannel,
} from "~/lib/data";
import { num, pct, usd } from "~/lib/format";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Dashboard — DropAI admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const series = dailySeries(30);
  const topProducts = topProductsByProfit(5);
  const latest = recentOrders(8);

  const revenueDelta = percentChange(currentPeriod.revenue, previousPeriod.revenue);
  const profitDelta = percentChange(currentPeriod.profit, previousPeriod.profit);
  const orderDelta = percentChange(currentPeriod.orderCount, previousPeriod.orderCount);
  const marginDelta = currentPeriod.profitMarginPct - previousPeriod.profitMarginPct;

  const maxProductProfit = Math.max(
    ...topProducts.map((p) => p.profitPerUnit * p.unitsSold),
    1,
  );

  return (
    <AppShell
      title="Dashboard"
      subtitle="How the store is performing right now — revenue, margin and the products carrying it."
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Revenue"
          value={usd(currentPeriod.revenue)}
          period="last 30 days"
          delta={<Delta value={revenueDelta} />}
          accent
        />
        <StatCard
          label="Profit"
          value={usd(currentPeriod.profit)}
          period="last 30 days"
          delta={<Delta value={profitDelta} />}
        />
        <StatCard
          label="Orders"
          value={num(currentPeriod.orderCount)}
          period="last 30 days"
          delta={<Delta value={orderDelta} />}
        />
        <StatCard
          label="Profit margin"
          value={pct(currentPeriod.profitMarginPct)}
          period="last 30 days"
          delta={<Delta value={marginDelta} suffix="vs prior 30 days" />}
        />
      </div>

      <Card className="mt-4 sm:mt-5">
        <CardHeader
          title="Revenue vs profit"
          meta={`Daily, last ${series.length} days`}
          action={
            <span className="rounded-lg border border-line bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-muted">
              {usd(currentPeriod.revenue)} net
            </span>
          }
        />
        <RevenueChart series={series} />
        <div className="grid grid-cols-2 gap-px border-t border-line-soft bg-line-soft/60 sm:grid-cols-4">
          <Metric label="Avg order value" value={usd(currentPeriod.avgOrderValue)} />
          <Metric label="Conversion" value={pct(currentPeriod.conversionPct, 2)} />
          <Metric label="Return rate" value={pct(currentPeriod.returnRatePct)} />
          <Metric label="Top channel" value={topTrafficChannel.name} />
        </div>
      </Card>

      <div className="mt-4 grid items-start gap-4 sm:mt-5 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader
            title="Top products by profit"
            meta="All time, net of returns"
            action={
              <span className="text-[11px] text-faint">{num(orders.length)} orders total</span>
            }
          />
          <div className="divide-y divide-line-soft/70">
            {topProducts.map((product, index) => {
              const booked = product.profitPerUnit * product.unitsSold;
              return (
                <div key={product.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <span className="w-4 shrink-0 text-xs font-semibold text-faint tnum">
                    {index + 1}
                  </span>
                  <ProductThumb emoji={product.emoji} category={product.category} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{product.name}</p>
                    <p className="mt-0.5 text-[11px] text-faint">
                      {num(product.unitsSold)} units · {usd(product.profitPerUnit)} per unit
                    </p>
                  </div>
                  <div className="hidden w-24 shrink-0 sm:block">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-accent/70"
                        style={{ width: `${(booked / maxProductProfit) * 100}%` }}
                      />
                    </div>
                  </div>
                  <p className="w-20 shrink-0 text-right text-sm font-semibold text-ink tnum">
                    {usd(booked)}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader
            title="Recent orders"
            meta="Latest activity across the store"
            action={
              <span className="hidden text-[11px] text-faint sm:inline">
                {num(currentPeriod.netOrderCount)} net in 30d
              </span>
            }
          />
          <ul className="divide-y divide-line-soft/70">
            {latest.map((order) => (
              <li key={order.id} className="flex items-center gap-3 px-4 py-2.5 sm:px-5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-raised text-[11px] font-semibold text-muted">
                  {order.customerFirstName.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink">
                    {order.customerFirstName} · {order.productName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-faint">
                    {order.id} · {formatDay(order.createdAt)} · {order.country}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-[13px] font-semibold text-ink tnum">
                    {usd(order.revenue)}
                  </span>
                  <StatusPill status={order.status} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </AppShell>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-panel px-4 py-3 sm:px-5">
      <p className="text-[10px] font-medium tracking-[0.1em] text-faint uppercase">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-ink tnum">{value}</p>
    </div>
  );
}
