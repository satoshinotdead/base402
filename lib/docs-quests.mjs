import {
  ADDRESS_PATTERN,
  BUILDER_CODE,
  CHAINS,
  ERC8021_SUFFIX,
} from "./config.mjs";
import { rpcCall } from "./chain.mjs";
import {
  PAYABLE_FORWARD_INITCODE_BYTES,
  buildPayableForwardDeployData,
  buildPayableForwardInitCode,
} from "./deploy.mjs";
import { decodeCalldata } from "./erc8021.mjs";
import { feeUsdFromEth, parseFeeEth } from "./fees.mjs";
import { getEthUsdPrice } from "./price.mjs";
import { isPlaceholderPayTo } from "./tagged.mjs";
import { loadOutgoingTransactions } from "./wallet.mjs";

const QUEST_CHAIN_ID = 8453;
const DEFAULT_FEE_ETH = "0.0001";
const QUEST_PREFIX = "base402:q:";
const FALLBACK_RPCS = [
  "https://mainnet.base.org",
  "https://base-rpc.publicnode.com",
  "https://base.drpc.org",
];

export const DOCS_QUEST_SECTIONS = [
  {
    id: "get-started",
    title: "Get Started",
    docsUrl: "https://docs.base.org/get-started",
  },
  {
    id: "build-on-base",
    title: "Build on Base",
    docsUrl: "https://docs.base.org/build-on-base",
  },
  {
    id: "sdks",
    title: "SDKs & APIs",
    docsUrl: "https://docs.base.org/sdks",
  },
  {
    id: "base-chain",
    title: "Base Chain",
    docsUrl: "https://docs.base.org/base-chain",
  },
  {
    id: "specifications",
    title: "Specifications",
    docsUrl: "https://docs.base.org/specifications",
  },
  {
    id: "upgrades",
    title: "Upgrades",
    docsUrl: "https://docs.base.org/upgrades",
  },
  {
    id: "equities-x402",
    title: "Onchain Equities & x402",
    docsUrl: "https://docs.base.org/sdks/tokenized-stocks/overview",
  },
];

