/**
 * Legal page content, Dutch consumer law shaped (BW 6:230v e.v. herroepingsrecht,
 * AVG/GDPR, EU price-indication rules: prices incl. VAT).
 *
 * EVERY company detail is an explicit [INVULLEN: ...] placeholder on purpose —
 * no company name, address, KvK number, VAT number or e-mail address is invented
 * here. The operator must fill these in before the shop takes a single order.
 *
 * These are working drafts, not lawyer-reviewed text.
 */

export type LegalBlock = string | string[];

export interface LegalSection {
  heading: string;
  blocks: LegalBlock[];
}

export interface LegalDoc {
  slug: string;
  title: string;
  /** Short line under the title */
  summary: string;
  sections: LegalSection[];
}

const OPERATOR = "[INVULLEN: bedrijfsnaam]";
const ADDRESS = "[INVULLEN: straat, huisnummer, postcode, plaats]";
const KVK = "[INVULLEN: KvK-nummer]";
const VAT = "[INVULLEN: BTW-nummer]";
const EMAIL = "[INVULLEN: e-mailadres klantenservice]";
const PHONE = "[INVULLEN: telefoonnummer]";
const RETURNADDRESS = "[INVULLEN: retouradres]";

export const LEGAL_DOCS: Record<string, LegalDoc> = {
  terms: {
    slug: "terms",
    title: "Algemene voorwaarden",
    summary: "De afspraken waaronder DropAI producten verkoopt en levert.",
    sections: [
      {
        heading: "1. Wie wij zijn",
        blocks: [
          `Deze winkel (handelsnaam DropAI) wordt geëxploiteerd door ${OPERATOR}, gevestigd aan ${ADDRESS}, ingeschreven bij de Kamer van Koophandel onder nummer ${KVK}, btw-identificatienummer ${VAT}. Je bereikt ons per e-mail op ${EMAIL} en telefonisch op ${PHONE}.`,
          "Deze voorwaarden gelden voor elke aanbieding en elke overeenkomst die je met ons sluit via deze website.",
        ],
      },
      {
        heading: "2. Prijzen en aanbod",
        blocks: [
          "Alle prijzen zijn in euro's en inclusief 21% Nederlandse btw, tenzij bij het product uitdrukkelijk anders staat. De btw die in de prijs zit, tonen we apart in de winkelwagen en bij het afrekenen.",
          "Verzendkosten worden apart genoemd en zijn in de winkelwagen en bij het afrekenen zichtbaar voordat je bestelt.",
          "De productbeschrijvingen zijn zo precies mogelijk. Afmetingen, kleuren en specificaties komen van de leverancier; kleine afwijkingen zijn mogelijk. Kennelijke fouten of vergissingen in een prijs of beschrijving binden ons niet.",
        ],
      },
      {
        heading: "3. Hoe een overeenkomst tot stand komt",
        blocks: [
          "Je bestelling is een aanbod aan ons. De overeenkomst komt pas tot stand wanneer wij je bestelling per e-mail bevestigen, of — als dat eerder gebeurt — wanneer wij de bestelling daadwerkelijk bij de leverancier in behandeling nemen.",
          "Bij deze versie van de winkel is betalen nog niet actief. Je kunt de bestelstroom doorlopen, maar de betaling is een simulatie: er wordt geen geld ontvangen, er wordt niets bij een leverancier besteld en er komt dus ook geen overeenkomst tot stand. Zodra betalen wel mogelijk is, vermelden we dat duidelijk in de winkel en bij het afrekenen.",
        ],
      },
      {
        heading: "4. Levering",
        blocks: [
          "Wij leveren in Nederland en in de andere landen van de Europese Unie.",
          "De levertijd die wij per product noemen is een schatting, geen garantie. Wij zijn afhankelijk van de voorraad en het verzendproces van onze leverancier en van de vervoerder. De wettelijke uiterste levertermijn van 30 dagen geldt altijd: halen wij die niet, dan kun je de overeenkomst kosteloos ontbinden en krijg je je geld terug.",
          "Wij versturen je bestelling rechtstreeks vanuit de voorraad van onze leverancier (dropshipping). Dat betekent dat het pakket niet altijd door ons zelf wordt ingepakt en dat de afzender op het pakket de leverancier kan zijn.",
        ],
      },
      {
        heading: "5. Betaling",
        blocks: [
          "Betaling verloopt via een betaalprovider die wij daarvoor aanwijzen. Op dit moment is nog geen betaalprovider aangesloten en kunnen er geen betalingen worden gedaan.",
          "Zodra betaling wel mogelijk is, betaal je vooraf met de betaalmethoden die bij het afrekenen worden getoond.",
        ],
      },
      {
        heading: "6. Herroepingsrecht en retourneren",
        blocks: [
          "Je hebt 14 dagen bedenktijd na ontvangst van je bestelling. In die periode kun je de overeenkomst zonder opgaaf van reden ontbinden. De volledige uitleg staat op de pagina Herroepingsrecht en retourneren.",
          "Je mag het product uitpakken en bekijken zoals je in een fysieke winkel zou doen. Je bent aansprakelijk voor waardevermindering die het gevolg is van verder gebruik dan dat.",
        ],
      },
      {
        heading: "7. Klachten",
        blocks: [
          `Klachten over je bestelling kun je binnen redelijke termijn melden via ${EMAIL}. Wij reageren binnen 14 dagen inhoudelijk op je klacht.`,
          "Komen we er samen niet uit, dan kun je je klacht voorleggen aan een bevoegde geschillencommissie of aan de rechter. Wij zijn aangesloten bij [INVULLEN: geschillencommissie of 'geen geschillencommissie']. Het recht van de consument om naar de rechter te gaan blijft altijd gelden.",
        ],
      },
      {
        heading: "8. Aansprakelijkheid",
        blocks: [
          "Wij zijn aansprakelijk voor schade voor zover die het gevolg is van opzet of grove nalatigheid van onze kant, of voor zover de wet ons daartoe verplicht. Onze aansprakelijkheid voor andere schade is beperkt tot het bedrag dat je voor de betreffende bestelling hebt betaald.",
          "Onze producten zijn geen medische hulpmiddelen en wij doen geen medische of therapeutische claims. Overleg bij twijfel met je huisarts of een andere zorgverlener.",
        ],
      },
      {
        heading: "9. Toepasselijk recht",
        blocks: [
          "Op deze voorwaarden en op onze overeenkomsten is Nederlands recht van toepassing. Als je in een ander EU-land woont, behoud je de bescherming van de dwingende consumentenregels van jouw land.",
        ],
      },
    ],
  },

  privacy: {
    slug: "privacy",
    title: "Privacyverklaring",
    summary: "Welke persoonsgegevens wij verwerken, waarom, en welke rechten je hebt.",
    sections: [
      {
        heading: "1. Wie verwerkt je gegevens",
        blocks: [
          `Verwerkingsverantwoordelijke voor deze website is ${OPERATOR}, ${ADDRESS}. Vragen over privacy kun je sturen naar ${EMAIL}.`,
          "Wij verkopen je persoonsgegevens niet en gebruiken ze niet voor advertenties van derden.",
        ],
      },
      {
        heading: "2. Welke gegevens wij verwerken",
        blocks: [
          [
            "Bestel- en levergegevens: naam, adres, postcode, plaats, land.",
            "Contactgegevens: e-mailadres en, als je die invult, telefoonnummer.",
            "Bestelgegevens: welke producten, aantallen, bedragen en de status van je bestelling.",
            "Betaalgegevens: de betaalprovider verwerkt je betaalmethode en transactiegegevens. Wij ontvangen alleen of de betaling geslaagd is, niet je volledige kaartnummer.",
            "Technische gegevens: IP-adres en servergegevens die nodig zijn om de website te beveiligen en te laten werken.",
          ],
        ],
      },
      {
        heading: "3. Waarom wij ze verwerken",
        blocks: [
          [
            "Uitvoering van je overeenkomst: je bestelling verwerken, laten bezorgen en je op de hoogte houden.",
            "Wettelijke verplichting: administratie en facturen, die wij zeven jaar moeten bewaren (fiscale bewaarplicht).",
            "Gerechtvaardigd belang: de website beveiligen en fraude tegengaan.",
            "Toestemming: alleen waar wij die apart vragen, bijvoorbeeld voor een nieuwsbrief. Je kunt je toestemming altijd intrekken.",
          ],
        ],
      },
      {
        heading: "4. Delen met anderen",
        blocks: [
          "Om je bestelling te kunnen leveren, delen wij de gegevens die daarvoor nodig zijn met onze leverancier die het pakket verstuurt en met de vervoerder. Voor betalingen delen wij gegevens met de betaalprovider. Met partijen die namens ons gegevens verwerken sluiten wij een verwerkersovereenkomst.",
          "Op dit moment zijn er nog geen betaalprovider, vervoerder of e-maildienst actief gekoppeld aan deze winkel: er worden nog geen bestellingen en dus ook geen bestelgegevens verwerkt.",
        ],
      },
      {
        heading: "5. Hoe lang wij ze bewaren",
        blocks: [
          "Bestel- en factuurgegevens bewaren wij zeven jaar, omdat de Belastingdienst dat verlangt. Overige gegevens verwijderen wij zodra ze niet meer nodig zijn voor het doel waarvoor wij ze hebben verzameld, en uiterlijk binnen twee jaar na je laatste bestelling.",
        ],
      },
      {
        heading: "6. Cookies",
        blocks: [
          "Deze website gebruikt alleen functionele opslag: je winkelwagen wordt in je eigen browser bewaard (localStorage) zodat hij blijft staan als je de pagina herlaadt. Die gegevens blijven op je eigen apparaat en worden niet naar ons verstuurd.",
          "Wij plaatsen geen tracking- of advertentiecookies. Komen die er later, dan vragen wij daar eerst je toestemming voor.",
        ],
      },
      {
        heading: "7. Je rechten",
        blocks: [
          "Je hebt het recht om je gegevens in te zien, te laten corrigeren of te laten verwijderen. Ook kun je vragen om beperking van de verwerking, bezwaar maken tegen verwerking, en je gegevens in een overdraagbaar bestand opvragen.",
          `Stuur daarvoor een e-mail naar ${EMAIL}. Wij reageren binnen 30 dagen. Ben je niet tevreden met ons antwoord, dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens.`,
        ],
      },
      {
        heading: "8. Beveiliging",
        blocks: [
          "Wij nemen passende technische en organisatorische maatregelen om je gegevens te beschermen, waaronder versleutelde verbindingen (HTTPS) en beperkte toegang tot gegevens.",
        ],
      },
    ],
  },

  returns: {
    slug: "returns",
    title: "Herroepingsrecht en retourneren",
    summary: "14 dagen bedenktijd, zo meld je een retour aan en zo krijg je je geld terug.",
    sections: [
      {
        heading: "1. Je hebt 14 dagen bedenktijd",
        blocks: [
          "Je hebt het recht om je bestelling binnen 14 dagen na ontvangst zonder opgaaf van reden te ontbinden. De bedenktijd begint op de dag dat jij — of een door jou aangewezen derde die niet de vervoerder is — het product ontvangt.",
          "Om de bedenktijd te halen hoef je alleen te laten weten dat je gebruikmaakt van je herroepingsrecht. Je hoeft het product daarvoor nog niet teruggestuurd te hebben, maar je moet het wel binnen 14 dagen na je melding terugsturen.",
        ],
      },
      {
        heading: "2. Zo meld je een retour aan",
        blocks: [
          [
            `Stuur een e-mail naar ${EMAIL} met je ordernummer en de producten die je wilt retourneren.`,
            "Je kunt ook het modelformulier hieronder gebruiken en dat per e-mail versturen.",
            `Stuur het product daarna naar ${RETURNADDRESS}. Verpak het zo dat het heel aankomt.`,
          ],
        ],
      },
      {
        heading: "3. Modelformulier voor herroeping",
        blocks: [
          `Aan ${OPERATOR}, ${EMAIL}: Ik deel hierbij mede dat ik onze overeenkomst betreffende de verkoop van de volgende goederen herroep: [productnaam en eventueel ordernummer]. Besteld op [datum] / ontvangen op [datum]. Naam consument: [naam]. Adres consument: [adres]. Datum: [datum]. Handtekening (alleen bij een formulier op papier): [handtekening].`,
        ],
      },
      {
        heading: "4. Terugbetaling",
        blocks: [
          "Wij betalen je binnen 14 dagen na je herroepingsmelding terug, met hetzelfde betaalmiddel als waarmee je hebt betaald. Wij mogen wachten met terugbetalen tot wij het product terug hebben ontvangen of tot je hebt aangetoond dat je het hebt teruggestuurd, afhankelijk van wat eerder is.",
          "De kosten van het terugsturen zijn voor jou. Wij vergoeden geen retourkosten, tenzij het product beschadigd of verkeerd geleverd was.",
        ],
      },
      {
        heading: "5. Wat je niet kunt retourneren",
        blocks: [
          [
            "Producten die op jouw specificatie zijn gemaakt of duidelijk persoonlijk zijn.",
            "Verzegelde producten die om hygiënische redenen niet kunnen worden teruggestuurd en waarvan je de verzegeling hebt verbroken.",
            "Producten die na levering onherstelbaar zijn vermengd met andere zaken.",
          ],
          "Twijfel je of jouw product hieronder valt? Vraag het ons voordat je bestelt.",
        ],
      },
      {
        heading: "6. Beschadigd of verkeerd geleverd",
        blocks: [
          `Ontvang je een product dat beschadigd is of niet overeenkomt met de beschrijving, meld het dan zo snel mogelijk — en uiterlijk binnen 14 dagen — via ${EMAIL} met een foto. Wij lossen het kosteloos op met een vervanging of een volledige terugbetaling, inclusief de verzendkosten.`,
        ],
      },
      {
        heading: "7. Waardevermindering",
        blocks: [
          "Je mag het product uitpakken en bekijken zoals je dat in een winkel zou doen. Heb je het product meer gebruikt dan daarvoor nodig was, dan mogen wij de waardevermindering die daaruit volgt op de terugbetaling in mindering brengen.",
        ],
      },
    ],
  },

  shipping: {
    slug: "shipping",
    title: "Verzending en levering",
    summary: "Waar wij leveren, wat de levertijd betekent en wat verzending kost.",
    sections: [
      {
        heading: "1. Waar wij leveren",
        blocks: [
          "Wij leveren in Nederland en in de andere landen van de Europese Unie. Levering buiten de EU is nog niet mogelijk.",
        ],
      },
      {
        heading: "2. Levertijd is een schatting",
        blocks: [
          "Bij elk product staat een geschatte levertijd in werkdagen. Die schatting is gebaseerd op de opgave van onze leverancier en op ervaringen met dezelfde producten; wij hebben de levertijd voor Nederlandse adressen nog niet bij een leverancier kunnen bevestigen.",
          "Daarom is de genoemde levertijd uitdrukkelijk een schatting en geen leverbelofte. De wettelijke uiterste termijn van 30 dagen na je bestelling geldt wel altijd. Halen wij die termijn niet, dan kun je de overeenkomst kosteloos ontbinden en krijg je het volledige bedrag terug.",
        ],
      },
      {
        heading: "3. Verzendkosten",
        blocks: [
          "Wij rekenen een vaste bijdrage in de verzendkosten van € 4,95 per bestelling, inclusief btw. Dit bedrag is een voorlopige schatting: een tarief van een vervoerder voor Nederlandse adressen is nog niet bevestigd. Het bedrag staat altijd in je winkelwagen voordat je bestelt.",
        ],
      },
      {
        heading: "4. Verzending door onze leverancier",
        blocks: [
          "Wij werken met dropshipping: de leverancier verstuurt je bestelling rechtstreeks naar jou. Daardoor kan de afzender op het pakket de leverancier zijn en kan een bestelling in meerdere pakketten aankomen als je meerdere producten bestelt.",
        ],
      },
      {
        heading: "5. Volgen en ontvangen",
        blocks: [
          "Waar de vervoerder dat ondersteunt, ontvang je per e-mail een track-and-trace-link. Is je pakket na de geschatte levertijd nog niet aangekomen, neem dan contact op via [INVULLEN: e-mailadres klantenservice]; wij zoeken het uit bij de leverancier en de vervoerder.",
          "Controleer je pakket bij ontvangst. Zie je schade aan de buitenkant, meld dat dan bij de bezorger en maak een foto voordat je het openmaakt.",
        ],
      },
      {
        heading: "6. Accu's en kwetsbare producten",
        blocks: [
          "Sommige producten bevatten een oplaadbare lithium-ion-accu of glas. Voor die producten gelden vervoersregels en extra verpakkingszorg. Wij vermelden dat bij het product. Producten met een accu worden niet per luchtpost naar bestemmingen buiten de EU verzonden, omdat wij daar niet leveren.",
        ],
      },
    ],
  },

  imprint: {
    slug: "imprint",
    title: "Colofon",
    summary: "Bedrijfsgegevens en verantwoordelijkheid voor de inhoud van deze website.",
    sections: [
      {
        heading: "Bedrijfsgegevens",
        blocks: [
          [
            `Handelsnaam: DropAI`,
            `Bedrijf: ${OPERATOR}`,
            `Bezoek- en postadres: ${ADDRESS}`,
            `KvK-nummer: ${KVK}`,
            `Btw-identificatienummer: ${VAT}`,
            `E-mail: ${EMAIL}`,
            `Telefoon: ${PHONE}`,
          ],
        ],
      },
      {
        heading: "Verantwoordelijk voor de inhoud",
        blocks: [`${OPERATOR}, ${ADDRESS}.`],
      },
      {
        heading: "Status van deze website",
        blocks: [
          "Deze winkel is in opbouw. Afrekenen is nog niet aangesloten, er worden geen betalingen verwerkt en er kunnen nog geen bestellingen worden geplaatst.",
          "De getoonde producten, prijzen en levertijden zijn voorlopig. Levertijden zijn schattingen; inkoopprijzen bij leveranciers zijn nog niet voor Nederlandse adressen bevestigd. Productfoto's ontbreken nog: de getoonde beelden zijn plaatsaanduidingen.",
          "De teksten op deze site zijn geen medisch advies. Onze producten zijn geen medische hulpmiddelen.",
        ],
      },
      {
        heading: "Klachten en geschillen",
        blocks: [
          `Klachten kun je sturen naar ${EMAIL}. Wij reageren binnen 14 dagen.`,
          "Voor geschillen geldt het Nederlandse recht; woon je in een ander EU-land, dan behoud je de bescherming van de dwingende consumentenregels van dat land.",
        ],
      },
    ],
  },
};

export const LEGAL_ORDER: readonly string[] = ["terms", "privacy", "returns", "shipping", "imprint"];

export function legalDoc(slug: string): LegalDoc | undefined {
  return LEGAL_DOCS[slug];
}
