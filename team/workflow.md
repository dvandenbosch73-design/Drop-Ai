# Code-workflow

## Gekoppelde repository

- `dvandenbosch73-design/Drop-Ai` (dit repo, branch `main`)

## Standaardproces

1. Leden werken op een feature-branch en openen een pull request.
2. De teamleider beoordeelt de pull request en merget hem.
3. Vóór nieuw werk haalt een lid de laatste `main` op, zodat hij van actuele code vertrekt.
4. Elk lid laat de working tree schoon en `main` uitgecheckt achter als het klaar is: alle leden delen één working tree, dus de volgende opdracht begint waar de vorige ophield.

## De site bouwen en draaien

| Commando | Wat het doet |
|---|---|
| `bun install` | Dependencies installeren (eenmalig, of na een wijziging in `package.json`). |
| `bash publish.sh` | Bouwen en de server op poort 3000 starten. Dit is wat "de site draait" betekent. |
| `bun run start` | Alleen de server starten (de build moet er dan al zijn). |
| `publish_site` | De site publiek zetten. **Alleen de teamleider.** |

Belangrijk:

- Poort 3000 draait de **gebouwde** `dist`, geen dev-server. Een codewijziging is pas zichtbaar na `bash publish.sh`.
- Na een vervanging van de computer stopt de server: de site geeft dan 503 tot `bash publish.sh` opnieuw draait.
- **Nooit `go-live.sh` draaien.** Dat zet de site op een publieke Vercel-omgeving en sleept de secrets mee.
- De database (`data/orders.sqlite`), het wachtwoordbestand (`data/admin-auth.json`), `node_modules`, `dist` en `.run` staan in `.gitignore` en horen niet in het repo.

## Regels voor wijzigingen

- Publieke pagina's blijven eerlijk: geen verzonnen voorraad, reviews, kortingen of levertijden.
- De demo-modus (`DEMO_MODE` in `src/lib/demo.ts`) slaat niets op en zegt dat ook op de pagina.
- De beheerconsole (`/admin`) is Engels en wachtwoord-beveiligd; elke serverfunctie controleert eerst de sessie.
- Geen secrets in de code of in het repo; ze horen in de instellingen van het project.
