# Base402 — Base tag check & x402 v2 Agent API

Ultra-minimal app for Base: verify whether a transaction or wallet counts for Base Build Season, and call a **testnet-only x402 v2** pay-per-request agent API. The UI ships in English, Spanish, Chinese, Japanese, and Russian. The home page verifier accepts a Base wallet or tx hash, with **Check Wallet** and **Send Tagged Tx** shortcuts plus a **What is this?** explainer. The checker uses **Verify Tx**, **Check Wallet**, and **Tagged Tx** tabs. The header **Base Quest** button opens a standalone modal for 16 onchain quests across docs.base.org, including an Onchain Equities & x402 track. The header **Guild Roles** button opens a dedicated modal for Base Mainnet Guild checks and 1-click role actions. Leaderboard, MCP, and the builder quickstart stay behind Arena / How to use links so the homepage stays minimal.

Built by [`satoshinotdead`](https://github.com/satoshinotdead)

Source: [github.com/satoshinotdead/base402](https://github.com/satoshinotdead/base402) · Companion demos: [github.com/satoshinotdead/base-x402-erc8021-demos](https://github.com/satoshinotdead/base-x402-erc8021-demos)

## Testnet only

Paid routes settle **only** on **Base Sepolia** (`eip155:84532`) in **USDC** (`0x036CbD53842c5426634e7929541eC2318f3dCF7e`) at `$0.001` through the public facilitator [`https://x402.org/facilitator`](https://x402.org/facilitator).

This repository never asks for a seed phrase or private key. `PAY_TO` defaults to the demo sink `0x0000000000000000000000000000000000008021` and can be overridden with an environment variable. The **Tagged Transaction** button, Guild Roles actions, and Docs Quests stay disabled until `PAY_TO` is a real receive address and `BUILDER_CODE` is set.

## Quick start

```bash
npm install
npm run build
npm start
```

The server listens on `process.env.PORT || 3000`.

Optional environment variables:

| Variable | Default |
| --- | --- |
| `PORT` | `3000` |
| `PAY_TO` | `0x0000000000000000000000000000000000008021` |
| `BUILDER_CODE` | unset (no attribution fallback) |
| `TAGGED_TX_FEE_ETH` | `0.0001` |
| `GUILD_TX_FEE_ETH` | `0.0001` |
| `GUILD_DEPLOY_FEE_ETH` | `0.001` |
| `DOCS_QUEST_FEE_ETH` | `0.0001` |
| `BASESCAN_API_KEY` | unset (wallet scan uses public fallbacks) |
| `WALLETCONNECT_PROJECT_ID` | unset (WalletConnect stays disabled) |
| `SEPOLIA_ARENA_ADDRESS` | unset (Arena stays in preview) |
| `SEPOLIA_ARENA_FEE_ADDRESS` | unset (app keeps using the existing non-payable arena) |
| `SEPOLIA_ARENA_FEE_ETH` | `0.0001` |
| `SEPOLIA_CHALLENGE_SECRET` | unset (ephemeral HMAC secret) |
| `SEPOLIA_VOUCHER_SIGNER_KEY` | unset (boss voucher returns 503 after payment) |

`BUILDER_CODE` is read from the environment, trimmed, and used only on the server. If it is unset or empty, paid routes still return HTTP 402, and no Builder Code is invented. Never commit a real code.

`PAY_TO` is the x402 receive address. Set it to your own Base address to enable **Tagged Transaction**. The placeholder sink and the zero address keep that flow disabled so funds cannot be sent to a dummy recipient.

`TAGGED_TX_FEE_ETH` is the native ETH amount for the single Tagged Transaction on Base Mainnet. The default is `0.0001`.

`GUILD_TX_FEE_ETH` is the native ETH amount for Guild Roles transaction tasks (Active on Base, Onchain, and Based 10/50/100/1,000 tx & Explorer). The default is `0.0001`.

`GUILD_DEPLOY_FEE_ETH` is the native ETH amount for Guild Roles 1-click contract deploys (Contract Deployed 1 / 5 / 10+). The default is `0.001`.

`DOCS_QUEST_FEE_ETH` is the native ETH amount for each Docs Quest on Base Mainnet. The default is `0.0001`.

`SEPOLIA_ARENA_FEE_ADDRESS` is the optional Base Sepolia address of `Base402SepoliaArenaFee`. Until it is set, Track 1 keeps using `SEPOLIA_ARENA_ADDRESS` exactly as today. After the owner deploys and sets this address, arena actions send the configurable test ETH fee, and selected Track 1 steps also settle test USDC through x402.

`SEPOLIA_ARENA_FEE_ETH` is the native test ETH fee for the fee arena. The default is `0.0001`. It must match the amount baked into the deployed fee contract.

The server fetches a live ETH/USD spot price from Coinbase (`https://api.coinbase.com/v2/prices/ETH-USD/spot`), caches it in memory for 5 minutes, and returns `ethUsdPrice` plus formatted USD equivalents next to each fee. If that price fetch fails, the API returns `null` and the UI shows only the ETH amount.

`BASESCAN_API_KEY` is an optional free Etherscan API v2 key. When it or `ETHERSCAN_API_KEY` is set, `/api/public/wallet` scans up to 100 recent outgoing transactions. Without a key, Sepolia uses Blockscout (including a second page when that stays fast) and Mainnet uses the public Base RPC scanner.

`WALLETCONNECT_PROJECT_ID` enables the WalletConnect QR option in **Connect Wallet**. The browser reads it from `/api/public/wallet-config`. If it is unset, WalletConnect stays disabled and installed browser wallets still work. Never commit a real project ID.

## Free endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Ultra-minimal Base Builder attribution UI |
| `GET` | `/api/v1/health` | Service health |
| `GET` | `/.well-known/x402.json` | Agent discovery manifest |
| `GET` | `/api/public/encode?code=bc_your_code` | Encode a Builder Code with `ox/erc8021` |
| `GET` | `/api/public/inspect?tx=0x…&network=auto\|sepolia\|mainnet` | Decode a live Base transaction, auto-detecting the network when omitted |
| `GET` | `/api/public/wallet?address=0x…&network=auto\|sepolia\|mainnet` | Scan up to 100 recent outgoing transactions for ERC-8021 tags, including a `transactions` list |
| `GET` | `/api/public/tagged-tx` | Tagged Transaction config. Returns `{ enabled: false }` unless `PAY_TO` and `BUILDER_CODE` are safely configured. Includes live `ethUsdPrice` and `feeUsd` when available |
| `GET` | `/api/public/guild-roles` | Guild Roles config and optional Base Mainnet wallet status via `?address=0x…`. Transaction and deploy actions stay disabled unless `PAY_TO` and `BUILDER_CODE` are safely configured |
| `GET` | `/api/public/docs-quests` | Docs Quests catalog and optional Base Mainnet progress via `?address=0x…`. Quest actions stay disabled unless `PAY_TO` and `BUILDER_CODE` are safely configured |
| `GET` | `/api/public/leaderboard` | Cached public Arena / Quest leaderboard from real on-chain activity. Empty when nobody has completed a quest |
| `GET` | `/api/public/equities` | Cached summary of the public Base tokenized stocks catalog |
| `GET` | `/api/og/progress?address=0x…` | Shareable SVG progress card for Arena and Quest completions |
| `GET` `POST` | `/api/mcp` | Non-custodial MCP JSON-RPC endpoint for read-only tools and unsigned transaction preparation |
| `GET` | `/skills/quickstart.md` | Five-minute x402 builder quickstart |
| `GET` | `/api/public/wallet-config` | Public wallet UI config. Returns `{ walletConnectProjectId: string \| null }` |
| `GET` | `/api/public/pulse` | Latest block and gas for Base Sepolia and Base Mainnet |
| `GET` | `/api/sepolia/arena` | Sepolia Arena metadata for Track 1 quests, Track 2 challenges, faucets, and optional contract address |
| `GET` | `/api/sepolia/quests/status?address=0x…` | On-chain Sepolia Arena quest mask and soulbound token ownership, or a `not_deployed` preview |
| `POST` | `/api/v1/assistant` | Free Ask AI helper. Detects the message language, remembers an explicit language switch, and answers Base402 intents from the built-in guide when no free-tier key is set. Quest questions can return a next-quest action that the drawer runs through the official Base Quest transaction flow |

## Paid x402 v2 endpoints

`$0.001` USDC on Base Sepolia. Unpaid requests return `HTTP 402` with a `PAYMENT-REQUIRED` header.

When `BUILDER_CODE` is configured, these routes declare ERC-8021 builder-code attribution for settlement.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/base-pulse` | Live telemetry for Base Mainnet, Base Sepolia, and Base Vibenet |
| `GET` | `/api/v1/erc8021/audit?tx=0x…&network=sepolia\|mainnet` | ERC-8021 compliance and Builder Grant attribution report |
| `POST` | `/api/sepolia/challenges/verify-calldata` | `$0.001` ERC-8021 Schema 0 calldata / txHash audit |
| `POST` | `/api/sepolia/challenges/chain/start` | `$0.001` HMAC multi-code challenge start |
| `POST` | `/api/sepolia/challenges/chain/submit` | `$0.001` HMAC multi-code challenge submit |
| `POST` | `/api/sepolia/challenges/batch-audit/lite` | `$0.001` lite batch Schema 0 audit |
| `POST` | `/api/sepolia/challenges/batch-audit/deep` | `$0.003` deep batch audit |
| `POST` | `/api/sepolia/challenges/boss-voucher` | `$0.002` EIP-712 BossVoucher for the Sepolia Arena |

```bash
curl -i http://localhost:3000/api/v1/base-pulse
```

## Sepolia Arena

The header **Sepolia Arena** modal is a Base Sepolia-only (`eip155:84532`) dual-track activity. Free activity — runs on Base Sepolia testnet with free faucet ETH & USDC, no real funds required. Track 1 is the non-custodial `Base402SepoliaArena` contract: five ERC-8021 quests plus a combined boss badge. Track 2 is the x402 v2 challenge API, settled in testnet USDC. Mainnet Tagged Transaction, Guild Roles, Docs Quests, fees, and `PAY_TO` are unchanged.

Compile and deploy with environment variables only:

```bash
npm run compile:arena
SEPOLIA_DEPLOYER_KEY=0x… SEPOLIA_VOUCHER_SIGNER=0x… node scripts/deploy-sepolia-arena.mjs
```

The existing deployed arena stays non-payable. A separate fee-forwarding contract can be compiled with the same command and deployed only after owner approval:

```bash
PAY_TO=0xYourReceiveAddress SEPOLIA_ARENA_FEE_ETH=0.0001 SEPOLIA_DEPLOYER_KEY=0x… SEPOLIA_VOUCHER_SIGNER=0x… node scripts/deploy-sepolia-arena-fee.mjs
```

Do not set `SEPOLIA_ARENA_FEE_ADDRESS` until that deployment is approved and complete.

Never commit deployer keys, voucher signer keys, or a personal address. Use placeholder Builder Codes such as `bc_yourcode` in docs and snippets.

Faucets: [CDP Faucet](https://portal.cdp.coinbase.com/products/faucet) and [Circle Testnet Faucet](https://faucet.circle.com).

## ERC-8021 Schema 0

A Schema 0 suffix is `codes ∥ codesLength ∥ schemaId ∥ marker`, where the marker is `0x80218021802180218021802180218021`. Encode any valid code with `/api/public/encode?code=bc_your_code`.

## License

MIT

## Deploy with Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/satoshinotdead/base402)

One click: https://vercel.com/new/clone?repository-url=https://github.com/satoshinotdead/base402

The Express app is exported from `server.mjs` and served as a single serverless function (`api/index.mjs`); `vercel.json` rewrites every path to it, so `/`, `/.well-known/x402.json` and all `/api` routes are handled by Express. `npm run build` bundles the WalletConnect browser client into `public/vendor/walletconnect.js` so the page never loads bare npm specifiers.

Set environment variables in Vercel under **Project Settings → Environment Variables**:

- `BUILDER_CODE` — your Builder Code, for example `bc_your_code`
- `PAY_TO` — receive address for x402 settlement and Tagged Transaction
- `TAGGED_TX_FEE_ETH` — optional Tagged Transaction fee, default `0.0001`
- `GUILD_TX_FEE_ETH` — optional Guild Roles transaction fee, default `0.0001`
- `GUILD_DEPLOY_FEE_ETH` — optional Guild Roles contract deploy fee, default `0.001`
- `DOCS_QUEST_FEE_ETH` — optional Docs Quests fee, default `0.0001`
- `SEPOLIA_ARENA_FEE_ADDRESS` — optional fee-forwarding Sepolia arena; leave unset to keep the current arena
- `SEPOLIA_ARENA_FEE_ETH` — optional Sepolia arena test ETH fee, default `0.0001`
- `BASESCAN_API_KEY` — optional Etherscan v2 key for 100-tx wallet history
- `WALLETCONNECT_PROJECT_ID` — optional Reown / WalletConnect project ID for mobile QR connect
- `GEMINI_API_KEY` / `GROQ_API_KEY` / `OPENROUTER_API_KEY` — optional free-tier keys for Ask AI; the built-in guide works with none of them set
- `BASE_SEPOLIA_RPC`, `BASE_MAINNET_RPC` — optional RPC overrides

Do not put a real Builder Code in the repository or the public UI.

## Deploy on Render (backup)

`render.yaml` defines a free Node web service (`npm ci`, then `npm start`, health check `/api/v1/health`). Create a Blueprint from this repo in Render, then replace the `BUILDER_CODE` placeholder `bc_your_code` with your real code in the Render dashboard.

Locally, `npm start` behaves exactly as before (`node server.mjs` listens on `PORT`, default `3000`).
