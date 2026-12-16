import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";

import { adminLogin, getAdminSession } from "~/lib/admin-auth";

/**
 * The only public page under /admin.
 *
 * One field: the operator password. No accounts, no e-mail, no reset link — the
 * password is generated on the server and rotated with `bun run admin:password`.
 * Five wrong attempts from one IP lock that address out for 15 minutes; the
 * counter is kept server-side, so reloading the page does not reset it.
 */
export const Route = createFileRoute("/admin_/login")({
  head: () => ({
    meta: [
      { title: "Operator sign-in — DropAI" },
      { name: "robots", content: "noindex" },
    ],
  }),
  beforeLoad: async () => {
    const session = await getAdminSession();
    if (session.authenticated) throw redirect({ to: "/admin", statusCode: 302, replace: true });
  },
  component: LoginPage,
});

function LoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await adminLogin({ data: { password } });
      if (result.ok) {
        // Full document load so the fresh HttpOnly cookie is used for the
        // first console render (no stale client-side session state).
        window.location.assign("/admin");
        return;
      }
      setError(result.error);
      setPassword("");
    } catch {
      setError("Sign-in failed. Nothing was changed — try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-sm font-bold text-accent-soft">
            D
          </span>
          <div className="leading-tight">
            <p className="text-[15px] font-semibold tracking-tight text-ink">DropAI</p>
            <p className="text-[10px] font-medium tracking-[0.12em] text-faint uppercase">
              Operator console
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-panel p-6 shadow-xl">
          <h1 className="text-lg font-semibold tracking-tight text-ink">Operator sign-in</h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
            This area holds customer orders, addresses and e-mail addresses. It is for the
            operator only.
          </p>

          <form onSubmit={onSubmit} className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="operator-password"
                className="block text-[11px] font-medium tracking-[0.08em] text-faint uppercase"
              >
                Operator password
              </label>
              <input
                id="operator-password"
                name="password"
                type="password"
                autoComplete="current-password"
                autoFocus
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-faint focus:border-accent/60"
                placeholder="Password"
              />
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded-xl border border-bad/40 bg-bad/10 px-3 py-2 text-[12px] leading-relaxed text-bad"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl border border-accent/40 bg-accent/15 px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-accent/25 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-4 border-t border-line-soft pt-3 text-[11px] leading-relaxed text-faint">
            There are no accounts and no password reset by e-mail. The password is set on the
            server and can be rotated there. After 5 wrong attempts an address is locked out for
            15 minutes.
          </p>
        </div>

        <p className="mt-5 text-center text-[11px] text-faint">
          <a href="/" className="hover:text-muted hover:underline">
            ← Naar de winkel
          </a>
        </p>
      </div>
    </main>
  );
}
