# Overdracht DropAI

Startpunt voor wie dit project overneemt. Lees in deze volgorde: dit bestand →
[`docs/bedrijf.md`](docs/bedrijf.md) → [`docs/techniek.md`](docs/techniek.md) → [`team/`](team/README.md).

Dit is een overdrachtsdocument, geen verkoopdocument. Waar iets onbekend is, staat dat er.

## Status (16 december 2026)

- DropAI is een Nederlands dropshipping-project, bedoeld als **side project** van de eigenaar
  (Dennis, Nederland/EU). Lage vaste kosten, weinig dagelijks handwerk. Er is **geen
  advertentiebudget en geen vast aantal uren per week** — die zijn nooit besloten.
- Op 12 november 2026 is de productzoektocht stopgezet. Op 13 november 2026 koos de eigenaar
  **richting B**: DropAI bouwt geen winkel, maar verkoopt de interesse-pagina-techniek als vast
  pakket aan kleine Nederlandse verkopers die een product willen testen vóór ze voorraad inkopen.
  Vijf werkdagen, één product.
- Kanaal: alleen het eigen netwerk en lokale bedrijven. Geen koude e-mail, geen advertenties, geen
  gepubliceerde winkel.
- **Er is geen klant, geen referentie en geen pilot.** De teller staat op 0 gesprekken en 0 pilots.
- Prijs in het aanbod: **€450 — nog niet bevestigd door de eigenaar.**
- Wat online staat: één publieke **demo van een toetspagina**. Een banner op elke publieke pagina
  zegt dat het een demo is, de pagina's dragen `noindex, nofollow`, en het formulier slaat in
  demo-modus **niets** op. Er worden geen e-mailadressen verzameld.
- Stopregel, vooraf vastgelegd: **tien gesprekken en nul betaalde pilots → richting B stopt.**
  DropAI stopt dan als handelsonderneming; de techniek blijft een hulpmiddel.

## Besluiten die gelden

| Datum | Besluit |
|---|---|
| 12-11-2026 | Productzoektocht stopgezet: geen productscans, geen leveranciersaccounts, geen bedrijfsregistratie. |
| 13-11-2026 | Richting B gekozen; de andere twee richtingen zijn afgevallen. |
| 13-11-2026 | Eén publieke demo van een toetspagina online, gelabeld als demo, `noindex, nofollow`, formulier slaat niets op. |
| vooraf | Stopregel: tien gesprekken, nul betaalde pilots → richting B stopt. |

Financieel (alleen deze cijfers zijn geldig):

- Eén kostentabel met vaste definities: geldkosten (btw, betaalfee, verpakking, retourreserve),
  eigen tijd tegen €25/uur, acquisitie, vaste kosten, winstvloer €5.
- Een kandidaat wordt alleen toegelaten als de contributie vóór acquisitie acquisitie, vaste kosten
  en die winstvloer dekt: **€22,50 per order** bij 10 orders per maand over twee jaar.
- Acquisitie telt één keer: of als contenturen, of als CPA-scenario, nooit beide.
- **Ingetrokken, nooit meer gebruiken:** een vloer van €16 (dat is break-even) en het getal €31,43
  (andere basis).
- Gemeten uitkomst: bij die kosten vraagt €22,50 contributie om verkoopprijzen van €53–€68 op
  artikelen die in Nederland €8–€39 doen. Printful-hoodie €39,95 laat €0,10 over.
- Nooit beweren dat 50 kandidaten bewijzen dat dropshipping onmogelijk is, en nooit dat advertenties
  de enige acquisitieroute zijn.

Twee oordelen, nooit één: **productvraag** (bestaat de vraag, en hoe actueel is het bewijs) en
**winbare vraag voor DropAI** (kan een nieuwe Nederlandse winkel er een deel van pakken). Geen enkel
signaal keurt een kandidaat goed.

## Verboden acties

Deze gelden zonder uitzondering en zijn niet onderhandelbaar met een nieuwe opdracht:

1. **Niet publiceren** zonder expliciete goedkeuring van de eigenaar.
2. **Geen geld uitgeven** zonder zijn goedkeuring: geen aankopen, geen abonnementen, geen proef die
   daarna afrekent, geen betaalgegevens invullen.
