# Operator console login — how it works and how to use it

Written by the architect session that added the login (2026-11-04). Working notes, not a ratified
decision.

## What is protected

Everything under `/admin` — the dashboard, `/admin/products`, `/admin/orders`,
`/admin/orders/$id`, and every console server function (`listOrders` plus the eight
`admin*` actions). `/admin/login` is the only public admin page.
`/order/$token` and `/betaling/$token` stay public: the token IS the customer's key, and the page
renders only that one order (verified: no other order number, token or e-mail appears in the HTML).

Two locks, not one:

1. **Route guard** — `src/routes/admin.tsx` `beforeLoad` asks the server for the session; without
   one it throws a 302 to `/admin/login`, so the child loader never runs and no order row is
   rendered into an unauthenticated response.
2. **Server-function gate** — `adminGate()` (`src/lib/admin-auth.ts`) is called first inside every
   console data function, so calling the endpoint directly is refused even if a route guard is
   bypassed.

## Where the credentials live

- `data/admin-auth.json` — gitignored, mode `0600`. Holds **only** the scrypt hash (N=16384, r=8,
  p=1, 64-byte key), its 16-byte random salt, and the HMAC key that signs the session cookie.
  The plaintext password is never stored, logged or sent anywhere.
- Sessions: `admin_sessions` table in `data/orders.sqlite` (id, created/last-seen/expiry, ip,
  user-agent). 12-hour lifetime, slid forward at most once an hour. Survives a server restart.
  Deleting the row kills the session immediately.
- Failed logins: `admin_login_attempts` table (ip, at, ok). 5 failures within 15 minutes lock that
  IP for 15 minutes — a correct password is refused during the lockout too.

## Getting / rotating the password

```bash
cd /home/team/shared/site
bun run admin:password     # generate a new password and print it once; drops all live sessions
```

On a fresh checkout the first `bash publish.sh` (or `bun run admin:seed`) generates the password and
prints it in the publish output; the same banner is printed once to `.run/server.log` on the first
server-side load of the auth module. To read it back later you must rotate:

```bash
bun run admin:password 2>&1 | tail -20
```

## Session cookie

`dropai_admin` = `<32-hex id>.<HMAC-SHA256 of the id>`, `HttpOnly`, `SameSite=Lax`, `Path=/`,
`Secure` whenever the request says `x-forwarded-proto: https`, `Max-Age` 43200. The server checks the
signature **and** that a live row exists, so a guessed id cannot work and logout is instant.

## CSRF on the sign-in POST

SameSite=Lax cookie + an Origin check on the login server function: if `Origin` is present its host
must match `Host` or `X-Forwarded-Host`; if absent, `Sec-Fetch-Site` must be `same-origin`/`none`.
Cross-site attempts are logged (`[dropai-admin] rejected a sign-in POST from …`).

## Things to know when testing this

- Admin responses carry `Cache-Control: no-store, no-cache, must-revalidate, private`.
- Server functions can only be called from the page that owns the app: a bare `curl` on
  `/_serverFn/<id>` returns `403 Forbidden` (no `x-tsr-serverFn`/origin match), which is fine but
  means RPC tests must run in the browser (`agent-browser eval "fetch(...)"`).
- To re-test the lockout without waiting 15 minutes: backdate the attempts —
  `UPDATE admin_login_attempts SET at = <20 minutes ago>;`
- `bash publish.sh` restarts the server; an existing session cookie still works afterwards.
