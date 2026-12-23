import { ADDRESS_PATTERN } from "./config.mjs";
import { decodeCalldata } from "./erc8021.mjs";
import { rpcCall } from "./chain.mjs";
import { explorerApiKey } from "./tagged.mjs";

const FETCH_TIMEOUT_MS = 8000;
const MAX_TXS = 100;
const BLOCKSCOUT_PAGE_BUDGET_MS = 4500;
const RPC_SCAN_BLOCKS = 160;
const RPC_SCAN_BATCH = 4;
const FALLBACK_RPCS = {
  sepolia: ["https://base-sepolia.drpc.org", "https://sepolia.base.org"],
  mainnet: ["https://base-rpc.publicnode.com", "https://base.drpc.org", "https://mainnet.base.org"],
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function rpcCallWithFallback(chain, method, params = []) {
  const urls = [chain.rpc, ...(FALLBACK_RPCS[chain.key] || [])].filter(
    (url, index, list) => url && list.indexOf(url) === index,
  );
  let lastError = null;

  for (const url of urls) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await rpcCall(url, method, params);
      } catch (error) {
        lastError = error;
        const message = error instanceof Error ? error.message : String(error);
        if (!/HTTP 429|HTTP 408|timeout/i.test(message) || attempt === 2) break;
        await sleep(250 * (attempt + 1));
      }
    }
  }

  throw lastError || new Error("RPC unavailable");
}

function checksumless(address) {
  return String(address || "").trim().toLowerCase();
}

function isTaggedCalldata(input, status) {
  const decoded = decodeCalldata(input || "0x");
  return Boolean(
    decoded.markerPresent &&
      decoded.decodedCodes.length > 0 &&
      status === "success",
  );
}

function normalizeStatus(value) {
  const raw = String(value || "").toLowerCase();
  if (raw === "success" || raw === "ok" || raw === "1") return "success";
  if (raw === "pending") return "pending";
  return "reverted";
}

function timestampFromUnix(value) {
  const seconds = Number(value);
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  return new Date(seconds * 1000).toISOString();
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      accept: "application/json",
      "user-agent": "base402-wallet-scan",
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (response.status === 429) {
    throw new Error("Wallet history is rate limited. Try again shortly.");
  }
  if (!response.ok) {
    throw new Error(`Wallet history HTTP ${response.status}`);
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error("Wallet history returned a non-JSON response");
  }

  return response.json();
}

function normalizeTo(value) {
  if (value == null || value === "") return null;
  if (typeof value === "object") {
    const hash = value.hash || value.address || "";
    return hash ? String(hash).toLowerCase() : null;
  }
  const raw = String(value).trim().toLowerCase();
  return raw && raw !== "0x" ? raw : null;
}

function mapBlockscoutTx(tx) {
  return {
    hash: tx.hash,
    input: tx.raw_input || tx.input || "0x",
    timestamp: tx.timestamp || null,
    status: normalizeStatus(tx.result || tx.status),
    blockNumber: tx.block_number ?? tx.blockNumber ?? null,
    to: normalizeTo(tx.to),
  };
}

function blockscoutPageUrl(chain, address, nextPageParams) {
  const params = new URLSearchParams({ filter: "from" });
  if (nextPageParams && typeof nextPageParams === "object") {
    for (const [key, value] of Object.entries(nextPageParams)) {
      if (value == null || key === "filter") continue;
      params.set(key, String(value));
    }
  }
  return `${chain.blockscout}/api/v2/addresses/${address}/transactions?${params}`;
}

async function fetchBlockscoutOutgoing(chain, address) {
  const started = Date.now();
  const collected = [];
  let nextPageParams = null;

  while (collected.length < MAX_TXS) {
    const data = await fetchJson(blockscoutPageUrl(chain, address, nextPageParams));
    const items = Array.isArray(data?.items) ? data.items : [];
    for (const tx of items) {
      collected.push(mapBlockscoutTx(tx));
      if (collected.length >= MAX_TXS) break;
    }

    nextPageParams = data?.next_page_params || null;
    if (!nextPageParams || items.length === 0) break;
    if (Date.now() - started >= BLOCKSCOUT_PAGE_BUDGET_MS) break;
  }

  return collected.slice(0, MAX_TXS);
}

async function fetchEtherscanOutgoing(chain, address) {
  const apiKey = explorerApiKey();
  if (!apiKey) {
    throw new Error("Explorer API key is not configured");
  }

  const url =
    "https://api.etherscan.io/v2/api" +
    `?chainid=${encodeURIComponent(String(chain.chainId))}` +
    "&module=account&action=txlist" +
    `&address=${encodeURIComponent(address)}` +
    "&page=1&offset=100&sort=desc" +
    `&apikey=${encodeURIComponent(apiKey)}`;

  const data = await fetchJson(url);
  const result = data?.result;
  const message = String(data?.message || "");
  const resultText = typeof result === "string" ? result : "";

  if (!Array.isArray(result)) {
    if (/no transactions found/i.test(message) || /no transactions found/i.test(resultText)) {
      return [];
    }
    throw new Error(resultText || message || "Etherscan wallet history failed");
  }

  return result
    .filter((tx) => String(tx.from || "").toLowerCase() === address)
    .slice(0, MAX_TXS)
    .map((tx) => ({
      hash: tx.hash,
      input: tx.input || "0x",
      timestamp: timestampFromUnix(tx.timeStamp),
      status: tx.isError === "1" || tx.txreceipt_status === "0" ? "reverted" : "success",
      blockNumber: tx.blockNumber == null ? null : Number(tx.blockNumber),
      to: normalizeTo(tx.to),
    }));
}

