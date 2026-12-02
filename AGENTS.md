# CartGuard project notes

CartGuard is a standalone, client-side shopping and purchase-protection demo. INR balances, purchase approvals, payment reservations, delivery status, releases and refunds are simulated; no money moves and there is no payment gateway, wallet connection, blockchain, backend or deployment.

## Architecture

- Frontend: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion and Sonner.
- `src/App.tsx` and `src/lib/router.tsx`: route table and lightweight path router.
- `src/pages/`: Dashboard, Smart Shop, Compare, Cart, Approvals, Protected Orders, Tracking, Wallet, Activity and Settings.
- `src/components/`: shared product, layout and UI components. `src/components/ui/` and `src/index.css` define the neumorphic design system and theme tokens.
- `src/components/ThemeProvider.tsx`: fresh visits default to Light Mode; the operating system theme preference does not determine the initial theme. Manually selected Light/Dark preferences are saved under `cartguard:theme` and persist across reloads; the inline bootstrap in `index.html` prevents a theme flash.
- `src/lib/share.ts`: URL-path synchronization for the embedded preview; keep `installShareSync()` wired in `src/main.tsx`.
- `src/store/`: reducer, sample state, provider and browser persistence (`cartguard:v1`).
- `src/logic/`: shopping cart, approvals, budget validation, order lifecycle and demo wallet rules.
- `src/services/payment/`: `PaymentService` and its simulated demo implementation.
- `src/services/assistant/`: deterministic, local shopping recommendations.
- `src/integrations/rialo/`: future integration boundary only. Do not invent endpoints, SDKs, contracts or API behavior.
- `src/data/`: fictional catalog and photo mapping. Product photographs are credited in `src/data/photos.ts`.
- `contracts/`: separate generic Foundry CREATE2 utility; not imported or used by the frontend. `lib/forge-std/` and OpenZeppelin support this Solidity utility.

## Development and verification

Use Bun: `bun install`, `bun run dev`, `bun run check` (lint and TypeScript), and `bun run build`. The Solidity utility can be checked separately with `bun run contracts:build` and `bun run contracts:test` when Foundry is installed.

Do not add real payment, wallet, network or chain behavior to the demo without an explicit product decision. Do not modify `.env` or expose secrets.
