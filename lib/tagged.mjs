import {
  ADDRESS_PATTERN,
  BUILDER_CODE,
  DEFAULT_PAY_TO,
  ERC8021_SUFFIX,
} from "./config.mjs";
import { feeUsdFromEth, parseFeeEth } from "./fees.mjs";
import { getEthUsdPrice } from "./price.mjs";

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
  return parseFeeEth(value, DEFAULT_FEE_ETH);
}

export async function taggedTxPayload() {
  const payTo = String(process.env.PAY_TO || "").trim();
  const fee = parseTaggedFeeEth();
  const ethUsdPrice = await getEthUsdPrice();

  if (!BUILDER_CODE || !ERC8021_SUFFIX || isPlaceholderPayTo(payTo) || !fee) {
    return { enabled: false, ethUsdPrice };
  }

  return {
    enabled: true,
    chainId: TAGGED_CHAIN_ID,
    feeEth: fee.feeEth,
    feeWeiHex: fee.feeWeiHex,
    feeUsd: feeUsdFromEth(fee.feeEth, ethUsdPrice),
    ethUsdPrice,
    to: payTo,
    data: ERC8021_SUFFIX,
  };
}
