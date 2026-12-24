import { ADDRESS_PATTERN } from "./config.mjs";
import { docsQuestsPayload } from "./docs-quests.mjs";
import { guildRolesPayload } from "./guild.mjs";
import { leaderboardPayload } from "./leaderboard.mjs";
import {
  arenaMetadata,
  arenaQuestActions,
  readArenaAddress,
  readArenaStatus,
} from "./sepolia-arena.mjs";

const PROTOCOL_VERSION = "2024-11-05";
const SERVER_INFO = { name: "base402", version: "1.0.0" };

const TOOLS = [
  {
    name: "get_quests",
    description: "Read the Base Quest catalog and optional wallet progress. Read-only.",
    inputSchema: {
      type: "object",
      properties: {
        address: { type: "string", description: "Optional 0x wallet address" },
      },
    },
  },
  {
    name: "get_guild_roles",
    description: "Read Guild Roles config and optional Base Mainnet wallet status. Read-only.",
    inputSchema: {
      type: "object",
      properties: {
        address: { type: "string", description: "Optional 0x wallet address" },
      },
    },
  },
  {
    name: "get_arena_status",
    description: "Read Sepolia Arena metadata and optional on-chain quest status. Read-only.",
    inputSchema: {
      type: "object",
      properties: {
        address: { type: "string", description: "Optional 0x wallet address" },
      },
    },
  },
  {
    name: "get_leaderboard",
    description: "Read the cached public Arena and Quests leaderboard. Never fabricates rows.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "prepare_quest_tx",
    description:
      "Prepare an unsigned Base Quest transaction for the user to sign in their own wallet. Non-custodial.",
    inputSchema: {
      type: "object",
      properties: {
        questId: { type: "string", description: "Quest id from get_quests" },
      },
      required: ["questId"],
    },
  },
  {
    name: "prepare_arena_step",
    description:
      "Prepare an unsigned Sepolia Arena step for the user to sign in their own wallet. Non-custodial.",
    inputSchema: {
      type: "object",
      properties: {
        step: {
          type: "string",
          description:
            "attribution-check-in | co-build | atomic-batch | sponsored-call | builder-pass",
        },
        code: { type: "string", description: "Optional placeholder Builder Code such as bc_yourcode" },
      },
      required: ["step"],
    },
  },
];

function rpcResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function rpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

function textResult(payload) {
  return {
    content: [{ type: "text", text: JSON.stringify(payload) }],
    structuredContent: payload,
  };
}

function optionalAddress(value) {
  const address = String(value || "").trim();
  if (!address) return null;
  if (!ADDRESS_PATTERN.test(address)) {
    const error = new Error("Provide a 20-byte wallet address.");
    error.status = 400;
    throw error;
  }
  return address;
}

function stripSecrets(value) {
  if (Array.isArray(value)) return value.map(stripSecrets);
  if (!value || typeof value !== "object") return value;
  const next = {};
  for (const [key, entry] of Object.entries(value)) {
    if (
      key === "builderCode" ||
      key === "erc8021Suffix" ||
      key === "suffix" ||
      key === "suffixes" ||
      key === "payTo"
    ) {
      continue;
    }
    next[key] = stripSecrets(entry);
  }
  return next;
}

function unsignedQuest(action) {
  if (!action) return null;
  const tx = {
    unsigned: true,
    custodial: false,
    chainId: action.chainId,
    value: action.value,
    data: action.data,
  };
  if (action.to) tx.to = action.to;
  return tx;
}

function unsignedArena(step, actions) {
  if (!actions?.to) return null;
  if (step === "atomic-batch") {
    return {
      unsigned: true,
      custodial: false,
      chainId: actions.chainId,
      to: actions.to,
      calls: (actions.actions["atomic-batch"]?.calls || []).map((call) => ({
        to: call.to,
        data: call.data,
        value: call.value || "0x0",
      })),
    };
  }
  const action = actions.actions[step];
  if (!action) return null;
  return {
    unsigned: true,
    custodial: false,
    chainId: actions.chainId,
    to: action.to,
    data: action.data,
    value: action.value || "0x0",
  };
}

