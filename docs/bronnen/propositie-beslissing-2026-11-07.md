# Beslisdocument — één verkoopbare eerste propositie

**Datum:** 12 november 2026 · **Opdracht:** spec `spec-propositie-2026-11-07.md` · **Alle bronnen gelezen op:** 12-11-2026
**Uitkomst in één regel:** **STOP — geen richting gekozen.** Geen van de vijf getoetste opties haalt alle vijf poorten. De economie is de hardste bottleneck, niet de vraag.

---

## 0. Stap 0 — Welke leveranciersbronnen zijn leesbaar zonder account?

| Bron | HTTP | Zonder account zichtbaar | Pas ná inloggen / account | Exact open punt |
|---|---|---|---|---|
| **AliExpress** (aliexpress.com) | 200 (zoekpagina's) / itempagina's: captcha | Producttitels + prijzen in **USD** op zoekpagina's, als "minPrice" van de **goedkoopste variant** | Variantprijs, verzendkosten naar NL, levertijd, voorraadlocatie, retourroute | Itempagina geeft "Please drag the slider to verify" — variantprijs + NL-verzending + levertijd zijn niet leesbaar. **Niet op te lossen zonder account.** |
| **Printful** (printful.com, EU-catalogus) | 200 | **Inkoopprijzen per product (USD), verzendtarieven per regio (Europa), productietijd 2–5 werkdagen, retourbeleid** | Alleen bestellen en de exacte EDT per order | Levertijd naar NL wordt pas aan de kassa berekend (EDT = productie + verzending); geen vaste NL-transittijd gepubliceerd |
| **BigBuy** (bigbuy.eu) | 200 | Catalogusstructuur, oplossingen, algemene voorwaarden | **Alle inkoopprijzen** (nav "Prices", "Create account") | Prijs, voorraad en levertijd volledig account-afhankelijk |
| **CJ Dropshipping** (cjdropshipping.com) | 200 | Niets bruikbaars | Alles | Robotcheck ("we would like to make sure you are not a robot") — geblokkeerd |
| **Droppery** (droppery.com) | domein te koop | — | — | **De Nederlandse dropshipping-leverancier bestaat niet meer**; domein staat op GoDaddy "for sale". Niet meer bruikbaar als bron. |
| **Spocket** (spocket.co) | 200 (homepage) / 403 (app) | Abonnementsinformatie | Catalogus, inkoopprijzen, levertijden | App-omgeving geblokkeerd (CloudFront 403) |
| **Alibaba** (alibaba.com) | 200 | MOQ per aanbieder (1–300 stuks), producttitels | FOB-prijzen, verzending | Prijzen niet in de openbare render; verzending naar NL consument überhaupt geen dienst van Alibaba |
| **Made-in-China** (made-in-china.com) | 200 | Zoekresultaten | Prijzen/offertes | FOB-model, geen dropshipping naar NL-consument |
| **Kana** (kana.nl) | 000 | — | — | Geen verbinding |
| **Gelato** (gelato.com) | 403 | — | — | Geblokkeerd |
| **Aosom** (aosom.nl) | 403 | — | — | Geblokkeerd |
| **VidaXL** (vidaxl.nl) | 200 | Consumentenprijzen, "Gratis verzending", verzendinfo | Inkoopprijs voor doorverkoop | Openbare site is een **webwinkel**, geen inkoopkanaal; groothandelsprijs niet openbaar |

**Conclusie stap 0:** precies **één** bron geeft zonder account prijs **én** verzendkosten naar NL **én** een productietijd: **Printful**. AliExpress geeft alleen een vanaf-prijs in USD; verzending en levertijd zitten achter een captcha. Elke Europese groothandel (BigBuy, Spocket, CJ, Droppery) houdt de inkoopprijs achter een account — en Droppery is opgeheven.

Dat is geen detail: het bepaalt de hele rest van dit document. De enige keten waarin C, S en levertijd alle drie controleerbaar zijn, is print-on-demand.

---

## 1. Stap 1 — Twee niches, gekozen uit wat leesbaar is

Beide niches liggen bij dezelfde leverancier (Printful), zodat het verificatiewerk één keer gedaan wordt.

- **Niche A — Gepersonaliseerd textiel** (POD, EU-productie): hoodie, sweatshirt, T-shirt.
- **Niche B — Huisdieren: slaapplekken** (AliExpress): pluchen hondenmand, XXL orthopedische hondenmand.

Niche B is bewust meegenomen als tegenproef: het is de klassieke dropshippingroute met een lage inkoopprijs, en die moet op dezelfde grondslag worden doorgerekend.

---

## 2 en 3. De vijf opties, met poorten

### Optie 1 — Gepersonaliseerde hoodie (foto/logo/tekst)

| Veld | Invulling |
|---|---|
| **Klant en concreet probleem** | Iemand die een persoonlijk cadeau of teamkleding wil en niet zelf wil ontwerpen: "ik wil één hoodie met onze foto of logo, zonder gedoe met drukkerijen." |
| **Aanbod en verkoopprijs** | Eén gepersonaliseerde hoodie (Gildan 18500, bedrukt of geborduurd). Geen bundel. Vraagprijs **€ 39,95 incl. btw** |
| **Leverancier en geverifieerde gegevens** | Printful, printful.com/custom/europe/unisex-hoodies. Productnaam **Unisex Heavy Blend Hoodie / Gildan 18500**, inkoopprijs **$ 22,63** (≈ € 20,37). Verzending Europa **$ 7,29** eerste stuk (≈ € 6,56). Productietijd **2–5 werkdagen**. Voorraadlocatie: Printful-fulfilmentcentra in de EU (Letland/Spanje). Retour: Printful retourbeleid openbaar. **Product-ID niet openbaar** op de cataloguspagina — exact open punt. Gelezen 12-11-2026. |
| **Concurrenten en prijsniveau** | amazon.nl: "Gepersonaliseerde Unisex Hoodie met eigen Foto, Logo of Tekst" **€ 38,99** (186 beoordelingen); FELOVE hoodie **€ 23,99** (8.125 beoordelingen, niet gepersonaliseerd); Gildan hoodie **€ 18,58** (1.847 beoordelingen). Gelezen 12-11-2026. |
| **Waarom een klant voor DropAI zou kiezen** | **Geen toetsbare reden gevonden.** Een Nederlandse uitleg of "betere service" is niet aantoonbaar beter dan wat er al staat; er is geen gat in het aanbod. |
| **Volledige rekensom** | Zie §4: bijdrage vóór acquisitie **€ 0,10** → drempel € 22,50 niet gehaald (gat € 22,40) |
| **Feit / schatting / onbewezen aanname** | Feit: inkoopprijs, verzendtarief, productietijd, concurrentieprijzen. Schatting: USD→EUR 0,90. Aanname (kostentabel): S, H, F, T, retourreserve, defectreserve, A = € 10 (werkaanname), X = € 7,50, M = € 5,00. Onbewezen: NL-transittijd. |
| **Beslissing** | **Afvallen** — poort 3 (marge) en poort 5 (geen reden om te wisselen) |

### Optie 2 — Gepersonaliseerd sweatshirt

| Veld | Invulling |
|---|---|
| **Klant en concreet probleem** | Zelfde koper als optie 1, maar met een lagere prijsdrempel: "een persoonlijk sweatshirt als cadeau, onder de € 40." |
| **Aanbod en verkoopprijs** | Eén sweatshirt (Gildan 18000, bedrukt). Geen bundel. Vraagprijs **€ 34,95 incl. btw** |
| **Leverancier en geverifieerde gegevens** | Printful. **Unisex Crew Neck Sweatshirt / Gildan 18000**, inkoopprijs **$ 19,17** (≈ € 17,25). Verzending Europa **$ 7,29** (≈ € 6,56). Productietijd 2–5 werkdagen. Retour: Printful retourbeleid. Product-ID niet openbaar. Gelezen 12-11-2026. |
| **Concurrenten en prijsniveau** | Zelfde markt als optie 1: gepersonaliseerd textiel op amazon.nl tussen **€ 16,14 en € 38,99**; niet-gepersonaliseerde hoodies/sweatshirts **€ 13,86–€ 23,99**. Gelezen 12-11-2026. |
| **Waarom een klant voor DropAI zou kiezen** | **Geen toetsbare reden.** |
| **Volledige rekensom** | Bijdrage **− € 0,73** (zie §4) |
| **Feit / schatting / onbewezen aanname** | Feit: inkoop, verzendtarief. Schatting: wisselkoers. Aanname: alle kostentabelposten. |
| **Beslissing** | **Afvallen** — poort 3 en 5 |

### Optie 3 — Gepersonaliseerd T-shirt

| Veld | Invulling |
|---|---|
| **Klant en concreet probleem** | "Ik wil één T-shirt met een eigen ontwerp voor een feestje of team, zonder minimumafname." |
| **Aanbod en verkoopprijs** | Eén T-shirt (Lane Seven LS15000, bedrukt). Geen bundel. Vraagprijs **€ 19,95 incl. btw** |
| **Leverancier en geverifieerde gegevens** | Printful. **Unisex Deluxe T-Shirt / Lane Seven LS15000**, inkoopprijs **$ 11,19** (≈ € 10,07). Verzending Europa T-shirts **$ 4,99** (≈ € 4,49). Productietijd 2–5 werkdagen. Gelezen 12-11-2026. |
| **Concurrenten en prijsniveau** | amazon.nl: gepersonaliseerd T-shirt **€ 7,99**; "T-shirt bedrukken" **€ 10,99**; oversized bedrukt **€ 13,99**; gepersonaliseerd met foto **€ 22,82**. Gelezen 12-11-2026. |
| **Waarom een klant voor DropAI zou kiezen** | **Geen toetsbare reden.** |
| **Volledige rekensom** | Bijdrage **− € 3,25** (zie §4) |
| **Feit / schatting / onbewezen aanname** | Feit: inkoop, verzendtarief, concurrentieprijzen. Schatting: wisselkoers. Aanname: kostentabelposten. |
| **Beslissing** | **Afvallen** — poort 3 en 5 |

### Optie 4 — Pluchen hondenmand (AliExpress)

| Veld | Invulling |
|---|---|
| **Klant en concreet probleem** | "Mijn hond heeft een zachte, wasbare mand nodig die niet meteen stuk gaat." |
| **Aanbod en verkoopprijs** | Eén pluchen hondenmand (middelgroot). Geen bundel. Vraagprijs **€ 39,95 incl. btw** |
| **Leverancier en geverifieerde gegevens** | AliExpress, product-ID **3256812845370349** ("Dog Bed Ultra Plush…"), prijs **vanaf $ 12,21** (≈ € 10,99) — dat is de **goedkoopste variant**, niet de variant die je verkoopt. Verzendkosten naar NL: **niet leesbaar**. Levertijd: **niet leesbaar**. Voorraadlocatie: **niet leesbaar**. Retourroute: **niet leesbaar** (itempagina achter captcha). Gelezen 12-11-2026 op de zoekpagina. |
| **Concurrenten en prijsniveau** | amazon.nl: Pawk hondenmand XXL **€ 37,99** (359 beoordelingen); Bedsure orthopedisch groot **€ 43,99** (1.927); JOEJOY XXL **€ 52,99** (1.631); Bedsure XXL 132×104 **€ 109,99** (47.189). Gelezen 12-11-2026. |
| **Waarom een klant voor DropAI zou kiezen** | **Geen toetsbare reden.** Zelfde mand, zelfde platform, geen onderscheidend aanbod. |
| **Volledige rekensom** | Bijdrage **€ 9,04** (zie §4) — en dan is S = € 6,95 nog een **aanname** die voor een volumineus pakket uit China niet is onderbouwd |
| **Feit / schatting / onbewezen aanname** | Feit: vanaf-prijs, product-ID, concurrentieprijzen. Onbewezen aanname: verzendkosten, levertijd, retour, voorraadlocatie (alle vier onleesbaar). Aanname: kostentabelposten. |
| **Beslissing** | **Afvallen** — poort 2 (levering/retour niet controleerbaar) en poort 3 |

### Optie 5 — XXL orthopedische hondenmand (AliExpress)

| Veld | Invulling |
|---|---|
| **Klant en concreet probleem** | "Mijn grote hond (30 kg+) heeft een ondersteunende mand nodig die zijn gewrichten ontziet." |
| **Aanbod en verkoopprijs** | Eén XXL orthopedische hondenmand. Geen bundel. Vraagprijs **€ 109,99 incl. btw** (marktprijs, zie concurrenten) |
| **Leverancier en geverifieerde gegevens** | AliExpress, product-ID **3256813317813710** ("Extra Large Tufted Plush Pet Bed 38…"), prijs **vanaf $ 52,39** (≈ € 47,15) — goedkoopste variant. Verzendkosten NL, levertijd, voorraadlocatie en retourroute: **alle vier onleesbaar** (captcha). Gelezen 12-11-2026. |
| **Concurrenten en prijsniveau** | amazon.nl: Bedsure XXL 132×104 **€ 109,99** (47.189 beoordelingen); JOEJOY orthopedisch XXL **€ 69,99** (403); Ecopuf 120×70 **€ 116,00**; Bedsure 106×76 **€ 49,99** (1.222). Gelezen 12-11-2026. |
| **Waarom een klant voor DropAI zou kiezen** | **Geen toetsbare reden.** |
| **Volledige rekensom** | Bijdrage **€ 28,04** bij S = € 6,95 → **haalt de drempel**. Maar: bij P = € 109,99 mag S maximaal **€ 12,39** zijn om de drempel te halen. Een pakket van ±130×105 cm uit China kost aantoonbaar meer dan € 12,39; de kostentabel gaat uit van een **pakket**, niet van vracht. De uitkomst hangt dus volledig op één onbewezen aanname. |
| **Feit / schatting / onbewezen aanname** | Feit: vanaf-prijs, product-ID, NL-marktprijzen. **Onbewezen aanname: S = € 6,95** (en die is voor dit volume vrijwel zeker te laag). Onleesbaar: verzending, levertijd, retour. |
| **Beslissing** | **Afvallen in deze sessie — leveranciersverificatie vereist.** Dit is de enige optie die op de rekensom overleeft; hij sterft op poort 2 (levering/retour niet controleerbaar) en op de onhoudbare S-aanname. |

---

## 4. Stap 4 — De volledige rekensom

**Grondslag:** kostentabel `kostentabel-2026-11-04.md`, niets anders.
`bijdrage vóór acquisitie = N − C − S − H − F − T − retourreserve − defectreserve`, met `N = P ÷ 1,21`.
`retourreserve = 0,05 × (N − 0,5 C + 9,95)` · `defectreserve = 0,02 × (C + S + 0,50)`.
**Toelatingsregel:** bijdrage ≥ A + X + M = **10,00 + 7,50 + 5,00 = € 22,50**.

- **A = € 10,00 is een WERKAANNAME**, geen meting: het contentscenario bij 10 orders/maand over 2 jaar. Dennis heeft het kanaal nog niet gekozen. Daarom staat elke optie er ook **zonder A** bij (drempel dan € 12,50).
- H = € 0,50, F = € 0,50, T = € 2,80, S = € 6,95, retour 5%, defect 2% — **allemaal aannames** uit de tabel, geen metingen.
- **C is de enige regel die gemeten moest zijn.** Dat is gelukt voor optie 1–3 (Printful, openbaar) en half voor optie 4–5 (alleen een vanaf-prijs van de goedkoopste variant).
- **Wisselkoers:** 1 USD = € 0,90 (schatting; Printful publiceert in USD).

| Post | 1 Hoodie | 2 Sweatshirt | 3 T-shirt | 4 Pluchen mand | 5 XXL mand |
|---|---:|---:|---:|---:|---:|
| P incl. btw | 39,95 | 34,95 | 19,95 | 39,95 | 109,99 |
| N excl. btw | 33,02 | 28,88 | 16,49 | 33,02 | 90,90 |
| C (inkoop) | 20,37 | 17,25 | 10,07 | 10,99 | 47,15 |
| S (verzending) | 6,56 | 6,56 | 4,49 | 6,95 | 6,95 |
| H | 0,50 | 0,50 | 0,50 | 0,50 | 0,50 |
| F | 0,50 | 0,50 | 0,50 | 0,50 | 0,50 |
| T | 2,80 | 2,80 | 2,80 | 2,80 | 2,80 |
| Retourreserve | 1,64 | 1,51 | 1,07 | 1,87 | 3,86 |
| Defectreserve | 0,55 | 0,49 | 0,30 | 0,37 | 1,09 |
| **Bijdrage vóór acquisitie** | **0,10** | **−0,73** | **−3,25** | **9,04** | **28,04** |
| Drempel (A+X+M) | 22,50 | 22,50 | 22,50 | 22,50 | 22,50 |
| **Uitkomst** | **−22,40** | **−23,23** | **−25,75** | **−13,46** | **+5,54** |
| Zonder A (drempel 12,50) | −12,40 | −13,23 | −15,75 | −3,46 | **+15,54** |
| **Vereiste P om € 22,50 te halen** | **€ 68,48** | **€ 64,53** | **€ 52,74** | **€ 57,10** | € 102,93 |

**Wat de tabel zegt.** De drempel van € 22,50 dwingt bij deze kostenstructuur tot verkoopprijzen van **€ 53 tot € 68** voor artikelen die in Nederland voor **€ 8 tot € 39** over de toonbank gaan. Dat is geen pech in de selectie: het is dezelfde conclusie als in ronde 3 en 4, nu voor het eerst op een **gemeten** inkoopprijs in plaats van een scenario. De enige optie die de drempel haalt, doet dat op een verzendkosten-aanname (€ 6,95) die voor een pakket van 130×105 cm niet houdbaar is — bij S = € 12,39 is de bijdrage al precies € 22,50.

---

## 5. Poorten — eindstand

| Poort | 1 Hoodie | 2 Sweatshirt | 3 T-shirt | 4 Pluchen mand | 5 XXL mand |
|---|---|---|---|---|---|
| 1. Geen compliance-risico | ✅ textiel, geen CE/batterij/kinderveiligheid | ✅ | ✅ | ✅ | ✅ |
| 2. NL-levering én retour controleerbaar | ⚠️ verzendtarief + productietijd openbaar, NL-transittijd pas aan de kassa | ⚠️ idem | ⚠️ idem | ❌ onleesbaar | ❌ onleesbaar |
| 3. Marge op actuele cijfers | ❌ € 0,10 | ❌ −€ 0,73 | ❌ −€ 3,25 | ❌ € 9,04 | ⚠️ € 28,04, maar op onhoudbare S |
| 4. Twee onafhankelijke vraagsignalen | ❌ één signaal (amazon.nl-aanbod + beoordelingen = **opgebouwde** aankopen, geen actuele snelheid); tweede signaal ontbreekt (bol.com geblokkeerd, geen NL-zoekvolume) | ❌ idem | ❌ idem | ❌ alleen amazon.nl-aanbod | ❌ alleen amazon.nl-aanbod |
| 5. Specifieke, toetsbare reden om voor DropAI te kiezen | ❌ | ❌ | ❌ | ❌ | ❌ |

**Geen enkele optie haalt alle vijf.** Poort 5 faalt bij alle vijf: er is geen enkele reden gevonden waarom een klant bij DropAI zou kopen in plaats van bij de 5–10 aanbieders die er al staan, met meer beoordelingen en vaak snellere levering.

---

## 6. Uitkomst

**STOP. Geen richting gekozen.**

De drie redenen, in volgorde van hardheid:

1. **De economie sluit niet.** Met de kostentabel is € 22,50 bijdrage alleen haalbaar bij verkoopprijzen van € 53–€ 68 op artikelen die in Nederland € 8–€ 39 kosten. De enige uitzondering (optie 5, € 109,99) hangt op een verzendkosten-aanname die voor dat pakket aantoonbaar te laag is.
2. **De leverancierskant is niet controleerbaar.** Van de twaalf getoetste bronnen geeft er precies één (Printful) zonder account prijs, verzendtarief en productietijd. Elke groothandel met echte inkoopprijzen (BigBuy, CJ, Spocket) sluit de deur achter een account; Droppery bestaat niet meer; AliExpress houdt variantprijs, verzending en levertijd achter een captcha. Daarmee faalt poort 2 voor elke niet-POD-optie.
3. **Er is geen reden om te wisselen.** Poort 5 faalt bij alle vijf opties. Dat is de regel die de vorige rondes had moeten tegenhouden, en die hier opnieuw de doorslag geeft.

**Wat dit niet betekent.** Dit is geen bewijs dat dropshipping onmogelijk is. Het is een uitspraak over deze vijf opties, deze bronnen en dit kostenmodel.

---

## 7. Eerstvolgende concrete actie — één

**Dennis: maak één gratis leveranciersaccount aan — bij voorkeur BigBuy (EU-groothandel, Spaanse voorraad, Nederlandse levering) — en geef het team alleen leestoegang tot de catalogus.**

Waarom dit de enige zinvolle volgende stap is: met een account wordt C, S en levertijd voor honderden EU-artikelen in één sessie meetbaar, en pas dan kan de vraag "bestaat er een artikel met genoeg marge" voor het eerst echt beantwoord worden. Zonder die stap blijft elke volgende analyse steken op dezelfde drie onleesbare velden als vandaag — en is een nieuwe onderzoeksronde gegarandeerd weer een ronde zonder uitkomst.

Zolang dat account er niet is, bouwt het team **niets**: geen pagina, geen checkout, geen prijs, geen levertijd.

---

## 8. Bronnen met leesdatum (alles gelezen 12-11-2026)

- Printful catalogus hoodies (EU): https://www.printful.com/custom/europe/unisex-hoodies — Gildan 18500 $ 22,63; Gildan 18000 $ 19,17; Lane Seven LS15000 $ 11,19; Bella+Canvas 3010 $ 10,24
- Printful verzendtarieven: https://www.printful.com/shipping — hoodies/sweatshirts Europa $ 7,29 (+$ 2,40); T-shirts Europa $ 4,99 (+$ 1,45); productietijd 2–5 werkdagen
- AliExpress zoekpagina hondenmanden: https://www.aliexpress.com/w/wholesale-dog-bed.html — product-ID's 3256812845370349 ($ 12,21) en 3256813317813710 ($ 52,39)
- AliExpress itempagina (geblokkeerd): https://www.aliexpress.com/item/3256806542061643.html — "Please drag the slider to verify"
- AliExpress zoekpagina huisdierbenodigdheden: https://www.aliexpress.com/w/wholesale-dog-bowl.html — vanaf-prijs US $ 1,09
- BigBuy: https://www.bigbuy.eu/en/ — inkoopprijzen achter "Create account"
- CJ Dropshipping: https://cjdropshipping.com/ — robotcheck
- Droppery: https://www.droppery.com/ — domein te koop (GoDaddy "for sale")
- Spocket: https://spocket.co/ (homepage) en https://spocket.co/app/ (403)
- Alibaba: https://www.alibaba.com/showroom/dog-bed.html — MOQ zichtbaar, prijzen niet
- amazon.nl prijzen: /s?k=hoodie+bedrukken, /s?k=t-shirt+bedrukken+zelf, /s?k=sweatshirt+bedrukken, /s?k=hondenmand+xxl
- Kostentabel: `kostentabel-2026-11-04.md` (team, 4-11-2026)
