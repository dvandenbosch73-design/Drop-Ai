/**
 * Interest sign-ups — the only thing the public site actually collects.
 *
 * There is no shop behind this: no supplier, no stock, no delivery time and no
 * payment. A visitor picks a trampoline configuration (diameter + pole count +
 * part) and leaves an e-mail address so we can tell them when that size is
 * available. Nothing else happens.
 *
 * The browser reaches this module only through the two server functions below;
 * the SQLite code in `interest.server.ts` is imported inside the handlers, so no
 * `bun:sqlite` import can end up in the client bundle.
 */

import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

import { adminGate } from "~/lib/admin-auth";
import { DEMO_MODE } from "~/lib/demo";

/* ------------------------------------------------------------------ *
 * The configuration vocabulary — the options the form offers
 * ------------------------------------------------------------------ */

export interface Choice {
  value: string;
  label: string;
}

/**
 * The diameters that exist in the Dutch market (read 4 November 2026). These
 * are the sizes we collect interest for, not a stock list.
 */
export const DIAMETERS: Choice[] = [
  { value: "183", label: "183 cm" },
  { value: "213", label: "213 cm" },
  { value: "244", label: "244 cm" },
  { value: "251", label: "251 cm" },
  { value: "305", label: "305 cm" },
  { value: "366", label: "366 cm" },
  { value: "396", label: "396 cm" },
  { value: "427", label: "427 cm" },
  { value: "rechthoekig", label: "Rechthoekig" },
  { value: "weet-ik-niet", label: "Weet ik niet" },
];

export const POLE_COUNTS: Choice[] = [
  { value: "6", label: "6 palen" },
  { value: "8", label: "8 palen" },
  { value: "anders", label: "Anders (bijv. 4, 10 of 12)" },
  { value: "weet-ik-niet", label: "Weet ik niet" },
];

export const PARTS: Choice[] = [
  { value: "veiligheidsnet", label: "Veiligheidsnet" },
  { value: "randafdekking", label: "Randafdekking" },
  { value: "hoes", label: "Hoes" },
  { value: "set", label: "De set (net + randafdekking)" },
];

/** Label for a stored value, for the confirmation and the console list. */
export function choiceLabel(choices: Choice[], value: string): string {
  return choices.find((choice) => choice.value === value)?.label ?? value;
}

/* ------------------------------------------------------------------ *
 * Input contract
 * ------------------------------------------------------------------ */

export interface InterestInput {
  email?: string;
  diameter?: string;
  poleCount?: string;
  part?: string;
  note?: string;
  /** Honeypot: a real visitor never fills this in. */
  website?: string;
}

export type ValidatedInterest = {
  email: string;
  diameter: string;
  poleCount: string;
  part: string;
  note: string | null;
};

export const NOTE_MAX_LENGTH = 500;
const EMAIL_MAX_LENGTH = 254;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function isAllowed(choices: Choice[], value: string): boolean {
  return choices.some((choice) => choice.value === value);
}

export type ValidationResult =
  | { ok: true; value: ValidatedInterest }
  | { ok: false; error: string };

/** Validate the form. Errors are plain Dutch sentences, never SQL or stack text. */
export function validateInterestInput(input: InterestInput): ValidationResult {
  const email = clean(input.email, EMAIL_MAX_LENGTH).toLowerCase();
  if (email.length === 0) return { ok: false, error: "Vul je e-mailadres in." };
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Dit e-mailadres lijkt niet te kloppen. Controleer het even." };
  }

  const diameter = clean(input.diameter, 32);
  if (!isAllowed(DIAMETERS, diameter)) {
    return { ok: false, error: "Kies de diameter van je trampoline." };
  }

  const poleCount = clean(input.poleCount, 32);
  if (!isAllowed(POLE_COUNTS, poleCount)) {
    return { ok: false, error: "Kies het aantal palen van je trampoline." };
  }

  const part = clean(input.part, 32);
  if (!isAllowed(PARTS, part)) {
    return { ok: false, error: "Kies welk onderdeel je zoekt." };
  }

  const note = clean(input.note, NOTE_MAX_LENGTH);

  return { ok: true, value: { email, diameter, poleCount, part, note: note || null } };
}

