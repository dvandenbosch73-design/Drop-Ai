# Techniek

Hoe de site in elkaar zit, waar alles staat en waar het misgaat. Bedrijfscontext staat in
[`bedrijf.md`](bedrijf.md).

## Stack

- **TanStack Start** (React 19, Vite 7) met **TypeScript** en **Tailwind CSS 4**.
- **Bun** als runtime en package manager.
- **SQLite** via `bun:sqlite` in één bestand: `data/orders.sqlite`. Geen ORM, geen externe database,
  geen `DATABASE_URL`.
- Geen betaalprovider, geen leveranciers-API, geen e-mailkoppeling. Betaling is gesimuleerd.

## Mapstructuur

```
src/routes/        pagina's; de bestandsnaam is de route
src/components/    UI, o.a. PublicShell (publiek), AppShell (console), InterestForm
src/lib/           logica: demo.ts, interest*.ts, orders*.ts, admin-auth*.ts, data.ts, catalog.ts, legal.ts
src/styles/app.css Tailwind-entrypoint
public/            statische bestanden (o.a. hero-trampoline.png)
scripts/           admin-password.ts (wachtwoord genereren/roteren)
data/              runtime-data: orders.sqlite en admin-auth.json — gitignored, nooit in het repo
team/              bezetting, werkafspraken, rolopdrachten per agent
serve.ts           productie-server op poort 3000 (start de gebouwde dist)
publish.sh         installeren + wachtwoord seeden + bouwen + server starten
```

## Routes

Publiek, vanuit de navigatie gelinkt (allemaal met demobanner en `noindex, nofollow`):

| Route | Wat |
|---|---|
| `/` | Landingspagina van de demo: het probleem, de set, de marktvergelijking, het aanmeldformulier. |
| `/trampoline-onderdeel` | De set in detail: inhoud, maattabel, prijsindicatie, tweede formulier. |
| `/levering-en-retour` | Wat er over levering en retour te zeggen valt zonder leverancier. |
| `/over-dropai` | Waar het project staat. |
| `/privacy` | Privacyverklaring van de demo. |

Publiek, in de code aanwezig maar **nergens gelinkt** (de oude conceptwinkel en de orderstroom):

| Route | Wat |
|---|---|
| `/shop`, `/shop/$slug` | Conceptwinkel met zes SKU's uit `src/lib/catalog.ts`, met conceptbanner. |
| `/cart`, `/checkout` | Winkelwagen (localStorage) en afrekenen. |
| `/order/$token` | Statuspagina van één bestelling; het token is de sleutel van de klant. |
| `/betaling/$token` | Gesimuleerde betaalpagina (geslaagd/mislukt). |
| `/legal`, `/legal/terms`, `/legal/privacy`, `/legal/returns`, `/legal/shipping`, `/legal/imprint` | Juridische teksten met `[INVULLEN: …]`-plaatsaanduidingen. Geen bedrijfsgegevens ingevuld. |

Beheerconsole (Engels, wachtwoord-beveiligd):

| Route | Wat |
|---|---|
| `/admin/login` | De enige publieke pagina onder `/admin`. |
| `/admin` | Dashboard met omzet, winst, ordervolume en verkeer uit de vaste demodataset (`src/lib/data.ts`). |
| `/admin/products` | Producttabel uit de demodataset. |
| `/admin/orders`, `/admin/orders/$id` | Echte orders uit SQLite plus de demodataset; detailpagina met statusacties. |
| `/admin/signups` | De aanmeldingen uit `interest_signups` (blijft leeg zolang demo-modus aan staat). |

In de zijbalk staan vier onderdelen die **niet gebouwd** zijn en alleen een plaatsaanduiding hebben:
Suppliers, Analytics, AI Assistant en Emails. Er is geen leveranciersdata, geen analysecode, geen
LLM-koppeling en er is nooit een e-mail verstuurd.

## Databaseschema

Eén bestand, `data/orders.sqlite`, in WAL-modus met `foreign_keys = ON`. Elke module opent via
`getDb()` in `src/lib/orders.server.ts` dezelfde verbinding; het schema wordt bij het eerste gebruik
aangemaakt en is herhaalbaar (`CREATE TABLE IF NOT EXISTS`, plus `ensureColumn()` voor kolommen die
later zijn toegevoegd).

