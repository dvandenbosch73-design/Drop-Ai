/**
 * DropAI — deterministic demo dataset.
 *
 * Everything the operator console renders comes from this module. It is seeded
 * with a small PRNG so the same numbers come out on the server and in the
 * browser, on every request. Nothing here is live: no payments, no supplier
 * APIs, no customer records beyond an invented first name.
 *
 * Money is never stored twice: profit and margin are getters derived from
 * costPrice / sellPrice, and an order's revenue/cost/profit are derived from
 * the product it points at and the quantity bought.
 */

const DAY_MS = 86_400_000;

/* ------------------------------------------------------------------ *
 * Seeded PRNG (mulberry32) — one stream, consumed in a fixed order.
 * ------------------------------------------------------------------ */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = mulberry32(0x0d2a9e1);

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(rnd() * items.length)] as T;
}

function weighted<T>(entries: readonly (readonly [T, number])[]): T {
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let roll = rnd() * total;
  for (const [value, w] of entries) {
    roll -= w;
    if (roll <= 0) return value;
  }
  return entries[entries.length - 1]![0];
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/* ------------------------------------------------------------------ *
 * Dates — everything is relative to today (UTC), so the "last 30 days"
 * window always lands on real recent dates.
 * ------------------------------------------------------------------ */

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

function startOfUtcDay(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/** Anchor for the whole dataset. */
export const TODAY: Date = startOfUtcDay(new Date());

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function daysAgo(n: number): Date {
  return new Date(TODAY.getTime() - n * DAY_MS);
}

/** "2026-10-12" -> "Oct 12" (never locale-dependent, so SSR === client). */
export function formatDay(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${MONTHS[Number(m) - 1]} ${Number(d)}`;
}

/** "2026-10-12" -> "Oct 12, 2026" */
export function formatDayFull(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`;
}

/* ------------------------------------------------------------------ *
 * Categories
 * ------------------------------------------------------------------ */

export type CategoryId = "tech" | "wellness" | "home";

export interface Category {
  id: CategoryId;
  label: string;
  /** Tailwind gradient classes for the product thumbnail tile. */
  tile: string;
  /** Tailwind text colour used inside the thumbnail. */
  ink: string;
}

export const CATEGORIES: readonly Category[] = [
  {
    id: "tech",
    label: "Tech accessories",
    tile: "from-indigo-500/35 via-violet-500/15 to-slate-900/0",
    ink: "text-indigo-200",
  },
  {
    id: "wellness",
    label: "Health & wellness",
    tile: "from-emerald-500/30 via-teal-500/12 to-slate-900/0",
    ink: "text-emerald-200",
  },
  {
    id: "home",
    label: "Home goods",
    tile: "from-amber-500/30 via-orange-500/12 to-slate-900/0",
    ink: "text-amber-200",
  },
];

export const CATEGORY_BY_ID: Record<CategoryId, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, Category>;

/* ------------------------------------------------------------------ *
 * Suppliers
 * ------------------------------------------------------------------ */

export interface Supplier {
  id: string;
  name: string;
  country: string;
  avgShippingDays: number;
  rating: number;
  feeNote: string;
  /** Derived — number of catalog products sourced from this supplier. */
  readonly productCount: number;
}

const SUPPLIER_SEEDS: Omit<Supplier, "productCount">[] = [
  {
    id: "sup-aliexpress",
    name: "AliExpress",
    country: "China",
    avgShippingDays: 14,
    rating: 4.1,
    feeNote: "Lowest unit cost · 12–20 day shipping · no branding",
  },
  {
    id: "sup-cj",
    name: "CJDropshipping",
    country: "China",
    avgShippingDays: 9,
    rating: 4.4,
    feeNote: "$1.20 per-item handling · warehouse routing · QC photos",
  },
  {
    id: "sup-spocket",
    name: "Spocket",
    country: "United States",
    avgShippingDays: 5,
    rating: 4.6,
    feeNote: "US & EU suppliers · 2–7 day delivery · premium pricing",
  },
  {
    id: "sup-zendrop",
    name: "Zendrop",
    country: "United States",
    avgShippingDays: 7,
    rating: 4.5,
    feeNote: "Auto-fulfilment included · $49/mo plan · US stock",
  },
  {
    id: "sup-printful",
    name: "Printful",
    country: "Latvia",
    avgShippingDays: 8,
    rating: 4.7,
    feeNote: "Printed & packed in-house · best for branded home goods",
  },
];

export const SUPPLIER_BY_ID: Record<string, Supplier> = Object.fromEntries(
  SUPPLIER_SEEDS.map((s) => [
    s.id,
    {
      ...s,
      get productCount() {
        return products.filter((p) => p.supplierId === s.id).length;
      },
    } satisfies Supplier,
  ]),
);

export const suppliers: readonly Supplier[] = SUPPLIER_SEEDS.map(
  (s) => SUPPLIER_BY_ID[s.id]!,
);

export function supplierName(id: string): string {
  return SUPPLIER_BY_ID[id]?.name ?? "Unknown";
}

/* ------------------------------------------------------------------ *
 * Products
 * ------------------------------------------------------------------ */

export interface Product {
  id: string;
  name: string;
  description: string;
  category: CategoryId;
  categoryLabel: string;
  supplierId: string;
  supplierName: string;
  costPrice: number;
  sellPrice: number;
  active: boolean;
  /** Units on orders that were not returned or refunded. Derived from orders. */
  unitsSold: number;
  createdAt: string;
  /** Emoji stand-in for a product photo — no external image URLs. */
  emoji: string;
  /** Derived: sellPrice − costPrice. */
  readonly profitPerUnit: number;
  /** Derived: profitPerUnit / sellPrice, as a percentage. */
  readonly marginPct: number;
}

interface ProductSeed {
  id: string;
  name: string;
  description: string;
  category: CategoryId;
  supplierId: string;
  costPrice: number;
  sellPrice: number;
  emoji: string;
  createdDaysAgo: number;
}

const PRODUCT_SEEDS: ProductSeed[] = [
  // ---- Tech accessories ------------------------------------------------
  {
    id: "p-01",
    name: "Aurora Wireless Earbuds",
    description: "Compact Bluetooth 5.3 earbuds with a 24-hour charging case and touch controls.",
    category: "tech",
    supplierId: "sup-zendrop",
    costPrice: 12.4,
    sellPrice: 39.99,
    emoji: "🎧",
    createdDaysAgo: 312,
  },
  {
    id: "p-02",
    name: "MagLock Phone Mount",
    description: "Magnetic car vent mount that holds any MagSafe-compatible phone one-handed.",
    category: "tech",
    supplierId: "sup-aliexpress",
    costPrice: 4.2,
    sellPrice: 14.99,
    emoji: "📱",
    createdDaysAgo: 288,
  },
  {
    id: "p-03",
    name: "Nexus 7-in-1 USB-C Hub",
    description: "Aluminium hub with 4K HDMI, 100W pass-through charging and dual USB 3.0 ports.",
    category: "tech",
    supplierId: "sup-spocket",
    costPrice: 18.6,
    sellPrice: 54.99,
    emoji: "🔌",
    createdDaysAgo: 246,
  },
  {
    id: "p-04",
    name: "Halo LED Desk Lamp",
    description: "Dimmable desk lamp with three colour temperatures and a built-in phone stand.",
    category: "tech",
    supplierId: "sup-cj",
    costPrice: 9.8,
    sellPrice: 29.99,
    emoji: "💡",
    createdDaysAgo: 201,
  },
  {
    id: "p-05",
    name: "FindIt Bluetooth Tracker Tag",
    description: "Keyring tracker that rings your phone, or your keys, from up to 60 metres away.",
    category: "tech",
    supplierId: "sup-aliexpress",
    costPrice: 3.1,
    sellPrice: 11.99,
    emoji: "🔖",
    createdDaysAgo: 176,
  },
  {
    id: "p-06",
    name: "PocketBeam Mini Projector",
    description: "Palm-sized 1080p projector that throws a 100-inch image onto any blank wall.",
    category: "tech",
    supplierId: "sup-cj",
    costPrice: 27.5,
    sellPrice: 89.99,
    emoji: "📽️",
    createdDaysAgo: 154,
  },
  {
    id: "p-07",
    name: "VoltCore 20K Power Bank",
    description: "20,000mAh battery with 30W fast charging for phones, tablets and earbud cases.",
    category: "tech",
    supplierId: "sup-zendrop",
    costPrice: 11.2,
    sellPrice: 34.99,
    emoji: "🔋",
    createdDaysAgo: 133,
  },
  {
    id: "p-08",
    name: "ClipLens Phone Camera Kit",
    description: "Clip-on macro, wide-angle and fisheye lenses that fit any phone camera.",
    category: "tech",
    supplierId: "sup-aliexpress",
    costPrice: 6.4,
    sellPrice: 19.99,
    emoji: "📷",
    createdDaysAgo: 118,
  },
  {
    id: "p-09",
    name: "Loop Smart Watch Band Set",
    description: "Three woven, sweat-proof watch bands that swap without tools.",
    category: "tech",
    supplierId: "sup-spocket",
    costPrice: 3.8,
    sellPrice: 12.95,
    emoji: "⌚",
    createdDaysAgo: 96,
  },
  {
    id: "p-10",
    name: "QuietWave ANC Headphones",
    description: "Over-ear noise-cancelling headphones with 40-hour battery life and a travel case.",
    category: "tech",
    supplierId: "sup-zendrop",
    costPrice: 24.9,
    sellPrice: 79.99,
    emoji: "🎵",
    createdDaysAgo: 74,
  },

  // ---- Health & wellness ----------------------------------------------
  {
    id: "p-11",
    name: "Align Posture Corrector",
    description: "Adjustable back brace that pulls the shoulders back during desk work.",
    category: "wellness",
    supplierId: "sup-cj",
    costPrice: 5.6,
    sellPrice: 17.99,
    emoji: "🧘",
    createdDaysAgo: 298,
  },
  {
    id: "p-12",
    name: "Pulse Percussion Massage Gun",
    description: "Five-speed deep-tissue massager with four heads and a quiet brushless motor.",
    category: "wellness",
    supplierId: "sup-zendrop",
    costPrice: 21.3,
    sellPrice: 69.99,
    emoji: "💪",
    createdDaysAgo: 264,
  },
  {
    id: "p-13",
    name: "FlexFit Resistance Band Set",
    description: "Five latex-free bands from light to extra-heavy, with a door anchor and bag.",
    category: "wellness",
    supplierId: "sup-aliexpress",
    costPrice: 4.9,
    sellPrice: 15.99,
    emoji: "🏋️",
    createdDaysAgo: 231,
  },
  {
    id: "p-14",
    name: "Hydra Smart Water Bottle",
    description: "Insulated bottle with a glowing reminder ring that tracks daily water intake.",
    category: "wellness",
    supplierId: "sup-spocket",
    costPrice: 10.4,
    sellPrice: 32.99,
    emoji: "💧",
    createdDaysAgo: 209,
  },
  {
    id: "p-15",
    name: "Recover Deep Tissue Roller",
    description: "Textured foam roller that releases tight calves, quads and shoulders.",
    category: "wellness",
    supplierId: "sup-aliexpress",
    costPrice: 6.2,
    sellPrice: 18.99,
    emoji: "🧱",
    createdDaysAgo: 187,
  },
  {
    id: "p-16",
    name: "Glow LED Light Therapy Mask",
    description: "Seven-colour LED mask for at-home facial treatments in ten-minute sessions.",
    category: "wellness",
    supplierId: "sup-cj",
    costPrice: 19.8,
    sellPrice: 59.99,
    emoji: "😷",
    createdDaysAgo: 163,
  },
  {
    id: "p-17",
    name: "Zen Acupressure Mat Set",
    description: "Cushioned mat and pillow covered in pressure points to ease back tension.",
    category: "wellness",
    supplierId: "sup-spocket",
    costPrice: 13.5,
    sellPrice: 42.99,
    emoji: "🌿",
    createdDaysAgo: 141,
  },
  {
    id: "p-18",
    name: "AdjustaBell Dumbbell Pair",
    description: "Dial-adjustable dumbbells that replace a rack of five weight sizes.",
    category: "wellness",
    supplierId: "sup-cj",
    costPrice: 27.8,
    sellPrice: 84.99,
    emoji: "🏆",
    createdDaysAgo: 122,
  },
  {
    id: "p-19",
    name: "Drift White Noise Machine",
    description: "Twenty soothing sound loops, a sleep timer and a warm night light.",
    category: "wellness",
    supplierId: "sup-zendrop",
    costPrice: 8.9,
    sellPrice: 26.99,
    emoji: "🌙",
    createdDaysAgo: 101,
  },
  {
    id: "p-20",
    name: "Sculpt Collagen Face Roller",
    description: "Cooling quartz roller that de-puffs the face and helps serums absorb.",
    category: "wellness",
    supplierId: "sup-aliexpress",
    costPrice: 3.4,
    sellPrice: 10.95,
    emoji: "✨",
    createdDaysAgo: 83,
  },

  // ---- Home goods ------------------------------------------------------
  {
    id: "p-21",
    name: "Terra Ceramic Diffuser",
    description: "Matte ceramic essential-oil diffuser with a seven-hour mist and warm glow.",
    category: "home",
    supplierId: "sup-printful",
    costPrice: 9.2,
    sellPrice: 27.99,
    emoji: "🕯️",
    createdDaysAgo: 305,
  },
  {
    id: "p-22",
    name: "Bamboo Drawer Organizer",
    description: "Stackable bamboo trays that turn a messy kitchen drawer into neat rows.",
    category: "home",
    supplierId: "sup-spocket",
    costPrice: 7.6,
    sellPrice: 22.99,
    emoji: "🧺",
    createdDaysAgo: 271,
  },
  {
    id: "p-23",
    name: "Cloud Linen Throw",
    description: "Stonewashed linen throw with a fringed edge, soft from the first wash.",
    category: "home",
    supplierId: "sup-printful",
    costPrice: 16.4,
    sellPrice: 49.99,
    emoji: "🛋️",
    createdDaysAgo: 238,
  },
  {
    id: "p-24",
    name: "Sunset Projection Lamp",
    description: "Projects a warm sunset halo onto any wall for instant evening atmosphere.",
    category: "home",
    supplierId: "sup-aliexpress",
    costPrice: 5.8,
    sellPrice: 16.99,
    emoji: "🌇",
    createdDaysAgo: 214,
  },
  {
    id: "p-25",
    name: "Tide Automatic Soap Dispenser",
    description: "Touch-free foam dispenser with a rechargeable battery and water-resistant base.",
    category: "home",
    supplierId: "sup-cj",
    costPrice: 8.3,
    sellPrice: 24.99,
    emoji: "🧼",
    createdDaysAgo: 192,
  },
  {
    id: "p-26",
    name: "Verde Wall Herb Garden",
    description: "Wall-mounted planter with three self-watering pods for kitchen herbs.",
    category: "home",
    supplierId: "sup-spocket",
    costPrice: 14.7,
    sellPrice: 44.99,
    emoji: "🪴",
    createdDaysAgo: 169,
  },
  {
    id: "p-27",
    name: "Ironleaf Cast Iron Teapot",
    description: "Enamelled 0.9L cast iron teapot that keeps tea hot for the whole pot.",
    category: "home",
    supplierId: "sup-printful",
    costPrice: 12.9,
    sellPrice: 38.99,
    emoji: "🫖",
    createdDaysAgo: 148,
  },
  {
    id: "p-28",
    name: "Settle Memory Foam Cushion",
    description: "Contoured seat cushion that takes pressure off the lower back at a desk.",
    category: "home",
    supplierId: "sup-zendrop",
    costPrice: 11.6,
    sellPrice: 33.99,
    emoji: "🪑",
    createdDaysAgo: 127,
  },
  {
    id: "p-29",
    name: "Minimalist Wall Clock",
    description: "Silent sweep wall clock with a matte face and thin oak frame.",
    category: "home",
    supplierId: "sup-printful",
    costPrice: 6.7,
    sellPrice: 19.95,
    emoji: "🕰️",
    createdDaysAgo: 92,
  },
  {
    id: "p-30",
    name: "Mist Aroma Humidifier",
    description: "Whisper-quiet humidifier with an ambient light and a 300ml tank.",
    category: "home",
    supplierId: "sup-cj",
    costPrice: 10.8,
    sellPrice: 31.99,
    emoji: "🌫️",
    createdDaysAgo: 61,
  },
];

export const products: Product[] = PRODUCT_SEEDS.map((seed) => {
  const category = CATEGORY_BY_ID[seed.category];
  return {
    id: seed.id,
    name: seed.name,
    description: seed.description,
    category: seed.category,
    categoryLabel: category.label,
    supplierId: seed.supplierId,
    supplierName: supplierName(seed.supplierId),
    costPrice: seed.costPrice,
    sellPrice: seed.sellPrice,
    active: true,
    unitsSold: 0,
    createdAt: isoDay(daysAgo(seed.createdDaysAgo)),
    emoji: seed.emoji,
    get profitPerUnit(): number {
      return round2(this.sellPrice - this.costPrice);
    },
    get marginPct(): number {
      return (this.profitPerUnit / this.sellPrice) * 100;
    },
  } satisfies Product;
});

export const PRODUCT_BY_ID: Record<string, Product> = Object.fromEntries(
  products.map((p) => [p.id, p]),
);

/* ------------------------------------------------------------------ *
 * Orders
 * ------------------------------------------------------------------ */

export type OrderStatus =
  | "paid"
  | "fulfilled"
  | "shipped"
  | "delivered"
  | "returned"
  | "refunded";

export const ORDER_STATUSES: readonly OrderStatus[] = [
  "paid",
  "fulfilled",
  "shipped",
  "delivered",
  "returned",
  "refunded",
];

export interface Order {
  id: string;
  createdAt: string;
  customerFirstName: string;
  country: string;
  productId: string;
  productName: string;
  quantity: number;
  status: OrderStatus;
  supplierId: string;
  supplierName: string;
  /** Derived from the product + quantity. */
  readonly revenue: number;
  readonly cost: number;
  readonly profit: number;
  /** Returned and refunded orders are money that came back. */
  readonly countsTowardRevenue: boolean;
}

const FIRST_NAMES = [
  "Ava", "Liam", "Noah", "Emma", "Olivia", "Mason", "Sophia", "Ethan",
  "Isabella", "Lucas", "Mia", "Aiden", "Amelia", "James", "Harper", "Ben",
  "Chloe", "Daniel", "Grace", "Henry", "Layla", "Jack", "Nora", "Leo",
  "Ruby", "Milo", "Ella", "Owen", "Zoe", "Finn", "Ivy", "Sam", "Aria",
  "Kai", "Maya", "Theo", "Lena", "Omar", "Priya", "Diego", "Hana", "Marco",
  "Yara", "Nina", "Tomas",
] as const;

const COUNTRIES: readonly (readonly [string, number])[] = [
  ["United States", 54],
  ["Canada", 10],
  ["United Kingdom", 10],
  ["Australia", 8],
  ["Germany", 6],
  ["France", 4],
  ["Netherlands", 3],
  ["Sweden", 2],
  ["Ireland", 1.5],
  ["New Zealand", 1.5],
];

const ORDER_WINDOW_DAYS = 90;
const ORDER_COUNT = 180;

/** Recent days carry more weight — a store that is still growing. */
const DAY_WEIGHTS = Array.from({ length: ORDER_WINDOW_DAYS }, (_, offset) => {
  const recency = 1 - offset / (ORDER_WINDOW_DAYS - 1);
  return 0.55 + Math.pow(recency, 1.4) * 2.1;
});

function pickDayOffset(): number {
  return weighted(DAY_WEIGHTS.map((w, i) => [i, w] as const));
}

function pickStatus(ageDays: number): OrderStatus {
  if (ageDays <= 1) {
    return weighted<OrderStatus>([
      ["paid", 52],
      ["fulfilled", 36],
      ["shipped", 12],
    ]);
  }
  if (ageDays <= 4) {
    return weighted<OrderStatus>([
      ["paid", 6],
      ["fulfilled", 22],
      ["shipped", 52],
      ["delivered", 20],
    ]);
  }
  if (ageDays <= 12) {
    return weighted<OrderStatus>([
      ["shipped", 34],
      ["delivered", 61],
      ["returned", 3],
      ["refunded", 2],
    ]);
  }
  return weighted<OrderStatus>([
    ["delivered", 91],
    ["returned", 5],
    ["refunded", 4],
  ]);
}

/** Products sell at different rates; give each one a popularity weight. */
const POPULARITY: Record<string, number> = Object.fromEntries(
  products.map((p) => [p.id, 1 + Math.floor(rnd() * 10)]),
);

const POPULARITY_POOL = products.map((p) => [p.id, POPULARITY[p.id]!] as const);

interface RawOrder {
  createdAt: string;
  customerFirstName: string;
  country: string;
  product: Product;
  quantity: number;
  status: OrderStatus;
}

const rawOrders: RawOrder[] = Array.from({ length: ORDER_COUNT }, () => {
  const productId = weighted(POPULARITY_POOL);
  const product = PRODUCT_BY_ID[productId]!;
  const offset = pickDayOffset();
  return {
    createdAt: isoDay(daysAgo(offset)),
    customerFirstName: pick(FIRST_NAMES),
    country: weighted(COUNTRIES),
    product,
    quantity: weighted<number>([
      [1, 66],
      [2, 24],
      [3, 10],
    ] as const),
    status: pickStatus(offset),
  };
}).sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));

