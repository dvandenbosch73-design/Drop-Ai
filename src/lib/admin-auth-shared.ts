/**
 * Constants shared by the server-only auth module and the browser-safe server
 * functions. Nothing secret lives here — only names and durations — so this
 * file is safe to import from both sides of the wire.
 */

/** Cookie that carries the signed session id. HttpOnly, SameSite=Lax. */
export const ADMIN_SESSION_COOKIE = "dropai_admin";

/** A session lives 12 hours and slides forward while the operator is active. */
export const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

/** Extend the session (and re-issue the cookie) once this much time has passed. */
export const ADMIN_SESSION_RENEW_AFTER_MS = 60 * 60 * 1000;

/** Failed sign-ins allowed from one IP before it is locked out. */
export const ADMIN_MAX_FAILED_ATTEMPTS = 5;

/** How long an IP stays locked after the fifth failure. */
export const ADMIN_LOCKOUT_MS = 15 * 60 * 1000;

/** The one public admin page. Everything else under /admin is guarded. */
export const ADMIN_LOGIN_PATH = "/admin/login";
