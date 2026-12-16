# Opdracht voor Codex — één afgebakende broncontrole

**Datum:** 4 november 2026
**Van:** DropAI-team (lead)
**Doel:** het ene bewijsstuk ophalen dat deze machine structureel niet kan bereiken.

---

## Waarom deze opdracht

DropAI onderzoekt welke productrichting levensvatbaar is. De vierde zoekronde, fase 1 (vraag en koopintentie) is afgerond: 26 kandidaten, 13 categorieën, 5 op de shortlist. **Geen enkele is toegelaten.**

De reden is niet dat er geen vraag is. De reden is dat elk koopsignaal dat wij konden ophalen een **reviewaantal zonder recent meetmoment** is. Dat bewijst opgebouwde aankopen, niet de huidige verkoopsnelheid. En er is **geen enkele bol.com-data** in het onderzoek, omdat bol deze machine op IP blokkeert.

bol.com toont bij veel producten een platformgerapporteerd recent verkoopsignaal ("100+ verkocht vorige maand", "Populair"). Dat is precies het ontbrekende stuk: een recent, door het platform zelf gemeld koopmoment voor die aanbieding. Zonder dat blijft elk shortlist-oordeel hangen op oude reviewtotalen.

**Wat dit wel en niet oplost.** Een bol-verkoopbadge bewijst dat het product recent gekocht wordt — productvraag. Het bewijst **niet** dat DropAI klanten kan winnen; dat is een tweede, apart oordeel. Vraag dus niet om een conclusie over winnbaarheid.

---

## Exacte onderzoeksvraag

Zoek op **bol.com (Nederland)** voor elk van de vijf onderstaande producten de **top 3–5 aanbiedingen** en leg per aanbieding vast:

| Veld | Wat precies |
|---|---|
| Titel | zoals bol hem toont |
| Prijs | inclusief btw, en of het een actieprijs is |
| Reviewaantal | exact getal |
| Sterren | gemiddelde en aantal |
| **Verkoopsignaal** | letterlijke tekst van een badge ("100+ verkocht vorige maand", "Populair", "Best verkocht") — of **"geen badge zichtbaar"** |
| Voorraad | "op voorraad" / "nog X" / "tijdelijk uitverkocht" / "niet leverbaar" |
| Verkoper | bol zelf of een derde verkoper (en welke) |
| URL | rechtstreekse product-URL |
| Datum | datum en tijd waarop je de pagina bekeek |

### De vijf producten

1. **Trampoline veiligheidsnet** — vervanging per diameter (183–460 cm) en aantal palen (6–8). Zoektermen: `trampoline veiligheidsnet`, `trampoline net 305`, `trampoline net met palen`.
2. **Tuinmeubelhoezen** — per maat, en of "op maat" wordt aangeboden. Zoektermen: `tuinmeubelhoezen`, `tuinmeubelhoezen op maat`, `hoes loungeset`.
3. **Krabpaal voor grote katten** — Maine Coon / Noorse boskat / Ragdoll. Zoektermen: `krabpaal grote kat`, `krabpaal maine coon`, `krabpaal XL`.
4. **Opbergbox onder het bed** — vooral de 10–12 cm hoge variant. Zoektermen: `opbergbox onder bed`, `opbergbox onder bed 10 cm`.
5. **E-bike accu veiligheidskoffer** — brandwerende opberg- of transporttas voor een lithium-accu. Zoektermen: `e-bike accu veiligheidskoffer`, `accutas brandwerend`, `accukoffer e-bike`.

### Eén extra vraag, alleen als het lukt

Kom je op bol een **Nederlandse speciaalzaak** tegen die trampolinenetten of tuinmeubelhoezen in eigen assortiment voert (dus niet een merkfabrikant, maar een NL-winkel)? Noteer dan domein, prijs en levertijd. Dit toetst de claim "geen Nederlandse specialist" — een claim die bij ons op een geblokkeerde zoekmachine rust en dus alleen afwezigheid van bewijs is.

---

## Wat je expliciet niet doet

- **Geen leveranciers benaderen**, geen account aanmaken, geen aanvraag formulier invullen, geen prijsopgave vragen. Dit is uitsluitend publieke bronwaarneming.
- **Niets kopen of bestellen.**
- **Geen schatting invullen waar een cijfer ontbreekt.** Schrijf "niet zichtbaar" of "niet gevonden". Ontbrekend is ontbrekend, geen nul.
- **Geen conclusie over winbare vraag voor DropAI.** Alleen wat je op de pagina zag.

---

## Gewenst resultaat

Eén tabel per product, met de velden hierboven, plus per product twee regels:

- **Wat dit bewijst** — bijvoorbeeld: "er is een recent platformgemeld verkoopsignaal van 100+ per maand op deze aanbieding".
- **Wat dit niet bewijst** — bijvoorbeeld: "niet dat een nieuwe winkel deze koper kan afpakken; niet welk aandeel van die 100+ bij deze aanbieder terechtkwam".

Sluit af met een korte lijst: welke producten **wel** een recent verkoopsignaal toonden, welke **niet**, en bij welke je de pagina niet kon lezen (met de reden).

---

## Context die je nodig hebt

- **Financieel kader:** een kandidaat wordt alleen toegelaten als de bijdrage vóór acquisitie minstens acquisitie + vaste kosten + €5 winst dekt. Bij 10 orders/maand en content over twee jaar is dat **€22,50 per order**. Dit is een rekendrempel, geen marktgegeven.
- **Wat al is afgewezen en niet opnieuw hoeft:** tuinvogels, senior hondenmobiliteit, kippen, opslagverhuur, zichtbare kledingreparatie, snuffelmat, verpotmat, blockingmatten, aquascaping-gereedschap. Plus 24 kandidaten uit een eerder onafhankelijk rapport.
- **Wat al is gecontroleerd en niet opnieuw hoeft:** Intratuin SKU 18728533 (100×100 cm) toont €3,99 en "niet op voorraad"; Studio Koekoek Sashiko 2.0 toont €47,97, op voorraad/nabestelbaar, met stof, vier patronen en overtrekpapier, waarbij de patronen niet vooraf op de stof zijn gedrukt.
- **Waarom dit niet intern kan:** bol.com blokkeert dit IP-adres (bevestigd in een echte browser), Google geeft een bot-check, Trends rate-limitet, Trustpilot en Reddit blokkeren, en elke metazoekmachine faalt. Amazon.nl is wél leesbaar en leverde alle cijfers die we nu hebben.

## Bronbestanden in het project

- `research/round4-demand-2026-11-04.md` — de volledige fase 1, 26 kandidaten met labels
- `kostentabel-2026-11-04.md` — de enige rekenbasis
- `decision-document-2026-11-04.md` — de stand van de beslissing
- `DropAI_marktonderzoek_2026-11-04.md` — het onafhankelijke onderzoek met bronnenregister S01–S52
