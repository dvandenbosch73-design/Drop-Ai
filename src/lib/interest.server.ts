/**
 * SQLite persistence for interest sign-ups.  SERVER ONLY — never import this
 * module from a component or a route file. The client reaches it exclusively
 * through the server functions in `src/lib/interest.ts`, which load it inside
 * the handler (handler bodies are stripped from the client bundle).
 *
 * Storage: the same `data/orders.sqlite` file the order pipeline uses, opened
 * through `getDb()` from `orders.server.ts` so the process keeps one
 * connection. Table:
 *
 *   interest_signups   one row per (e-mail, diameter, pole count, part)
 *
 * The unique index is on `lower(email)` + the three configuration columns, so a
 * refreshed form — or the same person signing up twice for the same size — can
 * never produce a second row. The first row keeps its original date.
 */

import type { Database } from "bun:sqlite";

import { getDb } from "~/lib/orders.server";
import type { InterestSignupRow, ValidatedInterest } from "~/lib/interest";

let migrated = false;

function ensureSchema(db: Database): void {
  if (migrated) return;
  db.exec(`
    CREATE TABLE IF NOT EXISTS interest_signups (
      id          TEXT PRIMARY KEY,   -- opaque 32-hex token, never sequential
      created_at  TEXT NOT NULL,      -- ISO-8601 UTC
      email       TEXT NOT NULL,      -- lowercased
      diameter    TEXT NOT NULL,      -- 183 | 213 | 244 | 251 | 305 | 366 | 396 | 427 | rechthoekig | weet-ik-niet
      pole_count  TEXT NOT NULL,      -- 6 | 8 | anders | weet-ik-niet
      part        TEXT NOT NULL,      -- veiligheidsnet | randafdekking | hoes | set
      note        TEXT                -- optional free-text question
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_interest_signups_config
      ON interest_signups(lower(email), diameter, pole_count, part);

    CREATE INDEX IF NOT EXISTS idx_interest_signups_created
      ON interest_signups(created_at DESC);
  `);
  migrated = true;
}

function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export interface InsertResult {
  id: string | null;
  /** True when this exact configuration was already on file. */
  duplicate: boolean;
}

/**
 * Insert one sign-up. Returns `duplicate: true` when the unique index rejected
 * it, in which case nothing was written and the original row survives untouched.
 */
export function insertInterestSignup(
  input: ValidatedInterest,
  at: string = new Date().toISOString(),
): InsertResult {
  const db = getDb();
  ensureSchema(db);

  const row = db
    .query(
      `INSERT INTO interest_signups (id, created_at, email, diameter, pole_count, part, note)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT DO NOTHING
       RETURNING id`,
    )
    .get(newToken(), at, input.email, input.diameter, input.poleCount, input.part, input.note) as
    | { id: string }
    | null;

  return row ? { id: row.id, duplicate: false } : { id: null, duplicate: true };
}

interface SignupDbRow {
  id: string;
  created_at: string;
  email: string;
  diameter: string;
  pole_count: string;
  part: string;
  note: string | null;
}

/** Newest first, plus the total row count (not just the page). */
export function listSignups(limit = 200): { rows: InterestSignupRow[]; total: number } {
  const db = getDb();
  ensureSchema(db);

  const rows = db
    .query(
      `SELECT id, created_at, email, diameter, pole_count, part, note
       FROM interest_signups
       ORDER BY created_at DESC, rowid DESC
       LIMIT ?`,
    )
    .all(limit) as SignupDbRow[];

  const total = (db.query("SELECT COUNT(*) AS n FROM interest_signups").get() as { n: number }).n;

  return {
    rows: rows.map((row) => ({
      id: row.id,
      createdAt: row.created_at,
      email: row.email,
      diameter: row.diameter,
      poleCount: row.pole_count,
      part: row.part,
      note: row.note,
    })),
    total,
  };
}

export function countSignups(): number {
  const db = getDb();
  ensureSchema(db);
  return (db.query("SELECT COUNT(*) AS n FROM interest_signups").get() as { n: number }).n;
}
