# DropAI — gezamenlijke kostentabel

**Doel:** één set definities en aannames, zodat het eigen model en het onafhankelijke model op dezelfde grondslag vergelijkbaar zijn en dubbeltellingen uitgesloten zijn.
**Datum:** 4 november 2026. **Status:** rekenmodel, geen offerte. Geen enkel bedrag hierin is een gemeten marktgegeven, tenzij expliciet als bron genoemd.

---

## 1. Definities

| Symbool | Betekenis |
|---|---|
| P | Door de klant betaald bedrag, **inclusief 21% btw** |
| N | Netto-omzet = P / 1,21, **exclusief btw** |
| C | Inkoop van de exacte variant, **exclusief aftrekbare btw** |
| S | Uitgaande verzending naar de klant |
| H | Verpakking en handling die niet al in S zit |
| F | Betaalfee |
| T | Eigen ordertijd tegen € 25/uur |
| r, a, R | Retourpercentage (5%), teruggewonnen aandeel inkoop (50%), retourkosten per retour (€ 9,95) |
| d | Aandeel defecten (2%), afgehandeld met één vervanging |
| A | Acquisitiekosten per order |
| X | Vaste kosten per order |
| M | Gewenste winst per order |

**Alle bedragen zijn exclusief btw**, behalve P. Btw zit dus precies één keer in het model: in de deling die van P naar N gaat.

**Grondslag:** per oorspronkelijk betaalde bestelling. Retouren en defecten zitten als reserve in dezelfde order, niet als aparte order.

---

## 2. De tabel, per post

| # | Post | Bedrag | Btw-basis | Periode / noemer | Bron of status | Mogelijke overlap |
|---|---|---:|---|---|---|---|
| 1 | Netto-omzet N | P ÷ 1,21 | excl. | per order | 21% standaardtarief, aanname | — |
| 2 | Inkoop C | **onbekend** per kandidaat | excl. | per stuk | **scenario**; geen offerte | — |
| 3 | Verzending S | € 6,95 | excl. | per pakket | **aanname**; geen adresgebonden quote | Bij DDP-levering kan verzending al in C zitten → dan niet nogmaals |
| 4 | Verpakking/handling H | € 0,50 | excl. | per pakket | **aanname** | Vervalt als aantoonbaar in S of C inbegrepen |
| 5 | Betaalfee F | € 0,50 | excl. | per order | **aanname**; ankers: Mollie iDEAL € 0,32, Stripe EEA 1,5% + € 0,25 ≈ € 0,78 bij € 35 | — |
| 6 | Eigen ordertijd T | € 25/uur × minuten | excl. | per order | **rekenaanname**; 6 min = € 2,50, 18 min = € 7,50 | **Mag geen contentwerk bevatten** — dat zit in A |
| 7 | Retourreserve | r × (N − aC + R) | excl. | per order | r, a, R **aannames**; R deels publiek benchmark (€ 3,95 handling) | Bevat een retourlabel; als S al een vooraf betaald label bevat, hier aftrekken |
| 8 | Defectreserve | d × (C + S + H) | excl. | per order | **aanname**, niet gemeten | — |
| 9 | **Bijdrage vóór acquisitie** | 1 − 2 − 3 − 4 − 5 − 6 − 7 − 8 | excl. | per order | berekend | — |
| 10 | Acquisitie A | content **of** CPA | excl. | per order | **scenario** | **Nooit beide.** Zie §4 |
| 11 | Vaste kosten X | € 75/maand ÷ orders/maand | excl. | per maand → per order | **illustratief** | **Mag geen contentonderhoud bevatten** — dat zit in de contentformule |
| 12 | Winst M | € 5,00 | excl. | per order | **gekozen ondergrens**, geen marktgegeven | — |

**Toelatingsregel:** bijdrage vóór acquisitie (regel 9) ≥ A + X + M.

---

## 3. Dezelfde vijf kandidaten, dezelfde grondslag

Ordertijd T = € 2,80 (6 minuten plus naar rato retour-/defectafhandeling). Inkoop, verkoopprijs en verzending zijn scenario's.

| Post | Verpotmat | Blockingmatten | Reparatiekit | Aquariumset | Snuffelmat |
|---|---:|---:|---:|---:|---:|
| P incl. btw | 19,95 | 36,95 | 44,95 | 29,95 | 29,95 |
| N excl. btw | 16,49 | 30,54 | 37,15 | 24,75 | 24,75 |
| C — **scenario** | 4,00 | 12,00 | 15,00 | 8,00 | 8,00 |
| S | 6,95 | 6,95 | 6,95 | 6,95 | 8,95 |
| H | 0,50 | 0,50 | 0,50 | 0,50 | 0,50 |
| F | 0,50 | 0,50 | 0,50 | 0,50 | 0,50 |
| T | 2,80 | 2,80 | 2,80 | 2,80 | 2,80 |
| Retourreserve | 1,22 | 1,72 | 1,98 | 1,54 | 1,54 |
| Defectreserve | 0,23 | 0,39 | 0,45 | 0,31 | 0,35 |
| **Bijdrage vóór acquisitie** | **0,29** | **5,68** | **8,97** | **4,16** | **2,12** |

