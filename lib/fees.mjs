const FEE_PATTERN = /^\d+(\.\d{1,18})?$/;

export function parseFeeEth(value, fallback) {
  const raw = String(value ?? fallback).trim() || fallback;
  if (!FEE_PATTERN.test(raw)) return null;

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

export function formatUsdAmount(usd) {
  if (typeof usd !== "number" || !Number.isFinite(usd) || usd < 0) return null;
  if (usd >= 0.01) return `~$${usd.toFixed(2)}`;
  if (usd >= 0.0001) return `~$${usd.toFixed(4)}`;
  return `~$${usd.toFixed(6)}`;
}

export function feeUsdFromEth(feeEth, ethUsdPrice) {
  if (typeof ethUsdPrice !== "number" || !Number.isFinite(ethUsdPrice) || ethUsdPrice <= 0) {
    return null;
  }
  const eth = Number(feeEth);
  if (!Number.isFinite(eth) || eth <= 0) return null;
  return formatUsdAmount(eth * ethUsdPrice);
}

export function feeDisplay(feeEth, feeUsd) {
  const eth = String(feeEth || "").trim();
  if (!eth) return "";
  return feeUsd ? `${eth} ETH (${feeUsd})` : `${eth} ETH`;
}
