import { ADDRESS_PATTERN, BUILDER_CODE, CHAINS, ERC8021_SUFFIX } from "./config.mjs";
import { rpcCall } from "./chain.mjs";
import { buildPayableForwardDeployData } from "./deploy.mjs";
import { feeUsdFromEth, parseFeeEth } from "./fees.mjs";
import { getEthUsdPrice } from "./price.mjs";
import { isPlaceholderPayTo } from "./tagged.mjs";

const GUILD_CHAIN_ID = 8453;
const DEFAULT_TX_FEE_ETH = "0.0005";
const DEFAULT_DEPLOY_FEE_ETH = "0.001";
const BASE_USDC = "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913";
const BASENAME_NFT = "0x03c4738ee98ae44591e1a4a4f3cab6641d95dd9a";
const BALANCE_OF_SELECTOR = "0x70a08231";
const FALLBACK_RPCS = [
  "https://mainnet.base.org",
  "https://base-rpc.publicnode.com",
  "https://base.drpc.org",
];

export function parseGuildTxFeeEth(value = process.env.GUILD_TX_FEE_ETH) {
  return parseFeeEth(value, DEFAULT_TX_FEE_ETH);
}

export function parseGuildDeployFeeEth(value = process.env.GUILD_DEPLOY_FEE_ETH) {
  return parseFeeEth(value, DEFAULT_DEPLOY_FEE_ETH);
}

function padAddress(address) {
  return address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
}

function hexToBigInt(value) {
  if (value == null || value === "0x") return 0n;
  return BigInt(value);
}

function formatUnits(value, decimals) {
  const base = 10n ** BigInt(decimals);
  const whole = value / base;
  const fraction = value % base;
  if (fraction === 0n) return whole.toString();
  const frac = fraction.toString().padStart(decimals, "0").replace(/0+$/, "");
  return `${whole.toString()}.${frac}`;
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

async function settledRpc(method, params) {
  try {
    const { result } = await rpcCallWithFallback(method, params);
    return { ok: true, result };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function fetchGuildWalletStatus(address) {
  const checksumless = String(address || "").trim().toLowerCase();
  const balanceOfData = `${BALANCE_OF_SELECTOR}${padAddress(checksumless)}`;

  const [eth, usdc, basename, nonce] = await Promise.all([
    settledRpc("eth_getBalance", [checksumless, "latest"]),
    settledRpc("eth_call", [{ to: BASE_USDC, data: balanceOfData }, "latest"]),
    settledRpc("eth_call", [{ to: BASENAME_NFT, data: balanceOfData }, "latest"]),
    settledRpc("eth_getTransactionCount", [checksumless, "latest"]),
  ]);

  const ethWei = eth.ok ? hexToBigInt(eth.result) : null;
  const usdcRaw = usdc.ok ? hexToBigInt(usdc.result) : null;
  const basenameRaw = basename.ok ? hexToBigInt(basename.result) : null;
  const txCount = nonce.ok ? Number(hexToBigInt(nonce.result)) : null;

  return {
    address: checksumless,
    ethBalanceWei: ethWei == null ? null : ethWei.toString(),
    ethBalance: ethWei == null ? null : formatUnits(ethWei, 18),
    usdcBalanceRaw: usdcRaw == null ? null : usdcRaw.toString(),
    usdcBalance: usdcRaw == null ? null : formatUnits(usdcRaw, 6),
    basenameBalance: basenameRaw == null ? null : Number(basenameRaw),
    hasBasename: basenameRaw == null ? null : basenameRaw > 0n,
    txCount: Number.isFinite(txCount) ? txCount : null,
    errors: {
      eth: eth.ok ? null : eth.error,
      usdc: usdc.ok ? null : usdc.error,
      basename: basename.ok ? null : basename.error,
      txCount: nonce.ok ? null : nonce.error,
    },
  };
}

function guildSafetyReady() {
  const payTo = String(process.env.PAY_TO || "").trim();
  const txFee = parseGuildTxFeeEth();
  const deployFee = parseGuildDeployFeeEth();
  return Boolean(
    BUILDER_CODE && ERC8021_SUFFIX && !isPlaceholderPayTo(payTo) && txFee && deployFee,
  );
}

export async function guildRolesPayload(address) {
  const ethUsdPrice = await getEthUsdPrice();
  const txFee = parseGuildTxFeeEth();
  const deployFee = parseGuildDeployFeeEth();
  const payTo = String(process.env.PAY_TO || "").trim();
  const enabled = guildSafetyReady();

  const payload = {
    enabled,
    chainId: GUILD_CHAIN_ID,
    ethUsdPrice,
    txFeeEth: txFee?.feeEth || DEFAULT_TX_FEE_ETH,
    txFeeUsd: txFee ? feeUsdFromEth(txFee.feeEth, ethUsdPrice) : null,
    deployFeeEth: deployFee?.feeEth || DEFAULT_DEPLOY_FEE_ETH,
    deployFeeUsd: deployFee ? feeUsdFromEth(deployFee.feeEth, ethUsdPrice) : null,
  };

  if (enabled) {
    payload.txAction = {
      chainId: GUILD_CHAIN_ID,
      to: payTo,
      value: txFee.feeWeiHex,
      feeEth: txFee.feeEth,
      feeUsd: payload.txFeeUsd,
      data: ERC8021_SUFFIX,
    };
    payload.deployAction = {
      chainId: GUILD_CHAIN_ID,
      value: deployFee.feeWeiHex,
      feeEth: deployFee.feeEth,
      feeUsd: payload.deployFeeUsd,
      data: buildPayableForwardDeployData(payTo, ERC8021_SUFFIX),
    };
  }

  if (address) {
    if (!ADDRESS_PATTERN.test(address)) {
      const error = new Error("Provide a 20-byte wallet address via ?address=0x…");
      error.status = 400;
      throw error;
    }
    payload.wallet = await fetchGuildWalletStatus(address);
  }

  return payload;
}
