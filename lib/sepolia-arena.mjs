import { createPublicClient, http, parseAbi } from "viem";
import { baseSepolia } from "viem/chains";
import { ADDRESS_PATTERN, CHAINS } from "./config.mjs";

export const SEPOLIA_CHAIN_ID = 84532;
export const SEPOLIA_NETWORK = "eip155:84532";
export const SEPOLIA_USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
export const SEPOLIA_RPC = CHAINS.sepolia.rpc || "https://sepolia.base.org";

export const ARENA_ABI = parseAbi([
  "function completedMask(address builder) view returns (uint8)",
  "function completedQuestCount(address builder) view returns (uint256)",
  "function builderPassId(address builder) view returns (uint256)",
  "function bossBadgeId(address builder) view returns (uint256)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function voucherSigner() view returns (address)",
  "function claimAttributionCheckIn()",
  "function recordCoBuild(bytes32 projectId)",
  "function stepBatchA()",
  "function stepBatchB()",
  "function recordSponsoredCall()",
  "function mintBuilderPass() returns (uint256)",
  "function claimBossBadge(string builderCode, uint256 nonce, uint256 deadline, bytes signature) returns (uint256)",
]);

export const FAUCETS = [
  {
    id: "cdp",
    name: "CDP Faucet",
    url: "https://portal.cdp.coinbase.com/products/faucet",
    assets: ["ETH", "USDC"],
    network: "Base Sepolia",
  },
  {
    id: "circle",
    name: "Circle Testnet Faucet",
    url: "https://faucet.circle.com",
    assets: ["USDC"],
    network: "Base Sepolia",
  },
];

export const TRACK1_QUESTS = [
  {
    id: "attribution-check-in",
    bit: 0,
    title: "Attribution Check-In",
    method: "claimAttributionCheckIn()",
    summary: "Call the arena with a valid ERC-8021 Schema 0 suffix parsed on-chain from msg.data.",
  },
  {
    id: "co-build",
    bit: 1,
    title: "Multi-Code Co-Build",
    method: "recordCoBuild(bytes32 projectId)",
    summary: "Submit at least two comma-separated Builder Codes in one Schema 0 suffix.",
  },
  {
    id: "atomic-batch",
    bit: 2,
    title: "EIP-5792 Atomic Batch",
    method: "stepBatchA() + stepBatchB()",
    summary: "Send both batch steps in one wallet_sendCalls request with capabilities.dataSuffix, same block.",
  },
  {
    id: "sponsored-call",
    bit: 3,
    title: "Sponsored Smart Account Call",
    method: "recordSponsoredCall()",
    summary: "Execute through a Smart Account / Paymaster so msg.sender != tx.origin, with a valid suffix.",
  },
  {
    id: "builder-pass",
    bit: null,
    title: "Soulbound Builder Pass",
    method: "mintBuilderPass()",
    summary: "After any two quests, mint a non-transferable ERC-721 that stores your Builder Code and quest mask.",
  },
];

export const TRACK2_CHALLENGES = [
  {
    id: "verify-calldata",
    method: "POST",
    path: "/api/sepolia/challenges/verify-calldata",
    price: "$0.001",
    title: "Calldata Audit",
    summary: "Decode submitted calldata or a Base Sepolia txHash for ERC-8021 Schema 0 and return receipt instructions.",
  },
  {
    id: "hmac-chain",
    method: "POST",
    path: "/api/sepolia/challenges/chain/start",
    submitPath: "/api/sepolia/challenges/chain/submit",
    price: "$0.001",
    title: "HMAC Multi-Code Chain",
    summary: "Start a 10-minute HMAC challenge, then submit a solved two-code ERC-8021 suffix.",
  },
  {
    id: "batch-audit",
    method: "POST",
    path: "/api/sepolia/challenges/batch-audit/lite",
    deepPath: "/api/sepolia/challenges/batch-audit/deep",
    price: "$0.001",
    deepPrice: "$0.003",
    title: "Batch Attribution Audit",
    summary: "Lite checks each item for Schema 0. Deep also checks multi-code suffixes and same-block batch pairs.",
  },
  {
    id: "boss-voucher",
    method: "POST",
    path: "/api/sepolia/challenges/boss-voucher",
    price: "$0.002",
    title: "Boss Challenge Voucher",
    summary: "Pay for an EIP-712 BossVoucher, then claim the soulbound Boss SBT with a matching ERC-8021 suffix.",
  },
];

export function readArenaAddress() {
  const value = String(process.env.SEPOLIA_ARENA_ADDRESS || "").trim();
  if (!ADDRESS_PATTERN.test(value)) return null;
  if (value.toLowerCase() === "0x0000000000000000000000000000000000000000") return null;
  return value;
}

export function arenaClient() {
  return createPublicClient({
    chain: baseSepolia,
    transport: http(SEPOLIA_RPC),
  });
}

export function questFlags(mask) {
  const value = Number(mask) || 0;
  return {
    attributionCheckIn: Boolean(value & 1),
    coBuild: Boolean(value & 2),
    atomicBatch: Boolean(value & 4),
    sponsoredCall: Boolean(value & 8),
    mask: value,
    completedCount: [1, 2, 4, 8].filter((bit) => value & bit).length,
  };
}

