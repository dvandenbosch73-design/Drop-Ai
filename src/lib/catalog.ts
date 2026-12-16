/**
 * Launch catalog — the 6 SKUs the shop actually shows.
 *
 * Source: /home/team/shared/research/product-candidates-2026-10-31.md
 * (public AliExpress listing research, 2026-10-31).
 *
 * TWO CAVEATS BAKED INTO EVERY ENTRY — read before touching a number:
 *  1. `costUsd` is the "from" / cheapest-variant price shown on a public listing
 *     card. It is a FLOOR, not a quote. A real order usually lands at or above it.
 *  2. Every delivery figure in that research was observed under a US ship-to
 *     address. No EU warehouse, no NL delivery time and no NL shipping fee has
 *     been verified — so this catalog deliberately carries NO delivery time at
 *     all. Every surface says "Levertijd nog niet bevestigd" instead of a
 *     number. Do not reintroduce a day count until a supplier account with a
 *     Dutch delivery address has confirmed one.
 *
 * Therefore `costVerified: false` on every SKU. It flips to true only when a
 * supplier account with a Dutch delivery address has quoted the variant price,
 * the "ships from" country and the shipping fee to NL.
 *
 * COPY RULES for this file: no medical or therapeutic claims (no "pain relief",
 * "skin rejuvenation", "cures", "heals"). Describe what the product physically is.
 */

export type CatalogCategoryId = "tech" | "wellness" | "home";

export interface CatalogCategory {
  id: CatalogCategoryId;
  /** Dutch label used on the shop */
  label: string;
}

export const CATALOG_CATEGORIES: readonly CatalogCategory[] = [
  { id: "tech", label: "Tech & audio" },
  { id: "wellness", label: "Verzorging & welzijn" },
  { id: "home", label: "Wonen" },
];

export const CATALOG_CATEGORY_LABEL: Record<CatalogCategoryId, string> = Object.fromEntries(
  CATALOG_CATEGORIES.map((c) => [c.id, c.label]),
) as Record<CatalogCategoryId, string>;

export interface CatalogSpec {
  label: string;
  value: string;
}

export interface CatalogProduct {
  slug: string;
  name: string;
  /** Dutch one-liner used on cards */
  tagline: string;
  category: CatalogCategoryId;
  /** Dutch long description — physical description only, no health claims */
  description: string;
  specs: readonly CatalogSpec[];
  /** Listed supplier cost in USD — a "from" price, unverified. See file header. */
  costUsd: number;
  /** Selling price in EUR, VAT (21%) included. */
  sellPriceEur: number;
  /** True only once a supplier quote for NL exists. Currently false everywhere. */
  costVerified: false;
  /** Compliance / shipping caveat the operator must resolve before selling. */
  complianceNote: string;
  /** Where the listed cost came from (traceability for the operator). */
  sourceNote: string;
}

