import { createPublicClient, encodeFunctionData, formatUnits, http, keccak256, parseAbi, toBytes } from "viem";
import { baseSepolia } from "viem/chains";
import { ADDRESS_PATTERN, BUILDER_CODE_PATTERN, CHAINS } from "./config.mjs";
import { encodeBuilderCodes } from "./erc8021.mjs";
import { parseFeeEth } from "./fees.mjs";

export const SEPOLIA_CHAIN_ID = 84532;
export const SEPOLIA_NETWORK = "eip155:84532";
export const SEPOLIA_USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
export const SEPOLIA_RPC = CHAINS.sepolia.rpc || "https://sepolia.base.org";
export const DEFAULT_ARENA_CODE = "bc_base402";
export const COBUILD_PARTNER_CODE = "bc_partner";
export const COBUILD_PROJECT_ID = keccak256(toBytes("base402-sepolia-cobuild"));
export const DEFAULT_ARENA_FEE_ETH = "0.0001";
export const ARENA_QUEST_USDC_PRICE = "$0.001";
export const USDC_PAID_ARENA_QUESTS = [
  "attribution-check-in",
  "co-build",
  "atomic-batch",
  "builder-pass",
];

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
    action: "complete",
    summary: "Call the arena with a valid ERC-8021 Schema 0 suffix parsed on-chain from msg.data.",
  },
  {
    id: "co-build",
    bit: 1,
    title: "Multi-Code Co-Build",
    method: "recordCoBuild(bytes32 projectId)",
    action: "complete",
    summary: "Submit at least two comma-separated Builder Codes in one Schema 0 suffix.",
  },
  {
    id: "atomic-batch",
    bit: 2,
    title: "EIP-5792 Atomic Batch",
    method: "stepBatchA() + stepBatchB()",
    action: "batch",
    summary:
      "Send both batch steps with EIP-5792 wallet_sendCalls and capabilities.dataSuffix. Wallets without batching fall back to sequential Base Sepolia calls.",
  },
  {
    id: "sponsored-call",
    bit: 3,
    title: "Sponsored Smart Account Call",
    method: "recordSponsoredCall()",
    action: "sponsored",
    summary: "Execute through a Smart Account / Paymaster so msg.sender != tx.origin, with a valid suffix.",
  },
  {
    id: "builder-pass",
    bit: null,
    title: "Soulbound Builder Pass",
    method: "mintBuilderPass()",
    action: "mint",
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
    price: "$0.002",
    title: "HMAC Multi-Code Chain",
    summary: "Start a 10-minute HMAC challenge ($0.001) and submit a solved two-code ERC-8021 suffix ($0.001).",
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

function parseArenaAddress(value) {
  const address = String(value || "").trim();
  if (!ADDRESS_PATTERN.test(address)) return null;
  if (address.toLowerCase() === "0x0000000000000000000000000000000000000000") return null;
  return address;
}

export function readLegacyArenaAddress() {
  return parseArenaAddress(process.env.SEPOLIA_ARENA_ADDRESS);
}

export function readFeeArenaAddress() {
  return parseArenaAddress(process.env.SEPOLIA_ARENA_FEE_ADDRESS);
}

export function usingFeeArena() {
  return Boolean(readFeeArenaAddress());
}

export function readArenaAddress() {
  return readFeeArenaAddress() || readLegacyArenaAddress();
}

export function parseArenaFeeEth(value = process.env.SEPOLIA_ARENA_FEE_ETH) {
  return parseFeeEth(value, DEFAULT_ARENA_FEE_ETH) || parseFeeEth(DEFAULT_ARENA_FEE_ETH, DEFAULT_ARENA_FEE_ETH);
}

export function arenaEip712Name() {
  return usingFeeArena() ? "Base402SepoliaArenaFee" : "Base402SepoliaArena";
}

export function arenaQuestRequiresUsdc(questId) {
  return usingFeeArena() && USDC_PAID_ARENA_QUESTS.includes(questId);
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
  const feeArena = usingFeeArena();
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
      name: feeArena ? "Base402SepoliaArenaFee" : "Base402SepoliaArena",
      address,
      deployed: Boolean(address),
      status: address ? "deployed" : "not_deployed",
      source: feeArena ? "contracts/Base402SepoliaArenaFee.sol" : "contracts/Base402SepoliaArena.sol",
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

export function resolveArenaCode(value) {
  const code = String(value || DEFAULT_ARENA_CODE).trim() || DEFAULT_ARENA_CODE;
  if (!BUILDER_CODE_PATTERN.test(code)) return null;
  return code;
}

export function arenaQuestActions(code = DEFAULT_ARENA_CODE) {
  const resolved = resolveArenaCode(code);
  if (!resolved) return null;
  const arena = readArenaAddress();
  const single = encodeBuilderCodes([resolved]).suffix;
  const multi = encodeBuilderCodes([resolved, COBUILD_PARTNER_CODE]).suffix;
  const withSuffix = (data, suffix) => `${data}${suffix.slice(2)}`;

  const feeArena = usingFeeArena();
  const fee = feeArena ? parseArenaFeeEth() : null;
  const value = fee?.feeWeiHex || "0x0";
  const withValue = (action) => (feeArena ? { ...action, value } : action);

  return {
    chainId: SEPOLIA_CHAIN_ID,
    chainIdHex: "0x14a34",
    to: arena,
    builderCode: resolved,
    partnerCode: COBUILD_PARTNER_CODE,
    suffixes: { single, multi },
    ...(feeArena
      ? {
          feeArena: true,
          usdcQuestPayment: true,
          usdcPaidQuests: USDC_PAID_ARENA_QUESTS,
        }
      : {}),
    actions: {
      "attribution-check-in": withValue({
        to: arena,
        data: withSuffix(
          encodeFunctionData({ abi: ARENA_ABI, functionName: "claimAttributionCheckIn" }),
          single,
        ),
      }),
      "co-build": withValue({
        to: arena,
        data: withSuffix(
          encodeFunctionData({
            abi: ARENA_ABI,
            functionName: "recordCoBuild",
            args: [COBUILD_PROJECT_ID],
          }),
          multi,
        ),
      }),
      "atomic-batch": {
        to: arena,
        dataSuffix: single,
        ...(feeArena ? { value } : {}),
        calls: [
          withValue({
            to: arena,
            data: withSuffix(encodeFunctionData({ abi: ARENA_ABI, functionName: "stepBatchA" }), single),
          }),
          withValue({
            to: arena,
            data: withSuffix(encodeFunctionData({ abi: ARENA_ABI, functionName: "stepBatchB" }), single),
          }),
        ],
      },
      "sponsored-call": withValue({
        to: arena,
        data: withSuffix(
          encodeFunctionData({ abi: ARENA_ABI, functionName: "recordSponsoredCall" }),
          single,
        ),
      }),
      "builder-pass": withValue({
        to: arena,
        data: withSuffix(encodeFunctionData({ abi: ARENA_ABI, functionName: "mintBuilderPass" }), single),
      }),
    },
  };
}

export function arenaQuestPaymentPayload(questId, code = DEFAULT_ARENA_CODE) {
  if (!arenaQuestRequiresUsdc(questId)) return null;
  const actions = arenaQuestActions(code);
  if (!actions?.actions?.[questId]) return null;
  return {
    ok: true,
    paidVia: "x402",
    questId,
    price: ARENA_QUEST_USDC_PRICE,
    action: actions.actions[questId],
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

async function readWalletBalances(address) {
  const client = arenaClient();
  const [ethWei, usdcRaw, bytecode] = await Promise.all([
    client.getBalance({ address }),
    client.readContract({
      address: SEPOLIA_USDC,
      abi: parseAbi(["function balanceOf(address) view returns (uint256)"]),
      functionName: "balanceOf",
      args: [address],
    }),
    client.getBytecode({ address }),
  ]);
  return {
    ethBalance: formatUnits(ethWei, 18),
    usdcBalance: formatUnits(usdcRaw, 6),
    smartAccount: Boolean(bytecode && bytecode !== "0x"),
  };
}

export async function readArenaStatus(address) {
  const arena = readArenaAddress();
  let balances = { ethBalance: null, usdcBalance: null, smartAccount: false };
  try {
    balances = await readWalletBalances(address);
  } catch {
    balances = { ethBalance: null, usdcBalance: null, smartAccount: false };
  }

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
      ...balances,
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

  const quests = questFlags(mask);
  return {
    ok: true,
    status: "deployed",
    preview: false,
    network: SEPOLIA_NETWORK,
    chainId: SEPOLIA_CHAIN_ID,
    address,
    contract: arena,
    explorerUrl: `https://sepolia.basescan.org/address/${arena}`,
    quests: {
      ...quests,
      builderPass: builderPassId > 0n,
      completedCount: quests.completedCount + (builderPassId > 0n ? 1 : 0),
      total: 5,
    },
    builderPass: {
      owned: builderPassId > 0n,
      tokenId: builderPassId > 0n ? builderPassId.toString() : null,
    },
    bossBadge: {
      owned: bossBadgeId > 0n,
      tokenId: bossBadgeId > 0n ? bossBadgeId.toString() : null,
    },
    ...balances,
  };
}
