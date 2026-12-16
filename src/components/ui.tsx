import type { ReactNode } from "react";

import { IconArrowDown, IconArrowUp } from "~/components/icons";
import { CATEGORY_BY_ID, type CategoryId, type OrderStatus } from "~/lib/data";
import { signedPct } from "~/lib/format";

/* ------------------------------------------------------------------ *
 * Surfaces
 * ------------------------------------------------------------------ */

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-line bg-panel/80 shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset] ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  meta,
  action,
}: {
  title: string;
  meta?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line-soft px-4 py-3.5 sm:px-5">
      <div>
        <h2 className="text-sm font-semibold tracking-tight text-ink">{title}</h2>
        {meta ? <p className="mt-0.5 text-xs text-muted">{meta}</p> : null}
      </div>
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Numbers
 * ------------------------------------------------------------------ */

export function Delta({
  value,
  invert = false,
  suffix = "vs prior 30 days",
}: {
  value: number;
  invert?: boolean;
  suffix?: string;
}) {
  const flat = Math.abs(value) < 0.05;
  const positive = invert ? value < 0 : value > 0;
  const tone = flat ? "text-muted" : positive ? "text-good" : "text-bad";
  const Arrow = value >= 0 ? IconArrowUp : IconArrowDown;

  return (
    <span className="flex items-center gap-1.5 text-xs">
      <span className={`flex items-center gap-0.5 font-semibold tnum ${tone}`}>
        {flat ? null : <Arrow className="h-3 w-3" />}
        {flat ? "0.0%" : signedPct(value)}
      </span>
      <span className="hidden text-faint sm:inline">{suffix}</span>
    </span>
  );
}

export function StatCard({
  label,
  value,
  period,
  hint,
  delta,
  accent = false,
}: {
  label: string;
  value: string;
  /** Period label shown top-right, e.g. "last 30 days". */
  period?: string;
  hint?: string;
  delta?: ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={[
        "relative min-w-0 overflow-hidden rounded-2xl border border-line bg-panel/80 p-4 sm:p-5",
        accent ? "ring-1 ring-accent/25" : "",
      ].join(" ")}
    >
      {accent ? (
        <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-accent/15 blur-2xl" />
      ) : null}
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <p className="text-[11px] font-medium tracking-[0.1em] text-faint uppercase">
          {label}
        </p>
        {period ? (
          <span className="text-[10px] whitespace-nowrap text-faint/80">{period}</span>
        ) : null}
      </div>
      <p className="mt-2 text-[22px] font-semibold tracking-tight text-ink tnum sm:text-[26px]">
        {value}
      </p>
      <div className="mt-2.5 min-h-[18px]">
        {delta ?? <span className="text-xs text-faint">{hint}</span>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Status
 * ------------------------------------------------------------------ */

const STATUS_STYLE: Record<OrderStatus, string> = {
  paid: "border-sky-400/25 bg-sky-400/10 text-sky-300",
  fulfilled: "border-violet-400/25 bg-violet-400/10 text-violet-300",
  shipped: "border-indigo-400/25 bg-indigo-400/10 text-indigo-300",
  delivered: "border-good/25 bg-good/10 text-good",
  returned: "border-warn/25 bg-warn/10 text-warn",
  refunded: "border-bad/25 bg-bad/10 text-bad",
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  paid: "Paid",
  fulfilled: "Fulfilled",
  shipped: "Shipped",
  delivered: "Delivered",
  returned: "Returned",
  refunded: "Refunded",
};

export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${STATUS_STYLE[status]}`}
    >
      <span className="h-1 w-1 rounded-full bg-current" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium",
        active
          ? "border-good/25 bg-good/10 text-good"
          : "border-line bg-white/[0.03] text-faint",
      ].join(" ")}
    >
      <span className="h-1 w-1 rounded-full bg-current" />
      {active ? "Active" : "Paused"}
    </span>
  );
}

/* ------------------------------------------------------------------ *
 * Product thumbnail — a gradient tile, no external images
 * ------------------------------------------------------------------ */

export function ProductThumb({
  emoji,
  category,
  size = "md",
}: {
  emoji: string;
  category: CategoryId;
  size?: "sm" | "md";
}) {
  const cat = CATEGORY_BY_ID[category];
  const dims = size === "sm" ? "h-8 w-8 text-base" : "h-10 w-10 text-lg";
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-gradient-to-br ${cat.tile} ${dims}`}
    >
      <span className={cat.ink}>{emoji}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ *
 * Table scaffolding
 * ------------------------------------------------------------------ */

export function TableShell({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  );
}

export function Th({
  children,
  align = "left",
  className = "",
}: {
  children: ReactNode;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <th
      scope="col"
      className={[
        "border-b border-line-soft bg-panel/60 px-2.5 py-2.5 text-[10px] sm:px-3.5 sm:text-[11px] font-semibold tracking-[0.08em] text-faint uppercase whitespace-nowrap",
        align === "right" ? "text-right" : "text-left",
        className,
      ].join(" ")}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  align = "left",
  className = "",
}: {
  children: ReactNode;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <td
      className={[
        "border-b border-line-soft/70 px-2.5 py-3 align-middle text-ink/90 sm:px-3.5",
        align === "right" ? "text-right tnum" : "text-left",
        className,
      ].join(" ")}
    >
      {children}
    </td>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-14 text-center">
      <p className="text-sm font-medium text-muted">{message}</p>
      <p className="text-xs text-faint">Try a different search or clear the filters.</p>
    </div>
  );
}
