import { HeadContent, Outlet, Scripts, createRootRoute, redirect } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { CartProvider } from "~/lib/cart";
import appCss from "~/styles/app.css?url";

/**
 * The public site is an interest page: there is nothing to buy. The old shop
 * and checkout routes still exist in `src/routes/` (the console and the order
 * pipeline are built on them) but no public visitor may reach a cart or a
 * checkout, so every one of them is redirected here — before the route renders
 * and, because this is the root route, for server-rendered document requests
 * too (a real 302, not a client-side hop).
 */
function gatedRedirect(pathname: string): string | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const under = (base: string) => path === base || path.startsWith(`${base}/`);

  if (under("/shop") || under("/cart") || under("/checkout")) return "/";
  if (under("/betaling") || under("/order")) return "/";

  // Old legal documents: the two that still have a live equivalent point there.
  if (path === "/legal/shipping" || path === "/legal/returns") return "/levering-en-retour";
  if (path === "/legal/privacy") return "/privacy";
  if (under("/legal")) return "/";

  return null;
}

export const Route = createRootRoute({
  beforeLoad: ({ location }) => {
    const target = gatedRedirect(location.pathname);
    if (target) throw redirect({ to: target, statusCode: 302, replace: true });
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "DropAI — vervangingsonderdelen voor je trampoline" },
      {
        name: "description",
        content:
          "DropAI werkt aan vervangingsonderdelen voor trampolines, op exacte diameter en met het juiste aantal palen. Nog niet te koop: dit is een interessepagina.",
      },
      { name: "theme-color", content: "#faf8f3" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  notFoundComponent: () => (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-canvas px-6 text-center">
      <p className="text-sm font-medium text-ink">Deze pagina bestaat niet.</p>
      <a href="/" className="text-xs text-accent-soft hover:underline">
        Naar de homepage
      </a>
    </div>
  ),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <CartProvider>
        <Outlet />
      </CartProvider>
    </RootDocument>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="nl">
      <head>
        <HeadContent />
      </head>
      <body className="bg-canvas text-ink">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
