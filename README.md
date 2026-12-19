# NUVORRA

### The Art of Everyday.

NUVORRA is a premium lifestyle and everyday-essentials e-commerce storefront built as part of the **Quickeee Software Development Intern Engineering Assignment**. It implements a complete five-stage shopping experience — from product discovery and variant selection to coupon validation, simulated payment, and order confirmation — entirely in the browser with no backend required.

> **Note:** Screenshots and the demonstration video are hosted separately on Google Drive and are intentionally excluded from this repository to keep it focused on source code, assets, configuration, and documentation.

---

## Project Links

- **Live Website:** Not yet deployed (configured and ready for Vercel)
- **GitHub Repository:** https://github.com/vedangchikane04/nuvorra
- **Demo Video:** To be added — Google Drive link
- **Screenshots:** To be added — Google Drive folder link

---

## Project Overview

NUVORRA presents a curated collection of 16 everyday lifestyle products across four categories — *Audio & Tech*, *Everyday Carry*, *Desk Essentials*, and *Lifestyle Accessories* — designed around a calm, editorial retail experience for Indian shoppers (INR pricing, Indian phone/PIN validation, UPI, cards, net banking, and conditional Cash on Delivery).

The application guides shoppers through five connected screens:

| Screen | Route | Purpose |
| --- | --- | --- |
| **Product Listing** | `/` | Editorial hero, search, category filters, sorting, and 16-product catalogue with variant selection |
| **Shopping Bag** | `/bag` | Line-item quantity steppers, inline variant switching, wishlist transfer, coupon link, and price summary |
| **Coupons & Offers** | `/coupons` | Manual coupon code validation plus available vs. unavailable offers with unlock reasons |
| **Checkout & Payment** | `/checkout` | Delivery address validation, delivery slot selection, and four simulated payment methods |
| **Order Success** | `/order-success` | Order confirmation receipt with unique mock Order ID, timeline, PDF download, print, and share |

A fallback `*` route renders a styled 404 page with a link back to the storefront.

---

## Features

All features below have been verified directly in the application source code.

1. **Product listing (`/`)**
   - Editorial hero section featuring bespoke photography and direct links to the catalogue and offers.
   - 16 distinct products across 4 categories (*Audio & Tech*, *Everyday Carry*, *Desk Essentials*, *Lifestyle Accessories*) with INR selling price, strikethrough MRP, discount percentage badges, color swatches, and stock metadata.
   - Interactive 3-slide swipeable/arrow-navigable `ProductMediaSlider` on each card (studio view, close-up craftsmanship detail, and at-a-glance specs/variants).

2. **Product search, filtering, and sorting**
   - Live search synchronized between the header search bar (desktop + expandable mobile search) and the catalogue toolbar via URL query parameters (`?category=`, `?q=`, `?sort=`).
   - Searches across product name, brand, category, and description.
   - Category filter pills (*All*, *Audio & Tech*, *Everyday Carry*, *Desk Essentials*, *Lifestyle Accessories*).
   - Sort options via an accessible `CustomSelect` combobox: *Featured*, *Price: Low to High*, *Price: High to Low*, and *Highest Discount*.
   - Active filter chips with individual removal and a *Clear filters* action.

3. **Product variant selection**
   - Accessible `VariantSelector` modal (`Escape` key dismissal, focus/scroll lock, ARIA attributes) launched when adding to bag or editing a variant in the bag.
   - Enforces selection of a valid, in-stock variant before adding.
   - Out-of-stock variants are visibly marked and disabled.
   - Quantities are bounded between `1` and the selected variant's available stock.

4. **Shopping bag and quantity management (`/bag`)**
   - Displays product thumbnail, brand, name, selected variant chip, unit price, line total, and strikethrough MRP.
   - Quantity increment/decrement controls bounded by stock limits, inline **Change variant** action (merges lines automatically if switching to a variant already in the bag), **Move to wishlist**, and **Remove** with an **Undo** toast action.
   - Live unit count badge in the header reflecting total units across all bag lines (not distinct SKU count).

5. **Price breakdown and delivery calculation**
   - Shared `PriceSummary` panel displaying Total MRP, Product discount, Coupon discount, Delivery fee, Total payable, and Total savings.
   - Live free-delivery progress bar showing the exact rupee amount required to unlock complimentary delivery.

