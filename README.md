# prakritiherbs.in — Next.js version

A Next.js 16 (App Router) rebuild of the prakritiherbs.in landing page. It has the same layout, text, images, popups and order flow as the live site.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production
```

## Pages

| URL | What |
| --- | --- |
| `/` | Landing page |
| `/s/:slug`, `/source-:slug` | Same landing page. The slug is saved as the order source. |
| `/privacy`, `/terms`, `/refund`, `/disclaimer`, `/data-deletion` | Policy pages |

## Where things live

- `lib/site.ts`: `BUSINESS` (name, Hindi name, phone, email, GSTIN, site URL), product copy, packs and prices, UPI ID, payee name and QR image
- `public/new-images/payment-qr.jpeg`: the client's payment QR shown in the Pay Online popup
- `components/Logo.tsx`: text logo. Swap it for an <img> when the client sends a logo file.
- `lib/policies.ts`: policy page text
- `lib/jsonld.json`: SEO schema (Organization, Product, FAQ…)
- `components/`: one file per section (Header, ProductSection, OrderModal, DiscountSpin, Footer, ExitIntent, LiveOrderPopup, UpiModal)
- `public/`: all images and favicons, copied from the live site

## Orders & leads

The API routes `/api/orders`, `/api/abandoned-cart` and `/api/discount-spin` append records to `data/*.jsonl`. `data/` is git-ignored.
Set `ORDER_WEBHOOK_URL` in `.env.local` to also POST every record to a webhook, for example a Google Apps Script that writes to a Sheet.
`/api/public/pincode-lookup/:pin` fills in the city and state from the public India Post API.

## Optional analytics

Set `NEXT_PUBLIC_GA_ID=G-XXXXXXX` in `.env.local` to load Google Analytics. Meta Pixel / CAPI and Clarity are not included.
