export function stringifyTypedData(value) {
  return JSON.stringify(value, (_key, current) => (typeof current === "bigint" ? current.toString() : current));
}

export function paymentSignatureHeaders(encoded) {
  if (typeof encoded === "string" && encoded) {
    return {
      "PAYMENT-SIGNATURE": encoded,
      "X-PAYMENT": encoded,
    };
  }
  if (encoded && typeof encoded === "object") {
    return encoded;
  }
  return {};
}

export function stringifyJsonSafe(value) {
  return JSON.stringify(value, (_key, current) => (typeof current === "bigint" ? current.toString() : current));
}
