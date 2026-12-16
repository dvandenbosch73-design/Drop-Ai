import { Link, useRouterState } from "@tanstack/react-router";
import {
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
  type SVGProps,
} from "react";

import {
  IconBox,
  IconChart,
  IconClose,
  IconDashboard,
  IconMail,
  IconMenu,
  IconReceipt,
  IconSpark,
  IconTruck,
  LogoMark,
} from "~/components/icons";
import { adminLogout } from "~/lib/admin-auth";
import { catalogStats, orders } from "~/lib/data";
import { num } from "~/lib/format";

type NavIcon = ComponentType<SVGProps<SVGSVGElement>>;

interface LiveNavItem {
  label: string;
  to: "/admin" | "/admin/products" | "/admin/orders" | "/admin/signups";
  icon: NavIcon;
}

interface SoonNavItem {
  label: string;
  icon: NavIcon;
  hint: string;
}

const LIVE_NAV: LiveNavItem[] = [
  { label: "Dashboard", to: "/admin", icon: IconDashboard },
  { label: "Products", to: "/admin/products", icon: IconBox },
  { label: "Orders", to: "/admin/orders", icon: IconReceipt },
  { label: "Sign-ups", to: "/admin/signups", icon: IconMail },
];

const SOON_NAV: SoonNavItem[] = [
  { label: "Suppliers", icon: IconTruck, hint: "5 partners, mapped to every product" },
  { label: "Analytics", icon: IconChart, hint: "Traffic, conversion and cohort views" },
  { label: "AI Assistant", icon: IconSpark, hint: "Product research and ad copy" },
  { label: "Emails", icon: IconMail, hint: "5 automated campaigns" },
];

function isActive(pathname: string, to: string): boolean {
  // "/admin" is the console root only — /admin/products must not light it up.
  if (to === "/admin") return pathname === "/admin" || pathname === "/admin/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
      <p className="px-3 pb-2 text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">
        Workspace
      </p>

      {LIVE_NAV.map((item) => {
        const active = isActive(pathname, item.to);
        const Icon = item.icon;
        return (
          <Link
            key={item.label}
            to={item.to}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={[
              "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-white/[0.07] text-ink"
                : "text-muted hover:bg-white/[0.04] hover:text-ink",
            ].join(" ")}
          >
            <span
              className={[
                "absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-accent transition-opacity",
                active ? "opacity-100" : "opacity-0",
              ].join(" ")}
            />
            <Icon
              className={[
                "h-[18px] w-[18px] shrink-0",
                active ? "text-accent-soft" : "text-faint group-hover:text-muted",
              ].join(" ")}
            />
            {item.label}
          </Link>
        );
      })}

      <p className="px-3 pt-6 pb-2 text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">
        Coming next
      </p>

      {SOON_NAV.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            aria-disabled="true"
            title={`${item.label} — ${item.hint}. Shipping after the console review.`}
            className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-faint/80 select-none"
          >
            <Icon className="h-[18px] w-[18px] shrink-0 text-faint/60" />
            <span className="flex-1">{item.label}</span>
            <span className="rounded-md border border-line bg-white/[0.03] px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-faint uppercase">
              Soon
            </span>
          </div>
        );
      })}
    </nav>
  );
}

function SidebarFooter() {
  const [busy, setBusy] = useState(false);

  async function signOut() {
    if (busy) return;
    setBusy(true);
    try {
      await adminLogout();
    } finally {
      // Full document load: the session cookie is cleared server-side, so the
      // guard on /admin must re-run from scratch.
      window.location.assign("/admin/login");
    }
  }

  return (
    <div className="mx-3 mb-3 space-y-2">
      <Link
        to="/"
        className="flex items-center justify-between rounded-xl border border-line bg-white/[0.03] px-3 py-2.5 text-[12px] font-medium text-muted transition-colors hover:border-accent/40 hover:text-ink"
      >
        Naar de winkel
        <span aria-hidden="true" className="text-faint">
          ↗
        </span>
      </Link>
      <button
        type="button"
        onClick={signOut}
        disabled={busy}
        className="flex w-full items-center justify-between rounded-xl border border-line bg-white/[0.03] px-3 py-2.5 text-[12px] font-medium text-muted transition-colors hover:border-bad/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? "Signing out…" : "Sign out"}
        <span aria-hidden="true" className="text-faint">
          ⏻
        </span>
      </button>
      <div className="rounded-xl border border-line-soft bg-white/[0.02] p-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-good/60" />
          </span>
          <p className="text-xs font-medium text-muted">Demo workspace</p>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-faint">
          {catalogStats.activeProducts} products · {num(orders.length)} seeded orders · no live
          payments or supplier APIs
        </p>
      </div>
    </div>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="flex h-16 items-center gap-2.5 px-5">
        <LogoMark className="h-8 w-8" />
        <div className="leading-none">
          <div className="flex items-center gap-1.5">
            <p className="text-[15px] font-semibold tracking-tight text-ink">DropAI</p>
            <span className="rounded border border-accent/30 bg-accent/10 px-1 py-0.5 text-[9px] font-bold tracking-[0.1em] text-accent-soft uppercase">
              Admin
            </span>
          </div>
          <p className="mt-1 text-[10px] font-medium tracking-[0.12em] text-faint uppercase">
            Operator console
          </p>
        </div>
      </div>
      <NavLinks onNavigate={onNavigate} />
      <SidebarFooter />
    </>
  );
}

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <div className="min-h-dvh bg-canvas">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-panel lg:flex">
        <SidebarBody />
      </aside>

      {/* Mobile drawer */}
      <div
        className={[
          "fixed inset-0 z-50 lg:hidden",
          mobileOpen ? "pointer-events-auto" : "pointer-events-none",
        ].join(" ")}
        aria-hidden={!mobileOpen}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className={[
            "absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-200",
            mobileOpen ? "opacity-100" : "opacity-0",
          ].join(" ")}
        />
        <div
          className={[
            "absolute inset-y-0 left-0 flex w-[17rem] flex-col border-r border-line bg-panel shadow-2xl transition-transform duration-200",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          ].join(" ")}
        >
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="absolute right-3 top-4 rounded-lg p-1.5 text-faint hover:bg-white/5 hover:text-ink"
          >
            <IconClose className="h-5 w-5" />
          </button>
          <SidebarBody onNavigate={() => setMobileOpen(false)} />
        </div>
      </div>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-line bg-canvas/85 backdrop-blur-md">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6 lg:px-8 lg:py-4">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="-ml-1 rounded-lg p-2 text-muted hover:bg-white/5 hover:text-ink lg:hidden"
            >
              <IconMenu className="h-5 w-5" />
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-2">
                <h1 className="truncate text-base font-semibold tracking-tight text-ink sm:text-lg">
                  {title}
                </h1>
                <span className="inline-flex shrink-0 items-center rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-accent-soft uppercase">
                  Admin
                </span>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-warn/25 bg-warn/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-warn uppercase">
                  <span className="h-1 w-1 rounded-full bg-warn" />
                  Demo data
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-muted sm:text-[13px]">{subtitle}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {actions}
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-raised text-[11px] font-semibold text-muted">
                DR
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
