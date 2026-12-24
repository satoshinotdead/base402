import { createPublicClient, http, parseAbiItem } from "viem";
import { baseSepolia } from "viem/chains";
import { ADDRESS_PATTERN, CHAINS } from "./config.mjs";
import { docsQuestsPayload } from "./docs-quests.mjs";
import { linkedHandle, linkedHandleMap } from "./handles.mjs";
import {
  ARENA_ABI,
  arenaClient,
  questFlags,
  readArenaAddress,
  readArenaStatus,
} from "./sepolia-arena.mjs";

const CACHE_TTL_MS = 45_000;
const MAX_ROWS = 25;
const LOG_LOOKBACK = 80_000n;
const BLOCKSCOUT_LOGS = `${CHAINS.sepolia.blockscout}/api/v2/addresses`;

const ARENA_EVENTS = [
  parseAbiItem("event AttributedCheckIn(address indexed builder, string codes)"),
  parseAbiItem("event CoBuildRecorded(address indexed builder, bytes32 indexed projectId, string codes)"),
  parseAbiItem("event BatchQuestCompleted(address indexed builder, string codes)"),
  parseAbiItem("event SponsoredCallRecorded(address indexed builder, string codes)"),
  parseAbiItem("event BuilderPassMinted(address indexed builder, uint256 indexed tokenId, string builderCode, uint8 questMask)"),
  parseAbiItem("event BossBadgeMinted(address indexed builder, uint256 indexed tokenId, string builderCode, uint256 nonce)"),
];

let cache = { at: 0, payload: null };

function shorten(address) {
  const value = String(address || "");
  if (!ADDRESS_PATTERN.test(value)) return "";
  return `${value.slice(0, 6)}…${value.slice(-4)}`;
}

function scoreOf(row) {
  return (
    (Number(row.arenaCompleted) || 0) * 10 +
    (row.builderPass ? 15 : 0) +
    (row.bossBadge ? 25 : 0) +
    (Number(row.questsCompleted) || 0)
  );
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { accept: "application/json", "user-agent": "base402-leaderboard" },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function buildersFromBlockscout(arena) {
  const found = new Set();
  let url = `${BLOCKSCOUT_LOGS}/${arena}/logs`;
  for (let page = 0; page < 4 && url; page += 1) {
    const json = await fetchJson(url);
    const items = Array.isArray(json?.items) ? json.items : [];
    for (const item of items) {
      const topics = Array.isArray(item?.topics) ? item.topics : [];
      const topic1 = String(topics[1] || "");
      if (/^0x0{24}[0-9a-fA-F]{40}$/.test(topic1)) {
        found.add(`0x${topic1.slice(26)}`.toLowerCase());
      }
      const decoded = item?.decoded?.parameters;
      if (Array.isArray(decoded)) {
        for (const param of decoded) {
          const value = String(param?.value || "");
          if (ADDRESS_PATTERN.test(value)) found.add(value.toLowerCase());
        }
      }
    }
    const next = json?.next_page_params;
    if (!next || typeof next !== "object") break;
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) {
      if (value != null) query.set(key, String(value));
    }
    url = `${BLOCKSCOUT_LOGS}/${arena}/logs?${query.toString()}`;
  }
  return found;
}

async function buildersFromRpc(arena) {
  const client = arenaClient();
  const latest = await client.getBlockNumber();
  const fromEnv = String(process.env.SEPOLIA_ARENA_FROM_BLOCK || "").trim();
  const fromBlock = /^\d+$/.test(fromEnv)
    ? BigInt(fromEnv)
    : latest > LOG_LOOKBACK
      ? latest - LOG_LOOKBACK
      : 0n;
  const found = new Set();
  for (const event of ARENA_EVENTS) {
    try {
      const logs = await client.getLogs({
        address: arena,
        event,
        fromBlock,
        toBlock: latest,
      });
      for (const log of logs) {
        const builder = String(log.args?.builder || "").toLowerCase();
        if (ADDRESS_PATTERN.test(builder)) found.add(builder);
      }
    } catch {
      /* public RPCs can reject wide log ranges */
    }
  }
  return found;
}

async function discoverBuilders(arena) {
  const found = new Set();
  try {
    for (const address of await buildersFromBlockscout(arena)) found.add(address);
  } catch {
    /* fall through to RPC */
  }
  if (found.size === 0) {
    try {
      for (const address of await buildersFromRpc(arena)) found.add(address);
    } catch {
      /* leave empty rather than invent rows */
    }
  }
  return [...found].slice(0, 80);
}

