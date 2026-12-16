# Spec — één verkoopbare eerste propositie (bounded, aanbod-eerst)

**Datum:** 7 november 2026 · **Opdrachtgever:** Dennis · **Eigenaar van dit document:** de lead
**Wat dit vervangt:** de trampoline-interessepagina is teruggetrokken. Die richting was **geen** gevalideerde propositie: ronde 4 sloot trampolineonderdelen juist af omdat Nederlandse specialisten al brede maatvoering, snelle levering en retour bieden. "Configuratiefouten in concurrent-listings" is een UX-hypothese, geen bewezen reden om bij DropAI te kopen. Behandel trampoline als afgesloten.

---

## Het doel

Vind **één** concrete, verkoopbare eerste propositie — of stel vast dat die er met de beschikbare bronnen niet is. Beide zijn een geldige uitkomst. Een geforceerde winnaar is een mislukking.

**Succes is niet "een site".** Succes is een propositie waarvan **aanbod, economie en klantreden tegelijk overeind blijven**.

## De harde kaders

- **Maximaal 5 opties**, binnen **hooguit 2 samenhangende niches**.
- **Aanbod-eerst.** Je begint bij wat aantoonbaar te koop is tegen een bekende prijs, niet bij een vraagsignaal.
- **Stop een optie onmiddellijk** zodra één van deze ontbreekt: leverancier, marge, veiligheid/compliance, levering, of een reden om bij DropAI te kopen. Niet "nog even doorzoeken".
- **Geen leveranciersmail, geen accountregistratie, geen bestelling, geen uitgave, geen advertentie.** Alleen publieke bronnen.
- **Geen nieuw onderzoeksessay.** Geen ronde van 20–30 kandidaten. Geen marktanalyse als product.
- Kan iets alleen geverifieerd worden via een account of checkout? Noteer dat als **exact open punt**, niet als "onbekend".

## Stap 0 — Welke leveranciersbronnen zijn überhaupt leesbaar?

Probeer, en leg per bron vast: bereikbaar (HTTP-status), wat je zonder account ziet, en wat je pas ná inloggen zou zien. Denk aan: AliExpress, CJ Dropshipping, BigBuy, Droppery, Kana, Spocket, Alibaba, en Europese groothandels met openbare catalogi. Dit is geen zoektocht naar de beste bron — het is vaststellen waar je überhaupt mag kijken.

**Als geen enkele bron zonder account prijs, verzending naar Nederland en levertijd geeft, dan is dat de uitkomst van de sessie.** Schrijf dat op en stop. Verzin geen leveranciersgegevens.

## Stap 1 — Twee niches, gekozen uit wat er écht te koop is

Kies je niches **op basis van de catalogi die je in stap 0 hebt kunnen lezen**, niet op basis van een eerder vraagsignaal. Twee niches die bij dezelfde leverancier(s) liggen hebben de voorkeur: dat scheelt verificatiewerk.

## Stap 2 — Maximaal vijf opties

Per optie precies deze velden, niets meer:

| Veld | Eis |
|---|---|
| Klant en concreet probleem | Wie, en welk probleem in één zin |
| Aanbod en verkoopprijs | Wat je precies verkoopt, inclusief of het een bundel is, en de vraagprijs incl. btw |
| Leverancier en geverifieerde gegevens | Naam, URL, product-ID, inkoopprijs, verzendkosten naar NL, levertijd, voorraadlocatie, retourroute — elk met leesdatum |
| Concurrenten en prijsniveau | Minimaal twee aanbieders met prijs en waar je dat zag |
| Waarom een klant voor DropAI zou kiezen | Eén specifieke, toetsbare reden. Niet "betere service", niet "Nederlandse uitleg" tenzij je kunt aantonen dat die ontbreekt |
| Volledige rekensom | Zie stap 4 |
| Feit / schatting / onbewezen aanname | Per regel gelabeld |
| Beslissing | Afvallen · beperkte test waard · leveranciersverificatie vereist |

## Stap 3 — De poorten

