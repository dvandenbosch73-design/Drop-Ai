/**
 * Operator sign-in / sign-out / session check — the only auth surface the
 * browser can call.
 *
 * Every handler runs on the server. The password never leaves the request that
 * carries it: it is compared against the scrypt hash inside
 * `admin-auth.server.ts` and never stored, echoed back or logged.
 */

import { createServerFn } from "@tanstack/react-start";
import {
  getCookie,
  getRequestHeader,
  setCookie,
  setResponseHeader,
} from "@tanstack/react-start/server";

import {
  ADMIN_LOCKOUT_MS,
  ADMIN_MAX_FAILED_ATTEMPTS,
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_MS,
} from "~/lib/admin-auth-shared";

export interface AdminSessionState {
  authenticated: boolean;
  /** ISO-8601 expiry of the current session, or null when signed out. */
  expiresAt: string | null;
}

export type AdminLoginResult = { ok: true } | { ok: false; error: string };

/* ------------------------------------------------------------------ *
 * Request helpers
 * ------------------------------------------------------------------ */

/** True when the visitor reached us over https (the site is TLS-proxied). */
function isHttps(): boolean {
  const forwarded = getRequestHeader("x-forwarded-proto");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim().toLowerCase();
    if (first === "https") return true;
    if (first === "http") return false;
  }
  return false;
}

/** The client IP, honouring the proxy's forwarding headers. */
function clientIp(): string {
  const forwarded = getRequestHeader("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const real = getRequestHeader("x-real-ip");
  if (real?.trim()) return real.trim();
  return "unknown";
}

/**
 * CSRF guard for the sign-in POST: the Origin must be this same host.
 * The public site is reverse-proxied, so the browser's Origin carries the
 * public hostname while `Host` is the internal one — `X-Forwarded-Host` is
 * checked as well. Requests with no Origin (curl, older browsers) fall back to
 * `Sec-Fetch-Site`, which a cross-site form post cannot fake.
 */
function sameOrigin(): boolean {
  const origin = getRequestHeader("origin");
  if (!origin) {
    const site = getRequestHeader("sec-fetch-site");
    return site === undefined || site === "same-origin" || site === "none";
  }
  let originHost: string;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }
  const candidates = [getRequestHeader("host"), ...(getRequestHeader("x-forwarded-host") ?? "").split(",")]
    .map((value) => value?.trim().toLowerCase())
    .filter((value): value is string => Boolean(value));
  return candidates.includes(originHost);
}

function writeSessionCookie(value: string | null, maxAgeSeconds: number): void {
  if (value === null) {
    setCookie(ADMIN_SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: isHttps(),
      maxAge: 0,
    });
    return;
  }
  setCookie(ADMIN_SESSION_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttps(),
    maxAge: maxAgeSeconds,
  });
}

function noStore(): void {
  setResponseHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  setResponseHeader("Pragma", "no-cache");
}

/* ------------------------------------------------------------------ *
 * Session check — called by the /admin layout guard on every request
 * ------------------------------------------------------------------ */

export const getAdminSession = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminSessionState> => {
    noStore();
    const auth = await import("~/lib/admin-auth.server");
    const state = auth.readSession(getCookie(ADMIN_SESSION_COOKIE));
    if (!state.valid) return { authenticated: false, expiresAt: null };

    if (state.renewed) {
      // Sliding renewal: re-issue the cookie with a fresh 12-hour window.
      const raw = getCookie(ADMIN_SESSION_COOKIE);
      if (raw) writeSessionCookie(raw, Math.floor(ADMIN_SESSION_TTL_MS / 1000));
    }
    return { authenticated: true, expiresAt: state.expiresAt };
  },
);

/* ------------------------------------------------------------------ *
 * Sign in
 * ------------------------------------------------------------------ */

export const adminLogin = createServerFn({ method: "POST" })
  .validator((input: { password?: string } | undefined) => input ?? {})
  .handler(async ({ data }): Promise<AdminLoginResult> => {
    noStore();

    const ip = clientIp();

    if (!sameOrigin()) {
      console.warn(
        `[dropai-admin] rejected a sign-in POST from ${ip}: origin ${JSON.stringify(
          getRequestHeader("origin") ?? null,
        )} does not match this host`,
      );
      return { ok: false, error: "This sign-in request did not come from this site and was rejected." };
    }

    const auth = await import("~/lib/admin-auth.server");

    const lock = auth.lockoutState(ip);
    if (lock.locked) {
      const minutes = Math.max(1, Math.ceil(lock.retryAfterSeconds / 60));
      console.warn(
        `[dropai-admin] sign-in blocked from ${ip}: ${lock.failures} failed attempts — locked for another ${minutes} min`,
      );
      return {
        ok: false,
        error: `Too many failed attempts from this address. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      };
    }

    const password = typeof data?.password === "string" ? data.password : "";
    if (password.length === 0) return { ok: false, error: "Enter the operator password." };

    if (!auth.verifyPassword(password)) {
      const state = auth.recordFailure(ip, "wrong password");
      const locked = state.locked;
      console.warn(
        `[dropai-admin] failed sign-in from ${ip} (${state.failures}/${ADMIN_MAX_FAILED_ATTEMPTS} in the last ${
          ADMIN_LOCKOUT_MS / 60000
        } min)${locked ? " — address locked" : ""}`,
      );
      return {
        ok: false,
        error: locked
          ? `Wrong password. This address is now locked for ${ADMIN_LOCKOUT_MS / 60000} minutes.`
          : `Wrong password. ${state.remainingAttempts} attempt${state.remainingAttempts === 1 ? "" : "s"} left before this address is locked for ${
              ADMIN_LOCKOUT_MS / 60000
            } minutes.`,
      };
    }

    auth.clearFailures(ip, "password accepted");
    const session = auth.createSession(ip, getRequestHeader("user-agent") ?? null);
    writeSessionCookie(session.cookieValue, Math.floor(ADMIN_SESSION_TTL_MS / 1000));
    console.log(`[dropai-admin] operator signed in from ${ip}; session expires ${session.expiresAt}`);
    return { ok: true };
  });

/* ------------------------------------------------------------------ *
 * Sign out
 * ------------------------------------------------------------------ */

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  noStore();
  const auth = await import("~/lib/admin-auth.server");
  auth.destroySession(getCookie(ADMIN_SESSION_COOKIE));
  writeSessionCookie(null, 0);
  console.log(`[dropai-admin] operator signed out from ${clientIp()}`);
  return { ok: true as const };
});

/* ------------------------------------------------------------------ *
 * Server-side gate for the console's data functions
 * ------------------------------------------------------------------ */

/**
 * Returns null when the current request carries a valid operator session, or a
 * readable English reason when it does not. Used by every console server
 * function so the data is unreachable even if a route guard is bypassed by
 * calling the endpoint directly.
 */
export const adminGate = createServerFn({ method: "GET" }).handler(
  async (): Promise<string | null> => {
    noStore();
    const auth = await import("~/lib/admin-auth.server");
    const state = auth.readSession(getCookie(ADMIN_SESSION_COOKIE));
    if (state.valid) return null;
    return "Your operator session has ended. Sign in to the console again.";
  },
);
