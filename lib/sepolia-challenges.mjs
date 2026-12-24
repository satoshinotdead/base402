import crypto from "node:crypto";
import { Attribution } from "ox/erc8021";
import { createPublicClient, encodeFunctionData, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { baseSepolia } from "viem/chains";
import { ADDRESS_PATTERN, BUILDER_CODE_PATTERN, TX_HASH_PATTERN } from "./config.mjs";
import { decodeCalldata, encodeBuilderCodes } from "./erc8021.mjs";
import {
  ARENA_ABI,
  SEPOLIA_CHAIN_ID,
  SEPOLIA_NETWORK,
  SEPOLIA_RPC,
  arenaEip712Name,
  parseArenaFeeEth,
  readArenaAddress,
  usingFeeArena,
} from "./sepolia-arena.mjs";

const CHALLENGE_TTL_MS = 10 * 60 * 1000;
const EPHEMERAL_CHALLENGE_SECRET = crypto.randomBytes(32).toString("hex");
const KEY_PATTERN = /^0x[0-9a-fA-F]{64}$/;

function challengeSecret() {
  const configured = String(process.env.SEPOLIA_CHALLENGE_SECRET || "").trim();
  return configured || EPHEMERAL_CHALLENGE_SECRET;
}

function hmacSign(payload) {
  return crypto.createHmac("sha256", challengeSecret()).update(payload).digest("base64url");
}

function encodeToken(body) {
  const payload = Buffer.from(JSON.stringify(body), "utf8").toString("base64url");
  return `${payload}.${hmacSign(payload)}`;
}

function decodeToken(token) {
  const raw = String(token || "").trim();
  const parts = raw.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { ok: false, error: "challengeToken is malformed." };
  }
  const expected = hmacSign(parts[0]);
  const left = Buffer.from(parts[1]);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) {
    return { ok: false, error: "challengeToken signature is invalid." };
  }
  try {
    const body = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    return { ok: true, body };
  } catch {
    return { ok: false, error: "challengeToken payload is invalid." };
  }
}

function schema0Audit(decoded) {
  const codes = decoded.decodedCodes || [];
  const nonEmpty = codes.filter(Boolean);
  return {
    markerPresent: decoded.markerPresent,
    schemaId: decoded.schemaId,
    codesLength: decoded.codesLength,
    decodedCodes: codes,
    validSchema0:
      decoded.markerPresent &&
      decoded.schemaId === 0 &&
      nonEmpty.length > 0 &&
      nonEmpty.length === codes.length,
    multiCode: nonEmpty.length >= 2,
  };
}

async function loadCalldata({ calldata, txHash }) {
  if (calldata) {
    const data = String(calldata).trim();
    if (!/^0x[0-9a-fA-F]*$/.test(data) || data.length % 2 !== 0) {
      const error = new Error("calldata must be 0x-prefixed even-length hex.");
      error.status = 400;
      throw error;
    }
    return { source: "calldata", calldata: data.toLowerCase(), txHash: null, receipt: null };
  }

  const hash = String(txHash || "").trim();
  if (!TX_HASH_PATTERN.test(hash)) {
    const error = new Error("Provide calldata or a 32-byte txHash.");
    error.status = 400;
    throw error;
  }

  const client = createPublicClient({ chain: baseSepolia, transport: http(SEPOLIA_RPC) });
  const [tx, receipt] = await Promise.all([
    client.getTransaction({ hash }),
    client.getTransactionReceipt({ hash }).catch(() => null),
  ]);

  return {
    source: "txHash",
    calldata: (tx.input || "0x").toLowerCase(),
    txHash: hash,
    receipt: receipt
      ? {
          status: receipt.status,
          blockNumber: Number(receipt.blockNumber),
          gasUsed: receipt.gasUsed.toString(),
          from: receipt.from,
          to: receipt.to,
        }
      : null,
    from: tx.from,
    to: tx.to,
    blockNumber: tx.blockNumber == null ? null : Number(tx.blockNumber),
  };
}

export async function verifyCalldataChallenge(body = {}) {
  const loaded = await loadCalldata(body);
  const decoded = decodeCalldata(loaded.calldata);
  const audit = schema0Audit(decoded);
  return {
    ok: true,
    paidVia: "x402",
    challenge: "verify-calldata",
    network: SEPOLIA_NETWORK,
    chainId: SEPOLIA_CHAIN_ID,
    source: loaded.source,
    txHash: loaded.txHash,
    receipt: loaded.receipt,
    audit,
    suffix: decoded.suffix,
    receiptInstructions: [
      "Confirm the transaction succeeded on Base Sepolia (chain id 84532).",
      "Confirm calldata ends with the 16-byte ERC-8021 marker 0x80218021802180218021802180218021.",
      "Confirm schemaId is 0 and at least one Builder Code decoded from the suffix.",
      "Use GET /api/public/inspect?tx=0x…&network=sepolia for a free follow-up decode.",
    ],
  };
}