6. **Coupon eligibility and validation (`/coupons`)**
   - 6 curated coupons covering flat discounts, percentage discounts with maximum caps, an uncapped percentage discount, tiered minimum order values, and an expired seasonal coupon (`AUTUMN250`).
   - Splits offers into **Available for your bag** (sorted by highest rupee saving, with a *Best offer* badge) and **Unavailable coupons** (showing exact unlock amount or expiry status).
   - Case-insensitive manual code entry, single-active-coupon replacement, one-click code copy, expandable terms & conditions, and redirect to `/bag` on successful application.

7. **Checkout and address validation (`/checkout`)**
   - Toggle between a sample mock saved address (*Aarav Kulkarni, Indiranagar, Bengaluru*) and a custom Indian address form.
   - Full client-side validation for recipient name, 10-digit Indian mobile number (accepts optional `+91` prefix), email address, street address, locality, city, state (25 states/UTs via `CustomSelect`), and 6-digit PIN code.
   - Delivery slot picker with 3 upcoming non-Sunday dates and 3 time windows (*Morning*, *Afternoon*, *Evening*).
   - Automatically focuses the first invalid field on submission.

8. **UPI, card, net banking, and COD mock payment methods**
   - Arrow-key-navigable payment method radio group with duplicate-submission protection and a staged processing modal.
   - **UPI:** Quick-pick apps (*Google Pay*, *PhonePe*, *Paytm*) plus manual UPI ID validation.
   - **Credit / Debit Card:** Saved masked demo cards plus new card form with cardholder name, 4-digit grouped card number formatting, Luhn check, live *Visa* / *Mastercard* / *RuPay* detection, MM/YY expiry check, and 3–4 digit CVV validation. Option to save *only* masked metadata (`brand`, `last4`, `holderName`).
   - **Net Banking:** Popular bank quick picks (*HDFC*, *ICICI*, *SBI*, *Axis*) plus a full 12-bank selector.
   - **Cash on Delivery (COD):** Enabled strictly when the final payable amount is below ₹5,000; automatically disabled and switched to UPI when payable reaches ₹5,000 or more.
   - Simulated decline/retry modal (supports testing with UPI ID `fail@upi` or card CVV `000`) preserving bag, coupon, and address state.

9. **Order success and confirmation (`/order-success`)**
   - Animated confirmation hero displaying unique mock Order ID (`NVR-YYYY-XXXXXX`), copy-to-clipboard action, order timestamp, status timeline, scheduled delivery date/window, shipping address, safe masked payment label, purchased items, and complete price breakdown.
   - Lazy-loaded **PDF receipt download** (`jsPDF` via `src/utils/receiptPdf.js`), **Print** (`@media print` stylesheet), and **Share** (Web Share API with clipboard fallback).
   - Direct navigation without a completed order displays an empty/invalid order state.
   - **Continue shopping** resets bag, coupon, shipping address draft, and delivery slot while preserving wishlist, masked saved cards, and last-used payment preference.

10. **LocalStorage persistence**
    - Persists non-sensitive shopping state (`items`, `appliedCouponCode`, `shippingAddress`, `useSavedAddress`, `preferredPaymentMethod`, `lastUsedPaymentMethod`, masked `savedCards`, `lastOrder`, and `wishlist`) under the `nuvorra-store-v1` key.
    - Re-syncs persisted bag items and wishlist IDs against `src/data/products.js` on hydration so stale entries never cause mismatched prices or out-of-stock quantities.

11. **Wishlist drawer (global)**
    - Slide-over drawer accessible from the header heart icon on every screen, with live count badge.
    - Save/unsave from product cards or the variant selector modal, add saved items directly to the bag via `VariantSelector`, remove individual items, or clear all.

12. **Responsive design, empty states, and error handling**
    - Mobile-first layouts with responsive navigation drawer, expandable mobile search, collapsible mobile order summary on checkout, and sticky summary sidebars on desktop.
    - Purpose-built empty states for search results, shopping bag, checkout guard (empty bag), wishlist drawer, and order success (no completed order).
    - Inline validation messages, subtle loading shimmer while switching category/sort filters, SVG image fallback (`IMAGE_FALLBACK`), toast notifications with dismiss/undo controls, and `prefers-reduced-motion` support.

---

## Technology Stack

Dependencies verified from `package.json`:

| Technology | Version | Role |
| --- | --- | --- |
| **React** | `^19.3.1` | Component-based UI and declarative rendering |
| **React DOM** | `^19.3.1` | Browser DOM mounting |
| **Vite** | `^8.4.3` | Development server, module bundling, and production builds (`@vitejs/plugin-react` `^6.3.1`) |
| **JavaScript (ES Modules)** | — | Application logic (`"type": "module"`) |
| **Tailwind CSS** | `^4.3.5` | Utility-first styling with CSS-first `@theme` design tokens (`@tailwindcss/vite`) |
| **React Router DOM** | `^7.18.8` | Client-side routing (`BrowserRouter`), query-param filters, and route restoration |
| **Zustand** | `^5.1.0` | Lightweight global state management with `persist` middleware backed by `localStorage` |
| **Lucide React** | `^1.94.0` | Consistent, lightweight UI icon library |
| **jsPDF** | `^4.2.1` | Dynamically imported client-side A4 PDF order receipt generation |

---

## Design Direction

NUVORRA uses a calm, editorial aesthetic inspired by modern lifestyle retail — generous whitespace, warm neutral surfaces, hairline stone borders, and restrained accents.

### Color Palette

Exact design tokens defined in [`src/index.css`](src/index.css):

| Token | HEX | Usage |
| --- | --- | --- |
| Ivory (`--color-ivory`) | `#F6F3EC` | Primary page background and selection foreground |
| Surface (`--color-surface`) | `#FFFFFF` | Cards, drawers, modals, and form panels |
| Charcoal (`--color-charcoal`) | `#20221F` | Primary typography, primary buttons, announcement bar |
| Charcoal Soft (`--color-charcoal-soft`) | `#313430` | Button hover states and subtle borders |
| Sage (`--color-sage`) | `#87917D` | Secondary accent and positive cues |
| Sage Dark (`--color-sage-dark`) | `#5C6553` | Discount text, success labels, free-delivery confirmation |
| Sage Tint (`--color-sage-tint`) | `#EEF1EB` | Positive badge and banner backgrounds |
| Bronze (`--color-bronze`) | `#AD805C` | Restrained highlights, focus outlines, active indicators |
| Bronze Dark (`--color-bronze-dark`) | `#8B6342` | Editorial kickers, links, and unlock prompts |
| Bronze Tint (`--color-bronze-tint`) | `#F5ECE4` | Delivery progress and pending-status backgrounds |
| Stone (`--color-stone`) | `#E7E2D8` | Hairline borders and section dividers |
| Stone Light (`--color-stone-light`) | `#EFECE5` | Image backdrops, shimmer skeletons, subtle chip fills |
| Muted (`--color-muted`) | `#66685F` | Secondary descriptions and metadata text |

### Typography & Visual Craft

- **Display Serif:** `Cormorant Garamond` (weights 500, 600, italic 400) for hero titles, page headings, and editorial callouts.
- **UI Sans-Serif:** `Inter` (weights 400, 500, 600) with `tabular-nums` on all prices, badges, and IDs.
- Loaded non-blockingly in `index.html` with `preconnect`, `preload`, and `<noscript>` fallback.
- **Product Photography:** 17 locally stored, optimized WebP assets (~566.8 KB total) with explicit dimensions (`width`/`height`), eager loading above the fold, lazy loading below the fold, and an inline SVG fallback.
- **Accessibility & Motion:** `:focus-visible` bronze outlines, semantic ARIA roles (`dialog`, `alertdialog`, `listbox`, `tablist`, `status`), print stylesheet (`@media print`), and full `prefers-reduced-motion` support.

---

## Architecture

