# Decision inputs — independent report vs our work, and two corrected calculations

Working document, 2026-11-04. Feeds the final decision document. Two sources compared:
- **Independent:** `/home/team/shared/DropAI_marktonderzoek_2026-11-04.md` (596 lines, read in full)
- **Ours:** `/home/team/shared/research/commercial-validation-pass1-2026-11-04.md` and `market-directions-2026-11-04.md`

---

## 1. Comparison

| Onderwerp | Onafhankelijk rapport | Onze bevinding | Onderliggend bewijs | Gevolg voor de beslissing |
|---|---|---|---|---|
| Eindconclusie | Geen onderbouwde winnaar; 24 gescreend, 5 finalisten, 3 richtingen | Geen winnaar; 4 richtingen, alle afgewezen | Beide | **Bevestigd langs twee onafhankelijke wegen.** Er is geen richting om op te bouwen. |
| Tuinvogels | Kandidaat 7: afvallen — gevestigde specialistische merken, geen aangetoond voordeel | Afvallen — de premisse was feitelijk onjuist: Vogelbescherming publiceert de uitleg gratis én runt de shop | Onafhankelijk: CJ Wildlife via bol-index. Ours: vogelbescherming.nl + vogelbeschermingshop.nl, **live geladen en door mij nagetrokken** | **Bevestigd, en ons bewijs is het sterkere**: wij hebben de bron zelf gezien, niet via een index. |
| Senior hond / loopplank | Kandidaat 8: afvallen — grote pakketten, draagkracht, helling, acceptatie → retour- en servicelast | Afvallen — sterkste vraag, maar geen koopreden; enige onderscheid is een hoogtetabel | Onafhankelijk: bol-index. Ours: lionto €29,95 / 7.679 reviews, Amazon Basics €27,83 next-day | **Bevestigd op verschillende gronden** (operationeel vs. onderscheid). Beide leiden tot afvallen. |
| Kippen | Kandidaat 6: afvallen — onvoldoende specifiek koopbewijs, onduidelijk orderbedrag | Afvallen — geen Nederlands-specifiek vraagbewijs; bundel ligt al bij Welkoop (160+ winkels) | Onafhankelijk: kippenhuis.nl aanbod. Ours: Amazon NL (EU-breed) + Welkoop | **Bevestigd.** |
| Verpotmatten | Richting C: afvallen in onderzochte vorm — lage prijsankers, weinig herhalingsvraag | Niet onderzocht | Onafhankelijk: Intratuin €3,99 (niet op voorraad), Planttools, bol | Onbekend bij ons, afgewezen door hen. Geen actie. |
| Aquascaping | Richting B: afvallen voor generieke sets | Niet onderzocht | Onafhankelijk: Vorestic €17,99 met 4,9/5 uit 58 reviews; meerdere goedkope sets | Onbekend bij ons, afgewezen door hen. Geen actie. |
| **Sashiko / zichtbaar kleding herstellen** | **Richting A: onvoldoende bewijs — deur op een kier met een begrensde vraagtoets** | **Nooit onderzocht** | Onafhankelijk: bol-index, één Reddit-draad (juni 2025), drie kitmakers met retailprijzen | **De enige open deur in beide onderzoeken.** Dit is wat nu getoetst wordt. |
| Leveranciersverificatie | 0 van de routes geverifieerd; namen zijn geen routes | 0 geverifieerd | Beide | **Bevestigd.** Er is nog niets leverbaar bewezen. |
| bol.com | Geciteerd via een **index-route**, expliciet als mogelijk verouderd gemarkeerd | IP-geblokkeerd; **geen bol-data** | Onafhankelijk: eigen methodenoot. Ours: 403-melding in browser én via fetch | **Geen tegenspraak, wel een methodeverschil.** Hun bol-regels zijn indexfragmenten, geen geladen pagina's. |
| Zoekvolume / Trends | Niet uitleesbaar; geen volume gebruikt | Idem, in een echte browser bevestigd | Beide | **Bevestigd: het grootste gat is in beide onderzoeken identiek.** |
| Reviewdiscipline | Waarschuwt dat bol reviews over varianten deelt; reviewcount ≠ aantal kopers | Werkt met (a)/(b)/(c)-scheiding | Beide | **Bevestigd, en hun waarschuwing is een aanvulling op ons werk.** |
| Economisch model | €25/uur; bijdragevloer €5 ná acquisitie; formule met retouren en defecten | €16 minimumbijdrage bij €15/uur, content inbegrepen | Verschillende constructies | **Afwijking — hieronder rechtgezet.** |