export function startChainChallenge() {
  const nonce = crypto.randomBytes(8).toString("hex");
  const puzzle = ["bc_yourcode", `bc_${nonce}`];
  const issuedAt = Date.now();
  const expiresAt = issuedAt + CHALLENGE_TTL_MS;
  const challengeToken = encodeToken({
    v: 1,
    nonce,
    puzzle,
    issuedAt,
    expiresAt,
  });

  return {
    ok: true,
    paidVia: "x402",
    challenge: "hmac-chain",
    network: SEPOLIA_NETWORK,
    ttlSeconds: CHALLENGE_TTL_MS / 1000,
    expiresAt: new Date(expiresAt).toISOString(),
    puzzle,
    challengeToken,
    instructions: [
      "Build an ERC-8021 Schema 0 suffix whose codes are exactly the puzzle values, comma-separated.",
      "POST the challengeToken and suffix (or full calldata) to /api/sepolia/challenges/chain/submit before expiry.",
      "Replace bc_yourcode with your own Builder Code only in local experiments; the puzzle value is the expected first code.",
    ],
    encodeHint: Attribution.toDataSuffix({ codes: puzzle }),
  };
}

export function submitChainChallenge(body = {}) {
  const parsed = decodeToken(body.challengeToken);
  if (!parsed.ok) {
    const error = new Error(parsed.error);
    error.status = 400;
    throw error;
  }

  const { nonce, puzzle, expiresAt } = parsed.body || {};
  if (!nonce || !Array.isArray(puzzle) || puzzle.length < 2) {
    const error = new Error("challengeToken payload is incomplete.");
    error.status = 400;
    throw error;
  }
  if (Date.now() > Number(expiresAt)) {
    const error = new Error("challengeToken has expired.");
    error.status = 400;
    throw error;
  }

  const input = String(body.calldata || body.suffix || "").trim();
  if (!input) {
    const error = new Error("Provide suffix or calldata containing the solved ERC-8021 Schema 0 suffix.");
    error.status = 400;
    throw error;
  }

  const decoded = decodeCalldata(input.startsWith("0x") ? input : `0x${input}`);
  const audit = schema0Audit(decoded);
  const expected = puzzle.map((code) => String(code));
  const solved =
    audit.validSchema0 &&
    decoded.decodedCodes.length === expected.length &&
    expected.every((code, index) => decoded.decodedCodes[index] === code);

  if (!solved) {
    const error = new Error("Submitted suffix does not solve the multi-code puzzle.");
    error.status = 400;
    throw error;
  }

  const receiptBody = {
    nonce,
    puzzle: expected,
    codes: decoded.decodedCodes,
    verifiedAt: new Date().toISOString(),
  };
  const chainReceipt = encodeToken(receiptBody);

  return {
    ok: true,
    paidVia: "x402",
    challenge: "hmac-chain",
    verified: true,
    codes: decoded.decodedCodes,
    chainReceipt,
    receipt: receiptBody,
  };
}

async function auditBatchItem(item, index) {
  const loaded = await loadCalldata(item || {});
  const decoded = decodeCalldata(loaded.calldata);
  return {
    index,
    source: loaded.source,
    txHash: loaded.txHash,
    blockNumber: loaded.receipt?.blockNumber ?? loaded.blockNumber ?? null,
    from: loaded.receipt?.from ?? loaded.from ?? null,
    audit: schema0Audit(decoded),
  };
}