```text
nuvorra/
├── public/
│   ├── images/                  # 17 optimized local WebP assets (16 products + hero)
│   ├── favicon.svg              # Brand monogram favicon
│   └── icons.svg                # Static icon asset
├── src/
│   ├── components/
│   │   ├── CustomSelect.jsx     # Accessible combobox/listbox used for sorting & state picker
│   │   ├── Footer.jsx           # Editorial footer with category links & author attribution
│   │   ├── Header.jsx           # Sticky header, announcement bar, nav, search, wishlist & bag badges
│   │   ├── PriceSummary.jsx     # Shared order summary panel & free-delivery progress bar
│   │   ├── ProductCard.jsx      # Product card + 3-slide swipeable ProductMediaSlider + IMAGE_FALLBACK
│   │   ├── VariantSelector.jsx  # Accessible add/edit variant modal with stock guards
│   │   └── WishlistDrawer.jsx   # Global slide-over wishlist drawer
│   ├── data/
│   │   ├── coupons.js           # 6 coupon definitions & case-insensitive lookup helper
│   │   └── products.js          # 16 products across 4 categories, CATEGORIES, getProductById()
│   ├── pages/
│   │   ├── Bag.jsx              # /bag — Cart management, variant switching, coupon link
│   │   ├── Checkout.jsx         # /checkout — Address form, delivery slot, 4 mock payment methods
│   │   ├── Coupons.jsx          # /coupons — Manual code input & available/unavailable split
│   │   ├── Home.jsx             # / — Editorial hero, toolbar filters/sort/search, product grid
│   │   └── OrderSuccess.jsx     # /order-success — Receipt, timeline, PDF/print/share, reset
│   ├── store/
│   │   └── useStore.js          # Zustand store with localStorage persistence & hydration sync
│   ├── utils/
│   │   ├── pricing.js           # Single source of truth for pricing, coupons, delivery & validators
│   │   └── receiptPdf.js        # Lazy-loaded jsPDF A4 receipt builder
│   ├── App.jsx                  # Route definitions, ScrollToTop, ToastBanner, NotFound, WishlistDrawer
│   ├── index.css                # Tailwind v4 import, @theme tokens, animations, print/motion rules
│   └── main.jsx                 # React root entry point wrapped in BrowserRouter
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vercel.json                  # SPA route rewrite rules for Vercel
└── vite.config.js               # Vite + React + Tailwind v4 plugin configuration
```

### How Key Pieces Fit Together

- **Pages (`src/pages/`):** Each route maps to one stage of the shopping journey (`Home`, `Bag`, `Coupons`, `Checkout`, `OrderSuccess`).
- **Reusable Components (`src/components/`):** Shared UI primitives keep pricing presentation, variant selection, filtering dropdowns, and wishlist interactions consistent across screens.
- **Product Data (`src/data/products.js`):** Defines `CATEGORIES`, 16 `PRODUCTS` (with computed `discountPercent` via `getDiscountPercent()`), and `getProductById()`.
- **Coupon Data (`src/data/coupons.js`):** Defines 6 `COUPONS` (flat, capped percentage, uncapped percentage, and expired) and `findCouponByCode()`.
- **Shared State (`src/store/useStore.js`):** Central Zustand store exposing cart mutations (`addItem`, `updateQuantity`, `changeVariant`, `removeItem`, `restoreItem`, `moveToWishlist`), coupon actions, wishlist actions, masked card management, checkout preferences, `lastOrder`, and transient toast notifications. Also exports `useCartTotals()` to keep every screen derived from the same calculation.
- **Pricing Utilities (`src/utils/pricing.js`):** Centralizes currency formatting, coupon evaluation, cart total calculation, Indian phone/email/PIN/UPI validators, card formatting, Luhn check, card brand detection, expiry/CVV checks, order ID generation, and estimated delivery dates.
- **Routing (`src/main.jsx` & `src/App.jsx`):** Uses `BrowserRouter` with clean routes (`/`, `/bag`, `/coupons`, `/checkout`, `/order-success`, and `*` fallback) plus automatic scroll restoration and hash scrolling (`#catalogue`).

---

## Business Logic

All monetary calculations flow through `calculateTotals()` in [`src/utils/pricing.js`](src/utils/pricing.js).

| Metric / Rule | Formula / Behaviour |
| --- | --- |
| **INR Formatting** | `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })` (e.g., `₹11,499`). |
| **Total MRP** | `sum(item.mrp * item.quantity)` across all bag items. |
| **Merchandise Subtotal** | `sum(item.price * item.quantity)` across all bag items. |
| **Product Discount** | `max(0, totalMrp - merchandiseSubtotal)`. |
| **Coupon Discount** | Applied **strictly to the merchandise subtotal** (never delivery). Checks expiry date and `minOrderValue`. Flat coupons subtract `value`; percentage coupons compute `Math.round(subtotal * value / 100)`, capped at `maxDiscount` when defined. Final discount is clamped to `[0, subtotal]`. |
| **Delivery Fee** | **Free (`₹0`)** when merchandise subtotal is **strictly above ₹999** (`subtotal > 999`). **`₹49`** when subtotal is **₹999 or below** (`subtotal <= 999`). Empty bags show `₹0`. The unlock prompt uses `(999 + 1) - subtotal` so adding the quoted amount genuinely crosses above ₹999. |
| **Final Payable Amount** | `max(0, merchandiseSubtotal - couponDiscount) + deliveryFee`. |
| **Total Savings** | `productDiscount + couponDiscount`. |
| **COD Eligibility** | Available **strictly when final payable amount `< ₹5,000`**. Automatically disabled at `₹5,000` or above. |

