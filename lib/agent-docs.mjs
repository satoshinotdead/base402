import { GITHUB_REPO, NETWORK, PRICE } from "./config.mjs";
import { DOCS_QUESTS } from "./docs-quests.mjs";
import {
  ARENA_QUEST_USDC_PRICE,
  FAUCETS,
  SEPOLIA_CHAIN_ID,
  SEPOLIA_NETWORK,
  SEPOLIA_USDC,
  TRACK1_QUESTS,
  TRACK2_CHALLENGES,
  USDC_PAID_ARENA_QUESTS,
  readArenaAddress,
  usingFeeArena,
} from "./sepolia-arena.mjs";
import { GUILD_ROLE_CATALOG, X402SCAN_URL } from "./proof.mjs";

const SECRET_PATTERNS = [
  /BUILDER_CODE\s*[:=]\s*['"]?[a-z0-9_]{1,32}/i,
  /WALLETCONNECT_PROJECT_ID\s*[:=]\s*['"]?[A-Za-z0-9]{8,}/i,
  /SEPOLIA_VOUCHER_SIGNER_KEY/i,
  /SEPOLIA_DEPLOYER_KEY/i,
  /BEGIN (?:RSA |EC )?PRIVATE KEY/i,
];

function originBase(origin) {
  return String(origin || "").replace(/\/$/, "") || "http://localhost:3000";
}

function arenaContractLine(address) {
  if (!address) {
    return "The Base Sepolia arena contract address is read from server config `SEPOLIA_ARENA_ADDRESS`. Until that public testnet address is configured, Track 1 stays in preview.";
  }
  return `Deployed \`Base402SepoliaArena\` on Base Sepolia: \`${address}\` · ${`https://sepolia.basescan.org/address/${address}`}`;
}

export function assertPublicAgentDoc(label, text) {
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(text)) {
      throw new Error(`${label} failed public-doc secret scan`);
    }
  }
  if (/"payTo"\s*:/.test(text) || /\bPAY_TO\b/.test(text)) {
    throw new Error(`${label} must not expose PAY_TO`);
  }
}

