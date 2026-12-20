import { Attribution } from "ox/erc8021";
import { BUILDER_CODE_PATTERN, ERC8021_MARKER } from "./config.mjs";

const MARKER_HEX = ERC8021_MARKER.slice(2).toLowerCase();

export function parseBuilderCodes(input) {
  if (input == null || String(input).trim() === "") {
    return { ok: false, error: "Provide a Builder Code via ?code= (comma-separated codes are allowed)." };
  }

  const codes = String(input)
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (codes.length === 0) {
    return { ok: false, error: "Provide at least one Builder Code." };
  }

  if (codes.length > 8) {
    return { ok: false, error: "A maximum of 8 comma-separated Builder Codes is supported." };
  }

  for (const code of codes) {
    if (!BUILDER_CODE_PATTERN.test(code)) {
      return {
        ok: false,
        error: `Invalid Builder Code "${code}". Codes must match ^[a-z0-9_]{1,32}$.`,
      };
    }
  }

  return { ok: true, codes };
}

export function encodeBuilderCodes(codes) {
  const suffix = Attribution.toDataSuffix({ codes });
  const byteLength = (suffix.length - 2) / 2;
  const joined = codes.join(",");
  const codesByteLength = Buffer.byteLength(joined, "ascii");

  return {
    codes,
    suffix,
    byteLength,
    schemaId: 0,
    codesLength: codesByteLength,
    marker: ERC8021_MARKER,
    layout: {
      codesHex: suffix.slice(0, 2 + codesByteLength * 2),
      codesLengthByte: `0x${codesByteLength.toString(16).padStart(2, "0")}`,
      schemaIdByte: "0x00",
      marker: ERC8021_MARKER,
    },
  };
}

export function snippetsForCodes(codes, suffix) {
  const codesLiteral = JSON.stringify(codes);
  const primary = codes[0];

  const viem = `import { Attribution } from "ox/erc8021";
import { createWalletClient, http } from "viem";
import { baseSepolia } from "viem/chains";

// ERC-8021 Schema 0 suffix for ${codes.join(", ")}
export const DATA_SUFFIX = Attribution.toDataSuffix({
  codes: ${codesLiteral},
});
// ${suffix}

export const walletClient = createWalletClient({
  chain: baseSepolia,
  transport: http("https://sepolia.base.org"),
  dataSuffix: DATA_SUFFIX,
});`;

  const x402 = `import { BUILDER_CODE_KEY } from "@x402/evm";
import { BUILDER_CODE, declareBuilderCodeExtension } from "@x402/extensions/builder-code";

// BUILDER_CODE_KEY === "${"builder-code"}" — x402 settlement attribution key
export const builderCodeKey = BUILDER_CODE_KEY;

// Declare this app's Builder Code on a paid x402 route.
// The facilitator appends an ERC-8021 suffix to settlement calldata.
export const builderCodeExtension = {
  [BUILDER_CODE]: declareBuilderCodeExtension("${primary}"),
};`;

  return { viem, x402 };
}

function hexByteLength(data) {
  if (!data || data === "0x") return 0;
  const hex = data.startsWith("0x") ? data.slice(2) : data;
  return Math.floor(hex.length / 2);
}

function readSchema0(data) {
  const hex = data.toLowerCase();
  if (!hex.endsWith(MARKER_HEX) || hex.length < 2 + 36) return null;
  const schemaId = Number.parseInt(hex.slice(-34, -32), 16);
  if (schemaId !== 0) return null;
  const codesLength = Number.parseInt(hex.slice(-36, -34), 16);
  return { schemaId, codesLength };
}

export function decodeCalldata(input) {
  const data = (input || "0x").toLowerCase();
  const calldataBytes = hexByteLength(data);
  const markerPresent = data.endsWith(MARKER_HEX);
  const attribution = markerPresent ? Attribution.fromData(data) : undefined;

  let schemaId = null;
  let codesLength = null;
  let decodedCodes = [];
  let schema2 = null;
  let suffix = null;

  if (markerPresent && data.length >= 2 + 36) {
    schemaId = Number.parseInt(data.slice(-34, -32), 16);
    suffix = `0x${extractSuffix(data, schemaId)}`;
  }

  if (attribution) {
    schemaId = attribution.id ?? schemaId ?? 0;
    if (schemaId === 0 || schemaId === 1) {
      decodedCodes = [...(attribution.codes || [])];
      const schema0 = readSchema0(data);
      codesLength = schema0?.codesLength ?? decodedCodes.join(",").length;
    } else if (schemaId === 2) {
      decodedCodes = [
        attribution.appCode,
        attribution.walletCode,
        ...(attribution.serviceCodes || []),
      ].filter(Boolean);
      schema2 = {
        appCode: attribution.appCode || null,
        walletCode: attribution.walletCode || null,
        serviceCodes: attribution.serviceCodes ? [...attribution.serviceCodes] : [],
        metadata: attribution.metadata || null,
      };
      if (data.length >= 2 + 38) {
        codesLength = Number.parseInt(data.slice(-38, -34), 16);
      }
    }
  } else if (markerPresent && schemaId === 0) {
    const schema0 = readSchema0(data);
    codesLength = schema0?.codesLength ?? null;
  }

  return {
    marker: ERC8021_MARKER,
    markerPresent,
    schemaId,
    codesLength,
    decodedCodes,
    schema2,
    suffix,
    calldataBytes,
    attribution: attribution || null,
  };
}

function extractSuffix(data, schemaId) {
  const hex = data.startsWith("0x") ? data.slice(2) : data;
  if (schemaId === 0 || schemaId === 1) {
    if (hex.length < 36) return hex;
    const codesLength = Number.parseInt(hex.slice(-36, -34), 16);
    const suffixBytes = codesLength + 1 + 1 + 16;
    if (schemaId === 1) {
      // Schema 1 includes a registry prefix; fall back to marker-terminated tail via fromData.
      return hex.slice(-Math.min(hex.length, (suffixBytes + 32) * 2));
    }
    return hex.slice(-(suffixBytes * 2));
  }
  if (schemaId === 2 && hex.length >= 38) {
    const cborLength = Number.parseInt(hex.slice(-38, -34), 16);
    const suffixBytes = cborLength + 2 + 1 + 16;
    return hex.slice(-(suffixBytes * 2));
  }
  return hex.slice(-32);
}

export function grantReadiness({ decoded, receiptStatus, builderCode }) {
  const checks = [
    {
      id: "marker",
      label: "Calldata ends with the 16-byte ERC-8021 marker",
      pass: decoded.markerPresent,
    },
    {
      id: "schema",
      label: "Schema ID is a recognized ERC-8021 schema (0, 1, or 2)",
      pass: decoded.schemaId === 0 || decoded.schemaId === 1 || decoded.schemaId === 2,
    },
    {
      id: "codes",
      label: "At least one Builder Code decoded from the suffix",
      pass: decoded.decodedCodes.length > 0,
    },
    {
      id: "success",
      label: "Transaction succeeded on-chain",
      pass: receiptStatus === "success",
    },
  ];

  if (builderCode) {
    checks.push({
      id: "projectCode",
      label: "Suffix includes this service's Builder Code",
      pass: decoded.decodedCodes.includes(builderCode),
    });
  }

  const attributionReady =
    decoded.markerPresent &&
    decoded.decodedCodes.length > 0 &&
    receiptStatus === "success";

  return {
    ready: attributionReady,
    projectAttributed: Boolean(builderCode) && decoded.decodedCodes.includes(builderCode),
    checks,
  };
}