### Configured Coupons

| Code | Type | Discount | Max Cap | Min Order | Expiry |
| --- | --- | --- | --- | --- | --- |
| `WELCOME15` | Percentage | 15% off | ₹450 | ₹999 | 31 Mar 2027 |
| `NUVORRA200` | Flat | ₹200 off | — | ₹1,499 | 30 Jun 2027 |
| `EVERYDAY10` | Percentage | 10% off | ₹600 | ₹1,999 | 31 May 2027 |
| `CURATED500` | Flat | ₹500 off | — | ₹4,500 | 30 Apr 2027 |
| `ATELIER12` | Percentage | 12% off | No cap | ₹6,000 | 28 Feb 2027 |
| `AUTUMN250` | Flat | ₹250 off | — | ₹1,200 | 31 Oct 2026 *(Expired)* |

---

## Mock Payment Disclaimer

- This application is a **frontend-only engineering assignment**.
- **No backend server, payment gateway, or database** is connected.
- All payment flows (UPI, Card, Net Banking, and Cash on Delivery) and order confirmations are **simulated client-side**.
- **No real financial transaction ever occurs.**
- **Sensitive payment data is never persisted:** Full card numbers, expiry dates, CVVs, and manual UPI IDs exist only in ephemeral React state inside `Checkout.jsx` and are cleared on submission and unmount. Only non-sensitive masked metadata (`brand`, `last4`, `holderName`) is stored when saving a card, enforced by both Zustand `partialize()` and hydration sanitization inside `merge()`.

**QA Helpers (for testing payment states):**
- Luhn-valid sample card numbers: Visa `4111 1111 1111 1111`, Mastercard `5555 5555 5555 4444`, RuPay `6070 0000 0000 0002`.
- Simulated decline trigger: Enter UPI ID `fail@upi` or card CVV `000` to verify the decline & retry flow.

---

## Local Setup

```bash
git clone https://github.com/vedangchikane04/nuvorra.git
cd nuvorra
npm install
npm run dev
```

Vite will start the local development server and print the URL in your terminal (by default `http://localhost:5173`).

---

## Production Build

```bash
npm run build
npm run preview
```

- `npm run build` bundles the application into the `dist/` directory.
- `npm run preview` serves the compiled `dist/` bundle locally so you can verify production assets, routing, and receipt downloads before deploying.

---

## Deployment

The project is pre-configured for **Vercel**:

1. Import the `vedangchikane04/nuvorra` GitHub repository into Vercel.
2. Confirm the framework preset is **Vite** (select it manually if not auto-detected).
3. Set the build command to `npm run build`.
4. Set the output directory to `dist`.
5. Click **Deploy**.

`vercel.json` is already included at the repository root with a catch-all rewrite to `/index.html` so direct browser refreshes on client-side routes (`/bag`, `/coupons`, `/checkout`, `/order-success`) work without 404 errors.

---

## Assignment Context

NUVORRA was built for the **Quickeee Software Development Intern Engineering Assignment**, which required designing and implementing a responsive, frontend-only e-commerce shopping experience covering product discovery, shopping bag management, coupon validation, checkout with mocked payment methods, and order confirmation.

---

## Future Improvements

Possible enhancements not currently implemented in this codebase:

- Dedicated `/product/:id` product detail pages with deep linking.
- Automated unit tests (pricing & coupon edge cases) and Playwright end-to-end tests covering the full checkout flow.
- Backend API integration for live inventory, authentication, and server-side order persistence.
- Advanced discovery filters (price range slider, in-stock-only toggle, multi-category selection).
- Further accessibility audits (automated axe checks and focus trapping refinements inside modal dialogs).

---

## Author

**Vedang Chikane**

- **Portfolio:** https://vedangchikane.netlify.app
- **GitHub:** https://github.com/vedangchikane04
- **LinkedIn:** https://linkedin.com/in/vedang-chikane