/** Newest order carries the highest number, like a real order feed. */
export const orders: Order[] = rawOrders
  .map((raw, index) => {
    const product = raw.product;
    const order: Order = {
      id: `#DRP-${1001 + index}`,
      createdAt: raw.createdAt,
      customerFirstName: raw.customerFirstName,
      country: raw.country,
      productId: product.id,
      productName: product.name,
      quantity: raw.quantity,
      status: raw.status,
      supplierId: product.supplierId,
      supplierName: product.supplierName,
      get revenue(): number {
        return round2(product.sellPrice * this.quantity);
      },
      get cost(): number {
        return round2(product.costPrice * this.quantity);
      },
      get profit(): number {
        return round2(this.revenue - this.cost);
      },
      get countsTowardRevenue(): boolean {
        return this.status !== "returned" && this.status !== "refunded";
      },
    };
    return order;
  })
  .reverse(); // newest first

// Units sold is derived from the order book, not hand-written per product.
for (const order of orders) {
  if (!order.countsTowardRevenue) continue;
  const product = PRODUCT_BY_ID[order.productId];
  if (product) product.unitsSold += order.quantity;
}

/* ------------------------------------------------------------------ *
 * Daily traffic — seeded visitor counts, so conversion rate is real math
 * rather than a hardcoded figure.
 * ------------------------------------------------------------------ */