async function readBuilderRow(arena, address, handles) {
  const client = createPublicClient({
    chain: baseSepolia,
    transport: http(CHAINS.sepolia.rpc),
  });
  const [mask, builderPassId, bossBadgeId] = await Promise.all([
    client.readContract({
      address: arena,
      abi: ARENA_ABI,
      functionName: "completedMask",
      args: [address],
    }),
    client.readContract({
      address: arena,
      abi: ARENA_ABI,
      functionName: "builderPassId",
      args: [address],
    }),
    client.readContract({
      address: arena,
      abi: ARENA_ABI,
      functionName: "bossBadgeId",
      args: [address],
    }),
  ]);
  const quests = questFlags(mask);
  const row = {
    address,
    display: handles.get(address) ? `@${handles.get(address)}` : shorten(address),
    handle: handles.get(address) || null,
    arenaCompleted: quests.completedCount,
    builderPass: builderPassId > 0n,
    bossBadge: bossBadgeId > 0n,
    questsCompleted: 0,
  };
  row.score = scoreOf(row);
  return row;
}

async function attachQuestCounts(rows) {
  const top = rows.slice(0, 8);
  await Promise.all(
    top.map(async (row) => {
      try {
        const payload = await docsQuestsPayload(row.address);
        row.questsCompleted = Number(payload.completedCount) || 0;
        row.score = scoreOf(row);
      } catch {
        row.questsCompleted = 0;
      }
    }),
  );
}

export async function leaderboardPayload({ refresh = false } = {}) {
  if (!refresh && cache.payload && Date.now() - cache.at < CACHE_TTL_MS) {
    return { ...cache.payload, cached: true };
  }

  const arena = readArenaAddress();
  const handles = await linkedHandleMap();
  const empty = {
    ok: true,
    cached: false,
    source: "sepolia-arena",
    deployed: Boolean(arena),
    updatedAt: new Date().toISOString(),
    total: 0,
    rows: [],
  };

  if (!arena) {
    cache = { at: Date.now(), payload: empty };
    return empty;
  }

  const builders = await discoverBuilders(arena);
  const rows = [];
  for (const address of builders) {
    try {
      const row = await readBuilderRow(arena, address, handles);
      if (row.score > 0) rows.push(row);
    } catch {
      /* skip unreadable builders */
    }
  }

  rows.sort((a, b) => b.score - a.score || a.address.localeCompare(b.address));
  await attachQuestCounts(rows);
  rows.sort((a, b) => b.score - a.score || a.address.localeCompare(b.address));

  const payload = {
    ok: true,
    cached: false,
    source: "sepolia-arena",
    deployed: true,
    updatedAt: new Date().toISOString(),
    total: rows.length,
    rows: rows.slice(0, MAX_ROWS).map((row, index) => ({
      rank: index + 1,
      display: row.display,
      handle: row.handle,
      address: row.address,
      arenaCompleted: row.arenaCompleted,
      builderPass: row.builderPass,
      bossBadge: row.bossBadge,
      questsCompleted: row.questsCompleted,
      score: row.score,
    })),
  };
  cache = { at: Date.now(), payload };
  return payload;
}

export async function progressPayload(address) {
  const wallet = String(address || "").trim();
  if (!ADDRESS_PATTERN.test(wallet)) {
    const error = new Error("Provide a 20-byte wallet address via ?address=0x…");
    error.status = 400;
    throw error;
  }

  const [arena, quests, handle] = await Promise.all([
    readArenaStatus(wallet),
    docsQuestsPayload(wallet).catch(() => null),
    linkedHandle(wallet),
  ]);

  const arenaCompleted = Number(arena?.quests?.completedCount) || 0;
  const arenaTotal = Number(arena?.quests?.total) || 5;
  const questsCompleted = Number(quests?.completedCount) || 0;
  const questsTotal = Number(quests?.total) || 0;

  return {
    ok: true,
    address: wallet.toLowerCase(),
    display: handle ? `@${handle}` : shorten(wallet),
    handle: handle || null,
    arena: {
      status: arena?.status || "not_deployed",
      completed: arenaCompleted,
      total: arenaTotal,
      builderPass: Boolean(arena?.builderPass?.owned),
      bossBadge: Boolean(arena?.bossBadge?.owned),
    },
    quests: {
      completed: questsCompleted,
      total: questsTotal,
    },
  };
}

export function resetLeaderboardCache() {
  cache = { at: 0, payload: null };
}

export function leaderboardCacheAgeMs() {
  return cache.at ? Date.now() - cache.at : null;
}
