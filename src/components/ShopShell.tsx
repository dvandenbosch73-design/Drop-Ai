import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import { IconClose, IconMenu, LogoMark } from "~/components/icons";
import { useCart } from "~/lib/cart";

const NAV = [
  { label: "Shop", to: "/shop" },
  { label: "Retourneren", to: "/legal/returns" },
  { label: "Verzending", to: "/legal/shipping" },
] as const;

function isActive(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function CartBadge() {
  const { count, hydrated } = useCart();
  // Rendered only after the cart has been read from localStorage, so the
  // server-rendered HTML and the first client render agree.
  if (!hydrated || count === 0) return null;
  return (
    <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold text-white tnum">
      {count}
    </span>
  );
}

function ShopHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="DropAI, naar de homepage">
          <LogoMark className="h-8 w-8" />
          <span className="text-[17px] font-semibold tracking-tight text-ink">DropAI</span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={[
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(pathname, item.to)
                  ? "bg-white/[0.06] text-ink"
                  : "text-muted hover:bg-white/[0.04] hover:text-ink",
              ].join(" ")}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <Link
            to="/cart"
            className="flex items-center rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-white/[0.04] hover:text-ink"
          >
            Winkelwagen
            <CartBadge />
          </Link>
          <Link
            to="/admin"
            title="Beheerdersomgeving — niet de winkel"
            className="hidden items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-semibold tracking-wide text-faint uppercase transition-colors hover:border-line-soft hover:text-muted sm:flex"
          >
            Admin
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Menu sluiten" : "Menu openen"}
            aria-expanded={open}
            className="rounded-lg p-2 text-muted hover:bg-white/5 hover:text-ink md:hidden"
          >
            {open ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-panel md:hidden">
          <nav className="mx-auto flex w-full max-w-6xl flex-col px-4 py-2">
            {[...NAV, { label: "Winkelwagen", to: "/cart" }, { label: "Admin", to: "/admin" }].map(
              (item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted hover:bg-white/[0.04] hover:text-ink"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

const FOOTER_LEGAL = [
  { label: "Algemene voorwaarden", to: "/legal/terms" },
  { label: "Privacyverklaring", to: "/legal/privacy" },
  { label: "Herroepingsrecht & retourneren", to: "/legal/returns" },
  { label: "Verzending & levering", to: "/legal/shipping" },
  { label: "Colofon", to: "/legal/imprint" },
] as const;

function ShopFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-panel/60">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-7 w-7" />
              <span className="text-[15px] font-semibold tracking-tight text-ink">DropAI</span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              Zes conceptproducten voor thuis: tech, verzorging en wonen. Prijzen zijn indicatief
              en inclusief btw.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
              Klantenservice
            </p>
            <ul className="mt-3 space-y-2">
              {FOOTER_LEGAL.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-[13px] text-muted hover:text-ink hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
              Winkelen
            </p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link to="/shop" className="text-[13px] text-muted hover:text-ink hover:underline">
                  Alle producten
                </Link>
              </li>
              <li>
                <Link to="/cart" className="text-[13px] text-muted hover:text-ink hover:underline">
                  Winkelwagen
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="text-[13px] text-muted hover:text-ink hover:underline">
                  Afrekenen
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-[13px] text-faint hover:text-muted hover:underline">
                  Beheerdersomgeving
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
              Contact
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              [INVULLEN: e-mailadres klantenservice]
              <br />
              [INVULLEN: bedrijfsnaam]
              <br />
              [INVULLEN: adres]
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-line-soft pt-5 text-[12px] text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} [INVULLEN: bedrijfsnaam] · KvK [INVULLEN: KvK-nummer] ·
            Btw [INVULLEN: BTW-nummer]
          </p>
          <p className="text-faint">
            Conceptwinkel: bestellen kan met een gesimuleerde betaling — er wordt geen geld ontvangen.
          </p>
        </div>
      </div>
    </footer>
  );
}

export function ShopShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <ShopHeader />
      <main className="flex-1">{children}</main>
      <ShopFooter />
    </div>
  );
}

/** Small, honest trust strip reused on home and product pages. */
export function TrustStrip() {
  const items = [
    { title: "Levertijd nog niet bevestigd", body: "Er is nog geen EU-verzendtijd bij een leverancier bevestigd. Daarom noemen we geen aantal dagen." },
    { title: "14 dagen retourrecht", body: "Wettelijk herroepingsrecht: 14 dagen bedenktijd na ontvangst." },
    { title: "Prijzen incl. btw", body: "Alle prijzen zijn inclusief 21% Nederlandse btw." },
    { title: "Betaling is een simulatie", body: "Je kunt bestellen, maar er is geen betaalprovider: er wordt nooit geld afgeschreven." },
  ];
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <li key={item.title} className="rounded-xl border border-line bg-panel/70 p-4">
          <p className="text-[13px] font-semibold text-ink">{item.title}</p>
          <p className="mt-1 text-[12px] leading-relaxed text-muted">{item.body}</p>
        </li>
      ))}
    </ul>
  );
}

/** Placeholder image tile — no product photography exists yet, and we say so. */
export function ProductTile({
  name,
  category,
  className = "",
  compact = false,
}: {
  name: string;
  category: string;
  className?: string;
  /** Small tile (cart line): mark only, no caption text. */
  compact?: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={`Productfoto volgt — ${name}`}
      className={[
        "relative flex items-center justify-center overflow-hidden rounded-xl border border-line",
        "bg-[radial-gradient(120%_120%_at_20%_0%,rgba(124,108,255,0.22),rgba(124,108,255,0.04)_45%,rgba(255,255,255,0.02)_100%)]",
        className,
      ].join(" ")}
    >
      {compact ? (
        <LogoMark className="h-6 w-6 opacity-60" />
      ) : (
        <div className="flex flex-col items-center gap-1.5 px-4 text-center">
          <LogoMark className="h-8 w-8 opacity-70" />
          <span className="text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">
            {category}
          </span>
          <span className="text-[11px] text-faint/80">Productfoto volgt</span>
        </div>
      )}
    </div>
  );
}