**Drempel** bij 10 orders/maand en content over 2 jaar: A € 10,00 + X € 7,50 + M € 5,00 = **€ 22,50**.

| Kandidaat | Bijdrage | Drempel | Uitkomst |
|---|---:|---:|---:|
| Reparatiekit | 8,97 | 22,50 | **− 13,53** |
| Blockingmatten | 5,68 | 22,50 | − 16,82 |
| Aquariumset | 4,16 | 22,50 | − 18,34 |
| Snuffelmat | 2,12 | 22,50 | − 20,38 |
| Verpotmat | 0,29 | 22,50 | − 22,21 |

Geen enkele kandidaat haalt de drempel. Dat is geen nieuw oordeel: het is hetzelfde oordeel, nu op één grondslag.

**Gevoeligheid ordertijd.** Bij 18 minuten in plaats van 6 stijgt T met € 5,00 en daalt elke bijdrage met € 5,00. De reparatiekit komt dan op € 4,27 en het gat op € 18,23. De drempel zelf verandert niet — ordertijd zit in de bijdrage, niet in de drempel.

**Gevoeligheid contentduur** bij 10 orders/maand: 1 jaar → drempel € 27,50; 2 jaar → € 22,50; 3 jaar → € 20,83.

---

## 4. Dubbeltellingen — definitief

| Risico | Status | Regel |
|---|---|---|
| Btw twee keer | **Uitgesloten.** Btw zit alleen in de deling P → N. Geen enkele andere regel bevat btw. | — |
| Acquisitie twee keer (content én CPA) | **Reëel risico, nu dichtgezet.** | Kies één: content uit de formule, óf een CPA-scenario. Nooit optellen. |
| Ordertijd bevat contentwerk | **Reëel risico.** | T is uitsluitend fulfilment per order: ordercontrole, inkoop, tracking, klantvraag, retour. Content bouwen en onderhouden hoort in A. |
| Vaste kosten bevatten contentonderhoud | **Reëel risico.** | De € 50/maand onderhoud zit in de contentformule. De € 75/maand vaste kosten mogen dat bedrag niet nog eens bevatten. |
| Verzending twee keer | **Voorwaardelijk.** | Alleen als S een vooraf betaald retourlabel bevat dat ook in R zit. |
| Retourreserve zonder omzetverlies | **Eerder fout, nu hersteld.** | De oude reserve van € 0,65 vergoedde alleen kosten, niet de terugbetaalde omzet. De formule r × (N − aC + R) doet dat wel. |

---

## 5. Twee eerdere cijfers, definitief vervangen

**De € 31,43.** Rekenkundig juist, maar op een andere grondslag dan de tabel hierboven: 18 minuten ordertijd, € 0,78 betaalfee, € 1,00 verpakking, en een retourreserve zonder omzetverlies. Het is dus geen bedrag dat je naast deze tabel kunt leggen.

Wat het wél was: de vereiste marge **ná inkoop en verzending** (N − C − S ≥ € 31,43). In de grondslag van deze tabel is dat dezelfde regel op een ander punt in de keten, en die is hier vervangen door: **bijdrage vóór acquisitie ≥ A + X + M**.

**De € 9,00 contentkosten per order.** Kwam uit het oude model van € 1.080. De contentformule rekent met € 1.200 bouw plus € 50/maand onderhoud en komt bij 10 orders/maand op € 15,00 (1 jaar), € 10,00 (2 jaar) of € 8,33 (3 jaar). De € 9,00 wordt niet meer gebruikt en mag niet met de nieuwe formule worden gecombineerd.

**De factor zes.** Onjuist. Bij gelijk ordervolume scheelt 1 versus 3 jaar een factor **1,8** (€ 50,00 ÷ € 27,78), niet zes. De eenmalige investering wordt over drie jaar gespreid, maar het onderhoud loopt door.

**"Content is betaalbaar vanaf tien orders per maand."** Volgt niet uit de tabel. Het hangt af van de bijdrage die een product oplevert. Bij tien orders/maand kost content € 15, € 10 of € 8,33 per order; of dat betaalbaar is, bepaalt het product, niet het ordertal.

---

## 6. Wat deze tabel niet oplost

- **C is voor geen enkele kandidaat een offerte.** Zonder inkoopprijs is er geen marge, alleen een rekensom.
- **S, H, F, r, a, R, d en T zijn aannames.** Ze zijn hierboven als zodanig gelabeld en mogen nooit als meting worden geciteerd.
- **X = € 75/maand is illustratief.** De werkelijke platform-, hosting- en boekhoudkosten zijn niet aangeleverd.
- **De noemer bij content.** Alleen orders die redelijkerwijs aan dezelfde contentinvestering zijn toe te rekenen horen in de deler. Meng je daar betaalde orders doorheen, dan wordt de acquisitiekost onderschat.