async function fetchRpcOutgoing(chain, address) {
  const latest = Number.parseInt((await rpcCallWithFallback(chain, "eth_blockNumber")).result, 16);
  const found = [];
  const seen = new Set();

  for (let offset = 0; offset < RPC_SCAN_BLOCKS && found.length < MAX_TXS; offset += RPC_SCAN_BATCH) {
    const jobs = [];
    for (let i = 0; i < RPC_SCAN_BATCH && offset + i < RPC_SCAN_BLOCKS; i += 1) {
      const blockNumber = latest - offset - i;
      if (blockNumber < 0) break;
      jobs.push(rpcCallWithFallback(chain, "eth_getBlockByNumber", [`0x${blockNumber.toString(16)}`, true]));
    }

    const blocks = await Promise.all(jobs);
    for (const { result: block } of blocks) {
      if (!block) continue;
      const timestamp = block.timestamp
        ? new Date(Number.parseInt(block.timestamp, 16) * 1000).toISOString()
        : null;
      for (const tx of block.transactions || []) {
        if (String(tx.from || "").toLowerCase() !== address || seen.has(tx.hash)) continue;
        seen.add(tx.hash);
        found.push({
          hash: tx.hash,
          input: tx.input || "0x",
          timestamp,
          status: "success",
          blockNumber: Number.parseInt(block.number, 16),
          to: normalizeTo(tx.to),
        });
        if (found.length >= MAX_TXS) break;
      }
      if (found.length >= MAX_TXS) break;
    }
  }

  await Promise.all(
    found.map(async (tx) => {
      const decoded = decodeCalldata(tx.input);
      if (!decoded.markerPresent || decoded.decodedCodes.length === 0) return;
      try {
        const { result } = await rpcCallWithFallback(chain, "eth_getTransactionReceipt", [tx.hash]);
        tx.status = result?.status === "0x1" ? "success" : "reverted";
      } catch {
        tx.status = "pending";
      }
    }),
  );

  return found;
}

export async function loadOutgoingTransactions(chain, address) {
  const errors = [];

  if (explorerApiKey()) {
    try {
      return await fetchEtherscanOutgoing(chain, address);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }

  if (chain.key === "sepolia") {
    try {
      return await fetchBlockscoutOutgoing(chain, address);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
    try {
      return await fetchRpcOutgoing(chain, address);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  } else {
    try {
      return await fetchRpcOutgoing(chain, address);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
    try {
      return await fetchBlockscoutOutgoing(chain, address);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }

  throw new Error(`Unable to load wallet transactions. ${errors.join("; ")}`);
}

export async function scanWallet({ address, chain }) {
  const normalized = checksumless(address);
  if (!ADDRESS_PATTERN.test(normalized)) {
    throw new Error("Provide a 20-byte wallet address via ?address=0x…");
  }

  const transactions = await loadOutgoingTransactions(chain, normalized);
  transactions.sort((left, right) => {
    if (!left.timestamp && !right.timestamp) return 0;
    if (!left.timestamp) return 1;
    if (!right.timestamp) return -1;
    if (left.timestamp === right.timestamp) return 0;
    return left.timestamp < right.timestamp ? 1 : -1;
  });

  let taggedCount = 0;
  let latestTaggedAt = null;
  let latestTaggedTxHash = null;
  let latestActivityAt = null;

  for (const tx of transactions) {
    if (tx.timestamp && (!latestActivityAt || tx.timestamp > latestActivityAt)) {
      latestActivityAt = tx.timestamp;
    }
    if (!isTaggedCalldata(tx.input, tx.status)) continue;
    taggedCount += 1;
    if (!latestTaggedAt || (tx.timestamp && tx.timestamp >= latestTaggedAt)) {
      latestTaggedAt = tx.timestamp || latestTaggedAt;
      latestTaggedTxHash = tx.hash;
    } else if (!latestTaggedTxHash) {
      latestTaggedTxHash = tx.hash;
    }
  }

  const explorerUrl = latestTaggedTxHash
    ? `${chain.explorerTx}${latestTaggedTxHash}`
    : `${chain.explorerAddress}${normalized}`;

  return {
    address: normalized,
    network: chain.key,
    checkedCount: transactions.length,
    taggedCount,
    hasTagged: taggedCount > 0,
    latestTaggedAt,
    latestTaggedTxHash,
    latestActivityAt,
    explorerUrl,
    transactions: transactions.map((tx) => ({
      hash: tx.hash,
      timestamp: tx.timestamp || null,
      attributed: isTaggedCalldata(tx.input, tx.status),
      basescanUrl: `${chain.explorerTx}${tx.hash}`,
    })),
  };
}

export function emptyWalletReport(address, chain) {
  const normalized = String(address || "").trim().toLowerCase();
  return {
    address: normalized,
    network: chain.key,
    checkedCount: 0,
    taggedCount: 0,
    hasTagged: false,
    latestTaggedAt: null,
    latestTaggedTxHash: null,
    latestActivityAt: null,
    explorerUrl: `${chain.explorerAddress}${normalized}`,
    transactions: [],
  };
}

export function pickAutoWalletReport(mainnet, sepolia, address, mainnetChain) {
  if (mainnet?.taggedCount > 0) return mainnet;
  if (sepolia?.taggedCount > 0) return sepolia;
  if (mainnet?.checkedCount > 0) return mainnet;
  if (sepolia?.checkedCount > 0) return sepolia;
  return mainnet || emptyWalletReport(address, mainnetChain);
}