export function arenaMetadata(origin) {
  const address = readArenaAddress();
  return {
    ok: true,
    name: "Base402 Sepolia Arena",
    description:
      "Free activity — runs on Base Sepolia testnet with free faucet ETH & USDC, no real funds required",
    freeTestnetActivity: true,
    badge: "Free Testnet Activity",
    network: SEPOLIA_NETWORK,
    chainId: SEPOLIA_CHAIN_ID,
    rpc: SEPOLIA_RPC,
    usdc: SEPOLIA_USDC,
    explorer: "https://sepolia.basescan.org",
    contract: {
      name: "Base402SepoliaArena",
      address,
      deployed: Boolean(address),
      status: address ? "deployed" : "not_deployed",
      source: "contracts/Base402SepoliaArena.sol",
    },
    faucets: FAUCETS,
    tracks: {
      track1: {
        id: "onchain-erc8021-arena",
        title: "Track 1 — On-Chain ERC-8021 Arena",
        quests: TRACK1_QUESTS,
        boss: {
          id: "boss-badge",
          method: "claimBossBadge(string builderCode, uint256 nonce, uint256 deadline, bytes signature)",
          summary:
            "Atomically verify an EIP-712 x402 voucher and a valid ERC-8021 suffix, then mint a soulbound Boss SBT.",
        },
      },
      track2: {
        id: "x402-sepolia-challenges",
        title: "Track 2 — x402 v2 Sepolia Challenges",
        challenges: TRACK2_CHALLENGES,
      },
    },
    statusUrl: `${origin}/api/sepolia/quests/status`,
    docs: `${origin}/`,
  };
}

export function arenaSnippets(address) {
  const target = address || "0xYourSepoliaArenaAddress";
  const typescript = `import { Attribution } from "ox/erc8021";
import { createWalletClient, http, encodeFunctionData } from "viem";
import { baseSepolia } from "viem/chains";

const ARENA = "${target}";
const DATA_SUFFIX = Attribution.toDataSuffix({ codes: ["bc_yourcode"] });

const walletClient = createWalletClient({
  chain: baseSepolia,
  transport: http("https://sepolia.base.org"),
  dataSuffix: DATA_SUFFIX,
});

// Quest 1
await walletClient.sendTransaction({
  to: ARENA,
  data: encodeFunctionData({
    abi: [{ type: "function", name: "claimAttributionCheckIn", inputs: [], outputs: [] }],
    functionName: "claimAttributionCheckIn",
  }),
});

// Quest 3 — EIP-5792 wallet_sendCalls with capabilities.dataSuffix
await walletClient.sendCalls({
  calls: [
    { to: ARENA, data: encodeFunctionData({ abi: [{ type: "function", name: "stepBatchA", inputs: [], outputs: [] }], functionName: "stepBatchA" }) },
    { to: ARENA, data: encodeFunctionData({ abi: [{ type: "function", name: "stepBatchB", inputs: [], outputs: [] }], functionName: "stepBatchB" }) },
  ],
  capabilities: { dataSuffix: { value: DATA_SUFFIX } },
});`;

  const cli = `# Encode a placeholder Builder Code suffix
curl -s "$ORIGIN/api/public/encode?code=bc_yourcode"

# Free arena metadata
curl -s "$ORIGIN/api/sepolia/arena"

# Check on-chain quest progress
curl -s "$ORIGIN/api/sepolia/quests/status?address=0xYourAddress"

# Paid x402 v2 challenges return HTTP 402 until a PAYMENT-SIGNATURE is attached
curl -i -X POST "$ORIGIN/api/sepolia/challenges/verify-calldata" \\
  -H "content-type: application/json" \\
  -d '{"calldata":"0x"}'`;

  return { typescript, cli };
}

export async function readArenaStatus(address) {
  const arena = readArenaAddress();
  if (!arena) {
    return {
      ok: true,
      status: "not_deployed",
      preview: true,
      network: SEPOLIA_NETWORK,
      chainId: SEPOLIA_CHAIN_ID,
      address,
      contract: null,
      message:
        "SEPOLIA_ARENA_ADDRESS is not configured yet. Track 1 stays in preview until the Base Sepolia arena is deployed.",
      quests: questFlags(0),
      builderPass: { owned: false, tokenId: null },
      bossBadge: { owned: false, tokenId: null },
    };
  }

  const client = arenaClient();
  const [mask, builderPassId, bossBadgeId] = await Promise.all([
    client.readContract({
      address: arena,
      abi: ARENA_ABI,
      functionName: "completedMask",
      args: [address],
    }),
    client.readContract({
      address: arena,
      abi: ARENA_ABI,
      functionName: "builderPassId",
      args: [address],
    }),
    client.readContract({
      address: arena,
      abi: ARENA_ABI,
      functionName: "bossBadgeId",
      args: [address],
    }),
  ]);

  return {
    ok: true,
    status: "deployed",
    preview: false,
    network: SEPOLIA_NETWORK,
    chainId: SEPOLIA_CHAIN_ID,
    address,
    contract: arena,
    explorerUrl: `https://sepolia.basescan.org/address/${arena}`,
    quests: questFlags(mask),
    builderPass: {
      owned: builderPassId > 0n,
      tokenId: builderPassId > 0n ? builderPassId.toString() : null,
    },
    bossBadge: {
      owned: bossBadgeId > 0n,
      tokenId: bossBadgeId > 0n ? bossBadgeId.toString() : null,
    },
  };
}
