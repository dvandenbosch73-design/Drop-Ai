import { useId, useState } from "react";

import {
  DIAMETERS,
  NOTE_MAX_LENGTH,
  PARTS,
  POLE_COUNTS,
  choiceLabel,
  submitInterest,
} from "~/lib/interest";
import { DEMO_CONFIRMATION, DEMO_MODE } from "~/lib/demo";

/**
 * The interest form — the whole point of the site.
 *
 * It collects: e-mail address, diameter, pole count, part and an optional
 * question. It does NOT place an order, take a payment or reserve stock,
 * because none of those exist yet. On success the form is replaced in place by
 * a plain confirmation; nothing redirects anywhere.
 */

type Status = "idle" | "sending" | "done";

const FIELD =
  "w-full rounded-xl border border-paper-line bg-paper-card px-3.5 py-3 text-[15px] text-paper-ink " +
  "placeholder:text-paper-faint/80 focus:border-brand focus:outline-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const LABEL = "block text-[13px] font-semibold text-paper-ink";

export function InterestForm({ id = "aanmelden" }: { id?: string }) {
  const uid = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [diameter, setDiameter] = useState("");
  const [poleCount, setPoleCount] = useState("");
  const [part, setPart] = useState("");
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState("");
  const [done, setDone] = useState<{
    diameter: string;
    poleCount: string;
    part: string;
    demo: boolean;
  } | null>(null);

  const errorId = `${uid}-error`;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    setError(null);

    // Same checks the server repeats — this only saves a round trip.
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      setError("Vul een geldig e-mailadres in.");
      return;
    }
    if (!diameter) {
      setError("Kies de diameter van je trampoline.");
      return;
    }
    if (!poleCount) {
      setError("Kies het aantal palen van je trampoline.");
      return;
    }
    if (!part) {
      setError("Kies welk onderdeel je zoekt.");
      return;
    }

    setStatus("sending");
    try {
      const result = await submitInterest({
        data: { email, diameter, poleCount, part, note, website },
      });

      if (!result.ok) {
        setError(result.error);
        setStatus("idle");
        return;
      }

      setDone({ diameter, poleCount, part, demo: result.demo === true });
      setStatus("done");
    } catch {
      setError("Er ging iets mis bij het versturen. Probeer het later opnieuw of mail ons.");
      setStatus("idle");
    }
  }

  function reset() {
    setStatus("idle");
    setDone(null);
    setError(null);
    setEmail("");
    setDiameter("");
    setPoleCount("");
    setPart("");
    setNote("");
    setWebsite("");
  }

  return (
    <section
      id={id}
      aria-labelledby={`${uid}-heading`}
      className="scroll-mt-24 rounded-2xl border border-paper-line bg-paper-card p-5 shadow-[0_1px_2px_rgba(30,33,38,0.05)] sm:p-7"
    >
      <h2 id={`${uid}-heading`} className="text-xl font-semibold tracking-tight text-paper-ink sm:text-2xl">
        Meld je aan voor jouw maat
      </h2>
      <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-paper-muted sm:text-[15px]">
        Je meldt je aan om bericht te krijgen wanneer deze maat leverbaar is.{" "}
        <strong className="font-semibold text-paper-ink">
          Nog geen bestelling, nog geen betaling, nog geen verplichting.
        </strong>{" "}
        {DEMO_MODE
          ? "In deze demo wordt niets bewaard: wat je invult, blijft in je browser."
          : "We bewaren alleen je e-mailadres en de configuratie die je hieronder kiest."}
      </p>

      {status === "done" && done ? (
        <div className="mt-6" role="status" aria-live="polite">
          <div className="rounded-xl border border-brand/30 bg-brand-tint/60 p-5">
            <p className="text-[15px] font-semibold text-paper-ink">
              {done.demo
                ? DEMO_CONFIRMATION
                : "Bedankt — we hebben je aanmelding. Je hoort van ons zodra deze maat leverbaar is."}
            </p>
            <dl className="mt-3 space-y-1 text-[13px] text-paper-muted">
              <div className="flex flex-wrap gap-x-1.5">
                <dt className="font-medium text-paper-ink">Diameter:</dt>
                <dd>{choiceLabel(DIAMETERS, done.diameter)}</dd>
              </div>
              <div className="flex flex-wrap gap-x-1.5">
                <dt className="font-medium text-paper-ink">Paalaantal:</dt>
                <dd>{choiceLabel(POLE_COUNTS, done.poleCount)}</dd>
              </div>
              <div className="flex flex-wrap gap-x-1.5">
                <dt className="font-medium text-paper-ink">Onderdeel:</dt>
                <dd>{choiceLabel(PARTS, done.part)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-[13px] leading-relaxed text-paper-muted">
              Er is niets besteld en er is niets betaald. Wil je een andere maat doorgeven? Dat kan
              hieronder.
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="mt-4 inline-flex items-center rounded-xl border border-paper-line px-4 py-2.5 text-[13px] font-semibold text-paper-ink transition-colors hover:bg-paper-soft"
          >
            Nog een maat aanmelden
          </button>
        </div>
      ) : (
        <form className="mt-6 space-y-5" onSubmit={onSubmit} noValidate>
          {/* Honeypot — hidden from people, filled only by bots. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label htmlFor={`${uid}-website`}>Laat dit veld leeg</label>
            <input
              id={`${uid}-website`}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </div>

          <div>
            <label className={LABEL} htmlFor={`${uid}-email`}>
              E-mailadres <span className="font-normal text-paper-faint">(verplicht)</span>
            </label>
            <input
              id={`${uid}-email`}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-describedby={errorId}
              placeholder="jij@voorbeeld.nl"
              className={`mt-1.5 ${FIELD}`}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={LABEL} htmlFor={`${uid}-diameter`}>
                Diameter <span className="font-normal text-paper-faint">(verplicht)</span>
              </label>
              <select
                id={`${uid}-diameter`}
                name="diameter"
                required
                value={diameter}
                onChange={(event) => setDiameter(event.target.value)}
                className={`mt-1.5 ${FIELD}`}
              >
                <option value="">Kies de diameter</option>
                {DIAMETERS.map((choice) => (
                  <option key={choice.value} value={choice.value}>
                    {choice.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={LABEL} htmlFor={`${uid}-poles`}>
                Aantal palen <span className="font-normal text-paper-faint">(verplicht)</span>
              </label>
              <select
                id={`${uid}-poles`}
                name="poleCount"
                required
                value={poleCount}
                onChange={(event) => setPoleCount(event.target.value)}
                className={`mt-1.5 ${FIELD}`}
              >
                <option value="">Kies het aantal palen</option>
                {POLE_COUNTS.map((choice) => (
                  <option key={choice.value} value={choice.value}>
                    {choice.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset>
            <legend className={LABEL}>
              Welk onderdeel zoek je? <span className="font-normal text-paper-faint">(verplicht)</span>
            </legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {PARTS.map((choice) => (
                <label
                  key={choice.value}
                  className={[
                    "flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-[14px] transition-colors",
                    part === choice.value
                      ? "border-brand bg-brand-tint/60 text-paper-ink"
                      : "border-paper-line bg-paper-card text-paper-muted hover:bg-paper-soft",
                  ].join(" ")}
                >
                  <input
                    type="radio"
                    name="part"
                    value={choice.value}
                    checked={part === choice.value}
                    onChange={(event) => setPart(event.target.value)}
                    className="h-4 w-4 accent-[#5b48e8]"
                  />
                  <span className="font-medium">{choice.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label className={LABEL} htmlFor={`${uid}-note`}>
              Je vraag <span className="font-normal text-paper-faint">(niet verplicht)</span>
            </label>
            <textarea
              id={`${uid}-note`}
              name="note"
              rows={3}
              maxLength={NOTE_MAX_LENGTH}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Bijvoorbeeld: mijn net heeft 4 palen, kan dat ook?"
              className={`mt-1.5 resize-y ${FIELD}`}
            />
          </div>

          <div aria-live="polite" id={errorId}>
            {error ? (
              <p className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-800">
                {error}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={status === "sending"}
              className="inline-flex items-center justify-center rounded-xl bg-brand px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70"
            >
              {status === "sending" ? "Bezig met versturen…" : "Aanmelden"}
            </button>
            <p className="text-[12px] leading-relaxed text-paper-faint">
              {DEMO_MODE ? (
                <>
                  In deze demo wordt je aanmelding niet verstuurd en niet bewaard — er valt dus ook
                  niets te verwijderen. Hoe het in een echte pagina werkt staat op de{" "}
                  <a href="/privacy" className="font-medium text-brand hover:underline">
                    privacypagina
                  </a>
                  .
                </>
              ) : (
                <>
                  Je kunt je aanmelding altijd laten verwijderen; hoe dat werkt staat op de{" "}
                  <a href="/privacy" className="font-medium text-brand hover:underline">
                    privacypagina
                  </a>
                  .
                </>
              )}
            </p>
            <p className="text-[12px] leading-relaxed text-paper-faint">
              Werkt het formulier niet? Mail je maat dan naar{" "}
              <a
                href="mailto:dropai-6ff2b335@ctomail.io?subject=Aanmelding%20trampolineonderdeel"
                className="font-medium text-brand hover:underline"
              >
                dropai-6ff2b335@ctomail.io
              </a>
              .
            </p>
          </div>
        </form>
      )}
    </section>
  );
}