/* ------------------------------------------------------------------ *
 * Light abuse guard — at most 5 sign-ups per minute per address
 * ------------------------------------------------------------------ */

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 5;
const recentByAddress = new Map<string, number[]>();

function clientAddress(): string {
  const forwarded = getRequestHeader("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  if (first) return first;
  const real = getRequestHeader("x-real-ip");
  if (real?.trim()) return real.trim();
  return "unknown";
}

function isRateLimited(address: string, now: number): boolean {
  const recent = (recentByAddress.get(address) ?? []).filter((at) => now - at < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    recentByAddress.set(address, recent);
    return true;
  }
  recent.push(now);
  recentByAddress.set(address, recent);
  // Keep the map from growing without bound on a long-lived server.
  if (recentByAddress.size > 5_000) {
    for (const [key, times] of recentByAddress) {
      if (times.every((at) => now - at >= RATE_WINDOW_MS)) recentByAddress.delete(key);
    }
  }
  return false;
}

/* ------------------------------------------------------------------ *
 * Results
 * ------------------------------------------------------------------ */

export type SubmitInterestResult =
  | { ok: true; duplicate: boolean; demo?: boolean }
  | { ok: false; error: string };

export interface InterestSignupRow {
  id: string;
  createdAt: string;
  email: string;
  diameter: string;
  poleCount: string;
  part: string;
  note: string | null;
}

export type ListInterestResult =
  | { ok: true; rows: InterestSignupRow[]; total: number }
  | { ok: false; error: string };

/* ------------------------------------------------------------------ *
 * Server functions
 * ------------------------------------------------------------------ */

/**
 * Store one interest sign-up.
 *
 * A repeat of the same (e-mail, diameter, pole count, part) combination is NOT
 * stored twice: the unique index in `interest.server.ts` rejects it and the
 * first row — with its original date — is kept. The visitor still sees the same
 * confirmation, because from their side the sign-up is registered either way.
 */
export const submitInterest = createServerFn({ method: "POST" })
  .validator((input: unknown) => (input ?? {}) as InterestInput)
  .handler(async ({ data }): Promise<SubmitInterestResult> => {
    // Honeypot: a filled-in hidden field means a bot. Answer as if it worked.
    if (typeof data.website === "string" && data.website.trim().length > 0) {
      return { ok: true, duplicate: false };
    }

    const validated = validateInterestInput(data);
    if (!validated.ok) return { ok: false, error: validated.error };

    // Demo mode: validate and answer exactly as a real page would, but write
    // nothing. No e-mail address is collected for a product that won't be made.
    if (DEMO_MODE) return { ok: true, duplicate: false, demo: true };

    if (isRateLimited(clientAddress(), Date.now())) {
      return {
        ok: false,
        error: "Je hebt je net vaak aangemeld. Probeer het over een minuut opnieuw.",
      };
    }

    try {
      const { insertInterestSignup } = await import("./interest.server");
      const result = insertInterestSignup(validated.value);
      return { ok: true, duplicate: result.duplicate };
    } catch (error) {
      // Never surface SQL text or a stack trace to the browser.
      console.error("[dropai-interest] sign-up could not be stored:", error);
      return {
        ok: false,
        error: "Er ging iets mis bij het opslaan. Probeer het later opnieuw of mail ons.",
      };
    }
  });

/** Operator-only: the sign-ups, newest first, with the total count. */
export const listInterestSignups = createServerFn({ method: "GET" })
  .validator((input: unknown) => (input ?? {}) as { limit?: number })
  .handler(async ({ data }): Promise<ListInterestResult> => {
    const denied = await adminGate();
    if (denied) return { ok: false, error: denied };

    try {
      const { listSignups } = await import("./interest.server");
      const limit = Math.min(Math.max(Number(data?.limit) || 200, 1), 500);
      return { ok: true, ...listSignups(limit) };
    } catch (error) {
      console.error("[dropai-interest] sign-ups could not be read:", error);
      return { ok: false, error: "The sign-ups could not be read from the database." };
    }
  });
