import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import { IconClose, IconMenu, LogoMark } from "~/components/icons";
import { DEMO_BANNER, DEMO_MODE } from "~/lib/demo";

/**
 * Shell for the public interest pages. Light paper surface, one accent colour,
 * no cart and no checkout anywhere in the navigation — there is nothing to buy.
 *
 * Every page that uses this shell is an interest page: the visitor can leave an
 * e-mail address, nothing else. The strip under the header says so on every
 * page, not just the home page.
 */

export const CONTACT_EMAIL = "dropai-6ff2b335@ctomail.io";

const NAV = [
  { label: "Het onderdeel", to: "/trampoline-onderdeel" },
  { label: "Levering en retour", to: "/levering-en-retour" },
  { label: "Over DropAI", to: "/over-dropai" },
] as const;

function isActive(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}

function Header() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-paper-line bg-paper/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="DropAI — naar de homepage"
        >
          <LogoMark className="h-8 w-8" />
          <span className="text-[17px] font-semibold tracking-tight text-paper-ink">DropAI</span>
        </Link>

        <nav aria-label="Hoofdnavigatie" className="ml-auto hidden items-center gap-1 sm:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActive(pathname, item.to) ? "page" : undefined}
              className={[
                "rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                isActive(pathname, item.to)
                  ? "bg-paper-soft text-paper-ink"
                  : "text-paper-muted hover:bg-paper-soft hover:text-paper-ink",
              ].join(" ")}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Menu sluiten" : "Menu openen"}
          aria-expanded={open}
          className="ml-auto rounded-lg p-2 text-paper-muted hover:bg-paper-soft hover:text-paper-ink sm:hidden"
        >
          {open ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-paper-line bg-paper-card sm:hidden">
          <nav aria-label="Hoofdnavigatie" className="mx-auto flex w-full max-w-5xl flex-col px-3 py-2">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-paper-muted hover:bg-paper-soft hover:text-paper-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-16 border-t border-paper-line bg-paper-soft/60">
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-7 w-7" />
              <span className="text-[15px] font-semibold tracking-tight text-paper-ink">DropAI</span>
            </div>
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-paper-muted">
              DropAI werkt aan vervangingsonderdelen voor trampolines, op exacte maat en met het
              juiste aantal palen. De winkel is nog niet open: je kunt je alleen aanmelden.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] text-paper-faint uppercase">
              Pagina's
            </p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link
                  to="/trampoline-onderdeel"
                  className="text-[13px] text-paper-muted hover:text-paper-ink hover:underline"
                >
                  Het onderdeel
                </Link>
              </li>
              <li>
                <Link
                  to="/levering-en-retour"
                  className="text-[13px] text-paper-muted hover:text-paper-ink hover:underline"
                >
                  Levering en retour
                </Link>
              </li>
              <li>
                <Link
                  to="/over-dropai"
                  className="text-[13px] text-paper-muted hover:text-paper-ink hover:underline"
                >
                  Over DropAI
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="text-[13px] text-paper-muted hover:text-paper-ink hover:underline"
                >
                  Privacy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] text-paper-faint uppercase">
              Contact
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-paper-muted">
              Vragen of je aanmelding verwijderen:
              <br />
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-medium break-all text-brand hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-paper-line pt-5 text-[12px] text-paper-faint sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} DropAI — interessepagina, nog geen winkel.</p>
          <p>Er kan nog niets besteld worden en er is nog geen betaalmogelijkheid.</p>
        </div>
      </div>
    </footer>
  );
}

/** Slim demo strip at the very top of every public page, above the header. */
function DemoBanner() {
  if (!DEMO_MODE) return null;
  return (
    <div role="note" className="bg-[#1e2126] px-4 py-2 text-center">
      <p className="mx-auto max-w-5xl text-[12px] leading-snug font-medium text-white sm:text-[13px]">
        {DEMO_BANNER}
      </p>
    </div>
  );
}

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="public-surface flex min-h-dvh flex-col">
      <DemoBanner />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

/** The standing "this is not a shop" notice, used at the top of every page. */
export function InterestNotice({ className = "" }: { className?: string }) {
  return (
    <div
      role="note"
      className={[
        "flex items-start gap-3 rounded-xl border border-brand/25 bg-brand-tint/70 px-4 py-3",
        className,
      ].join(" ")}
    >
      <span
        aria-hidden="true"
        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"
      />
      <p className="text-[13px] leading-relaxed text-paper-ink sm:text-sm">
        <strong className="font-semibold">Nog niet te koop — dit is een interessepagina.</strong>{" "}
        Je kunt je aanmelden voor je maat; er is geen bestelling, geen betaling en geen voorraad.
      </p>
    </div>
  );
}
