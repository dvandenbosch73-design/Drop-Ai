/**
 * Operator authentication — SERVER ONLY.
 *
 * WHAT IS STORED
 *   `data/admin-auth.json` (gitignored, mode 0600) holds exactly two secrets:
 *     - the scrypt password hash + its random salt (never the plaintext), and
 *     - the HMAC key used to sign the session cookie.
 *   Nothing in this file ever logs the password or the hash.
 *
 * WHERE SESSIONS LIVE
 *   The `admin_sessions` table in `data/orders.sqlite`. A cookie is only a
 *   random 128-bit id plus an HMAC of that id; the server decides whether the
 *   id is still a live row. Deleting the row (logout, password reset, expiry)
 *   kills the session immediately, and rows survive a server restart.
 *
 * RATE LIMITING
 *   `admin_login_attempts` records every failed sign-in with the client IP.
 *   Five failures inside 15 minutes lock that IP out for 15 minutes — a
 *   correct password is refused during the lockout too.
 *
 * This module has no TanStack/React imports on purpose: the password script
 * (`scripts/admin-password.ts`) loads it directly under Bun.
 */

import { createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import {
  ADMIN_LOCKOUT_MS,
  ADMIN_MAX_FAILED_ATTEMPTS,
  ADMIN_SESSION_RENEW_AFTER_MS,
  ADMIN_SESSION_TTL_MS,
} from "./admin-auth-shared";
import { getDb } from "./orders.server";

/* ------------------------------------------------------------------ *
 * Credential file
 * ------------------------------------------------------------------ */

export function authFilePath(): string {
  return process.env.DROPAI_ADMIN_AUTH_FILE ?? join(process.cwd(), "data", "admin-auth.json");
}

interface ScryptParams {
  N: number;
  r: number;
  p: number;
  keylen: number;
}

interface Credentials {
  version: 1;
  /** hex, 16 random bytes */
  salt: string;
  /** hex, scrypt(password, salt) */
  passwordHash: string;
  scrypt: ScryptParams;
  /** hex, 32 random bytes — HMAC key for the session cookie */
  sessionSecret: string;
  createdAt: string;
  rotatedAt: string;
}

const SCRYPT: ScryptParams = { N: 16384, r: 8, p: 1, keylen: 64 };

/** Unambiguous alphabet: no 0/O/1/l/I, so the password can be read off a screen. */
const PASSWORD_ALPHABET = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const PASSWORD_LENGTH = 20; // ~117 bits of entropy

export function generatePassword(): string {
  let out = "";
  for (let i = 0; i < PASSWORD_LENGTH; i++) {
    out += PASSWORD_ALPHABET[randomInt(0, PASSWORD_ALPHABET.length)];
  }
  return out;
}

function hashPassword(password: string, salt: string, params: ScryptParams): string {
  return scryptSync(password, Buffer.from(salt, "hex"), params.keylen, {
    N: params.N,
    r: params.r,
    p: params.p,
    // scrypt needs 128 * N * r bytes; Node's default cap (32 MB) is just over
    // the 16 MB this configuration needs, so state it explicitly.
    maxmem: 64 * 1024 * 1024,
  }).toString("hex");
}

export function credentialsExist(): boolean {
  return operatorPasswordFromEnv() !== null || existsSync(authFilePath());
}

/* ------------------------------------------------------------------ *
 * Owner-supplied password (platform Secrets)
 *
 * If the operator saves ADMIN_PASSWORD in the platform's Secrets, that
 * password is authoritative and nothing password-derived is written to
 * disk at all. Everything is re-derived from it on load, including the
 * session-signing key — so changing the secret invalidates every live
 * session without any extra bookkeeping.
 * ------------------------------------------------------------------ */

const ENV_PASSWORD_MIN_LENGTH = 10;
const CTRL_ENV_FILE = process.env.CTO_ENV_FILE ?? "/etc/profile.d/cto-env-vars.sh";

let envPasswordCache: { value: string; mtimeMs: number } | null = null;

function operatorPasswordFromEnv(): string | null {
  const direct = process.env.ADMIN_PASSWORD?.trim();
  if (direct && direct.length >= ENV_PASSWORD_MIN_LENGTH) return direct;

  // Secrets saved in the platform land in this file; the running process may
  // predate the save, so read it rather than relying on process.env.
  try {
    if (!existsSync(CTRL_ENV_FILE)) return null;
    const mtimeMs = statSync(CTRL_ENV_FILE).mtimeMs;
    if (envPasswordCache?.mtimeMs === mtimeMs) return envPasswordCache.value || null;
    const line = readFileSync(CTRL_ENV_FILE, "utf8")
      .split("\n")
      .find((l) => l.startsWith("export ADMIN_PASSWORD="));
    const raw = line ? line.slice("export ADMIN_PASSWORD=".length).trim() : "";
    const value = raw.replace(/^["']|["']$/g, "");
    const ok = value.length >= ENV_PASSWORD_MIN_LENGTH ? value : "";
    envPasswordCache = { value: ok, mtimeMs };
    return ok || null;
  } catch {
    return null;
  }
}

let derivedCache: { password: string; credentials: Credentials } | null = null;

function deriveFromPassword(password: string): Credentials {
  if (derivedCache?.password === password) return derivedCache.credentials;
  const salt = scryptSync(password, "dropai-admin-salt-v1", 16, { maxmem: 64 * 1024 * 1024 });
  const passwordHash = scryptSync(password, salt, SCRYPT.keylen, {
    N: SCRYPT.N,
    r: SCRYPT.r,
    p: SCRYPT.p,
    maxmem: 64 * 1024 * 1024,
  });
  // Derived from the same password, so rotating the secret kills all sessions.
  const sessionSecret = scryptSync(password, "dropai-admin-session-v1", 32, {
    maxmem: 64 * 1024 * 1024,
  });
  const credentials: Credentials = {
    version: 1,
    salt: salt.toString("hex"),
    passwordHash: passwordHash.toString("hex"),
    scrypt: SCRYPT,
    sessionSecret: sessionSecret.toString("hex"),
    createdAt: "env",
    rotatedAt: "env",
  };
  derivedCache = { password, credentials };
  return credentials;
}

/** True when the owner controls the password through platform Secrets. */
export function usingEnvPassword(): boolean {
  return operatorPasswordFromEnv() !== null;
}

function readCredentials(): Credentials | null {
  const envPassword = operatorPasswordFromEnv();
  if (envPassword) return deriveFromPassword(envPassword);

  const file = authFilePath();
  if (!existsSync(file)) return null;
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8")) as Partial<Credentials>;
    if (
      parsed.version !== 1 ||
      typeof parsed.salt !== "string" ||
      typeof parsed.passwordHash !== "string" ||
      typeof parsed.sessionSecret !== "string" ||
      typeof parsed.scrypt !== "object" ||
      parsed.scrypt === null
    ) {
      return null;
    }
    return parsed as Credentials;
  } catch {
    return null;
  }
}

function writeCredentials(credentials: Credentials): void {
  const file = authFilePath();
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(credentials, null, 2)}\n`, { mode: 0o600 });
  // writeFileSync keeps the mode of an existing file, so set it explicitly.
  chmodSync(file, 0o600);
}

function freshCredentials(password: string, createdAt: string): Credentials {
  const salt = randomBytes(16).toString("hex");
  return {
    version: 1,
    salt,
    passwordHash: hashPassword(password, salt, SCRYPT),
    scrypt: SCRYPT,
    sessionSecret: randomBytes(32).toString("hex"),
    createdAt,
    rotatedAt: createdAt,
  };
}

/** The one-line banner printed when a password is generated. */
function printPasswordBanner(password: string, reason: string): void {
  const line = "─".repeat(72);
  console.log("");
  console.log(line);
  console.log(` DropAI operator console — ${reason}`);
  console.log(`   password : ${password}`);
  console.log(`   stored in: ${authFilePath()} (scrypt hash only, gitignored)`);
  console.log(`   rotate   : bun run admin:password`);
  console.log("   Shown once. It is not in the repo, not on any page and not e-mailed.");
  console.log(line);
  console.log("");
}

/**
 * Create the credential file if it is missing. Returns the generated password
 * (so the caller can print it) — or null when credentials already existed.
 */
export function ensureCredentials(options?: { print?: boolean }): string | null {
  if (readCredentials()) return null;
  const password = generatePassword();
  const now = new Date().toISOString();
  writeCredentials(freshCredentials(password, now));
  if (options?.print !== false) {
    printPasswordBanner(password, "a password was generated on first run");
  }
  return password;
}

/**
 * Rotate the password: new salt, new hash, new cookie-signing key, and every
 * live session is dropped. Returns the new plaintext for one-time printing.
 */
export function resetPassword(options?: { print?: boolean }): string {
  const previous = readCredentials();
  const password = generatePassword();
  const now = new Date().toISOString();
  const next = freshCredentials(password, previous?.createdAt ?? now);
  writeCredentials(next);
  try {
    // Every live console session dies with the old password.
    tables().query("DELETE FROM admin_sessions").run();
  } catch (error) {
    console.warn(
      `[dropai-admin] could not clear old sessions: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }
  if (options?.print !== false) {
    printPasswordBanner(password, "the password was reset");
  }
  return password;
}

