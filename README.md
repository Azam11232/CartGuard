# CartGuard

An AI-assisted shopping demo that helps you find products within your budget, approve every purchase explicitly, and keep your payment protected until delivery is confirmed. Everything runs in demo mode: no real money, payment gateway, wallet or blockchain is involved.

Built with [Arc Studio](https://studio.arc.io)

## Features

- Smart Shop with search, categories, budget filters, sorting and a shopping assistant that recommends products and explains why
- Product details, side-by-side comparison and a shopping cart
- Purchase approvals with spending-limit and budget checks
- Simulated payment protection: reserved until delivery, then released or refunded
- Order tracking with a timeline and simulation controls
- Demo wallet, activity history with filters, and settings
- Real product photography, premium tactile neumorphic interface and subtle motion (respects reduced-motion settings)
- Active-filter chips, animated dropdowns, product gallery views, confirmation dialogs and contextual order guidance
- All data is saved in your browser

## Tech stack

React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, lucide-react, sonner.

## Development

Prerequisites: [Bun](https://bun.sh).

```bash
bun install
bun run dev        # start the dev server on port 5173
bun run check      # lint and typecheck
```

### Environment variables

None.

## Image credits

Product photos in `public/products` are from [Pexels](https://www.pexels.com) and used under the Pexels License. Each file's source page is listed in `src/data/photos.ts`. The photos show real devices, so a brand mark may be visible on some of them; the products in the catalog are fictional.
