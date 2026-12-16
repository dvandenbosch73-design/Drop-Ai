# DropAI — gids voor wie aan dit repo werkt

Dit is de publieke site van DropAI: een Nederlandse **demo van een interesse-pagina** (toetspagina). Er wordt op deze site niets verkocht en in demo-modus wordt er niets opgeslagen.

## Stack

- TanStack Start + React 19 + Tailwind CSS 4 (Vite), TypeScript
- Bun als runtime en package manager
- SQLite via `bun:sqlite` (`data/orders.sqlite`) voor orders en aanmeldingen

## Snel starten

```bash
bun install
bash publish.sh      # bouwt en start op http://localhost:3000
```

`publish.sh` bouwt in de voorgrond en start de server in een aparte sessie, zodat hij blijft draaien als je shell sluit. Poort 3000 draait de gebouwde `dist`; een codewijziging is pas zichtbaar na opnieuw bouwen.

## Wat waar staat

| Pad | Wat |
|---|---|
| `src/routes/` | Pagina's. Publiek: `/`, `/trampoline-onderdeel`, `/levering-en-retour`, `/over-dropai`, `/privacy`. Console: `/admin/*`. |
| `src/components/` | Herbruikbare UI, waaronder `InterestForm.tsx` en `PublicShell.tsx`. |
| `src/lib/` | Logica: `interest.ts` (validatie, aanmeldingen), `interest.server.ts` (tabel), `demo.ts` (demo-schakelaar), `orders*.ts` (orderstroom), `admin*.ts` (sessies en toegang). |
| `public/` | Statische bestanden. |
| `team/` | Wie er aan dit project werken, hoe ze samenwerken en welke regels gelden. |
| `data/` | Runtime-data, **niet** in het repo. |

## Belangrijke regels

- **Demo-modus** staat aan (`DEMO_MODE` in `src/lib/demo.ts`): het formulier valideert en bevestigt, maar schrijft niets weg, en de pagina zegt dat ook.
- Publieke pagina's dragen `noindex, nofollow`.
- De console `/admin` is Engels en wachtwoord-beveiligd; elke serverfunctie controleert eerst de sessie.
- Geen secrets in de code. Het beheerwachtwoord komt uit de instellingen van het project of uit `data/admin-auth.json` (niet in het repo).
- Nooit `go-live.sh` draaien: dat publiceert naar een extern platform en neemt de secrets mee.
- Publieke teksten blijven eerlijk: geen verzonnen voorraad, reviews, kortingen of levertijden.

## Meer

- [`team/README.md`](team/README.md) — de bezetting en wat ieder doet
- [`team/collaboration.md`](team/collaboration.md) — hoe het team samenwerkt
- [`team/workflow.md`](team/workflow.md) — code- en publicatieproces
- [`team/agent-memory/`](team/agent-memory/) — wat ieder teamlid als vaste notities heeft