| Tabel | Inhoud |
|---|---|
| `orders` | Eén rij per bestelling. `id` is een willekeurig token (nooit oplopend), `order_number` is `DROP-YYYYMMDD-XXXX`. Adresgegevens, `status`, bedragen in **integer centen** (`subtotal_cents`, `shipping_cents`, `vat_cents`, `total_cents`), later toegevoegd: `supplier_order_ref`, `tracking_number`. |
| `order_items` | Eén rij per regel: `sku`, `product_name`, `qty`, `unit_price_cents`, `supplier_name`, `supplier_cost_usd_cents` ( Amerikaanse centen), `cost_verified` (0/1, pas 1 na een echte leveranciersofferte). |
| `order_events` | Append-only sporenlijst: `from_status`, `to_status`, `note`. Elke statuswijziging schrijft orderrij én event in één transactie. |
| `return_requests` | Retouraanvraag: `reason`, `note`, `state` (requested/approved/withdrawn), `resolved_at`, `source` (customer/admin). |
| `interest_signups` | De aanmeldingen: `email` (lowercase), `diameter`, `pole_count`, `part`, `note`. Unieke index op `lower(email)` + de drie configuratiekolommen, dus dezelfde combinatie komt er nooit twee keer in; de eerste rij houdt zijn datum. |
| `admin_sessions` | Sessierijen: `id` (128-bit hex), `created_at`, `last_seen_at`, `expires_at`, `ip`, `user_agent`. |
| `admin_login_attempts` | Inlogpogingen per IP met tijdstip en `ok`; stuurt de blokkade. |

Orderstatussen (`src/lib/order-types.ts`): `pending_payment` → `paid_test` → `supplier_ordered` →
`shipped` → `delivered`, met `return_requested` → `returned` als zijtak en `cancelled` als uitgang.
`paid_test` heet bewust zo: er zit geen geld achter. Elke overgang is een klik van een mens in de
console, behalve `pending_payment → paid_test`, die de gesimuleerde betaalpagina zet.

## Admin-login

Twee sloten, niet één:

1. **Route-guard** — `src/routes/admin.tsx` vraagt in `beforeLoad` de sessie op; zonder sessie volgt
   een 302 naar `/admin/login` en wordt er geen enkele orderrij in een niet-geauthenticeerd antwoord
   gezet.
2. **Serverfunctie-poort** — `adminGate()` (`src/lib/admin-auth.ts`) staat vooraan in elke
   consolefunctie, dus een directe aanroep van het endpoint wordt ook geweigerd.

Hoe het werkt:

- Het wachtwoord staat **nergens** in het repo. `data/admin-auth.json` (gitignored, mode 0600) bevat
  alleen een scrypt-hash (N=16384, r=8, p=1, 64-byte key), het 16-byte salt en de HMAC-sleutel die
  het sessiecookie ondertekent. Het platte wachtwoord wordt nooit opgeslagen of gelogd.
- Op een verse checkout maakt `bash publish.sh` (via `bun run admin:seed`) het bestand aan en print
  het wachtwoord **één keer**. Roteren: `bun run admin:password` — print een nieuw wachtwoord en
  logt alle lopende sessies uit. Zet dat wachtwoord nooit in een bestand, log of verslag.
- Cookie `dropai_admin` = `<32-hex id>.<HMAC-SHA256 van het id>`, `HttpOnly`, `SameSite=Lax`,
  `Path=/`, `Max-Age` 43200 (12 uur), `Secure` als het request `x-forwarded-proto: https` meldt. De
  server controleert de handtekening **en** of er een levende rij in `admin_sessions` staat; de rij
  verwijderen beëindigt de sessie direct. De sessie schuift hoogstens één keer per uur mee.
- Vijf mislukte pogingen vanaf één IP binnen 15 minuten blokkeren dat IP voor 15 minuten — ook een
  juist wachtwoord wordt dan geweigerd. De teller staat server-side, dus herladen helpt niet.
- De inlog-POST controleert `Origin` tegen `Host`/`X-Forwarded-Host` (of `Sec-Fetch-Site` als er geen
  `Origin` is). Console-antwoorden krijgen `Cache-Control: no-store`.

## Demo-modus

`DEMO_MODE = true` in `src/lib/demo.ts`. Zolang die aan staat:

- staat er een banner boven elke publieke pagina die zegt dat het een demo is, niets verkocht wordt
  en niets bewaard blijft;
- dragen de publieke pagina's `noindex, nofollow`;
- geeft `submitInterest` een geldig antwoord terug (`ok: true, demo: true`) **zonder iets weg te
  schrijven** — de honeypot-controle en de validatie lopen wel, de rate-limit en de database niet;
