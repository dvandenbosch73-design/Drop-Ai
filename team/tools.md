# Middelen en rechten per rol

Wat een agent in dit project nodig heeft en wat hij mag. **Eerlijk vooraf:** de lijst met tools en
rechten per agent stond op de oude computer niet als bestand in dit repo. Wat hier staat, is afgeleid
uit de rollen in [`README.md`](README.md), de werkafspraken in [`collaboration.md`](collaboration.md)
en [`workflow.md`](workflow.md), en uit wat de code laat zien. Waar iets onbekend is, staat dat er —
vul het aan zodra je het weet in plaats van het te gokken.

## Voor iedereen gelijk

- **Werkmap:** één gedeelde working tree. Eén schrijvende opdracht tegelijk voor het hele team;
  maximaal drie read-only opdrachten mogen daarnaast lopen.
- **Repo:** dit repo op branch `main`. Leden werken op een feature-branch en openen een pull request;
  de teamleider beoordeelt en merget. Aan het eind: schone working tree, `main` uitgecheckt.
- **Draaien:** `bun install`, `bash publish.sh`, `bun run build`, `bun run start`. Poort 3000.
- **Niet:** publiceren (alleen de teamleider), geld uitgeven, accounts afsluiten, iemand mailen,
  `go-live.sh` draaien, secrets of het beheerwachtwoord in een bestand of verslag zetten.
- **Bij een muur** (inloggen, captcha, betaalpagina): stoppen en melden, niet omzeilen.
- **Rapportage:** een paar regels terug aan de teamleider — klaar of niet klaar, wat er veranderd is,
  waar het te zien is, wat je hebt aangenomen.

## Per rol

| Agent | Nodig om de rol te doen | Rechten | Onbekend |
|---|---|---|---|
| `agent-lead` | Gesprek met de eigenaar, het repo, de publicatieknop, de gedeelde projectmap | Publiceert de site, beoordeelt en merget pull requests, deelt opdrachten uit, is het enige aanspreekpunt van de eigenaar | Welke publicatie- en beheertooling precies aan deze rol hing |
| `agent-architect` | Repo, shell, browser om de console te testen, schrijfrecht op `src/lib/` en `src/routes/` | Bouwt en wijzigt backend, auth, schema en repo-inrichting; opent pull requests | Of deze rol ook omgevingsvariabelen of hostinginstellingen mocht beheren |
| `agent-backend-data-engineer` | Repo, shell, SQLite-bestand, browser | Seedt en test data, bouwt en test serverfuncties en routes; schrijft in `src/lib/` en `scripts/` | Toegang tot een externe database of dienst — die is er niet in dit project |
| `agent-frontend-engineer` | Repo, shell, browser, screenshots | Bouwt publieke pagina's, formulieren en consolepagina's; schrijft in `src/routes/` en `src/components/` | Of deze rol zelf mocht publiceren — volgens de werkafspraken niet |
| `agent-frontend-engineer-2` | Als de frontend-engineer, tweede paar handen | Zelfde schrijfbereik, kleinere opdrachten (tabellen, formulieren, componenten) | Idem |
| `agent-content-strategist` | Repo, leesbare Nederlandse bronnen, browser | Schrijft product- en advertentieteksten, e-mailsjablonen, landingspagina's en marktonderzoek; wijzigt tekst in routes en `src/lib/legal.ts` | Toegang tot advertentie- of mailplatformen — die is er niet, en advertenties zijn verboden |
| `agent-ai-specialist` | Repo, servercode, een LLM-API | Zou AI-functies bouwen en een LLM koppelen via `process.env` in servercode | **Er is geen AI-functie gebouwd en geen API-sleutel bekend.** De AI Assistant in de console is een plaatsaanduiding |
| `agent-developer-advocate` | Repo, shell, browser | Schrijft en onderhoudt documentatie (dit bestand, `HANDOVER.md`, `docs/`, `team/agents/`); leest het project na | Geen schrijfrecht op applicatiecode buiten documentatie |

## Gedeelde vaardigheden en bronnen

Wat het team als vaste hulpmiddelen gebruikte, staat in [`skills.md`](skills.md): de site-conventies
(route-bestanden, bouw- en controlelus), de Nederlandse onderzoeksbronnen (welke leesbaar en welke
geblokkeerd zijn) en de koppeling met de eigen apps van de eigenaar. Die vaardigheden staan **buiten
dit repo**; de inhoud die je nodig hebt, staat in [`skills.md`](skills.md) en in
[`../docs/techniek.md`](../docs/techniek.md).

## Wat in dit project nooit een middel is

- Geen betaalmiddel, geen bedrijfskaart, geen proefabonnement dat daarna afrekent.
- Geen leveranciersaccount en geen inkoop (besluit 12-11-2026).
- Geen advertentieplatform en geen koude e-mail.
- Geen productscanner of marktplaats-scraper die de geblokkeerde bronnen omzeilt.