export const DOCS_QUESTS = [
  {
    id: "get-started-tx",
    section: "get-started",
    kind: "tagged_tx",
    title: "First Tagged Mainnet Tx",
    description: "Send a first tagged Base Mainnet transaction from the Get Started docs.",
    docsUrl: "https://docs.base.org/get-started",
  },
  {
    id: "get-started-verify",
    section: "get-started",
    kind: "tagged_tx",
    title: "Builder Attribution Check-In",
    description: "Check in with a tagged Base Mainnet transaction for builder attribution.",
    docsUrl: "https://docs.base.org/get-started",
  },
  {
    id: "build-deploy",
    section: "build-on-base",
    kind: "inert_deploy",
    title: "Deploy Inert Smart Contract",
    description:
      "Deploy a minimal inert contract that forwards the ETH fee and leaves a 1-byte STOP runtime.",
    docsUrl: "https://docs.base.org/build-on-base",
  },
  {
    id: "build-x402",
    section: "build-on-base",
    kind: "tagged_tx",
    title: "x402 & Micropayments Ping",
    description: "Send a tagged ping for x402 payments and Base micropayments.",
    docsUrl: "https://docs.base.org/build-on-base",
  },
  {
    id: "build-defi-b20",
    section: "build-on-base",
    kind: "tagged_tx",
    title: "DeFi & RWA (B20) Readiness",
    description: "Check in for DeFi integrations and B20 real-world asset readiness.",
    docsUrl: "https://docs.base.org/build-on-base",
  },
  {
    id: "sdk-handshake",
    section: "sdks",
    kind: "tagged_tx",
    title: "Wallet Handshake (EIP-6963 / WalletConnect)",
    description: "Record a tagged wallet handshake check-in for EIP-6963 and WalletConnect.",
    docsUrl: "https://docs.base.org/sdks",
  },
  {
    id: "sdk-inspect",
    section: "sdks",
    kind: "tagged_tx",
    title: "Public Inspector Proof",
    description: "Send a tagged transaction that the public Base402 inspector can decode.",
    docsUrl: "https://docs.base.org/sdks",
  },
  {
    id: "chain-block",
    section: "base-chain",
    kind: "tagged_tx",
    title: "Base Mainnet Block Pulse",
    description: "Pulse the current Base Mainnet block with a tagged transaction.",
    docsUrl: "https://docs.base.org/base-chain",
  },
  {
    id: "chain-gas",
    section: "base-chain",
    kind: "tagged_tx",
    title: "Low-Gas Calldata Benchmark",
    description: "Send a compact tagged calldata benchmark on Base Mainnet.",
    docsUrl: "https://docs.base.org/base-chain",
  },
  {
    id: "spec-erc8021",
    section: "specifications",
    kind: "tagged_tx",
    title: "ERC-8021 Schema 0 Proof",
    description: "Attach an ERC-8021 Schema 0 suffix and prove it onchain.",
    docsUrl: "https://docs.base.org/specifications",
  },
  {
    id: "spec-b20",
    section: "specifications",
    kind: "tagged_tx",
    title: "B20 Standard Check-In",
    description: "Check in for the B20 token standard on Base.",
    docsUrl: "https://docs.base.org/specifications",
  },
  {
    id: "upgrade-denim",
    section: "upgrades",
    kind: "tagged_tx",
    title: "Denim 200ms Flashblock Speed Test",
    description: "Send a tagged transaction and measure Base confirmation latency.",
    docsUrl: "https://docs.base.org/upgrades",
  },
  {
    id: "equities-catalog",
    section: "equities-x402",
    kind: "tagged_tx",
    title: "Tokenized Stocks Catalog",
    description: "Check in after reading the public Base tokenized US stocks catalog.",
    docsUrl: "https://docs.base.org/sdks/tokenized-stocks/overview",
  },
  {
    id: "equities-balance",
    section: "equities-x402",
    kind: "tagged_tx",
    title: "Onchain Equity Read",
    description: "Check in for reading a Coinbase tokenized stock balance on Base.",
    docsUrl: "https://docs.base.org/build-on-base/integrate-defi/integrate-tokenized-stocks",
  },
  {
    id: "equities-agent",
    section: "equities-x402",
    kind: "tagged_tx",
    title: "x402 Agent Payment Ping",
    description: "Check in for the x402 agent economy and pay-per-request flow.",
    docsUrl: "https://docs.base.org/build-on-base/accept-payments/pay-per-api-request",
  },
  {
    id: "equities-nav",
    section: "equities-x402",
    kind: "tagged_tx",
    title: "Equity NAV Feed Check-In",
    description: "Check in for tokenized stock NAV reference data on Base.",
    docsUrl: "https://docs.base.org/specifications/b20/tokenized-stocks",
  },
];

const QUEST_BY_ID = new Map(DOCS_QUESTS.map((quest) => [quest.id, quest]));

export function parseDocsQuestFeeEth(value = process.env.DOCS_QUEST_FEE_ETH) {
  return parseFeeEth(value, DEFAULT_FEE_ETH);
}

export function questUtf8Prefix(questId, extra = "") {
  const id = String(questId || "").trim();
  const tail = String(extra || "").trim();
  return tail ? `${QUEST_PREFIX}${id}:${tail}` : `${QUEST_PREFIX}${id}`;
}

export function utf8ToHex(text) {
  return Buffer.from(String(text || ""), "utf8").toString("hex");
}

export function hexToUtf8(hex) {
  const raw = String(hex || "").replace(/^0x/i, "");
  if (!raw || raw.length % 2 !== 0) return "";
  try {
    return Buffer.from(raw, "hex").toString("utf8");
  } catch {
    return "";
  }
}