async function callTool(name, args, origin) {
  if (name === "get_quests") {
    const payload = await docsQuestsPayload(optionalAddress(args?.address));
    return textResult(
      stripSecrets({
        enabled: payload.enabled,
        chainId: payload.chainId,
        feeEth: payload.feeEth,
        total: payload.total,
        completedCount: payload.completedCount,
        sections: payload.sections,
        quests: (payload.quests || []).map((quest) => ({
          id: quest.id,
          section: quest.section,
          title: quest.title,
          description: quest.description,
          docsUrl: quest.docsUrl,
          completed: quest.completed,
        })),
      }),
    );
  }

  if (name === "get_guild_roles") {
    const payload = await guildRolesPayload(optionalAddress(args?.address));
    return textResult(
      stripSecrets({
        enabled: payload.enabled,
        chainId: payload.chainId,
        txFeeEth: payload.txFeeEth,
        deployFeeEth: payload.deployFeeEth,
        wallet: payload.wallet
          ? {
              address: payload.wallet.address,
              ethBalance: payload.wallet.ethBalance,
              usdcBalance: payload.wallet.usdcBalance,
              hasBasename: payload.wallet.hasBasename,
              txCount: payload.wallet.txCount,
            }
          : null,
      }),
    );
  }

  if (name === "get_arena_status") {
    const address = optionalAddress(args?.address);
    const meta = arenaMetadata(origin);
    const status = address ? await readArenaStatus(address) : null;
    return textResult(
      stripSecrets({
        deployed: Boolean(meta.contract?.deployed),
        status: meta.contract?.status,
        network: meta.network,
        chainId: meta.chainId,
        quests: status?.quests || null,
        builderPass: status?.builderPass || null,
        bossBadge: status?.bossBadge || null,
      }),
    );
  }

  if (name === "get_leaderboard") {
    const payload = await leaderboardPayload();
    return textResult({
      deployed: payload.deployed,
      total: payload.total,
      cached: payload.cached,
      rows: (payload.rows || []).map((row) => ({
        rank: row.rank,
        display: row.display,
        arenaCompleted: row.arenaCompleted,
        questsCompleted: row.questsCompleted,
        builderPass: row.builderPass,
        bossBadge: row.bossBadge,
      })),
    });
  }

  if (name === "prepare_quest_tx") {
    const questId = String(args?.questId || "").trim();
    const payload = await docsQuestsPayload(null);
    const quest = (payload.quests || []).find((entry) => entry.id === questId);
    if (!quest) {
      const error = new Error("Unknown questId.");
      error.status = 400;
      throw error;
    }
    if (!payload.enabled || !quest.action) {
      return textResult({
        unsigned: true,
        custodial: false,
        enabled: false,
        questId,
        message: "Quest transactions stay disabled until the app is safely configured.",
      });
    }
    return textResult({
      enabled: true,
      questId,
      title: quest.title,
      transaction: unsignedQuest(quest.action),
    });
  }

  if (name === "prepare_arena_step") {
    const step = String(args?.step || "").trim();
    const allowed = new Set([
      "attribution-check-in",
      "co-build",
      "atomic-batch",
      "sponsored-call",
      "builder-pass",
    ]);
    if (!allowed.has(step)) {
      const error = new Error("Unknown arena step.");
      error.status = 400;
      throw error;
    }
    if (!readArenaAddress()) {
      return textResult({
        unsigned: true,
        custodial: false,
        enabled: false,
        step,
        message: "Arena stays in preview until the Base Sepolia contract is configured.",
      });
    }
    const actions = arenaQuestActions(args?.code);
    if (!actions) {
      const error = new Error("Builder Code must match ^[a-z0-9_]{1,32}$.");
      error.status = 400;
      throw error;
    }
    return textResult({
      enabled: true,
      step,
      transaction: unsignedArena(step, actions),
    });
  }

  const error = new Error(`Unknown tool: ${name}`);
  error.status = 400;
  throw error;
}

export function mcpToolList() {
  return TOOLS;
}

export async function handleMcpRpc(body, origin) {
  const message = body && typeof body === "object" ? body : {};
  const id = message.id ?? null;
  const method = String(message.method || "");

  if (method === "initialize") {
    return rpcResult(id, {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: { tools: { listChanged: false } },
      serverInfo: SERVER_INFO,
      instructions:
        "Base402 MCP is read-only plus unsigned transaction preparation. Sign in your own wallet. No private keys.",
    });
  }

  if (method === "notifications/initialized" || method === "initialized") {
    return null;
  }

  if (method === "ping") {
    return rpcResult(id, {});
  }

  if (method === "tools/list") {
    return rpcResult(id, { tools: TOOLS });
  }

  if (method === "tools/call") {
    const name = String(message.params?.name || "");
    try {
      const result = await callTool(name, message.params?.arguments || {}, origin);
      return rpcResult(id, result);
    } catch (error) {
      return rpcError(id, error?.status === 400 ? -32602 : -32000, error instanceof Error ? error.message : String(error));
    }
  }

  if (!method) {
    return rpcError(id, -32600, "Invalid JSON-RPC request");
  }
  return rpcError(id, -32601, `Method not found: ${method}`);
}

export function mcpDiscovery() {
  return {
    ok: true,
    name: SERVER_INFO.name,
    protocol: "mcp",
    protocolVersion: PROTOCOL_VERSION,
    transport: "json-rpc",
    custodial: false,
    tools: TOOLS.map((tool) => tool.name),
  };
}