export const LAUNCH_PRODUCTS: readonly CatalogProduct[] = [
  {
    slug: "draadloze-anc-koptelefoon",
    name: "Draadloze over-ear koptelefoon met ANC",
    tagline: "Over-ear koptelefoon met actieve ruisonderdrukking en 60 uur accu.",
    category: "tech",
    description:
      "Een draadloze over-ear koptelefoon met actieve ruisonderdrukking (ANC), Bluetooth 5.4 en een opvouwbare hoofdband. De fabrikant geeft 43 dB demping op en een accuduur tot 60 uur zonder ANC. Geleverd met oplaadkabel en opbergzak. De hoofdband en oorkussens zijn verstelbaar.",
    specs: [
      { label: "Type", value: "Over-ear, gesloten behuizing" },
      { label: "Verbinding", value: "Bluetooth 5.4" },
      { label: "Ruisonderdrukking", value: "Actief (ANC), 43 dB volgens fabrikant" },
      { label: "Accu", value: "Oplaadbaar, tot 60 uur (opgave fabrikant)" },
      { label: "Meegeleverd", value: "Koptelefoon, USB-oplaadkabel, opbergzak" },
      { label: "Kleur", value: "Zwart" },
    ],
    costUsd: 29.61,
    sellPriceEur: 79.99,
    costVerified: false,
    complianceNote:
      "Bevat een lithium-ion-accu: vervoersregels voor batterijen en CE-documentatie moeten vóór verkoop worden opgevraagd. Het onderzochte voorbeeld is een merkproduct (QCY H3-klasse) — voor eigen verkoop is een ongebrand OEM-variant nodig, anders verkoop je een merk van een ander.",
    sourceNote: "AliExpress listingpagina 'anc-headphones', $29,61 \"vanaf\", gratis verzending vermeld.",
  },
  {
    slug: "massagepistool",
    name: "Massagepistool met 6 opzetstukken",
    tagline: "Handapparaat met 6 opzetstukken, 9 snelheden en 4 standen.",
    category: "wellness",
    description:
      "Een handzaam massagepistool dat korte, snelle stootbewegingen maakt met een verwisselbare kop. Zes opzetstukken, negen snelheidsstanden en vier programma's, bediend met één knop. Oplaadbaar via USB-C en geleverd in een opbergkoffer. Het apparaat is bedoeld voor spier- en bindweefselmassage; het is geen medisch hulpmiddel.",
    specs: [
      { label: "Opzetstukken", value: "6 verwisselbare koppen" },
      { label: "Standen", value: "9 snelheden, 4 programma's" },
      { label: "Accu", value: "Oplaadbaar via USB-C (opgave fabrikant)" },
      { label: "Geluid", value: "Circa 45 dB op de laagste stand (opgave fabrikant)" },
      { label: "Meegeleverd", value: "Apparaat, 6 opzetstukken, oplaadkabel, opbergkoffer" },
      { label: "Gewicht", value: "Circa 700 g" },
    ],
    costUsd: 17.89,
    sellPriceEur: 59.99,
    costVerified: false,
    complianceNote:
      "Lithium-ion-accu (beperkingen bij luchtvracht) en een relatief zwaar pakket: de verzendkosten lopen snel op. CE-documentatie opvragen. Geen medische claims gebruiken — beschrijf het apparaat, niet een werking.",
    sourceNote: "AliExpress listingpagina 'massage-gun', $17,89 \"vanaf\", verzending geschat.",
  },
  {
    slug: "led-gezichtsmasker",
    name: "LED-lichtmasker met 7 kleuren",
    tagline: "Oplaadbaar lichtmasker met 7 kleurstanden en 3 intensiteitsniveaus.",
    category: "wellness",
    description:
      "Een oplaadbaar masker met LED's in zeven kleuren, drie intensiteitsniveaus en een instelbare timer van 5 tot 20 minuten. Het masker wordt over het gezicht gedragen en is verstelbaar met een band. Lichtgewicht kunststof behuizing, op te laden via USB. Geen medisch hulpmiddel en geen geneeskundige werking: het is een cosmetisch lichtapparaat.",
    specs: [
      { label: "Lichtkleuren", value: "7 kleuren, instelbaar" },
      { label: "Intensiteit", value: "3 niveaus" },
      { label: "Timer", value: "5 / 10 / 15 / 20 minuten" },
      { label: "Accu", value: "Oplaadbaar via USB (opgave fabrikant)" },
      { label: "Pasvorm", value: "Verstelbare band, één maat" },
      { label: "Meegeleverd", value: "Masker, oplaadkabel, handleiding" },
    ],
    costUsd: 9.53,
    sellPriceEur: 39.99,
    costVerified: false,
    complianceNote:
      "Hoogste compliancerisico van de selectie: LED-gezichtsproducten schuiven richting medisch hulpmiddel zodra er een werking wordt beloofd (EU MDR). Alleen als cosmetisch lichtapparaat verkopen, zonder medische claims, en eerst de CE-documentatie van de leverancier opvragen. Bevat een lithium-ion-accu.",
    sourceNote: "AliExpress listingpagina 'led-face-mask', $9,53 \"vanaf\", verzending geschat.",
  },
  {
    slug: "postuurcorrector",
    name: "Verstelbare postuurcorrector",
    tagline: "Verstelbare band over de schouders, verstelbaar in omvang.",
    category: "wellness",
    description:
      "Een verstelbare band van ademend materiaal die over beide schouders wordt gedragen en met klittenband aan de voorkant wordt gesloten. De band trekt de schouders naar achteren en is in omvang verstelbaar. Eén maat, unisex. Geen medisch hulpmiddel; het product wordt geleverd zonder behandelclaim.",
    specs: [
      { label: "Materiaal", value: "Ademend textiel met klittenband" },
      { label: "Maat", value: "Eén maat, verstelbaar" },
      { label: "Uitvoering", value: "Unisex, zwart" },
      { label: "Batterij", value: "Geen — eenvoudig te verzenden" },
      { label: "Meegeleverd", value: "Corrector, waszak, handleiding" },
      { label: "Wasbaar", value: "Handwas" },
    ],
    costUsd: 5.85,
    sellPriceEur: 24.99,
    costVerified: false,
    complianceNote:
      "Geen batterij, dus eenvoudig te verzenden. Let op twee dingen: geen enkele medische of therapeutische claim gebruiken (dat duwt het product richting medisch hulpmiddel), en de maatvoering is de grootste bron van retourzendingen — vermeld de afmetingen duidelijk.",
    sourceNote:
      "AliExpress listingpagina 'posture-corrector', $5,85 \"vanaf\", gratis verzending vermeld.",
  },
  {
    slug: "wandklok",
    name: "Stille wandklok met lichtgevende wijzers",
    tagline: "Wandklok met stille wijzerbeweging en lichtgevende wijzers.",
    category: "home",
    description:
      "Een ronde wandklok van 30 cm met een stille kwartsbeweging — geen tikkend geluid — en wijzers die in het donker licht geven. De wijzerplaat heeft een spiegelende glazen rand, de behuizing is mat kunststof. Werkt op één AA-batterij, die niet is meegeleverd.",
    specs: [
      { label: "Diameter", value: "30 cm" },
      { label: "Uurwerk", value: "Stil kwartsuurwerk" },
      { label: "Wijzers", value: "Lichtgevend in het donker" },
      { label: "Behuizing", value: "Mat kunststof met glazen wijzerplaat" },
      { label: "Batterij", value: "1× AA (niet meegeleverd)" },
      { label: "Montage", value: "Ophangoog aan de achterzijde" },
    ],
    costUsd: 7.69,
    sellPriceEur: 24.99,
    costVerified: false,
    complianceNote:
      "Geen accu in de doos, geen stekker, geen vloeistof — het eenvoudigste product in de selectie om te verzenden. Wel breekbaar: de glazen wijzerplaat moet deugdelijk verpakt worden. Verzonden zonder batterij.",
    sourceNote: "AliExpress listingpagina 'wall-clock', $7,69 \"vanaf\", gratis verzending vermeld.",
  },
  {
    slug: "aroma-diffuser",
    name: "Ultrasone aromadiffuser",
    tagline: "Verdamper voor water en etherische olie, met 7 kleuren licht.",
    category: "home",
    description:
      "Een ultrasone diffuser die water met een paar druppels etherische olie vernevelt als fijne nevel. Reservoir van 300 ml, instelbare timer en een ring van zeven kleuren LED-licht die je kunt dimmen of uitzetten. Stille werking en automatische uitschakeling wanneer het water op is. Geleverd met EU-stekker en adapter.",
    specs: [
      { label: "Reservoir", value: "300 ml" },
      { label: "Werking", value: "Ultrasoon, stille nevel" },
      { label: "Verlichting", value: "7 kleuren, dimbaar" },
      { label: "Timer", value: "1 / 3 / 6 uur en continu" },
      { label: "Veiligheid", value: "Automatische uitschakeling bij leeg reservoir" },
      { label: "Meegeleverd", value: "Diffuser, adapter met EU-stekker, maatbeker" },
    ],
    costUsd: 8.88,
    sellPriceEur: 29.99,
    costVerified: false,
    complianceNote:
      "Fragiel en nat: het waterreservoir kan lekken of breken in het transport, dus degelijke verpakking is verplicht. Er is een EU-stekker nodig (geen US- of UK-stekker). Geen gezondheidsclaims over etherische oliën gebruiken.",
    sourceNote:
      "AliExpress listingpagina 'aroma-diffuser', $8,88 \"vanaf\", verzending geschat. Runner-up in het onderzoek.",
  },
];

export const PRODUCT_BY_SLUG: Record<string, CatalogProduct> = Object.fromEntries(
  LAUNCH_PRODUCTS.map((p) => [p.slug, p]),
);

export function findProduct(slug: string): CatalogProduct | undefined {
  return PRODUCT_BY_SLUG[slug];
}

/** Flat provisional shipping fee, EUR, VAT included. Not yet quoted by a carrier. */
export const SHIPPING_FEE_EUR = 4.95;

/** 21% NL VAT, included in every price on the shop. */
export const VAT_RATE = 0.21;

export function eur(value: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

/** VAT part of a VAT-inclusive amount. */
export function vatIncluded(value: number): number {
  return value - value / (1 + VAT_RATE);
}

/** Shown wherever a delivery time would go. No EU delivery time is verified yet. */
export const DELIVERY_UNCONFIRMED = "Levertijd nog niet bevestigd";

/** Rough EUR equivalent of the listed USD cost, for operator context only. */
export function costEurApprox(product: CatalogProduct): number {
  return product.costUsd * 0.92;
}