function normalizeSuffix(suffix) {
  const raw = String(suffix || "").trim().toLowerCase();
  if (!raw) return "";
  return raw.startsWith("0x") ? raw : `0x${raw}`;
}

export function buildTaggedQuestData(questId, suffix, extraPrefix = "") {
  const extra = normalizeSuffix(suffix);
  if (!extra) {
    throw new Error("ERC-8021 suffix is required");
  }
  const prefixHex = utf8ToHex(questUtf8Prefix(questId, extraPrefix));
  return `0x${prefixHex}${extra.slice(2)}`;
}

export function calldataPrefixText(input) {
  const data = String(input || "0x").toLowerCase();
  const decoded = decodeCalldata(data);
  if (!decoded.markerPresent || !decoded.suffix) return "";
  const suffixHex = decoded.suffix.toLowerCase().replace(/^0x/, "");
  if (!data.endsWith(suffixHex)) return "";
  const body = data.slice(2, data.length - suffixHex.length);
  return hexToUtf8(body);
}

export function hasValidSchema0Suffix(input) {
  const decoded = decodeCalldata(input || "0x");
  return Boolean(
    decoded.markerPresent &&
      decoded.schemaId === 0 &&
      decoded.decodedCodes.length > 0,
  );
}

export function questIdFromCalldata(input) {
  if (!hasValidSchema0Suffix(input)) return null;
  const text = calldataPrefixText(input);
  if (!text.startsWith(QUEST_PREFIX)) return null;
  const rest = text.slice(QUEST_PREFIX.length);
  if (rest === "chain-block" || /^chain-block:\d+$/.test(rest)) {
    return "chain-block";
  }
  return QUEST_BY_ID.has(rest) && rest !== "build-deploy" ? rest : null;
}

function isCreateTx(tx) {
  const to = String(tx?.to || "").trim().toLowerCase();
  return !to || to === "0x" || to === "0x0";
}

export function isInertDeployCalldata(input) {
  if (!hasValidSchema0Suffix(input)) return false;
  const data = String(input || "0x").toLowerCase();
  const decoded = decodeCalldata(data);
  const suffixHex = String(decoded.suffix || "").toLowerCase().replace(/^0x/, "");
  if (!suffixHex || !data.endsWith(suffixHex)) return false;
  const initHex = data.slice(2, data.length - suffixHex.length);
  return initHex.length === PAYABLE_FORWARD_INITCODE_BYTES * 2;
}

export function matchQuestCompletions(transactions) {
  const completed = new Map();
  const list = Array.isArray(transactions) ? transactions : [];

  for (const tx of list) {
    if (String(tx?.status || "").toLowerCase() !== "success") continue;
    const hash = String(tx?.hash || "");
    if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) continue;

    let questId = null;
    if (isCreateTx(tx) && isInertDeployCalldata(tx.input)) {
      questId = "build-deploy";
    } else {
      questId = questIdFromCalldata(tx.input);
    }
    if (!questId) continue;

    const next = {
      txHash: hash.toLowerCase(),
      completedAt: tx.timestamp || null,
    };
    const current = completed.get(questId);
    if (
      current &&
      current.completedAt &&
      next.completedAt &&
      next.completedAt < current.completedAt
    ) {
      continue;
    }
    if (current && current.completedAt && !next.completedAt) continue;
    completed.set(questId, next);
  }

  return completed;
}

function docsQuestSafetyReady() {
  const payTo = String(process.env.PAY_TO || "").trim();
  const fee = parseDocsQuestFeeEth();
  return Boolean(BUILDER_CODE && ERC8021_SUFFIX && !isPlaceholderPayTo(payTo) && fee);
}

