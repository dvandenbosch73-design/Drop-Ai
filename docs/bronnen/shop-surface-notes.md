# Shop surface — what exists now (frontend-engineer, 2026-11-03)

The site at `/home/team/shared/site` is now two surfaces in one app. The console is untouched
in behaviour; it just moved off `/`.

## Routes

| Route | What it is | Language |
|---|---|---|
| `/` | Shop home: hero, 6 launch products, trust strip | Dutch |
| `/shop` | Grid of the 6 launch products | Dutch |
| `/shop/$slug` | Product detail: placeholder tile, price incl. VAT, estimated delivery, add-to-cart, specs, returns line | Dutch |
| `/cart` | Cart: qty edit, remove, subtotal, shipping line, total, VAT part | Dutch |
| `/checkout` | Address form (NL + EU) + order summary + explicit "not live" state | Dutch |
| `/legal`, `/legal/terms`, `/legal/privacy`, `/legal/returns`, `/legal/shipping`, `/legal/imprint` | Legal drafts | Dutch |
| `/admin` | Operator dashboard (was `/`) | English |
| `/admin/products` | Product table (was `/products`) | English |
| `/admin/orders` | Orders table (was `/orders`) | English |

Old `/products` and `/orders` no longer exist — they redirect nowhere, they 404. No in-app link
pointed at them, so nothing broke.

## Code map

- `src/lib/catalog.ts` — the 6 launch SKUs, prices, delivery estimates, compliance notes.
- `src/lib/cart.tsx` — React context + `localStorage` (`dropai-cart-v1`). SSR renders an empty
  cart, then hydrates from storage; the badge only renders after hydration.
- `src/lib/legal.ts` — legal page content with `[INVULLEN: ...]` placeholders.
- `src/components/ShopShell.tsx` — shop header/footer, trust strip, placeholder product tile.
- `src/components/ProductCard.tsx`, `src/components/LegalPage.tsx`.
- `src/lib/data.ts` — untouched; the console still runs on the seeded 30 products / 180 orders.
- Route files: `index.tsx`, `shop.tsx` + `shop.index.tsx` + `shop.$slug.tsx`, `cart.tsx`,
  `checkout.tsx`, `legal.tsx` + `legal.index.tsx` + five `legal.*.tsx`, `admin.tsx` (layout) +
  `admin.index.tsx` / `admin.products.tsx` / `admin.orders.tsx`.

## Honest-state things in the code (do not "fix" without a real integration)

1. **Checkout is not connected.** No payment provider, no order creation, no e-mail. Submitting
   the form shows an inline message that nothing was sent. There is no success screen by design.
2. **Every supplier cost is unverified.** `costVerified: false` on all 6 SKUs — the costs are
   AliExpress "from" prices seen under a US ship-to address.
3. **Every delivery time is an estimate.** Labelled "(schatting)" / "Geschatte levertijd", never a
   promise. No EU warehouse or NL shipping fee has been confirmed.
4. **Shipping €4.95 is a placeholder** (`SHIPPING_FEE_EUR` in `catalog.ts`), flagged as an estimate
   in the cart and in `/legal/shipping`.
5. **No product photos.** Product tiles are labelled placeholders.
6. **No reviews, ratings, stock counters or countdowns** — deliberately absent.

## Before the shop can take a real order

- Fill every `[INVULLEN: ...]` (company name, address, KvK, BTW, e-mail, phone, return address,
  complaints body) in `src/lib/legal.ts` and `src/components/ShopShell.tsx` footer.
- Replace the shipping fee with a real carrier rate and confirm NL delivery times with a supplier
  account that has a Dutch delivery address.
- Connect a payment provider and only then build the order-confirmation path.
- Have a lawyer/non-lawyer check the five legal drafts (they are shaped on Dutch consumer law but
  are not reviewed).