Een richting komt alleen door als **alle vijf** waar zijn:

1. **Geen** veiligheids-, medische-, batterij- of zware compliancerisico's (geen CE-plichtige elektrische producten, geen kinderveiligheid, geen voedingssupplementen).
2. Nederlandse levering **en** retour zijn concreet genoeg om te controleren — niet "waarschijnlijk mogelijk".
3. De marge is berekend met **actuele** gegevens, niet met een aanname die als feit wordt gepresenteerd.
4. **Minstens twee onafhankelijke signalen** ondersteunen de productvraag.
5. Er is een **specifieke, toetsbare reden** om voor een nieuwe aanbieder te kiezen.

**Vraag zonder reden om te wisselen valt af.** Dat is de regel die de vorige vier rondes had moeten tegenhouden, en die nu hard geldt.

## Stap 4 — De rekensom

Gebruik uitsluitend de gezamenlijke kostentabel (`kostentabel-2026-11-04.md`), met deze definities:

`bijdrage vóór acquisitie = N − C − S − H − F − T − retourreserve − defectreserve`, waarbij `N = P ÷ 1,21`.

Toelatingsregel: **bijdrage ≥ A + X + M**.

- `X` = € 75/maand ÷ orders/maand. Reken met 10 orders/maand → **€ 7,50**.
- `M` = **€ 5,00** (gekozen ondergrens).
- `A` = acquisitie. **Het kanaal is nog niet gekozen door Dennis**, dus reken met het contentscenario **€ 10,00** per order (10 orders/maand, content over 2 jaar) en **label dat expliciet als werkaanname**. Reken de optie ook door zonder A, zodat Dennis kan zien wat er overblijft als hij een ander kanaal kiest.
- `S` = € 6,95 · `H` = € 0,50 · `F` = € 0,50 · `T` = € 2,80 · retour 5% · defect 2% — allemaal **aannames** uit de tabel, als zodanig labelen.
- `C` is per optie de **enige regel die echt gemeten moet zijn**. Zonder leesbare inkoopprijs is er geen marge en valt de optie af.

**Drempel bij deze aannames: € 22,50 per order.** Een optie die dat niet haalt, valt af — hoe interessant de vraag ook is.

## Stap 5 — Bouwen

Pas bouwen nadat één richting alle poorten haalt, en dan nog beperkt:
- eerst een **niet-publieke**, mobiele pre-launchpagina;
- **geen** verzonnen prijs, voorraad, verzendtijd of bestelknop;
- checkout blijft uit tot leverancier, prijs, levering en retour aantoonbaar bevestigd zijn;
- publiceren pas na een eindcontrole van elke claim.

In deze sessie bouw je **niets**. De oplevering is het beslisdocument.

## Oplevering

**Eén** document: `/home/team/shared/propositie-beslissing-2026-11-07.md`, met:
1. de vijf (of minder) getoetste opties in de tabelvorm van stap 2;
2. de volledige rekensom per optie;
3. bronlinks met leesdatum;
4. **één** gekozen richting, óf een heldere stopuitkomst met de reden;
5. de eerstvolgende concrete actie — één, uitvoerbaar door Dennis of door het team.

Geen nieuwe algemene onderzoeksronde voorstellen. Als de uitkomst "stop" is, staat er in punt 5 wat er dan wél moet gebeuren.

## Wat al vaststaat en niet opnieuw onderzocht hoeft te worden

- Tuinvogels, senior hond, kippen, huurstorage, zichtbaar kleding herstellen, snuffelmat, verpotmat, blockingmatten, aquascaping: **afgevallen**, met bron.
- Trampoline, tuinmeubelhoezen, krabpaal XL, opbergbox onder bed, e-bike accukoffer: **afgevallen** in ronde 4.
- bol.com blokkeert deze machine op IP; Google web/Trends, Trustpilot, Reddit en alle metazoekmachines idem. Nederlands zoekvolume is er niet en komt er vanaf deze machine niet.
- De € 31,43 en de € 16 zijn vervallen. Gebruik alleen de kostentabel hierboven.