---

## 2. Kritiek op het onafhankelijke rapport

De vier punten die de opdrachtgever noemt, kloppen en het rapport zegt ze grotendeels zelf. Aanvullend, na volledige lezing:

**Terecht en goed gedaan**
- Het maakt expliciet onderscheid tussen K (koopintentie), I (interesse), S (scenario) en D (duiding), en gebruikt dat consequent.
- Het presenteert **nergens** een winst per bestelling als feit. §7.1 weigert dat met reden.
- Het zegt zelf dat de 19 afgevallen kandidaten geen leveranciers- of marge-audit hebben gehad (§2).
- Het zegt zelf dat ontbrekende leveranciersdata geen bewijs van slechte marge is.
- Het zegt zelf dat niet-uitleesbare data "onbekend" betekent, niet nul (Bijlage B).
- Het sluit een categorie niet af omdat één generieke uitvoering faalt: aquarium blijft open voor een "voor een specifiek baktype getoetst pakket".

**Waar ik minder vertrouwen in heb**
- **De bol-bronnen zijn indexfragmenten, geen geladen pagina's.** Ze zijn bruikbaar als signaal, niet als prijsbewijs. Het rapport zegt dit, maar de tabellen lezen als harde prijzen.
- **De €5-bijdragevloer is gekozen, niet afgeleid** (§11, regel 8). Het rapport geeft dat toe; het blijft de zwakste regel in het document.
- **€6,95 verzendkosten voor vier modellen is een aanname**, geen quote. Nederlandse pakketttarieven lopen grofweg €4–€8.
- **De 6 minuten per order zijn een prestatiedoel, geen meting** — ook zo gemarkeerd, maar het draagt wel het hele model.
- **De verpotmat-afwijzing leunt op een Intratuin-anker van €3,99 dat niet op voorraad is.** Een uitverkochte prijs is een zwak anker.
- **"Onvoldoende bewijs" voor de reparatierichting kan net zo goed "onbekend" zijn**, want ook dit rapport heeft geen zoekvolume. Dat maakt de deur-op-een-kier correct, maar het is geen positief signaal.

---

## 3. De €16-regel, opnieuw opgebouwd

### Wat er feitelijk in zat

| Regel | Bedrag | Zit erin? |
|---|---|---|
| Geldkosten (btw, betaalfee, verpakking, retourreserve) | €2,43 | ja |
| Eigen tijd, 18 min @ **€15/uur** | €4,50 | **ja** |
| Acquisitie (contenturen, afgeschreven bij 10 orders/maand) | €9,00 | **ja** |
| Vaste kosten (hosting, plan, boekhouding) | — | **nee** |
| Winst | — | **nee** |
| **Totaal** | **€15,93 → €16** | |

**Conclusie: de €16 was een break-even-vloer, geen winstvloer.** Eigen tijd en acquisitie zaten erin; vaste kosten en winst niet. De opdrachtgever heeft gelijk dat een minimumbijdrage ruimte moet laten voor acquisitie **én** winst — deze deed dat niet.

### Herbouwd met €25/uur, zoals gevraagd

| Regel | Bedrag | Status |
|---|---|---|
| Geldkosten (btw, betaalfee, verpakking, retourreserve) | €2,43 | aanname, deels geverifieerd (Stripe-tarieven) |
| Eigen tijd, 18 min @ €25/uur | €7,50 | **rekenaanname** |
| Acquisitie — content bij 10 orders/maand | €9,00 | scenario, zie §4 |
| Vaste kosten — €75/maand ÷ 10 orders | €7,50 | **illustratief** |
| Winstmarge | €5,00 | **gekozen ondergrens**, geen norm |
| **Minimale bijdrage per order** | **≈ €31,43** | |

Dat is ongeveer het dubbele van €16, en het is de eerlijke consequentie van de eis dat de vloer ook acquisitie, vaste kosten en winst moet dekken.