export async function batchAuditChallenge(body = {}, depth = "lite") {
  const items = Array.isArray(body.items) ? body.items : Array.isArray(body) ? body : null;
  if (!items || items.length === 0) {
    const error = new Error("Provide a non-empty items array of { calldata } or { txHash }.");
    error.status = 400;
    throw error;
  }
  if (items.length > 12) {
    const error = new Error("A maximum of 12 batch items is supported.");
    error.status = 400;
    throw error;
  }

  const audited = [];
  for (let i = 0; i < items.length; i++) {
    audited.push(await auditBatchItem(items[i], i));
  }

  const allSchema0 = audited.every((item) => item.audit.validSchema0);
  const result = {
    ok: true,
    paidVia: "x402",
    challenge: depth === "deep" ? "batch-audit-deep" : "batch-audit-lite",
    depth,
    network: SEPOLIA_NETWORK,
    itemCount: audited.length,
    allSchema0,
    items: audited,
  };

  if (depth === "deep") {
    const multiCodeCount = audited.filter((item) => item.audit.multiCode).length;
    const blocks = audited.map((item) => item.blockNumber).filter((value) => value != null);
    const sameBlock = blocks.length >= 2 && blocks.every((value) => value === blocks[0]);
    result.deep = {
      multiCodeCount,
      sameBlockPair: sameBlock,
      uniqueBuilders: [...new Set(audited.map((item) => item.from).filter(Boolean))],
      notes: [
        "Deep audit checks Schema 0, multi-code attribution, and whether submitted transactions landed in the same block.",
        "Calldata-only items cannot prove same-block execution; include txHash values for block checks.",
      ],
    };
  }

  return result;
}

function readVoucherSignerKey() {
  const key = String(process.env.SEPOLIA_VOUCHER_SIGNER_KEY || "").trim();
  if (!key) return null;
  if (!KEY_PATTERN.test(key)) {
    const error = new Error("SEPOLIA_VOUCHER_SIGNER_KEY is set but is not a 0x-prefixed 32-byte hex key.");
    error.status = 503;
    throw error;
  }
  return key;
}

export async function issueBossVoucher(body = {}) {
  const builderAddress = String(body.builderAddress || "").trim();
  const builderCode = String(body.builderCode || "").trim();

  if (!ADDRESS_PATTERN.test(builderAddress)) {
    const error = new Error("Provide a 20-byte builderAddress.");
    error.status = 400;
    throw error;
  }
  if (!BUILDER_CODE_PATTERN.test(builderCode)) {
    const error = new Error("builderCode must match ^[a-z0-9_]{1,32}$.");
    error.status = 400;
    throw error;
  }

  const key = readVoucherSignerKey();
  if (!key) {
    const error = new Error(
      "Boss vouchers are unavailable until SEPOLIA_VOUCHER_SIGNER_KEY is configured on the server.",
    );
    error.status = 503;
    throw error;
  }

  const arena = readArenaAddress();
  if (!arena) {
    const error = new Error(
      "Boss vouchers need SEPOLIA_ARENA_ADDRESS or SEPOLIA_ARENA_FEE_ADDRESS so the EIP-712 domain can bind to the deployed contract.",
    );
    error.status = 503;
    throw error;
  }

  const account = privateKeyToAccount(key);
  const nonce = BigInt(`0x${crypto.randomBytes(16).toString("hex")}`);
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 15 * 60);

  const domain = {
    name: arenaEip712Name(),
    version: "1",
    chainId: SEPOLIA_CHAIN_ID,
    verifyingContract: arena,
  };
  const types = {
    BossVoucher: [
      { name: "builder", type: "address" },
      { name: "builderCode", type: "string" },
      { name: "nonce", type: "uint256" },
      { name: "deadline", type: "uint256" },
    ],
  };
  const message = {
    builder: builderAddress,
    builderCode,
    nonce,
    deadline,
  };

  const signature = await account.signTypedData({
    domain,
    types,
    primaryType: "BossVoucher",
    message,
  });

  return {
    ok: true,
    paidVia: "x402",
    challenge: "boss-voucher",
    network: SEPOLIA_NETWORK,
    chainId: SEPOLIA_CHAIN_ID,
    verifyingContract: arena,
    voucherSigner: account.address,
    voucher: {
      builder: builderAddress,
      builderCode,
      nonce: nonce.toString(),
      deadline: deadline.toString(),
      signature,
    },
    claim: {
      method: "claimBossBadge(string builderCode, uint256 nonce, uint256 deadline, bytes signature)",
      note: "Submit claimBossBadge with this voucher and a valid ERC-8021 Schema 0 suffix that includes builderCode.",
      action: {
        to: arena,
        data: `${encodeFunctionData({
          abi: ARENA_ABI,
          functionName: "claimBossBadge",
          args: [builderCode, nonce, deadline, signature],
        })}${encodeBuilderCodes([builderCode]).suffix.slice(2)}`,
        ...(usingFeeArena() ? { value: parseArenaFeeEth().feeWeiHex } : {}),
      },
    },
  };
}

export function challengeErrorStatus(error) {
  if (error?.status === 400 || error?.status === 503) return error.status;
  return 502;
}
