import {
  ADDRESS_PATTERN,
  BUILDER_CODE,
  DEFAULT_PAY_TO,
  ERC8021_SUFFIX,
} from "./config.mjs";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
const DEFAULT_FEE_ETH = "0.0001";
const TAGGED_CHAIN_ID = 8453;

export function explorerApiKey() {
  return String(process.env.BASESCAN_API_KEY || process.env.ETHERSCAN_API_KEY || "").trim();
}

export function isPlaceholderPayTo(address) {
  const raw = String(address || "").trim().toLowerCase();
  if (!ADDRESS_PATTERN.test(raw)) return true;
  if (raw === ZERO_ADDRESS) return true;
  if (raw === DEFAULT_PAY_TO.toLowerCase()) return true;
  return false;
}

export function parseTaggedFeeEth(value = process.env.TAGGED_TX_FEE_ETH) {
  const raw = String(value ?? DEFAULT_FEE_ETH).trim() || DEFAULT_FEE_ETH;
  if (!/^\d+(\.\d{1,18})?$/.test(raw)) return null;

  const [whole, fraction = ""] = raw.split(".");
  const wei =
    BigInt(whole) * 10n ** 18n + BigInt((fraction + "0".repeat(18)).slice(0, 18));
  if (wei <= 0n) return null;

  return {
    feeEth: raw,
    wei,
    feeWeiHex: `0x${wei.toString(16)}`,
  };
}

export function taggedTxPayload() {
  const payTo = String(process.env.PAY_TO || "").trim();
  const fee = parseTaggedFeeEth();

  if (!BUILDER_CODE || !ERC8021_SUFFIX || isPlaceholderPayTo(payTo) || !fee) {
    return { enabled: false };
  }

  return {
    enabled: true,
    chainId: TAGGED_CHAIN_ID,
    feeEth: fee.feeEth,
    feeWeiHex: fee.feeWeiHex,
    to: payTo,
    data: ERC8021_SUFFIX,
  };
}
