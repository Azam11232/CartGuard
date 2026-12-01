# CartGuard

> Built with Arc Studio - money-powered apps in minutes

This is the **project memory** - what Arc Studio remembers about building this app. It helps future agents (or humans) understand and extend the project.

---

## What This App Does

CartGuard is a standalone, demo-mode shopping and purchase-protection prototype: assistant-led product discovery, explicit purchase approval with budget checks, simulated payment reservation, order tracking, delivery release and refunds. All money is simulated (INR). No blockchain, wallet connection or contract is used, and nothing is deployed to Arc.

## Tech Stack

- Frontend: React 18, Vite, TypeScript, Tailwind CSS
- Web3: wagmi v2, viem v2, ConnectKit
- Contracts: Solidity 0.8.28 + Foundry. Sources in `contracts/`, unit tests in `contracts/test/*.t.sol`. Build with `bun run contracts:build` (`forge build`), test with `bun run contracts:test` (`forge test`).
- Wallet: injected (MetaMask, etc.)
- Chain: Arc Testnet (Chain ID: 5042002, imported from `viem/chains`)
- Token: USDC (6 decimals) (Address: 0x3600000000000000000000000000000000000000, Chain: Arc Testnet)
- Toasts: Sonner

## Key Files

- `src/App.tsx` - Route table (custom path router in `src/lib/router.tsx`)
- `src/pages/` - One file per screen
- `src/components/` - UI (`ui/` = neumorphic primitives, `layout/` = shell and nav)
- `src/store/` - `reducer.ts` (all state transitions), `seed.ts` (sample data), `AppStore.tsx` (provider, async payment actions, persistence)
- `src/logic/` - Pure rules: cart, approvals and budget validation, order lifecycle, wallet math
- `src/services/payment/` - `PaymentService` interface and `DemoPaymentService`. Swap the implementation in `index.ts`
- `src/services/assistant/` - Deterministic local recommendation engine behind a `ShoppingAssistant` interface
- `src/integrations/rialo/` - Empty boundary for a future Rialo integration. No endpoints invented
- `src/data/products.ts` - Demo catalog and merchants
- Design tokens: `tailwind.config.js` (single source for colours, radii, shadows) + `.neu-*` classes in `src/index.css`. Premium Tactile Neumorphism: page #EDF2F8, surface #F5F8FC, well #E6ECF4, navy sidebar #15233C. Restart the dev server after editing the Tailwind config.
- Motion: `src/components/ui/motion.tsx` (page transition, stagger, count-up, progress). `MotionConfig reducedMotion="user"` in `App.tsx`
- Product photos: `public/products/*.jpg`, mapped in `src/data/photos.ts`; `ProductImage` falls back to the SVG illustration if a file fails
- Persistence: localStorage key `cartguard:v1`

## Share links

- Starter apps already ship `getShareBase`, `buildShareLink` and `installShareSync` in `src/lib/share.ts`; import them instead of rewriting them.
- Keep shareable state in the URL path or query, not in the `#fragment`.
- Never put a secret (private key, claim secret, seed phrase, session token, API key) in the URL path or query, encoded or not: every in-app path and query is mirrored to the visitor's studio.arc.io address bar and browser history and reaches servers. A bearer claim secret goes only in the `#fragment` appended to the share link (`` `${await buildShareLink('/claim')}#${secret}` ``) and is read from `location.hash` on load. A link to the app's own share URL shown inside the app must be copy-only or open in a new tab with `target="_blank" rel="noopener noreferrer"`.
- Build every link a user copies or sends with `buildShareLink()` from `src/lib/share.ts`.
- Keep the `installShareSync()` call in `src/main.tsx` when editing it; it keeps the Studio address bar in step with in-app navigation.
- Navigate inside the app with relative links.

## To Run

```bash
bun install
bun run dev
```