**Wat dat betekent voor de reparatiekit.** Het onafhankelijke rapport rekent bij €44,95 verkoopprijs en €15 inkoop een bijdrage van **€8,97 vóór acquisitie en vaste kosten**. Met de herbouwde vloer is er €21,50 nodig voor acquisitie + vaste kosten + winst (€9,00 + €7,50 + €5,00). Dat is **€12,53 tekort**, nog voordat er één euro advertentie is uitgegeven. De twee modellen spreken elkaar dus niet tegen — ze komen op hetzelfde uit zodra je ze op dezelfde grondslag zet.

**Belangrijke nuance:** dit is geen bewijs dat de kit niet kan werken. Het is bewijs dat bij €15 inkoop en €44,95 verkoopprijs de rekensom niet sluit. Een lagere inkoopprijs, een hogere verkoopprijs of een goedkopere acquisitieroute verandert de uitkomst. Dat moet met een echte offerte en echt gedrag worden getoetst, niet hier.

---

## 4. De €240 en €84, en waarom ze niet kloppen

### Wat er opgeschreven stond

48 uur bouw + 2 uur/maand onderhoud, tegen €15/uur = **€720 eenmalig + €30/maand**. De tabel noemde vervolgens €240 bij 3 orders/maand en €84 bij 10.

### Narekenen

Bij 3 orders per maand zijn dat **36 orders in jaar 1**. Jaarkosten: €720 + €360 = **€1.080**. Per order: **€30,00** — niet €240.
Bij 10 orders per maand: 120 orders, €1.080 ÷ 120 = **€9,00** — niet €84. (Die €9,00 is ook precies het bedrag dat in §2.2 van dat document gebruikt werd.)

**De gepubliceerde tabel is niet te reproduceren uit de eigen invoer.** De €9,00 is juist; de bedragen €240 en €84 zijn dat niet, en de kop "€240 per order bij 3 orders per maand" is daarmee onjuist. Ik neem dat op mijn rekening: ik heb dat cijfer overgenomen zonder het na te rekenen.

### Correcte formule

Contentkosten per order = **(bouw + onderhoud per maand × M) ÷ (orders per maand × M)**, waarbij M het aantal maanden is dat de content verkeer blijft opleveren.

Met €25/uur: bouw €1.200, onderhoud €50/maand.

| Orders/maand | M = 12 mnd | M = 24 mnd | M = 36 mnd |
|---|---:|---:|---:|
| 3 | €50,00 | €33,33 | €27,78 |
| 10 | €15,00 | €10,00 | €8,33 |
| 20 | €7,50 | €5,00 | €4,17 |
| 40 | €3,75 | €2,50 | €2,08 |

**Wat dit verandert.** Content is duur bij lage volumes, maar niet €240 duur. Bij 3 orders/maand en drie jaar levensduur is het ongeveer €28 per order; bij 10 orders/maand ongeveer €8. De eerdere conclusie "content is bij elk haalbaar volume duurder dan de marge" was te sterk. De juiste formulering is: **content is alleen betaalbaar vanaf ongeveer tien orders per maand, en alleen als de pagina's jaren blijven werken.** Dat is een aanname die nog gemeten moet worden, niet een gegeven.

**En de eerlijke tegenkant:** M is onbekend. Content veroudert, rankings verschuiven, en niemand heeft voor deze winkel gemeten hoe lang een pagina verkeer blijft trekken. De tabel laat zien hoeveel de uitkomst daarvan afhangt — een factor zes tussen één en drie jaar.

---

## 5. Wat dit betekent voor het vervolg

1. De afwijzingen van tuinvogels, senior hond en kippen staan overeind; twee onafhankelijke onderzoeken komen daar uit.
2. De enige open deur is de reparatierichting, en die is **onvoldoende bewijs**, niet "kansrijk".
3. De economische vloer is niet €16 maar ongeveer €31 per order, als je acquisitie, vaste kosten en winst serieus neemt.
4. Zonder Nederlands zoekvolume blijft elke richting die op gevonden-worden leunt een gok. Beide onderzoeken lopen hier vast, en dat is de eerstvolgende echte belemmering.