export function renderLlmsTxt(origin) {
  const base = originBase(origin);
  const address = readArenaAddress();
  const text = `# Base402

> Base402 is a Base Builder attribution verifier and a testnet-only x402 v2 agent API. It checks ERC-8021 suffixes on Base Mainnet and Base Sepolia, runs 12 Base Mainnet Docs Quests, checks Guild Roles, and hosts the Base Sepolia Arena with EIP-5792 batching plus a sequential EOA fallback.

Base URL: ${base}/

Base402 never asks for a seed phrase, private key, token approval, or eth_sign. Paid routes settle only on Base Sepolia (\`${SEPOLIA_NETWORK}\`, chain id ${SEPOLIA_CHAIN_ID}) in test USDC \`${SEPOLIA_USDC}\`. Default paid price is ${PRICE}. Unpaid paid-route requests return HTTP 402 with a \`PAYMENT-REQUIRED\` header.

### Product surfaces

- Base Mainnet Quests: ${DOCS_QUESTS.length} onchain quests across docs.base.org
- Guild Roles: ${GUILD_ROLE_CATALOG} Base Mainnet Guild checks and optional 1-click role actions
- Base Sepolia Arena: Track 1 on-chain ERC-8021 quests and Track 2 x402 v2 challenges
- Smart Wallet path: EIP-5792 \`wallet_sendCalls\` batch
- Standard EOA path: sequential \`eth_sendTransaction\` fallback when batching is unsupported

### Arena contract

${arenaContractLine(address)}

Public testnet USDC: \`${SEPOLIA_USDC}\`

## Agent onboarding

- [Sepolia Arena skill](${base}/skills/arena.md): Copy-pasteable 1-prompt skill for Claude Code, Cursor, Codex, or OpenClaw
- [x402 discovery manifest](${base}/.well-known/x402.json): Machine-readable x402 v2 resource list
- [x402scan](${X402SCAN_URL}): Public x402 explorer

## Public API

- [Health](${base}/api/v1/health): Service health
- [Pulse](${base}/api/public/pulse): Latest Base Sepolia and Base Mainnet block and gas
- [Proof snapshot](${base}/api/public/proof): Cached module readiness and live chain metrics
- [Arena metadata](${base}/api/sepolia/arena): Track 1 quests, Track 2 challenges, faucets, optional contract address
- [Arena quest status](${base}/api/sepolia/quests/status?address=0xYourAddress): On-chain quest mask for a Base Sepolia wallet
- [Encode Builder Code](${base}/api/public/encode?code=bc_yourcode): ERC-8021 Schema 0 suffix
- [Inspect transaction](${base}/api/public/inspect?tx=0x…&network=auto): Free ERC-8021 decode

## Paid x402 v2 challenges

Unpaid requests return HTTP 402. Retry with a \`PAYMENT-SIGNATURE\` header after signing the exact payment.

- [Calldata audit](${base}/api/sepolia/challenges/verify-calldata): POST $0.001 · body \`{ "calldata": "0x…" }\` or \`{ "txHash": "0x…" }\`
- [HMAC chain start](${base}/api/sepolia/challenges/chain/start): POST $0.001 · body \`{}\`
- [HMAC chain submit](${base}/api/sepolia/challenges/chain/submit): POST $0.001 · body \`{ "challengeToken": "…", "suffix": "0x…" }\`
- [Lite batch audit](${base}/api/sepolia/challenges/batch-audit/lite): POST $0.001 · body \`{ "items": [{ "calldata": "0x…" }] }\`
- [Deep batch audit](${base}/api/sepolia/challenges/batch-audit/deep): POST $0.003 · same items array, max 12
- [Boss voucher](${base}/api/sepolia/challenges/boss-voucher): POST $0.002 · JSON fields builderAddress and builderCode (placeholder \`bc_yourcode\`)
${
  usingFeeArena()
    ? USDC_PAID_ARENA_QUESTS.map(
        (questId) =>
          `- [Unlock ${questId}](${base}/api/sepolia/quests/${questId}): POST ${ARENA_QUEST_USDC_PRICE} test USDC when the fee arena is configured`,
      ).join("\n")
    : "- Fee-arena Track 1 unlocks stay off until `SEPOLIA_ARENA_FEE_ADDRESS` is configured. The current arena remains the non-payable contract."
}

## Source

- [Base402 GitHub](${GITHUB_REPO}): Application source
`;
  assertPublicAgentDoc("llms.txt", text);
  return text;
}

function challengeBlock(challenge) {
  const extra = [];
  if (challenge.submitPath) extra.push(`submit \`${challenge.submitPath}\``);
  if (challenge.deepPath) extra.push(`deep \`${challenge.deepPath}\` at ${challenge.deepPrice}`);
  const suffix = extra.length ? ` (${extra.join("; ")})` : "";
  return `- **${challenge.title}** · \`${challenge.method} ${challenge.path}\` · ${challenge.price}${suffix}: ${challenge.summary}`;
}