export interface DailyTraffic {
  date: string;
  visitors: number;
  orders: number;
  revenue: number;
  profit: number;
}

const VISITOR_BASE = 168;
const trafficRnd = mulberry32(0x51f0c3);

const dailyTraffic: DailyTraffic[] = Array.from(
  { length: ORDER_WINDOW_DAYS },
  (_, offset) => {
    const date = isoDay(daysAgo(offset));
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    const weekendLift = weekday === 0 || weekday === 6 ? 1.16 : 1;
    const growth = 1 + (ORDER_WINDOW_DAYS - offset) * 0.006;
    const noise = 0.82 + trafficRnd() * 0.4;
    return {
      date,
      visitors: Math.round(VISITOR_BASE * weekendLift * growth * noise),
      orders: 0,
      revenue: 0,
      profit: 0,
    };
  },
);

for (const order of orders) {
  const day = dailyTraffic.find((d) => d.date === order.createdAt);
  if (!day) continue;
  day.orders += 1;
  if (order.countsTowardRevenue) {
    day.revenue = round2(day.revenue + order.revenue);
    day.profit = round2(day.profit + order.profit);
  }
}

/** Oldest first, 90 entries. */
export const traffic: readonly DailyTraffic[] = [...dailyTraffic].reverse();

/* ------------------------------------------------------------------ *
 * Traffic channels (seeded attribution shares)
 * ------------------------------------------------------------------ */

