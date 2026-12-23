const USER_REJECT_CODES = new Set([4001, "4001", "ACTION_REJECTED"]);
const UNSUPPORTED_CODES = new Set([-32601, -32004, 4200, "-32601", "-32004", "4200"]);

function collectErrorCodes(error) {
  return [error?.code, error?.data?.code, error?.error?.code, error?.cause?.code, error?.info?.error?.code];
}

function collectErrorText(error) {
  return [
    error?.name,
    error?.message,
    error?.shortMessage,
    error?.details,
    error?.data?.name,
    error?.data?.message,
    error?.error?.name,
    error?.error?.message,
    error?.cause?.name,
    error?.cause?.message,
    error?.info?.error?.message,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function isUserRejectedWalletError(error) {
  if (!error) return false;
  if (collectErrorCodes(error).some((code) => USER_REJECT_CODES.has(code) || Number(code) === 4001)) {
    return true;
  }
  const text = collectErrorText(error);
  return (
    text.includes("user rejected") ||
    text.includes("user denied") ||
    text.includes("rejected the request") ||
    text.includes("request rejected") ||
    text.includes("denied transaction") ||
    text.includes("transaction rejected")
  );
}

export function isEip5792UnsupportedError(error) {
  if (!error || isUserRejectedWalletError(error)) return false;
  if (collectErrorCodes(error).some((code) => UNSUPPORTED_CODES.has(code) || UNSUPPORTED_CODES.has(Number(code)))) {
    return true;
  }
  const names = [error?.name, error?.data?.name, error?.error?.name, error?.cause?.name]
    .map((name) => String(name || ""))
    .join(" ");
  if (/UnsupportedProviderMethodError|MethodNotFoundRpcError|MethodNotFoundError/i.test(names)) {
    return true;
  }
  const text = collectErrorText(error);
  if (text.includes("unsupportedprovidermethod")) return true;
  if (
    text.includes("method not found") ||
    text.includes("method not supported") ||
    text.includes("unsupported method") ||
    text.includes("does not exist / is not available")
  ) {
    return true;
  }
  const mentionsBatch =
    text.includes("wallet_sendcalls") || text.includes("eip-5792") || text.includes("eip5792") || text.includes("sendcalls");
  const mentionsUnsupported =
    text.includes("not support") ||
    text.includes("unsupported") ||
    text.includes("not found") ||
    text.includes("does not exist") ||
    text.includes("unavailable") ||
    text.includes("not available");
  return mentionsBatch && mentionsUnsupported;
}

export function appendArenaDataSuffix(data, suffix) {
  const calldata = typeof data === "string" && data.startsWith("0x") ? data : "0x";
  const rawSuffix = String(suffix || "").trim();
  if (!rawSuffix || rawSuffix === "0x") return calldata;
  const suffixHex = (rawSuffix.startsWith("0x") ? rawSuffix.slice(2) : rawSuffix).toLowerCase();
  if (!/^[0-9a-f]*$/.test(suffixHex) || suffixHex.length === 0) return calldata;
  if (calldata.toLowerCase().endsWith(suffixHex)) return calldata;
  return `0x${calldata.slice(2)}${suffixHex}`;
}

export function arenaReceiptSucceeded(receipt) {
  if (!receipt) return false;
  const status = receipt.status;
  return status === "0x1" || status === 1 || status === "success" || status === true;
}

export function sequentialBatchCalls(action) {
  const calls = Array.isArray(action?.calls) ? action.calls : [];
  return calls.map((call) => ({
    to: call.to,
    data: appendArenaDataSuffix(call.data, action?.dataSuffix),
    value: call.value || "0x0",
  }));
}
