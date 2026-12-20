import { createPublicClient, http } from "viem";
import { CHAINS } from "./config.mjs";
import { decodeCalldata, grantReadiness } from "./erc8021.mjs";

const RPC_TIMEOUT_MS = 8000;

export async function rpcCall(url, method, params = []) {
  const started = performance.now();
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(RPC_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`RPC HTTP ${response.status} from ${url}`);
  }

  const json = await response.json();
  if (json.error) {
    throw new Error(json.error.message || JSON.stringify(json.error));
  }

  return {
    result: json.result,
    latencyMs: Math.round(performance.now() - started),
  };
}

function hexToNumber(value) {
  if (value == null) return null;
  return Number.parseInt(value, 16);
}

function hexToBigInt(value) {
  if (value == null) return 0n;
  return BigInt(value);
}

export async function fetchPulse(chain) {
  try {
    const [blockRes, gasRes] = await Promise.all([
      rpcCall(chain.rpc, "eth_getBlockByNumber", ["latest", false]),
      rpcCall(chain.rpc, "eth_gasPrice"),
    ]);
    const block = blockRes.result;
    return {
      name: chain.name,
      network: chain.network,
      chainId: chain.chainId,
      latestBlock: hexToNumber(block.number),
      gasPriceGwei: Number(hexToBigInt(gasRes.result)) / 1e9,
      rpcLatencyMs: blockRes.latencyMs,
      ok: true,
    };
  } catch (error) {
    return {
      name: chain.name,
      network: chain.network,
      chainId: chain.chainId,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function fetchTelemetry(chain) {
  try {
    const started = performance.now();
    const [chainIdRes, blockRes, gasRes] = await Promise.all([
      rpcCall(chain.rpc, "eth_chainId"),
      rpcCall(chain.rpc, "eth_getBlockByNumber", ["latest", false]),
      rpcCall(chain.rpc, "eth_gasPrice"),
    ]);
    const block = blockRes.result;
    const observedChainId = hexToNumber(chainIdRes.result);

    return {
      name: chain.name,
      network: chain.network,
      rpc: chain.rpc,
      chainId: observedChainId,
      latestBlock: hexToNumber(block.number),
      blockTimestamp: new Date(hexToNumber(block.timestamp) * 1000).toISOString(),
      txCount: Array.isArray(block.transactions) ? block.transactions.length : 0,
      gasUsed: hexToNumber(block.gasUsed),
      gasPriceGwei: Number(hexToBigInt(gasRes.result)) / 1e9,
      rpcLatencyMs: Math.round(performance.now() - started),
      ok: true,
    };
  } catch (error) {
    return {
      name: chain.name,
      network: chain.network,
      rpc: chain.rpc,
      chainId: chain.chainId,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

function clientFor(chain) {
  return createPublicClient({
    transport: http(chain.rpc, { timeout: RPC_TIMEOUT_MS }),
  });
}

export async function inspectTransaction({ hash, chain, builderCode }) {
  const client = clientFor(chain);
  const tx = await client.getTransaction({ hash });

  let receipt = null;
  try {
    receipt = await client.getTransactionReceipt({ hash });
  } catch {
    receipt = null;
  }

  const decoded = decodeCalldata(tx.input || "0x");
  const status = receipt
    ? receipt.status === "success"
      ? "success"
      : "reverted"
    : "pending";

  let timestamp = null;
  if (tx.blockNumber != null) {
    try {
      const block = await client.getBlock({ blockNumber: tx.blockNumber });
      timestamp = new Date(Number(block.timestamp) * 1000).toISOString();
    } catch {
      timestamp = null;
    }
  }

  return {
    tx: hash,
    network: chain.key,
    chainId: chain.chainId,
    basescanUrl: `${chain.explorerTx}${hash}`,
    from: tx.from,
    to: tx.to,
    valueWei: tx.value.toString(),
    nonce: tx.nonce,
    blockNumber: tx.blockNumber == null ? null : Number(tx.blockNumber),
    timestamp,
    status,
    gasUsed: receipt ? Number(receipt.gasUsed) : null,
    calldataBytes: decoded.calldataBytes,
    erc8021: {
      marker: decoded.marker,
      markerPresent: decoded.markerPresent,
      schemaId: decoded.schemaId,
      codesLength: decoded.codesLength,
      decodedCodes: decoded.decodedCodes,
      suffix: decoded.suffix,
      schema2: decoded.schema2,
    },
    grantAttribution: grantReadiness({
      decoded,
      receiptStatus: status,
      builderCode,
    }),
  };
}

export async function publicPulse() {
  const [sepolia, mainnet] = await Promise.all([
    fetchPulse(CHAINS.sepolia),
    fetchPulse(CHAINS.mainnet),
  ]);

  return {
    ok: Boolean(sepolia.ok || mainnet.ok),
    updatedAt: new Date().toISOString(),
    networks: { sepolia, mainnet },
  };
}

export async function paidPulse() {
  const [mainnet, sepolia, vibenet] = await Promise.all([
    fetchTelemetry(CHAINS.mainnet),
    fetchTelemetry(CHAINS.sepolia),
    fetchTelemetry(CHAINS.vibenet),
  ]);

  return {
    ok: Boolean(mainnet.ok || sepolia.ok || vibenet.ok),
    paidVia: "x402",
    price: "$0.001",
    paymentNetwork: "eip155:84532",
    timestamp: new Date().toISOString(),
    chains: { mainnet, sepolia, vibenet },
  };
}