export function renderArenaSkill(origin) {
  const base = originBase(origin);
  const address = readArenaAddress();
  const contract = address || "0xYourSepoliaArenaAddress";
  const faucetLines = FAUCETS.map((faucet) => `- ${faucet.name}: ${faucet.url}`).join("\n");
  const questLines = TRACK1_QUESTS.map(
    (quest) => `- **${quest.title}** · \`${quest.method}\`: ${quest.summary}`,
  ).join("\n");
  const challengeLines = TRACK2_CHALLENGES.map(challengeBlock).join("\n");

  const text = `# Base402 Sepolia Arena skill

Connect an AI agent to Base402's Base Sepolia Arena in one prompt. This document is a protocol guide. It is not a live transaction log.

Copy everything below into Claude Code, Cursor, Codex, or OpenClaw.

## Goal

Use the public Base402 origin \`${base}\` to:

1. Read arena metadata
2. Complete Track 1 on-chain ERC-8021 quests on Base Sepolia
3. Pay Track 2 x402 v2 challenges with test USDC
4. Prefer EIP-5792 \`wallet_sendCalls\` for the atomic batch quest, and fall back to sequential \`eth_sendTransaction\` on a standard EOA

Never ask the user for a seed phrase or private key. Never invent a Builder Code. Use the placeholder \`bc_yourcode\` unless the user supplies their own code matching \`^[a-z0-9_]{1,32}$\`.

## Network

- Network: Base Sepolia
- CAIP-2: \`${SEPOLIA_NETWORK}\`
- Chain id: \`${SEPOLIA_CHAIN_ID}\` (\`0x14a34\`)
- RPC: \`https://sepolia.base.org\`
- Explorer: \`https://sepolia.basescan.org\`
- Test USDC: \`${SEPOLIA_USDC}\` (6 decimals)
- Arena contract \`Base402SepoliaArena\`: \`${contract}\`
- Contract status: ${address ? "deployed" : "preview until SEPOLIA_ARENA_ADDRESS is configured"}
- Facilitator: \`https://x402.org/facilitator\`
- Settlement: x402 v2 \`exact\` scheme, default ${PRICE} unless a challenge lists another price
- Paid network lock: \`${NETWORK}\`

## Faucets

${faucetLines}

## Discovery

\`\`\`bash
curl -s ${base}/llms.txt
curl -s ${base}/skills/arena.md
curl -s ${base}/.well-known/x402.json
curl -s ${base}/api/v1/health
curl -s ${base}/api/public/proof
curl -s ${base}/api/sepolia/arena
curl -s "${base}/api/sepolia/quests/status?address=0xYourAddress"
curl -s "${base}/api/public/encode?code=bc_yourcode"
\`\`\`

\`GET ${base}/api/sepolia/arena\` returns:

- \`ok\`, \`network\`, \`chainId\`, \`usdc\`, \`explorer\`
- \`contract.name\`, \`contract.address\`, \`contract.deployed\`, \`contract.status\` (\`deployed\` or \`not_deployed\`)
- \`tracks.track1.quests[]\` with \`id\`, \`method\`, \`action\`, \`summary\`
- \`tracks.track2.challenges[]\` with \`id\`, \`method\`, \`path\`, \`price\`, \`summary\`
- \`faucets[]\`, \`statusUrl\`

\`GET ${base}/api/sepolia/quests/actions?code=bc_yourcode\` returns ready-to-send calldata for Track 1, including the atomic batch \`calls\` and \`dataSuffix\`. If the arena is not configured, \`to\` is null and the UI stays in preview.

\`GET ${base}/api/sepolia/quests/status?address=0x…\` returns \`status\`, \`quests.mask\`, \`quests.completedCount\`, \`builderPass\`, \`bossBadge\`, \`ethBalance\`, \`usdcBalance\`, and \`smartAccount\`.

## Track 1 — on-chain ERC-8021 quests

Each call must include a valid ERC-8021 Schema 0 suffix. Encode one with \`GET /api/public/encode?code=bc_yourcode\`.

${questLines}

Boss badge: \`claimBossBadge(string builderCode, uint256 nonce, uint256 deadline, bytes signature)\` after a paid BossVoucher.

### Smart Wallet vs Standard EOA

Atomic batch quest (\`stepBatchA()\` + \`stepBatchB()\`):

1. Smart Wallet / EIP-5792: send one \`wallet_sendCalls\` request with \`version: "2.0.0"\`, \`chainId: "0x14a34"\`, \`atomicRequired: true\`, both calls, and \`capabilities.dataSuffix\`.
2. Standard EOA fallback: if the wallet returns an unsupported-method error, send sequential \`eth_sendTransaction\` calls, wait for each receipt, then continue. Do not fall back when the user rejects the request.

Sponsored call quest needs a Smart Account / Paymaster so \`msg.sender != tx.origin\`. A plain EOA cannot complete that quest.

${
  usingFeeArena()
    ? `When the fee arena is configured, selected Track 1 steps also require a ${ARENA_QUEST_USDC_PRICE} test USDC unlock via \`POST /api/sepolia/quests/{questId}\` for: ${USDC_PAID_ARENA_QUESTS.join(", ")}.`
    : "The current arena stays non-payable. Optional fee-arena USDC unlocks activate only after `SEPOLIA_ARENA_FEE_ADDRESS` is configured."
}