export interface TrafficChannel {
  name: string;
  sharePct: number;
}

export const trafficChannels: readonly TrafficChannel[] = [
  { name: "TikTok organic", sharePct: 31.4 },
  { name: "Meta ads", sharePct: 26.8 },
  { name: "Google organic", sharePct: 17.2 },
  { name: "Email", sharePct: 9.6 },
  { name: "Instagram", sharePct: 8.1 },
  { name: "Direct", sharePct: 6.9 },
];

export const topTrafficChannel: TrafficChannel = trafficChannels.reduce((a, b) =>
  b.sharePct > a.sharePct ? b : a,
);

/* ------------------------------------------------------------------ *
 * Derived analytics
 * ------------------------------------------------------------------ */

export interface WindowMetrics {
  label: string;
  days: number;
  revenue: number;
  cost: number;
  profit: number;
  /** Orders placed, including ones later returned or refunded. */
  orderCount: number;
  /** Orders that kept their money. */
  netOrderCount: number;
  unitsSold: number;
  avgOrderValue: number;
  profitMarginPct: number;
  returnRatePct: number;
  visitors: number;
  conversionPct: number;
}

/** Metrics for the `days`-long window ending `offsetDays` before today. */
export function metricsForWindow(days: number, offsetDays = 0): WindowMetrics {
  const from = isoDay(daysAgo(offsetDays + days - 1));
  const to = isoDay(daysAgo(offsetDays));

  let revenue = 0;
  let cost = 0;
  let orderCount = 0;
  let netOrderCount = 0;
  let unitsSold = 0;
  let returned = 0;

  for (const order of orders) {
    if (order.createdAt < from || order.createdAt > to) continue;
    orderCount += 1;
    if (order.status === "returned" || order.status === "refunded") {
      returned += 1;
      continue;
    }
    netOrderCount += 1;
    unitsSold += order.quantity;
    revenue += order.revenue;
    cost += order.cost;
  }

  let visitors = 0;
  for (const day of traffic) {
    if (day.date < from || day.date > to) continue;
    visitors += day.visitors;
  }

  revenue = round2(revenue);
  cost = round2(cost);
  const profit = round2(revenue - cost);

  return {
    label: offsetDays === 0 ? `last ${days} days` : `${days} days before that`,
    days,
    revenue,
    cost,
    profit,
    orderCount,
    netOrderCount,
    unitsSold,
    avgOrderValue: netOrderCount > 0 ? round2(revenue / netOrderCount) : 0,
    profitMarginPct: revenue > 0 ? (profit / revenue) * 100 : 0,
    returnRatePct: orderCount > 0 ? (returned / orderCount) * 100 : 0,
    visitors,
    conversionPct: visitors > 0 ? (netOrderCount / visitors) * 100 : 0,
  };
}

