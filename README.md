# Base402 — ERC-8021 Builder Code Inspector & x402 v2 Agent API

Public developer app for Base builders: encode and inspect **ERC-8021** attribution suffixes, and call a **testnet-only x402 v2** pay-per-request agent API.

Built by [`satoshinotdead`](https://github.com/satoshinotdead) · Builder Code `bc_5ex1t71w`

Source: [github.com/satoshinotdead/base402](https://github.com/satoshinotdead/base402) · Companion demos: [github.com/satoshinotdead/base-x402-erc8021-demos](https://github.com/satoshinotdead/base-x402-erc8021-demos)

## Testnet only

Paid routes settle **only** on **Base Sepolia** (`eip155:84532`) in **USDC** (`0x036CbD53842c5426634e7929541eC2318f3dCF7e`) at `$0.001` through the public facilitator [`https://x402.org/facilitator`](https://x402.org/facilitator).

This repository never asks for a seed phrase or private key. `PAY_TO` defaults to the demo sink `0x0000000000000000000000000000000000008021` and can be overridden with an environment variable.

## Quick start

```bash
npm install
npm start
```

The server listens on `process.env.PORT || 3000`.

Optional environment variables:

| Variable | Default |
| --- | --- |
| `PORT` | `3000` |
| `PAY_TO` | `0x0000000000000000000000000000000000008021` |
| `BASE_BUILDER_CODE` | `bc_5ex1t71w` |

## Free endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Minimal Base.eth web UI |
| `GET` | `/api/v1/health` | Service health and ERC-8021 suffix |
| `GET` | `/.well-known/x402.json` | Agent discovery manifest |
| `GET` | `/api/public/encode?code=bc_5ex1t71w` | Encode Builder Code(s) with `ox/erc8021` |
| `GET` | `/api/public/inspect?tx=0x…&network=sepolia\|mainnet` | Decode a live Base transaction |
| `GET` | `/api/public/pulse` | Latest block and gas for Base Sepolia and Base Mainnet |

## Paid x402 v2 endpoints

`$0.001` USDC on Base Sepolia. Unpaid requests return `HTTP 402` with a `PAYMENT-REQUIRED` header.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/base-pulse` | Live telemetry for Base Mainnet, Base Sepolia, and Base Vibenet |
| `GET` | `/api/v1/erc8021/audit?tx=0x…&network=sepolia\|mainnet` | ERC-8021 compliance and Builder Grant attribution report |

```bash
curl -i http://localhost:3000/api/v1/base-pulse
```

## ERC-8021 Schema 0

`bc_5ex1t71w` encodes to the 29-byte suffix:

```text
0x62635f35657831743731770b0080218021802180218021802180218021
```

The suffix is `codes ∥ codesLength ∥ schemaId ∥ marker`, where the marker is `0x80218021802180218021802180218021`.

## License

MIT

## Deploy with Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/satoshinotdead/base402)

One click: https://vercel.com/new/clone?repository-url=https://github.com/satoshinotdead/base402

The Express app is exported from server.mjs and served as a single serverless function (api/index.mjs); vercel.json rewrites every path to it, so /, /.well-known/x402.json and all /api routes are handled by Express. Optional env vars: PAY_TO, BASE_BUILDER_CODE, BASE_SEPOLIA_RPC, BASE_MAINNET_RPC.

## Deploy on Render (backup)

render.yaml defines a free Node web service (npm ci, then npm start, health check /api/v1/health). Create a Blueprint from this repo in Render.

Locally, npm start behaves exactly as before (node server.mjs listens on PORT, default 3000).