async function rpcCallWithFallback(method, params = []) {
  const urls = [CHAINS.mainnet.rpc, ...FALLBACK_RPCS].filter(
    (url, index, list) => url && list.indexOf(url) === index,
  );
  let lastError = null;
  for (const url of urls) {
    try {
      return await rpcCall(url, method, params);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("RPC unavailable");
}

export async function latestMainnetBlockNumber() {
  try {
    const { result } = await rpcCallWithFallback("eth_blockNumber");
    const value = Number.parseInt(result, 16);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

export function buildQuestAction(quest, { payTo, suffix, fee, blockNumber } = {}) {
  if (!quest || !fee) return null;
  const extra =
    quest.id === "chain-block" && Number.isFinite(blockNumber) ? String(blockNumber) : "";
  const data =
    quest.kind === "inert_deploy"
      ? buildPayableForwardDeployData(payTo, suffix)
      : buildTaggedQuestData(quest.id, suffix, extra);

  const action = {
    chainId: QUEST_CHAIN_ID,
    value: fee.feeWeiHex,
    feeEth: fee.feeEth,
    data,
  };
  if (quest.kind !== "inert_deploy") {
    action.to = payTo;
  }
  return action;
}

export function buildAllQuestActions({ payTo, suffix, fee, blockNumber } = {}) {
  return DOCS_QUESTS.map((quest) => ({
    ...quest,
    action: buildQuestAction(quest, { payTo, suffix, fee, blockNumber }),
  }));
}

export async function docsQuestsPayload(address) {
  const ethUsdPrice = await getEthUsdPrice();
  const fee = parseDocsQuestFeeEth();
  const payTo = String(process.env.PAY_TO || "").trim();
  const enabled = docsQuestSafetyReady();
  const blockNumber = await latestMainnetBlockNumber();

  const payload = {
    enabled,
    chainId: QUEST_CHAIN_ID,
    ethUsdPrice,
    feeEth: fee?.feeEth || DEFAULT_FEE_ETH,
    feeUsd: fee ? feeUsdFromEth(fee.feeEth, ethUsdPrice) : null,
    latestBlock: blockNumber,
    total: DOCS_QUESTS.length,
    completedCount: 0,
    sections: DOCS_QUEST_SECTIONS,
    quests: DOCS_QUESTS.map((quest) => ({
      id: quest.id,
      section: quest.section,
      kind: quest.kind,
      title: quest.title,
      description: quest.description,
      docsUrl: quest.docsUrl,
      completed: false,
      txHash: null,
      completedAt: null,
      basescanUrl: null,
    })),
  };

  if (enabled) {
    const built = buildAllQuestActions({
      payTo,
      suffix: ERC8021_SUFFIX,
      fee,
      blockNumber,
    });
    payload.quests = payload.quests.map((quest, index) => ({
      ...quest,
      action: {
        ...built[index].action,
        feeUsd: payload.feeUsd,
      },
    }));
  }

  if (address) {
    if (!ADDRESS_PATTERN.test(address)) {
      const error = new Error("Provide a 20-byte wallet address via ?address=0x…");
      error.status = 400;
      throw error;
    }

    const normalized = address.toLowerCase();
    payload.address = normalized;
    try {
      const transactions = await loadOutgoingTransactions(CHAINS.mainnet, normalized);
      const matches = matchQuestCompletions(transactions);
      payload.checkedCount = transactions.length;
      payload.quests = payload.quests.map((quest) => {
        const match = matches.get(quest.id);
        if (!match) return quest;
        return {
          ...quest,
          completed: true,
          txHash: match.txHash,
          completedAt: match.completedAt,
          basescanUrl: `${CHAINS.mainnet.explorerTx}${match.txHash}`,
        };
      });
      payload.completedCount = payload.quests.filter((quest) => quest.completed).length;
    } catch (error) {
      payload.progressError =
        error instanceof Error ? error.message : "Unable to load wallet transactions.";
    }
  }

  return payload;
}

export function inertDeployInitCode(payTo) {
  return buildPayableForwardInitCode(payTo);
}
