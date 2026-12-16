import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";

import { ConceptBanner, DELIVERY_UNCONFIRMED } from "~/components/Concept";
import { HonestStatePanel } from "~/components/HonestState";
import { ShopShell } from "~/components/ShopShell";
import { useCart } from "~/lib/cart";
import { eur, vatIncluded } from "~/lib/catalog";
import { EU_COUNTRIES, validateOrderInput, type CreateOrderInput } from "~/lib/order-types";
import { createOrder } from "~/lib/orders";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Afrekenen — DropAI" },
      {
        name: "description",
        content:
          "Afrekenen bij DropAI. De bestelling wordt echt opgeslagen, de betaling is een simulatie: er wordt geen geld ontvangen.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

function Field({
  label,
  name,
  children,
  required,
  hint,
}: {
  label: string;
  name: string;
  children: ReactNode;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label htmlFor={name} className="block">
      <span className="text-[12px] font-medium text-muted">
        {label}
        {required ? <span className="ml-0.5 text-bad">*</span> : null}
      </span>
      <div className="mt-1.5">{children}</div>
      {hint ? <span className="mt-1 block text-[11px] text-faint">{hint}</span> : null}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-line bg-canvas px-3 py-2.5 text-[14px] text-ink placeholder:text-faint outline-none transition-colors focus:border-accent/60 focus:ring-1 focus:ring-accent/30";

function CheckoutPage() {
  const { lines, subtotal, shipping, total, hydrated, isEmpty, clear } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? "");

    const input: CreateOrderInput = {
      customer: {
        firstName: value("firstName"),
        lastName: value("lastName"),
        email: value("email"),
        emailConfirm: value("emailConfirm"),
        phone: value("phone"),
      },
      address: {
        street: value("street"),
        houseNumber: value("houseNumber"),
        streetExtra: value("streetExtra"),
        postcode: value("postcode"),
        city: value("city"),
        country: value("country"),
      },
      items: lines.map((line) => ({ sku: line.slug, qty: line.qty })),
    };

    // Same validator the server runs — this pass is only so the message shows
    // instantly. The server decides.
    const local = validateOrderInput(input);
    if (!local.ok) {
      setError(local.error);
      return;
    }

    setError(null);
    setPending(true);
    try {
      const result = await createOrder({ data: input });
      if (!result.ok) {
        setError(result.error);
        setPending(false);
        return;
      }
      // The order is stored; the cart has served its purpose.
      clear();
      await navigate({ to: "/betaling/$token", params: { token: result.token } });
    } catch {
      setError(
        "De bestelling kon niet worden opgeslagen. Er is niets aangemaakt — probeer het nog eens.",
      );
      setPending(false);
    }
  }

  return (
    <ShopShell>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Afrekenen</h1>

        <div className="mt-5">
          <ConceptBanner>
            Je kunt de bestelstroom hieronder volledig doorlopen: de bestelling wordt echt
            opgeslagen, de betaling is een <strong className="font-semibold">simulatie</strong>.
          </ConceptBanner>
        </div>

        <div className="mt-4">
          <HonestStatePanel kind="checkout" />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
          {/* Address form */}
          <form
            className="rounded-2xl border border-line bg-panel/60 p-5 sm:p-6"
            onSubmit={handleSubmit}
            noValidate
          >
            <h2 className="text-[15px] font-semibold text-ink">Bezorgadres</h2>
            <p className="mt-1 text-[12px] text-muted">
              We leveren in Nederland en de rest van de EU. Velden met * zijn verplicht. Je adres
              wordt opgeslagen bij deze bestelling.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Voornaam" name="firstName" required>
                <input
                  id="firstName"
                  name="firstName"
                  className={inputClass}
                  autoComplete="given-name"
                  required
                />
              </Field>
              <Field label="Achternaam" name="lastName" required>
                <input
                  id="lastName"
                  name="lastName"
                  className={inputClass}
                  autoComplete="family-name"
                  required
                />
              </Field>
              <Field
                label="E-mailadres"
                name="email"
                required
                hint="Wordt bij de bestelling opgeslagen. Er wordt nog geen e-mail verstuurd."
              >
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={inputClass}
                  autoComplete="email"
                  placeholder="naam@voorbeeld.nl"
                  required
                />
              </Field>
              <Field label="E-mailadres herhalen" name="emailConfirm" required>
                <input
                  id="emailConfirm"
                  name="emailConfirm"
                  type="email"
                  className={inputClass}
                  autoComplete="email"
                  required
                />
              </Field>
              <Field label="Telefoonnummer" name="phone" hint="Optioneel.">
                <input id="phone" name="phone" type="tel" className={inputClass} autoComplete="tel" />
              </Field>
              <div className="hidden sm:block" />
              <Field label="Straat" name="street" required>
                <input
                  id="street"
                  name="street"
                  className={inputClass}
                  autoComplete="address-line1"
                  placeholder="Voorbeeldstraat"
                  required
                />
              </Field>
              <Field label="Huisnummer" name="houseNumber" required hint="Cijfers, eventueel met toevoeging.">
                <input
                  id="houseNumber"
                  name="houseNumber"
                  className={inputClass}
                  placeholder="12A"
                  required
                />
              </Field>
              <Field label="Toevoeging" name="streetExtra" hint="Optioneel, bijvoorbeeld 'bis'.">
                <input id="streetExtra" name="streetExtra" className={inputClass} />
              </Field>
              <Field label="Postcode" name="postcode" required>
                <input
                  id="postcode"
                  name="postcode"
                  className={inputClass}
                  autoComplete="postal-code"
                  placeholder="1234 AB"
                  required
                />
              </Field>
              <Field label="Plaats" name="city" required>
                <input
                  id="city"
                  name="city"
                  className={inputClass}
                  autoComplete="address-level2"
                  required
                />
              </Field>
              <Field label="Land" name="country" required>
                <select id="country" name="country" className={inputClass} defaultValue="Nederland">
                  {EU_COUNTRIES.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="mt-6 rounded-xl border border-warn/25 bg-warn/[0.07] p-4">
              <p className="text-[12px] font-semibold text-warn">Betaling: simulatie</p>
              <p className="mt-1 text-[12px] leading-relaxed text-warn/90">
                Na deze stap kom je op een betaalpagina die je vertelt dat het om een testbetaling
                gaat. Er is geen betaalprovider aangesloten: geen kaart, geen iDEAL, geen Bancontact
                en er wordt nooit geld afgeschreven.
              </p>
            </div>

            {error ? (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-bad/30 bg-bad/[0.08] px-4 py-3 text-[13px] leading-relaxed text-bad"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={pending || !hydrated || isEmpty}
              className="mt-5 w-full rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending
                ? "Bestelling opslaan…"
                : "Bestelling plaatsen en doorgaan naar betaling (simulatie)"}
            </button>

            <p className="mt-3 text-[12px] leading-relaxed text-faint">
              Door te bestellen ga je akkoord met de{" "}
              <Link to="/legal/terms" className="text-accent-soft hover:underline">
                algemene voorwaarden
              </Link>{" "}
              en het{" "}
              <Link to="/legal/privacy" className="text-accent-soft hover:underline">
                privacybeleid
              </Link>
              . Je hebt 14 dagen bedenktijd op je bestelling.
            </p>
          </form>

          {/* Summary */}
          <aside className="rounded-2xl border border-line bg-panel/80 p-5 lg:sticky lg:top-24">
            <h2 className="text-[15px] font-semibold text-ink">Jouw bestelling</h2>

            {!hydrated ? (
              <p className="mt-3 text-[13px] text-muted">Laden…</p>
            ) : isEmpty ? (
              <div className="mt-3">
                <p className="text-[13px] text-muted">Je winkelwagen is leeg.</p>
                <Link
                  to="/shop"
                  className="mt-3 inline-flex text-[13px] font-semibold text-accent-soft hover:underline"
                >
                  Naar de shop →
                </Link>
              </div>
            ) : (
              <>
                <ul className="mt-4 space-y-2.5">
                  {lines.map((line) => (
                    <li key={line.slug} className="flex items-start justify-between gap-3">
                      <span className="text-[13px] leading-snug text-muted">
                        {line.product.name}
                        <span className="text-faint"> × {line.qty}</span>
                      </span>
                      <span className="shrink-0 text-[13px] text-ink tnum">
                        {eur(line.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-4 space-y-2 border-t border-line-soft pt-3 text-[13px]">
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Subtotaal</dt>
                    <dd className="text-ink tnum">{eur(subtotal)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Verzendkosten (voorlopig tarief)</dt>
                    <dd className="text-ink tnum">{eur(shipping)}</dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-line-soft pt-2">
                    <dt className="font-semibold text-ink">Totaal</dt>
                    <dd className="text-[16px] font-semibold text-ink tnum">{eur(total)}</dd>
                  </div>
                  <div className="flex items-center justify-between text-[12px]">
                    <dt className="text-faint">Waarvan btw (21%)</dt>
                    <dd className="text-faint tnum">{eur(vatIncluded(total))}</dd>
                  </div>
                </dl>
              </>
            )}

            <div className="mt-5 space-y-2 border-t border-line-soft pt-4 text-[12px] leading-relaxed text-faint">
              <p>{DELIVERY_UNCONFIRMED}.</p>
              <p>14 dagen herroepingsrecht na ontvangst.</p>
              <p>Alle bedragen in euro&apos;s, inclusief 21% btw.</p>
            </div>

            <Link
              to="/cart"
              className="mt-4 block text-center text-[13px] text-muted hover:text-ink hover:underline"
            >
              Winkelwagen aanpassen
            </Link>
          </aside>
        </div>
      </div>
    </ShopShell>
  );
}
