import { publicPulse } from "./chain.mjs";
import { DOCS_QUESTS } from "./docs-quests.mjs";
import { CHAINS } from "./config.mjs";
import {
  SEPOLIA_CHAIN_ID,
  SEPOLIA_NETWORK,
  SEPOLIA_USDC,
  TRACK1_QUESTS,
  TRACK2_CHALLENGES,
  readArenaAddress,
} from "./sepolia-arena.mjs";

export const PROOF_CACHE_TTL_MS = 20_000;
export const GUILD_ROLE_CATALOG = 6;
export const X402SCAN_URL = "https://www.x402scan.com";

const FALLBACK_SNAPSHOT = Object.freeze({
  ok: true,
  cached: true,
  source: "preload",
  updatedAt: null,
  cacheTtlMs: PROOF_CACHE_TTL_MS,
  links: {
    arenaBasescan: null,
    x402scan: X402SCAN_URL,
    discovery: "/.well-known/x402.json",
    llms: "/llms.txt",
    skill: "/skills/arena.md",
  },
  modules: {
    quests: {
      id: "quests",
      ready: true,
      network: "Base Mainnet",
      chainId: 8453,
      catalog: DOCS_QUESTS.length,
    },
    guild: {
      id: "guild",
      ready: true,
      network: "Base Mainnet",
      chainId: 8453,
      catalog: GUILD_ROLE_CATALOG,
    },
    arena: {
      id: "arena",
      ready: true,
      protocol: "x402 v2",
      network: SEPOLIA_NETWORK,
      chainId: SEPOLIA_CHAIN_ID,
      deployed: false,
      status: "preview",
      contract: null,
      usdc: SEPOLIA_USDC,
      quests: TRACK1_QUESTS.length,
      challenges: TRACK2_CHALLENGES.length,
    },
    waf: {
      id: "waf",
      ready: true,
      host: "local",
      status: "ready-on-deploy",
    },
  },
  metrics: {
    docsQuests: DOCS_QUESTS.length,
    guildRoles: GUILD_ROLE_CATALOG,
    arenaQuests: TRACK1_QUESTS.length,
    arenaChallenges: TRACK2_CHALLENGES.length,
    mainnetBlock: null,
    sepoliaBlock: null,
    mainnetGasGwei: null,
    sepoliaGasGwei: null,
  },
});

let cache = {
  expiresAt: 0,
  snapshot: null,
};

function wafModule() {
  const onVercel = Boolean(process.env.VERCEL);
  return {
    id: "waf",
    ready: true,
    host: onVercel ? "vercel" : "local",
    status: onVercel ? "platform" : "ready-on-deploy",
  };
}

function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function arenaLinks(address) {
  return {
    arenaBasescan: address ? `${CHAINS.sepolia.explorerAddress}${address}` : null,
    x402scan: X402SCAN_URL,
    discovery: "/.well-known/x402.json",
    llms: "/llms.txt",
    skill: "/skills/arena.md",
  };
}

export function preloadProofSnapshot() {
  const address = readArenaAddress();
  return {
    ...FALLBACK_SNAPSHOT,
    updatedAt: new Date().toISOString(),
    links: arenaLinks(address),
    modules: {
      ...FALLBACK_SNAPSHOT.modules,
      arena: {
        ...FALLBACK_SNAPSHOT.modules.arena,
        deployed: Boolean(address),
        status: address ? "deployed" : "preview",
        contract: address,
      },
      waf: wafModule(),
    },
  };
}

export function peekProofSnapshot() {
  return cache.snapshot || preloadProofSnapshot();
}

export async function getProofSnapshot({ force = false } = {}) {
  const now = Date.now();
  if (!force && cache.snapshot && cache.expiresAt > now) {
    return { ...cache.snapshot, cached: true };
  }

  const preload = preloadProofSnapshot();
  let pulse = null;
  try {
    pulse = await publicPulse();
  } catch {
    pulse = null;
  }

  const sepolia = pulse?.networks?.sepolia;
  const mainnet = pulse?.networks?.mainnet;
  const snapshot = {
    ...preload,
    cached: false,
    source: pulse?.ok ? "live" : "preload",
    updatedAt: pulse?.updatedAt || preload.updatedAt,
    metrics: {
      ...preload.metrics,
      mainnetBlock: mainnet?.ok ? finiteNumber(mainnet.latestBlock) : cache.snapshot?.metrics?.mainnetBlock ?? null,
      sepoliaBlock: sepolia?.ok ? finiteNumber(sepolia.latestBlock) : cache.snapshot?.metrics?.sepoliaBlock ?? null,
      mainnetGasGwei: mainnet?.ok ? finiteNumber(mainnet.gasPriceGwei) : cache.snapshot?.metrics?.mainnetGasGwei ?? null,
      sepoliaGasGwei: sepolia?.ok ? finiteNumber(sepolia.gasPriceGwei) : cache.snapshot?.metrics?.sepoliaGasGwei ?? null,
    },
  };

  cache = {
    expiresAt: now + PROOF_CACHE_TTL_MS,
    snapshot,
  };
  return snapshot;
}

export function proofSnapshotJson(snapshot = peekProofSnapshot()) {
  return JSON.stringify(snapshot).replace(/</g, "\\u003c");
}