/** Constant-time password check against the stored scrypt hash. */
export function verifyPassword(password: string): boolean {
  const credentials = readCredentials();
  if (!credentials) return false;
  const expected = Buffer.from(credentials.passwordHash, "hex");
  let actual: Buffer;
  try {
    actual = Buffer.from(
      hashPassword(password, credentials.salt, credentials.scrypt ?? SCRYPT),
      "hex",
    );
  } catch {
    return false;
  }
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

/* ------------------------------------------------------------------ *
 * Tables
 * ------------------------------------------------------------------ */

function tables(): ReturnType<typeof getDb> {
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_sessions (
      id           TEXT PRIMARY KEY,   -- random 128-bit hex id, never derived from the password
      created_at   TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      expires_at   TEXT NOT NULL,
      ip           TEXT,
      user_agent   TEXT
    );

    CREATE TABLE IF NOT EXISTS admin_login_attempts (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      ip   TEXT NOT NULL,
      at   TEXT NOT NULL,
      ok   INTEGER NOT NULL,           -- 0 = failed, 1 = success (audit only)
      note TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_admin_sessions_expiry ON admin_sessions(expires_at);
    CREATE INDEX IF NOT EXISTS idx_admin_attempts_ip ON admin_login_attempts(ip, at DESC);
  `);
  return db;
}

/* ------------------------------------------------------------------ *
 * Sessions
 * ------------------------------------------------------------------ */

function signSessionId(id: string, secret: string): string {
  return createHmac("sha256", Buffer.from(secret, "hex")).update(id).digest("hex");
}

function splitCookieValue(raw: string): { id: string; signature: string } | null {
  const dot = raw.indexOf(".");
  if (dot <= 0) return null;
  const id = raw.slice(0, dot);
  const signature = raw.slice(dot + 1);
  if (!/^[a-f0-9]{32}$/.test(id) || !/^[a-f0-9]{64}$/.test(signature)) return null;
  return { id, signature };
}

export interface CreatedSession {
  /** The exact cookie value to set: `<id>.<hmac>`. */
  cookieValue: string;
  expiresAt: string;
}

/** Create a server-side session row and return the signed cookie value. */
export function createSession(ip: string, userAgent: string | null): CreatedSession {
  const credentials = readCredentials();
  if (!credentials) throw new Error("admin credentials are missing");
  const db = tables();

  const now = Date.now();
  const id = randomBytes(16).toString("hex");
  const expiresAt = new Date(now + ADMIN_SESSION_TTL_MS).toISOString();

  // Housekeeping: drop rows that are already past their expiry.
  db.query("DELETE FROM admin_sessions WHERE expires_at < ?").run(new Date(now).toISOString());

  db.query(
    `INSERT INTO admin_sessions (id, created_at, last_seen_at, expires_at, ip, user_agent)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    new Date(now).toISOString(),
    new Date(now).toISOString(),
    expiresAt,
    ip,
    userAgent ? userAgent.slice(0, 200) : null,
  );

  return { cookieValue: `${id}.${signSessionId(id, credentials.sessionSecret)}`, expiresAt };
}

export interface SessionState {
  /** True when the cookie is well-formed, correctly signed and the row is live. */
  valid: boolean;
  /** True when the server slid the expiry forward and the cookie must be re-set. */
  renewed: boolean;
  expiresAt: string | null;
}

const INVALID: SessionState = { valid: false, renewed: false, expiresAt: null };

/**
 * Validate a cookie value and slide its expiry forward. A session is only
 * accepted when the HMAC matches (so a guessed id cannot work) AND a live row
 * exists (so logout and password rotation kill it instantly).
 */
export function readSession(rawCookie: string | null | undefined): SessionState {
  if (!rawCookie) return INVALID;
  const credentials = readCredentials();
  if (!credentials) return INVALID;
  const parts = splitCookieValue(rawCookie);
  if (!parts) return INVALID;

  const expected = Buffer.from(signSessionId(parts.id, credentials.sessionSecret), "hex");
  const given = Buffer.from(parts.signature, "hex");
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return INVALID;

  const db = tables();
  const row = db
    .query("SELECT id, last_seen_at, expires_at FROM admin_sessions WHERE id = ?")
    .get(parts.id) as { id: string; last_seen_at: string; expires_at: string } | null;
  if (!row) return INVALID;

  const now = Date.now();
  const expiresAt = Date.parse(row.expires_at);
  if (!Number.isFinite(expiresAt) || expiresAt <= now) {
    db.query("DELETE FROM admin_sessions WHERE id = ?").run(parts.id);
    return INVALID;
  }

  // Sliding renewal: extend the 12-hour window at most once an hour, so an
  // active operator is never signed out mid-task and an idle one still is.
  const lastSeen = Date.parse(row.last_seen_at);
  const shouldRenew = !Number.isFinite(lastSeen) || now - lastSeen >= ADMIN_SESSION_RENEW_AFTER_MS;
  const nextExpiry = shouldRenew ? new Date(now + ADMIN_SESSION_TTL_MS).toISOString() : row.expires_at;

  db.query("UPDATE admin_sessions SET last_seen_at = ?, expires_at = ? WHERE id = ?").run(
    new Date(now).toISOString(),
    nextExpiry,
    parts.id,
  );

  return { valid: true, renewed: shouldRenew, expiresAt: nextExpiry };
}

/** Delete the session a cookie points at (logout). Unknown values are ignored. */
export function destroySession(rawCookie: string | null | undefined): void {
  if (!rawCookie) return;
  const parts = splitCookieValue(rawCookie);
  if (!parts) return;
  tables().query("DELETE FROM admin_sessions WHERE id = ?").run(parts.id);
}

/* ------------------------------------------------------------------ *
 * Login rate limiting
 * ------------------------------------------------------------------ */

export interface LockoutState {
  locked: boolean;
  failures: number;
  remainingAttempts: number;
  retryAfterSeconds: number;
}

export function lockoutState(ip: string): LockoutState {
  const since = new Date(Date.now() - ADMIN_LOCKOUT_MS).toISOString();
  const rows = tables()
    .query(
      `SELECT at FROM admin_login_attempts
       WHERE ip = ? AND ok = 0 AND at >= ?
       ORDER BY at DESC`,
    )
    .all(ip, since) as { at: string }[];

  const failures = rows.length;
  if (failures >= ADMIN_MAX_FAILED_ATTEMPTS) {
    const lastFailure = Date.parse(rows[0]!.at);
    const retryAfterSeconds = Number.isFinite(lastFailure)
      ? Math.max(1, Math.ceil((lastFailure + ADMIN_LOCKOUT_MS - Date.now()) / 1000))
      : Math.ceil(ADMIN_LOCKOUT_MS / 1000);
    return { locked: true, failures, remainingAttempts: 0, retryAfterSeconds };
  }
  return {
    locked: false,
    failures,
    remainingAttempts: ADMIN_MAX_FAILED_ATTEMPTS - failures,
    retryAfterSeconds: 0,
  };
}

/** Record one failed sign-in and return the resulting lockout state. */
export function recordFailure(ip: string, note: string | null): LockoutState {
  const db = tables();
  db.query("INSERT INTO admin_login_attempts (ip, at, ok, note) VALUES (?, ?, 0, ?)").run(
    ip,
    new Date().toISOString(),
    note,
  );
  // Keep the table small: failed attempts older than a day are not used by any
  // rule above and are not worth keeping.
  db.query("DELETE FROM admin_login_attempts WHERE at < ?").run(
    new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  );
  return lockoutState(ip);
}

/** A successful sign-in clears that IP's failure history. */
export function clearFailures(ip: string, note: string | null): void {
  const db = tables();
  db.query("DELETE FROM admin_login_attempts WHERE ip = ? AND ok = 0").run(ip);
  db.query("INSERT INTO admin_login_attempts (ip, at, ok, note) VALUES (?, ?, 1, ?)").run(
    ip,
    new Date().toISOString(),
    note,
  );
}

/* ------------------------------------------------------------------ *
 * First-run bootstrap
 * ------------------------------------------------------------------ *
 * Importing this module on the server is enough to create the credentials:
 * on a fresh checkout the first import writes the file and prints the password
 * exactly once (to stdout → `.run/server.log`). `bash publish.sh` runs the seed
 * script before the server starts, so in practice the banner appears there.
 * ------------------------------------------------------------------ */

try {
  ensureCredentials();
} catch (error) {
  console.warn(
    `[dropai-admin] could not create ${authFilePath()}: ${
      error instanceof Error ? error.message : String(error)
    } — run \`bun run admin:password\` once the directory is writable.`,
  );
}
