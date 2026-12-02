# CartGuard

CartGuard is a client-side shopping and purchase-protection prototype. It demonstrates assistant-led product discovery, explicit purchase approval with budget checks, simulated payment reservation, order tracking, delivery release and refunds.

## Features

- Smart Shop with search, categories, budget filters and sorting, plus a local shopping assistant
- Demo Buyer/Seller modes with a local seller profile, seller dashboard and editable marketplace listings
- Seller-added demo products appear in Smart Shop and use the existing compare, cart, approval and simulated order flow
- Product details, side-by-side comparison, product gallery and shopping cart
- Purchase approvals with spending-limit and available-balance checks
- Demo payment reservation followed by simulated release on delivery or refund on cancellation/failure
- Order tracking, demo wallet, activity history and settings
- Fresh visits use Light Mode; the operating system theme preference does not determine the initial theme
- Manually selected Light/Dark preferences are saved in the browser and persist across reloads
- Responsive premium neumorphic interface with reduced-motion support
- Cart, orders, settings, seller profile, marketplace listings and related demo state persisted in browser localStorage

## Demo-mode limitations

All prices and balances are illustrative INR values. Payment reservation, release, refunds and delivery updates are simulated locally; no real funds move. The app does not connect to a payment gateway, wallet, blockchain, backend or delivery provider. Data stays in the current browser profile and is not synchronized. Rialo is an unimplemented future integration boundary; no Rialo endpoint, SDK or contract is configured.

The marketplace is also a local-only demo: seller mode is not authentication, listings are not real offers, and uploaded listing images are resized and stored in the current browser. Seller-added products are marked as demo marketplace listings; the original seeded catalog remains intact.

The separate `contracts/` directory contains generic Foundry CREATE2 utilities. These contracts are not used by the shopping app and are not deployed by it.

## Tech stack

React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, lucide-react and Sonner.

## Development

Prerequisites: [Bun](https://bun.sh).

```bash
bun install
bun run dev        # start the development server
bun run check      # lint and typecheck
bun run build      # production build
```

Foundry is only needed for the standalone Solidity utilities:

```bash
bun run contracts:build
bun run contracts:test
```

## Product photos

Product photos in `public/products` are from [Pexels](https://www.pexels.com) and used under the Pexels License. Each file's source page is listed in `src/data/photos.ts`. The photos show real devices, while the products in the catalog are fictional.
