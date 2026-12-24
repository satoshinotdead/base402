import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createPublicClient, http, verifyMessage } from "viem";
import { base, baseSepolia } from "viem/chains";
import { ADDRESS_PATTERN, CHAINS } from "./config.mjs";

const HANDLE_PATTERN = /^[A-Za-z0-9_]{1,15}$/;
const MESSAGE_TTL_MS = 10 * 60 * 1000;
const STORE_PATH = path.join(os.tmpdir(), "base402-handles.json");

const memory = new Map();
let loaded = false;

export function normalizeHandle(value) {
  const raw = String(value || "")
    .trim()
    .replace(/^@+/, "");
  if (!HANDLE_PATTERN.test(raw)) return null;
  return raw;
}

export function buildHandleLinkMessage({ address, handle, issuedAt }) {
  const wallet = String(address || "").trim().toLowerCase();
  const name = normalizeHandle(handle);
  const issued = String(issuedAt || new Date().toISOString());
  if (!ADDRESS_PATTERN.test(wallet) || !name) return null;
  return [
    "Base402 X handle link",
    `Wallet: ${wallet}`,
    `Handle: @${name}`,
    `Issued At: ${issued}`,
    "This signature proves wallet ownership. Base402 never asks for a private key.",
  ].join("\n");
}

export function parseHandleLinkMessage(message) {
  const text = String(message || "");
  const wallet = text.match(/^Wallet:\s*(0x[0-9a-fA-F]{40})$/m)?.[1] || "";
  const handle = normalizeHandle(text.match(/^Handle:\s*@?([A-Za-z0-9_]{1,15})$/m)?.[1] || "");
  const issuedAt = text.match(/^Issued At:\s*(.+)$/m)?.[1]?.trim() || "";
  if (!text.startsWith("Base402 X handle link")) return null;
  if (!ADDRESS_PATTERN.test(wallet) || !handle || !issuedAt) return null;
  const issuedMs = Date.parse(issuedAt);
  if (!Number.isFinite(issuedMs)) return null;
  return {
    address: wallet.toLowerCase(),
    handle,
    issuedAt,
    issuedMs,
  };
}

async function loadStore() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const json = JSON.parse(raw);
    if (json && typeof json === "object") {
      for (const [address, entry] of Object.entries(json)) {
        if (!ADDRESS_PATTERN.test(address) || !entry?.handle) continue;
        const handle = normalizeHandle(entry.handle);
        if (!handle) continue;
        memory.set(address.toLowerCase(), {
          handle,
          linkedAt: entry.linkedAt || null,
        });
      }
    }
  } catch {
    /* empty or unreadable store is fine */
  }
}

async function persistStore() {
  try {
    await mkdir(path.dirname(STORE_PATH), { recursive: true });
    const json = {};
    for (const [address, entry] of memory.entries()) {
      json[address] = entry;
    }
    await writeFile(STORE_PATH, JSON.stringify(json), "utf8");
  } catch {
    /* serverless /tmp may be unavailable; memory still works */
  }
}

async function verifyOwnership(address, message, signature) {
  const clients = [
    createPublicClient({ chain: base, transport: http(CHAINS.mainnet.rpc) }),
    createPublicClient({ chain: baseSepolia, transport: http(CHAINS.sepolia.rpc) }),
  ];
  for (const client of clients) {
    try {
      if (await client.verifyMessage({ address, message, signature })) return true;
    } catch {
      /* try the next chain, then EOA recovery */
    }
  }
  try {
    return await verifyMessage({ address, message, signature });
  } catch {
    return false;
  }
}

export async function linkedHandle(address) {
  await loadStore();
  const key = String(address || "").trim().toLowerCase();
  return memory.get(key)?.handle || null;
}

export async function linkedHandleMap() {
  await loadStore();
  const map = new Map();
  for (const [address, entry] of memory.entries()) {
    map.set(address, entry.handle);
  }
  return map;
}

export async function linkHandle({ address, handle, message, signature }) {
  const wallet = String(address || "").trim();
  const name = normalizeHandle(handle);
  const parsed = parseHandleLinkMessage(message);
  if (!ADDRESS_PATTERN.test(wallet)) {
    const error = new Error("Provide a 20-byte wallet address.");
    error.status = 400;
    throw error;
  }
  if (!name) {
    const error = new Error("Provide a valid X handle.");
    error.status = 400;
    throw error;
  }
  if (!parsed || parsed.address !== wallet.toLowerCase() || parsed.handle !== name) {
    const error = new Error("Signed message does not match this wallet and handle.");
    error.status = 400;
    throw error;
  }
  if (Math.abs(Date.now() - parsed.issuedMs) > MESSAGE_TTL_MS) {
    const error = new Error("Signed message expired. Request a new one.");
    error.status = 400;
    throw error;
  }
  const sig = String(signature || "").trim();
  if (!/^0x[0-9a-fA-F]+$/.test(sig) || sig.length < 132) {
    const error = new Error("Provide an EIP-191 wallet signature.");
    error.status = 400;
    throw error;
  }

  const valid = await verifyOwnership(wallet, String(message), sig);
  if (!valid) {
    const error = new Error("Wallet signature could not be verified.");
    error.status = 401;
    throw error;
  }

  await loadStore();
  memory.set(wallet.toLowerCase(), {
    handle: name,
    linkedAt: new Date().toISOString(),
  });
  await persistStore();
  return {
    ok: true,
    address: wallet.toLowerCase(),
    handle: name,
  };
}

export function resetHandleStore() {
  memory.clear();
  loaded = true;
}
