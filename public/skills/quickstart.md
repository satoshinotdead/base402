# Build on Base402 — 5-minute x402 builder quickstart

Base402 is an open Base primitive for agentic markets: verify builder attribution, read quest and Arena progress, and prepare unsigned transactions that users sign in their own wallets.

This guide uses placeholders only. Never paste a real Builder Code, receive address, WalletConnect project ID, private key, or seed phrase into a repo, prompt, or public UI.

## 1. Discover the service

```bash
curl -s "$ORIGIN/.well-known/x402.json"
curl -s "$ORIGIN/api/v1/health"
curl -s "$ORIGIN/api/mcp"
```

Paid routes settle on Base Sepolia with x402 v2. Unpaid calls return HTTP 402.

## 2. Connect an MCP client

Point Claude, Cursor, ChatGPT, or Codex at:

```text
$ORIGIN/api/mcp
```

The server speaks JSON-RPC MCP (`initialize`, `tools/list`, `tools/call`).

Read-only tools:

- `get_quests`
- `get_guild_roles`
- `get_arena_status`
- `get_leaderboard`

Unsigned preparation tools:

- `prepare_quest_tx`
- `prepare_arena_step`

Example:

```bash
curl -s "$ORIGIN/api/mcp" \
  -H "content-type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## 3. Call a paid x402 route

```bash
curl -i "$ORIGIN/api/v1/base-pulse"
```

Attach a `PAYMENT-SIGNATURE` from your own x402 client after the 402 challenge. Settlement stays on Base Sepolia test USDC.

## 4. Prepare a user transaction

```bash
curl -s "$ORIGIN/api/mcp" \
  -H "content-type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"prepare_arena_step","arguments":{"step":"attribution-check-in","code":"bc_yourcode"}}}'
```

The response is unsigned. The user reviews and signs it in their wallet. Base402 never stores keys and never signs user funds.

## 5. Share progress

```text
$ORIGIN/share/progress?address=0xYourAddress
$ORIGIN/api/og/progress?address=0xYourAddress
```

Leaderboard rows come from real on-chain Arena activity. Empty boards stay empty.

## Safety

- Non-custodial: no private keys, no server-side signing of user funds
- Do not hardcode Builder Codes, ERC-8021 suffixes, `PAY_TO`, or WalletConnect project IDs
- Mainnet fees and receive-address logic stay under the app operator’s environment, not in client code