- blijft `interest_signups` dus leeg, en de consolepagina Sign-ups ook.

Uitzetten betekent dat het formulier weer echte e-mailadressen opslaat. Dat is een beslissing van de
eigenaar, niet van een agent.

## Serverfuncties

Alles wat de browser aan de server vraagt loopt via `createServerFn`; de SQLite-modules worden
binnen de handler geïmporteerd, zodat `bun:sqlite` nooit in de clientbundle belandt.

- `src/lib/interest.ts`: `submitInterest` (POST, publiek) en `listInterestSignups` (GET, achter
  `adminGate`).
- `src/lib/orders.ts`: `createOrder`, `getOrder`, `listOrders`, `payTestOrder`, `failTestPayment`,
  `requestReturn`, en de consoleacties `adminStartSupplierPurchase`, `adminMarkShipped`,
  `adminMarkDelivered`, `adminRegisterReturn`, `adminResolveReturn`, `adminCancelOrder`,
  `adminResetStatus`, `adminSetSupplierOrderRef`.
- `src/lib/admin-auth.ts`: `getAdminSession`, `adminLogin`, `adminLogout`, `adminGate`.

## Bouwen, draaien, publiceren

| Commando | Wat het doet |
|---|---|
| `bun install` | Dependencies installeren. |
| `bash publish.sh` | Installeren, wachtwoord seeden, bouwen en de server op poort 3000 starten. |
| `bun run build` | Alleen bouwen. |
| `bun run start` | Alleen de server starten (build moet er al zijn). |
| `bun run admin:password` | Beheerwachtwoord roteren. |
| `bun run format` | Formatteren. |

`serve.ts` zet de poort vast op 3000 en `idleTimeout` op 255 seconden (Bun sluit anders een handler
die 12 seconden niets schrijft, en de bezoeker ziet een lege 502).

## Valkuilen

- **Poort 3000 draait de gebouwde `dist`.** Een codewijziging is pas zichtbaar na opnieuw bouwen.
  Draait er een dev-server, dan geldt die; start nooit een tweede server op dezelfde poort.
- **`data/` staat niet in het repo.** Database en wachtwoordbestand zijn runtime-data. Een verse
  checkout begint leeg en moet het wachtwoord opnieuw seeden.
- **De database is een bestand in de sitemap.** Op een omgeving zonder blijvende schijf is de inhoud
  na een herstart weg. Controleer dat vóór het publiceren naar een externe host.
- **Serverfuncties zijn niet met `curl` te testen.** Een bare `curl` op `/_serverFn/<id>` geeft 403
  (geen `x-tsr-serverFn`/origin-match). Test RPC in de browser, vanaf de pagina die de app bezit.
- **`go-live.sh` niet draaien.** Dat publiceert naar een extern platform en neemt de secrets mee.
- **Geen secrets in code of `.env`.** Lees ze in servercode uit `process.env`; een `.env`-bestand
  wordt niet meegepubliceerd.
- **`src/routeTree.gen.ts` wordt gegenereerd** door de router-plugin en staat in `.gitignore`; niet
  met de hand aanpassen.
- **De juridische pagina's zijn niet af.** Ze staan vol `[INVULLEN: …]` voor bedrijfsnaam, adres,
  KvK en btw-nummer. Zonder die gegevens mag er geen order worden aangenomen.
- **De conceptwinkel is geen winkel.** `src/lib/catalog.ts` bevat een `costUsd` die een floor is, geen
  offerte, `costVerified: false` op elke SKU, en bewust **geen** levertijd. Zet er geen dagental in
  zonder bevestiging van een leverancier met een Nederlands afleveradres.
- **De oude shop is niet gekoppeld.** `/shop`, `/cart`, `/checkout`, `/legal/*` en de orderstroom
  bestaan in de code maar zijn vanaf geen publieke pagina bereikbaar. Ze bereikbaar maken is een
  publicatiebeslissing.
- **`/order/$token` en `/betaling/$token` zijn bewust publiek**: het token is de sleutel van de klant.
  Maak die pagina's niet ruimer (geen lijsten, geen zoekfunctie) en log tokens niet.
- **De demobanner en `noindex` zitten in `src/lib/demo.ts`** en worden per route in `head()`
  meegegeven. Een nieuwe publieke route zonder `...DEMO_META` valt buiten de demo-afspraak.
- **Het contactadres staat in `src/components/PublicShell.tsx`** (`CONTACT_EMAIL`) en wordt op de
  privacypagina gebruikt. Wijzig het daar, niet verspreid over de pagina's.