3. **Geen productscans, geen leveranciersaccount, geen bedrijfsregistratie** (besluit 12-11-2026).
4. **Geen koude e-mail en geen advertenties.** Het kanaal is het eigen netwerk en lokale bedrijven.
5. **`go-live.sh` niet draaien.** Dat zet de site op een extern platform en neemt de secrets mee.
6. **Nooit een wachtwoord van de beheerconsole** in de chat, in een log of in een bestand zetten.
7. **Geen secrets in de code of in het repo.** Ze horen in de instellingen van de omgeving en worden
   in servercode uit `process.env` gelezen.
8. **Publieke pagina's blijven eerlijk:** geen medische claims, geen onbewezen levertijden, geen
   verzonnen reviews, voorraad of countdowns, en altijd zichtbaar wat echt en wat gesimuleerd is.
9. **Alleen fictieve testdata** tot de beveiliging klaar is.
10. **De demo-modus niet uitzetten** en de orderstroom niet vanaf een publieke pagina bereikbaar
    maken zonder opdracht van de eigenaar — beide veranderen wat er met bezoekersgegevens gebeurt.

## Draaien en controleren

Vereist: Bun en Node-achtige tooling; de site draait op poort 3000.

```bash
cd <dit repo>
bun install          # eenmalig, of na een wijziging in package.json
bash publish.sh      # bouwt en start de server op poort 3000 (dit is "de site draait")
```

`publish.sh` doet drie dingen: `bun install`, `bun run admin:seed` (maakt op een verse checkout
`data/admin-auth.json` aan en print het beheerwachtwoord één keer) en `bun run build`, waarna de
server in een aparte sessie start. Log: `.run/server.log`.

Controleren of het werkt:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/        # verwacht: 200
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/admin   # verwacht: 302 (naar inloggen)
```

Verder controleren:

- Open `/` in de browser: de demobanner staat bovenaan en het formulier zegt na verzenden dat er
  niets is opgeslagen.
- Meld je aan bij `/admin/login` met het wachtwoord uit de eerste `publish.sh`-uitvoer. Ben je het
  kwijt, roteer het dan: `bun run admin:password` (print een nieuw wachtwoord en logt alle lopende
  sessies uit). Zet het wachtwoord nooit in een bestand of in een verslag.
- De console `/admin/signups` hoort **leeg** te blijven zolang demo-modus aan staat.

Belangrijk: poort 3000 draait de **gebouwde** `dist`. Een codewijziging is pas zichtbaar na opnieuw
bouwen. Draait er een dev-server, dan geldt die in plaats daarvan; start nooit een tweede server op
dezelfde poort.

## Wat nog open staat

Twee dingen blokkeren de test van zeven dagen, en beide zijn aan de eigenaar:

1. De prijs van **€450** bevestigen of wijzigen.
2. Drie tot vijf mensen noemen die hij deze week echt kan benaderen.

Zonder die twee blijft de teller op nul. Zie [`docs/bedrijf.md`](docs/bedrijf.md).

## Waar de rest staat

| Bestand | Wat |
|---|---|
| [`docs/bedrijf.md`](docs/bedrijf.md) | Het bedrijf: wat het is, wat besloten is, de eerlijke verkooppositie, de economie. |
| [`docs/techniek.md`](docs/techniek.md) | Routes, databaseschema, admin-login, demo-modus, valkuilen. |
| [`team/README.md`](team/README.md) | De bezetting en wat ieder doet. |
| [`team/agents/`](team/agents/) | Per agent een rolopdracht die als systeemtekst te gebruiken is. |
| [`team/tools.md`](team/tools.md) | Welke middelen en rechten per rol bekend zijn, en wat onbekend is. |
| [`team/collaboration.md`](team/collaboration.md) | Hoe het team samenwerkt. |
| [`team/workflow.md`](team/workflow.md) | Code- en publicatieproces. |
| [`SITE.md`](SITE.md), [`AGENTS.md`](AGENTS.md) | Notities over het framework en de werkafspraken in dit repo. |
| [`docs/bronnen/`](docs/bronnen/) | De originele bedrijfsdocumenten: kostentabel, aanbod en gespreksleidraad, onderzoek, besluiten, admin-auth-notities. |

De samenvatting in `docs/bedrijf.md` is genoeg om te beginnen. Wil je een cijfer of een besluit
natrekken, dan staan de originelen in [`docs/bronnen/`](docs/bronnen/). Die map is een kopie: het
origineel staat in de gedeelde projectmap en kan daar wijzigen.