## Track 2 — x402 v2 challenges

${challengeLines}

### Payment cycle

1. \`POST\` the challenge path with JSON and no payment header.
2. Expect \`HTTP 402 Payment Required\` and a base64 \`PAYMENT-REQUIRED\` header describing \`exact\` USDC on \`${SEPOLIA_NETWORK}\`.
3. Wallet signs the payment (EIP-712). For the batch quest, execution is \`wallet_sendCalls\` or sequential \`eth_sendTransaction\`.
4. Retry the same \`POST\` with \`PAYMENT-SIGNATURE\`.
5. Expect \`HTTP 200 OK\` and a JSON body with \`ok: true\` and \`paidVia: "x402"\`.

\`\`\`bash
# 1) unpaid request
curl -i -X POST ${base}/api/sepolia/challenges/verify-calldata \\
  -H "content-type: application/json" \\
  -d '{"calldata":"0x"}'

# 2) after the wallet signs, retry with PAYMENT-SIGNATURE
curl -i -X POST ${base}/api/sepolia/challenges/verify-calldata \\
  -H "content-type: application/json" \\
  -H "PAYMENT-SIGNATURE: <signed-payload>" \\
  -d '{"calldata":"0x…erc8021 suffix…"}'
\`\`\`

### Request and response schemas

**verify-calldata** request: \`{ "calldata": "0x…" }\` or \`{ "txHash": "0x…" }\`

Response: \`ok\`, \`paidVia\`, \`challenge: "verify-calldata"\`, \`network\`, \`chainId\`, \`source\`, \`txHash\`, \`receipt\`, \`audit\` (\`markerPresent\`, \`schemaId\`, \`codesLength\`, \`decodedCodes\`, \`validSchema0\`, \`multiCode\`), \`suffix\`, \`receiptInstructions[]\`.

**chain/start** request: \`{}\`

Response: \`ok\`, \`challenge: "hmac-chain"\`, \`ttlSeconds: 600\`, \`expiresAt\`, \`puzzle: [codeA, codeB]\`, \`challengeToken\`, \`instructions[]\`, \`encodeHint\`.

**chain/submit** request: \`{ "challengeToken": "…", "suffix": "0x…" }\` or \`calldata\`

Response: \`ok\`, \`verified: true\`, \`codes[]\`, \`chainReceipt\`, \`receipt\`.

**batch-audit/lite** and **batch-audit/deep** request: \`{ "items": [ { "calldata": "0x…" } | { "txHash": "0x…" } ] }\` with 1–12 items.

Lite response: \`ok\`, \`challenge: "batch-audit-lite"\`, \`itemCount\`, \`allSchema0\`, \`items[]\`.

Deep response adds \`deep.multiCodeCount\`, \`deep.sameBlockPair\`, \`deep.uniqueBuilders\`, \`deep.notes[]\`. Calldata-only items cannot prove same-block execution.

**boss-voucher** request JSON fields: builderAddress (\`0x…\`) and builderCode (placeholder \`bc_yourcode\`).

Response: \`ok\`, \`challenge: "boss-voucher"\`, \`verifyingContract\`, \`voucherSigner\`, voucher fields builder / builderCode / nonce / deadline / signature, and \`claim.method\`.

If the voucher signer or arena address is unset, this route returns 503 after payment requirements are configured on the server.

## One-prompt agent checklist

1. Fetch \`${base}/skills/arena.md\` and \`${base}/api/sepolia/arena\`.
2. Confirm Base Sepolia chain id 84532 and test USDC \`${SEPOLIA_USDC}\`.
3. Read the public arena contract from metadata. Do not hardcode a private wallet.
4. For Track 1, attach an ERC-8021 suffix and use EIP-5792 when available.
5. For Track 2, handle HTTP 402, sign, retry, and confirm HTTP 200.
6. Report only real responses from the API or chain. Do not invent volume or user counts.
`;
  assertPublicAgentDoc("skills/arena.md", text);
  return text;
}
