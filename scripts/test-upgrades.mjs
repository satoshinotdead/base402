import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import {
  DOCS_QUESTS,
  DOCS_QUEST_SECTIONS,
  buildTaggedQuestData,
  matchQuestCompletions,
} from "../lib/docs-quests.mjs";
import { summarizeEquitiesCatalog } from "../lib/equities.mjs";
import {
  buildHandleLinkMessage,
  linkHandle,
  normalizeHandle,
  parseHandleLinkMessage,
  resetHandleStore,
} from "../lib/handles.mjs";
import { leaderboardPayload, resetLeaderboardCache } from "../lib/leaderboard.mjs";
import { handleMcpRpc, mcpDiscovery } from "../lib/mcp.mjs";
import { renderProgressSvg } from "../lib/og-progress.mjs";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(DOCS_QUESTS.length === 16, "quest catalog should include the equities track");
assert(
  DOCS_QUEST_SECTIONS.some((section) => section.id === "equities-x402"),
  "missing equities-x402 section",
);
assert(
  DOCS_QUESTS.filter((quest) => quest.section === "equities-x402").length === 4,
  "equities track should stay concise",
);

const suffix = "0x62635f74657374313233340b0080218021802180218021802180218021";
const tagged = buildTaggedQuestData("equities-catalog", suffix);
const matches = matchQuestCompletions([
  {
    hash: `0x${"ab".repeat(32)}`,
    status: "success",
    to: "0x0000000000000000000000000000000000000001",
    input: tagged,
    timestamp: "2026-01-08T00:00:00.000Z",
  },
]);
assert(matches.get("equities-catalog")?.txHash === `0x${"ab".repeat(32)}`, "equities quest matching");
console.log("ok  equities quest track");

const summary = summarizeEquitiesCatalog({
  tokens: [{ symbol: "AAPLc" }, { symbol: "NVDAc" }, { symbol: "AAPLc" }],
});
assert(summary.count === 3, "catalog count");
assert(summary.tickers.includes("AAPLc") && summary.tickers.includes("NVDAc"), "catalog tickers");
console.log("ok  equities catalog summary");

assert(normalizeHandle("@Base_402") === "Base_402", "handle normalize");
assert(normalizeHandle("bad handle") == null, "handle reject spaces");

resetHandleStore();
const account = privateKeyToAccount(generatePrivateKey());
const issuedAt = new Date().toISOString();
const message = buildHandleLinkMessage({
  address: account.address,
  handle: "satoshi",
  issuedAt,
});
assert(parseHandleLinkMessage(message)?.handle === "satoshi", "parse handle message");
const signature = await account.signMessage({ message });
const linked = await linkHandle({
  address: account.address,
  handle: "satoshi",
  message,
  signature,
});
assert(linked.ok === true && linked.handle === "satoshi", "link handle");
console.log("ok  EIP-191 handle linking");

resetLeaderboardCache();
const first = await leaderboardPayload();
assert(first.ok === true, "leaderboard ok");
assert(Array.isArray(first.rows), "leaderboard rows");
assert(first.cached === false, "first leaderboard read is live");
if (!first.deployed) {
  assert(first.total === 0 && first.rows.length === 0, "undeployed arena must not invent rows");
}
const second = await leaderboardPayload();
assert(second.cached === true, "leaderboard cache");
console.log("ok  leaderboard cache");

const svg = renderProgressSvg({
  display: "@satoshi",
  arena: { completed: 2, total: 5, builderPass: true, bossBadge: false },
  quests: { completed: 3, total: 16 },
});
assert(svg.includes("<svg") && svg.includes("@satoshi"), "og svg");
assert(!svg.includes("0x"), "og svg stays free of raw addresses");
console.log("ok  OG progress card");

const discovery = mcpDiscovery();
assert(discovery.custodial === false, "mcp non-custodial");
const listed = await handleMcpRpc({ jsonrpc: "2.0", id: 1, method: "tools/list" }, "http://localhost:3000");
assert(listed.result.tools.length === 6, "mcp tools");
const arena = await handleMcpRpc(
  {
    jsonrpc: "2.0",
    id: 2,
    method: "tools/call",
    params: { name: "prepare_arena_step", arguments: { step: "attribution-check-in" } },
  },
  "http://localhost:3000",
);
assert(arena.result.structuredContent.custodial === false, "prepare_arena_step non-custodial");
assert(!JSON.stringify(arena).includes("builderCode"), "mcp must not expose builderCode");
console.log("ok  MCP tools");

console.log("all upgrade checks passed");