export function percentChange(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

/** Daily revenue + profit for the last `days` days, oldest first. */
export function dailySeries(days = 30): DailyTraffic[] {
  return traffic.slice(-days);
}

/** Last `days` days plus the `days` before them, for period deltas. */
export const currentPeriod = metricsForWindow(30, 0);
export const previousPeriod = metricsForWindow(30, 30);

export function topProductsByProfit(limit = 5): Product[] {
  return [...products].sort((a, b) => b.profitPerUnit * b.unitsSold - a.profitPerUnit * a.unitsSold).slice(0, limit);
}

export function recentOrders(limit = 8): Order[] {
  return orders.slice(0, limit);
}

export function profitBooked(product: Product): number {
  return round2(product.profitPerUnit * product.unitsSold);
}

export const catalogStats = {
  totalProducts: products.length,
  activeProducts: products.filter((p) => p.active).length,
  avgMarginPct:
    products.reduce((sum, p) => sum + p.marginPct, 0) / (products.length || 1),
  avgProfitPerUnit:
    products.reduce((sum, p) => sum + p.profitPerUnit, 0) / (products.length || 1),
  totalProfitBooked: round2(
    products.reduce((sum, p) => sum + p.profitPerUnit * p.unitsSold, 0),
  ),
  totalUnitsSold: products.reduce((sum, p) => sum + p.unitsSold, 0),
};
