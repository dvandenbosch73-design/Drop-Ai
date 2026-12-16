import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  LAUNCH_PRODUCTS,
  PRODUCT_BY_SLUG,
  SHIPPING_FEE_EUR,
  type CatalogProduct,
} from "~/lib/catalog";

const STORAGE_KEY = "dropai-cart-v1";

export interface CartLine {
  slug: string;
  qty: number;
}

export interface CartLineView extends CartLine {
  product: CatalogProduct;
  lineTotal: number;
}

interface CartValue {
  /** True once localStorage has been read — avoids hydration mismatches. */
  hydrated: boolean;
  lines: CartLineView[];
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  /** Only counts items that exist in the catalog. */
  isEmpty: boolean;
  add: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);

function sanitize(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: CartLine[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const { slug, qty } = entry as { slug?: unknown; qty?: unknown };
    if (typeof slug !== "string" || !PRODUCT_BY_SLUG[slug]) continue;
    if (seen.has(slug)) continue;
    const n = typeof qty === "number" && Number.isFinite(qty) ? Math.floor(qty) : 1;
    if (n < 1) continue;
    seen.add(slug);
    out.push({ slug, qty: Math.min(n, 99) });
  }
  return out;
}

function readStorage(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return sanitize(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Read the saved cart after mount (SSR renders an empty cart on purpose).
  useEffect(() => {
    setLines(readStorage());
    setHydrated(true);
  }, []);

  // Persist on every change, but never before the first read, so an empty
  // server-rendered cart cannot overwrite a saved one.
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* storage full or blocked — the cart still works for this session */
    }
  }, [lines, hydrated]);

  // Keep multiple tabs in sync.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      setLines(readStorage());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback((slug: string, qty = 1) => {
    if (!PRODUCT_BY_SLUG[slug]) return;
    setLines((current) => {
      const existing = current.find((l) => l.slug === slug);
      if (!existing) return [...current, { slug, qty: Math.min(Math.max(qty, 1), 99) }];
      return current.map((l) =>
        l.slug === slug ? { ...l, qty: Math.min(l.qty + qty, 99) } : l,
      );
    });
  }, []);

  const setQty = useCallback((slug: string, qty: number) => {
    setLines((current) => {
      if (qty < 1) return current.filter((l) => l.slug !== slug);
      return current.map((l) => (l.slug === slug ? { ...l, qty: Math.min(qty, 99) } : l));
    });
  }, []);

  const remove = useCallback((slug: string) => {
    setLines((current) => current.filter((l) => l.slug !== slug));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartValue>(() => {
    const view: CartLineView[] = lines.flatMap((line) => {
      const product = PRODUCT_BY_SLUG[line.slug];
      if (!product) return [];
      return [{ ...line, product, lineTotal: product.sellPriceEur * line.qty }];
    });
    const subtotal = view.reduce((sum, l) => sum + l.lineTotal, 0);
    const count = view.reduce((sum, l) => sum + l.qty, 0);
    const shipping = count > 0 ? SHIPPING_FEE_EUR : 0;
    return {
      hydrated,
      lines: view,
      count,
      subtotal,
      shipping,
      total: subtotal + shipping,
      isEmpty: view.length === 0,
      add,
      setQty,
      remove,
      clear,
    };
  }, [lines, hydrated, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

/** Number of launch SKUs — used in copy, not for cart logic. */
export const LAUNCH_COUNT = LAUNCH_PRODUCTS.length;
