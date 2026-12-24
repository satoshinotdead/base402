import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { paymentMiddleware, x402ResourceServer } from "@x402/express";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { HTTPFacilitatorClient } from "@x402/core/server";
import {
  BUILDER_CODE as BUILDER_CODE_EXTENSION,
  builderCodeResourceServerExtension,
  declareBuilderCodeExtension,
} from "@x402/extensions/builder-code";
import {
  BASE_SEPOLIA_USDC,
  BUILDER_CODE,
  FACILITATOR_URL,
  GITHUB_REPO,
  NETWORK,
  PAY_TO,
  PORT,
  PRICE,
  SERVICE_NAME,
  ADDRESS_PATTERN,
  CHAINS,
  TX_HASH_PATTERN,
  WALLETCONNECT_PROJECT_ID,
  resolveInspectNetwork,
  wantsAutoNetwork,
} from "./lib/config.mjs";
import { inspectTransaction, paidPulse, publicPulse } from "./lib/chain.mjs";
import { encodeBuilderCodes, parseBuilderCodes, snippetsForCodes } from "./lib/erc8021.mjs";
import { pickAutoWalletReport, scanWallet } from "./lib/wallet.mjs";
import { taggedTxPayload } from "./lib/tagged.mjs";
import { guildRolesPayload } from "./lib/guild.mjs";
import { docsQuestsPayload } from "./lib/docs-quests.mjs";
import {
  ARENA_QUEST_USDC_PRICE,
  USDC_PAID_ARENA_QUESTS,
  arenaMetadata,
  arenaQuestActions,
  arenaQuestPaymentPayload,
  arenaQuestRequiresUsdc,
  readArenaStatus,
  usingFeeArena,
} from "./lib/sepolia-arena.mjs";
import { equitiesCatalogPayload } from "./lib/equities.mjs";
import { buildHandleLinkMessage, linkHandle } from "./lib/handles.mjs";
import { leaderboardPayload, progressPayload } from "./lib/leaderboard.mjs";
import { handleMcpRpc, mcpDiscovery } from "./lib/mcp.mjs";
import { ogProgressSvg, shareProgressHtml } from "./lib/og-progress.mjs";
import {
  batchAuditChallenge,
  challengeErrorStatus,
  issueBossVoucher,
  startChainChallenge,
  submitChainChallenge,
  verifyCalldataChallenge,
} from "./lib/sepolia-challenges.mjs";
import { answerAssistant, clientIp, takeRateLimit } from "./lib/assistant.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, "public");

if (NETWORK !== "eip155:84532") {
  throw new Error("This service is testnet-only and must settle on Base Sepolia (eip155:84532).");
}

const facilitatorClient = new HTTPFacilitatorClient({ url: FACILITATOR_URL });
const resourceServer = new x402ResourceServer(facilitatorClient)
  .register(NETWORK, new ExactEvmScheme())
  .registerExtension(builderCodeResourceServerExtension);

const paidAccepts = [
  {
    scheme: "exact",
    price: PRICE,
    network: NETWORK,
    payTo: PAY_TO,
  },
];

function paidRoute(description, price = PRICE) {
  const route = {
    accepts: [
      {
        scheme: "exact",
        price,
        network: NETWORK,
        payTo: PAY_TO,
      },
    ],
    description,
    mimeType: "application/json",
  };
  if (BUILDER_CODE) {
    route.extensions = {
      [BUILDER_CODE_EXTENSION]: declareBuilderCodeExtension(BUILDER_CODE),
    };
  }
  return route;
}

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", true);

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, PAYMENT-SIGNATURE, Payment-Signature, Authorization, MCP-Protocol-Version, Mcp-Session-Id",
  );
  res.setHeader(
    "Access-Control-Expose-Headers",
    "PAYMENT-REQUIRED, PAYMENT-RESPONSE, Payment-Required, Payment-Response",
  );
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});

app.use(express.json({ limit: "64kb" }));
app.use((err, _req, res, next) => {
  if (err instanceof SyntaxError && "body" in err) {
    sendError(res, 400, "Invalid JSON body");
    return;
  }
  next(err);
});

function sendError(res, status, error) {
  res.status(status).json({ ok: false, error });
}

function originFrom(req) {
  const proto = req.get("x-forwarded-proto") || req.protocol || "http";
  const host = req.get("x-forwarded-host") || req.get("host") || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function discoveryManifest(req) {
  const origin = originFrom(req);
  return {
    x402Version: 2,
    kind: "resource-server",
    name: "Base402 ERC-8021 Agent API",
    description:
      "Pay-per-request Base telemetry and ERC-8021 Builder Code audits. Testnet-only settlement on Base Sepolia.",
    service: SERVICE_NAME,
    github: GITHUB_REPO,
    network: NETWORK,
    price: PRICE,
    asset: {
      symbol: "USDC",
      address: BASE_SEPOLIA_USDC,
      decimals: 6,
      network: NETWORK,
    },
    payTo: PAY_TO,
    facilitator: FACILITATOR_URL,
    docs: `${origin}/`,
    resources: [
      {
        method: "GET",
        path: "/api/v1/base-pulse",
        url: `${origin}/api/v1/base-pulse`,
        description: "Live Base Mainnet, Base Sepolia, and Base Vibenet telemetry",
        mimeType: "application/json",
        price: PRICE,
        accepts: paidAccepts,
      },
      {
        method: "GET",
        path: "/api/v1/erc8021/audit",
        url: `${origin}/api/v1/erc8021/audit`,
        description:
          "On-chain ERC-8021 compliance and Builder Grant attribution report for a Base transaction",
        mimeType: "application/json",
        price: PRICE,
        accepts: paidAccepts,
        input: {
          tx: "0x-prefixed 32-byte transaction hash",
          network: "sepolia | mainnet",
        },
      },
      {
        method: "POST",
        path: "/api/sepolia/challenges/verify-calldata",
        url: `${origin}/api/sepolia/challenges/verify-calldata`,
        description: "Decode Base Sepolia calldata or a txHash for ERC-8021 Schema 0 and return audit plus receipt instructions",
        mimeType: "application/json",
        price: "$0.001",
        network: NETWORK,
        accepts: [{ scheme: "exact", price: "$0.001", network: NETWORK, payTo: PAY_TO }],
      },
      {
        method: "POST",
        path: "/api/sepolia/challenges/chain/start",
        url: `${origin}/api/sepolia/challenges/chain/start`,
        description: "Issue a 10-minute HMAC-SHA256 challengeToken and a dynamic multi-code ERC-8021 puzzle",
        mimeType: "application/json",
        price: "$0.001",
        network: NETWORK,
        accepts: [{ scheme: "exact", price: "$0.001", network: NETWORK, payTo: PAY_TO }],
      },
      {
        method: "POST",
        path: "/api/sepolia/challenges/chain/submit",
        url: `${origin}/api/sepolia/challenges/chain/submit`,
        description: "Verify a challengeToken and solved ERC-8021 suffix, then return a chainReceipt",
        mimeType: "application/json",
        price: "$0.001",
        network: NETWORK,
        accepts: [{ scheme: "exact", price: "$0.001", network: NETWORK, payTo: PAY_TO }],
      },
      {
        method: "POST",
        path: "/api/sepolia/challenges/batch-audit/lite",
        url: `${origin}/api/sepolia/challenges/batch-audit/lite`,
        description: "Lite batch audit of ERC-8021 Schema 0 suffixes on Base Sepolia",
        mimeType: "application/json",
        price: "$0.001",
        network: NETWORK,
        accepts: [{ scheme: "exact", price: "$0.001", network: NETWORK, payTo: PAY_TO }],
      },
      {
        method: "POST",
        path: "/api/sepolia/challenges/batch-audit/deep",
        url: `${origin}/api/sepolia/challenges/batch-audit/deep`,
        description: "Deep batch audit covering Schema 0, multi-code attribution, and same-block execution",
        mimeType: "application/json",
        price: "$0.003",
        network: NETWORK,
        accepts: [{ scheme: "exact", price: "$0.003", network: NETWORK, payTo: PAY_TO }],
      },
      {
        method: "POST",
        path: "/api/sepolia/challenges/boss-voucher",
        url: `${origin}/api/sepolia/challenges/boss-voucher`,
        description: "Sign an EIP-712 BossVoucher for the Base Sepolia arena after x402 payment",
        mimeType: "application/json",
        price: "$0.002",
        network: NETWORK,
        accepts: [{ scheme: "exact", price: "$0.002", network: NETWORK, payTo: PAY_TO }],
      },
      ...(usingFeeArena()
        ? USDC_PAID_ARENA_QUESTS.map((questId) => ({
            method: "POST",
            path: `/api/sepolia/quests/${questId}`,
            url: `${origin}/api/sepolia/quests/${questId}`,
            description: `Unlock the ${questId} Sepolia Arena action after test USDC payment`,
            mimeType: "application/json",
            price: ARENA_QUEST_USDC_PRICE,
            network: NETWORK,
            accepts: [{ scheme: "exact", price: ARENA_QUEST_USDC_PRICE, network: NETWORK, payTo: PAY_TO }],
          }))
        : []),
    ],
    free: [
      { method: "GET", path: "/api/v1/health" },
      { method: "GET", path: "/api/public/encode" },
      { method: "GET", path: "/api/public/inspect" },
      { method: "GET", path: "/api/public/wallet" },
      { method: "GET", path: "/api/public/tagged-tx" },
      { method: "GET", path: "/api/public/guild-roles" },
      { method: "GET", path: "/api/public/docs-quests" },
      { method: "GET", path: "/api/public/wallet-config" },
      { method: "GET", path: "/api/public/pulse" },
      { method: "GET", path: "/api/public/leaderboard" },
      { method: "GET", path: "/api/public/equities" },
      { method: "GET", path: "/api/og/progress" },
      { method: "GET", path: "/api/mcp" },
      { method: "POST", path: "/api/mcp" },
      { method: "GET", path: "/api/sepolia/arena" },
      { method: "GET", path: "/api/sepolia/quests/status" },
      { method: "GET", path: "/api/sepolia/quests/actions" },
      { method: "POST", path: "/api/v1/assistant" },
      { method: "GET", path: "/.well-known/x402.json" },
    ],
    updated: "2026-12-23T00:00:00Z",
  };
}

app.post("/api/v1/assistant", async (req, res) => {
  if (!takeRateLimit(clientIp(req))) {
    sendError(res, 429, "Too many assistant requests. Try again in a minute.");
    return;
  }
  try {
    const result = await answerAssistant({
      message: req.body?.message,
      lang: req.body?.lang,
      preferredLang: req.body?.preferredLang,
      context: req.body?.context,
    });
    if (!result.ok) {
      sendError(res, result.status || 400, result.error);
      return;
    }
    res.json({
      ok: true,
      mode: result.mode,
      provider: result.provider,
      reply: result.reply,
      action: result.action || null,
      lang: result.lang || null,
    });
  } catch (error) {
    sendError(res, 502, error instanceof Error ? error.message : String(error));
  }
});

app.get("/api/v1/health", (_req, res) => {
  res.json({
    ok: true,
    service: SERVICE_NAME,
    network: NETWORK,
    price: PRICE,
    facilitator: FACILITATOR_URL,
  });
});

app.get(["/.well-known/x402.json", "/.well-known/x402"], (req, res) => {
  res.setHeader("Cache-Control", "public, max-age=60");
  res.json(discoveryManifest(req));
});

app.get("/api/public/encode", (req, res) => {
  const parsed = parseBuilderCodes(req.query.code ?? req.query.codes);
  if (!parsed.ok) {
    sendError(res, 400, parsed.error);
    return;
  }

  const encoded = encodeBuilderCodes(parsed.codes);
  res.json({
    ok: true,
    ...encoded,
    snippets: snippetsForCodes(parsed.codes, encoded.suffix),
  });
});

function isMissingTransaction(error) {
  const message = error instanceof Error ? error.message : String(error);
  return /not found|could not be found|TransactionNotFound/i.test(message);
}

async function inspectOnNetwork(hash, chain) {
  return inspectTransaction({
    hash,
    chain,
    builderCode: BUILDER_CODE,
  });
}

async function inspectAuto(hash) {
  const settled = await Promise.allSettled([
    inspectOnNetwork(hash, CHAINS.mainnet),
    inspectOnNetwork(hash, CHAINS.sepolia),
  ]);
  const mainnet = settled[0].status === "fulfilled" ? settled[0].value : null;
  const sepolia = settled[1].status === "fulfilled" ? settled[1].value : null;
  if (mainnet) return mainnet;
  if (sepolia) return sepolia;

  const errors = settled
    .filter((result) => result.status === "rejected")
    .map((result) => result.reason);
  if (errors.length > 0 && errors.every(isMissingTransaction)) {
    const missing = new Error("Transaction not found on Base Mainnet or Base Sepolia.");
    missing.status = 404;
    throw missing;
  }
  throw errors[0] || new Error("Transaction not found on Base Mainnet or Base Sepolia.");
}

async function scanWalletAuto(address) {
  const settled = await Promise.allSettled([
    scanWallet({ address, chain: CHAINS.mainnet }),
    scanWallet({ address, chain: CHAINS.sepolia }),
  ]);
  const mainnet = settled[0].status === "fulfilled" ? settled[0].value : null;
  const sepolia = settled[1].status === "fulfilled" ? settled[1].value : null;
  if (!mainnet && !sepolia) {
    throw settled[0].reason || settled[1].reason || new Error("Unable to scan that wallet.");
  }
  return pickAutoWalletReport(mainnet, sepolia, address, CHAINS.mainnet);
}

app.get("/api/public/inspect", async (req, res) => {
  const hash = String(req.query.tx || "").trim();
  const auto = wantsAutoNetwork(req.query.network);
  const chain = auto ? null : resolveInspectNetwork(req.query.network);

  if (!TX_HASH_PATTERN.test(hash)) {
    sendError(res, 400, "Provide a 32-byte transaction hash via ?tx=0x…");
    return;
  }
  if (!auto && !chain) {
    sendError(res, 400, "network must be sepolia, mainnet, or auto");
    return;
  }

  try {
    const report = auto ? await inspectAuto(hash) : await inspectOnNetwork(hash, chain);
    res.json({ ok: true, ...report });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const missing = error?.status === 404 || isMissingTransaction(error);
    sendError(
      res,
      missing ? 404 : 502,
      missing
        ? auto
          ? "Transaction not found on Base Mainnet or Base Sepolia."
          : "Transaction not found on the selected Base network."
        : message,
    );
  }
});

app.get("/api/public/wallet", async (req, res) => {
  const address = String(req.query.address || "").trim();
  const auto = wantsAutoNetwork(req.query.network);
  const chain = auto ? null : resolveInspectNetwork(req.query.network);

  if (!ADDRESS_PATTERN.test(address)) {
    sendError(res, 400, "Provide a 20-byte wallet address via ?address=0x…");
    return;
  }
  if (!auto && !chain) {
    sendError(res, 400, "network must be sepolia, mainnet, or auto");
    return;
  }

  try {
    const report = auto ? await scanWalletAuto(address) : await scanWallet({ address, chain });
    res.setHeader("Cache-Control", "public, max-age=8");
    res.json({ ok: true, ...report });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const limited = /rate limited|HTTP 429/i.test(message);
    sendError(res, limited ? 429 : 502, limited ? message : "Unable to scan that wallet on the selected Base network.");
  }
});

app.get("/api/public/tagged-tx", async (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    res.json(await taggedTxPayload());
  } catch (error) {
    sendError(res, 502, error instanceof Error ? error.message : String(error));
  }
});

app.get("/api/public/guild-roles", async (req, res) => {
  const address = String(req.query.address || "").trim();
  if (address && !ADDRESS_PATTERN.test(address)) {
    sendError(res, 400, "Provide a 20-byte wallet address via ?address=0x…");
    return;
  }

  res.setHeader("Cache-Control", "no-store");
  try {
    res.json(await guildRolesPayload(address || null));
  } catch (error) {
    const status = error?.status === 400 ? 400 : 502;
    sendError(res, status, error instanceof Error ? error.message : String(error));
  }
});

app.get("/api/public/leaderboard", async (_req, res) => {
  res.setHeader("Cache-Control", "public, max-age=30");
  try {
    res.json(await leaderboardPayload());
  } catch (error) {
    sendError(res, 502, error instanceof Error ? error.message : String(error));
  }
});

app.get("/api/public/leaderboard/challenge", (req, res) => {
  const address = String(req.query.address || "").trim();
  const handle = String(req.query.handle || "").trim();
  const issuedAt = new Date().toISOString();
  const message = buildHandleLinkMessage({ address, handle, issuedAt });
  if (!message) {
    sendError(res, 400, "Provide a wallet address and a valid X handle.");
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, address: address.toLowerCase(), handle: handle.replace(/^@+/, ""), issuedAt, message });
});

app.post("/api/public/leaderboard/link", async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    res.json(await linkHandle(req.body || {}));
  } catch (error) {
    const status = error?.status === 400 || error?.status === 401 ? error.status : 502;
    sendError(res, status, error instanceof Error ? error.message : String(error));
  }
});

app.get("/api/public/progress", async (req, res) => {
  const address = String(req.query.address || "").trim();
  res.setHeader("Cache-Control", "public, max-age=15");
  try {
    res.json(await progressPayload(address));
  } catch (error) {
    const status = error?.status === 400 ? 400 : 502;
    sendError(res, status, error instanceof Error ? error.message : String(error));
  }
});

app.get("/api/public/equities", async (_req, res) => {
  res.setHeader("Cache-Control", "public, max-age=60");
  try {
    res.json(await equitiesCatalogPayload());
  } catch (error) {
    sendError(res, 502, error instanceof Error ? error.message : String(error));
  }
});

app.get("/api/og/progress", async (req, res) => {
  const address = String(req.query.address || "").trim();
  try {
    const { svg } = await ogProgressSvg(address);
    res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=30");
    res.send(svg);
  } catch (error) {
    const status = error?.status === 400 ? 400 : 502;
    sendError(res, status, error instanceof Error ? error.message : String(error));
  }
});

app.get("/share/progress", async (req, res) => {
  const address = String(req.query.address || "").trim();
  try {
    const progress = await progressPayload(address);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=30");
    res.send(shareProgressHtml({ origin: originFrom(req), address, progress }));
  } catch (error) {
    const status = error?.status === 400 ? 400 : 502;
    sendError(res, status, error instanceof Error ? error.message : String(error));
  }
});

app.get("/api/mcp", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json(mcpDiscovery());
});

app.post("/api/mcp", async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("MCP-Protocol-Version", "2024-11-05");
  try {
    const reply = await handleMcpRpc(req.body || {}, originFrom(req));
    if (reply == null) {
      res.status(202).end();
      return;
    }
    res.json(reply);
  } catch (error) {
    res.status(400).json({
      jsonrpc: "2.0",
      id: req.body?.id ?? null,
      error: { code: -32700, message: error instanceof Error ? error.message : String(error) },
    });
  }
});

app.get("/api/public/docs-quests", async (req, res) => {
  const address = String(req.query.address || "").trim();
  if (address && !ADDRESS_PATTERN.test(address)) {
    sendError(res, 400, "Provide a 20-byte wallet address via ?address=0x…");
    return;
  }

  res.setHeader("Cache-Control", "no-store");
  try {
    res.json(await docsQuestsPayload(address || null));
  } catch (error) {
    const status = error?.status === 400 ? 400 : 502;
    sendError(res, status, error instanceof Error ? error.message : String(error));
  }
});

app.get("/api/public/wallet-config", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({
    walletConnectProjectId: WALLETCONNECT_PROJECT_ID || null,
  });
});

app.get("/api/public/pulse", async (_req, res) => {
  try {
    const pulse = await publicPulse();
    res.setHeader("Cache-Control", "public, max-age=4");
    res.json(pulse);
  } catch (error) {
    sendError(res, 502, error instanceof Error ? error.message : String(error));
  }
});

app.get("/api/sepolia/arena", (req, res) => {
  const origin = originFrom(req);
  res.setHeader("Cache-Control", "no-store");
  res.json(arenaMetadata(origin));
});

app.get("/api/sepolia/quests/actions", (req, res) => {
  const actions = arenaQuestActions(req.query.code);
  if (!actions) {
    sendError(res, 400, "Builder Code must match ^[a-z0-9_]{1,32}$.");
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, ...actions });
});

app.get("/api/sepolia/quests/status", async (req, res) => {
  const address = String(req.query.address || "").trim();
  if (!ADDRESS_PATTERN.test(address)) {
    sendError(res, 400, "Provide a 20-byte wallet address via ?address=0x…");
    return;
  }

  res.setHeader("Cache-Control", "no-store");
  try {
    res.json(await readArenaStatus(address));
  } catch (error) {
    sendError(res, 502, error instanceof Error ? error.message : String(error));
  }
});

const paidRoutes = {
  "GET /api/v1/base-pulse": paidRoute("Live multi-network Base telemetry for agents"),
  "GET /api/v1/erc8021/audit": paidRoute("ERC-8021 compliance and Builder Grant attribution audit"),
  "POST /api/sepolia/challenges/verify-calldata": paidRoute(
    "Decode Base Sepolia calldata or a txHash for ERC-8021 Schema 0",
    "$0.001",
  ),
  "POST /api/sepolia/challenges/chain/start": paidRoute(
    "Issue a 10-minute HMAC multi-code ERC-8021 challenge",
    "$0.001",
  ),
  "POST /api/sepolia/challenges/chain/submit": paidRoute(
    "Verify a solved HMAC ERC-8021 chain challenge",
    "$0.001",
  ),
  "POST /api/sepolia/challenges/batch-audit/lite": paidRoute(
    "Lite batch audit of ERC-8021 Schema 0 suffixes",
    "$0.001",
  ),
  "POST /api/sepolia/challenges/batch-audit/deep": paidRoute(
    "Deep batch audit of ERC-8021 suffixes and same-block execution",
    "$0.003",
  ),
  "POST /api/sepolia/challenges/boss-voucher": paidRoute(
    "Sign an EIP-712 BossVoucher for the Base Sepolia arena",
    "$0.002",
  ),
};

if (usingFeeArena()) {
  for (const questId of USDC_PAID_ARENA_QUESTS) {
    paidRoutes[`POST /api/sepolia/quests/${questId}`] = paidRoute(
      `Unlock the ${questId} Sepolia Arena action`,
      ARENA_QUEST_USDC_PRICE,
    );
  }
}

app.use(paymentMiddleware(paidRoutes, resourceServer));

app.get("/api/v1/base-pulse", async (_req, res) => {
  try {
    res.json(await paidPulse());
  } catch (error) {
    sendError(res, 502, error instanceof Error ? error.message : String(error));
  }
});

app.get("/api/v1/erc8021/audit", async (req, res) => {
  const hash = String(req.query.tx || "").trim();
  const chain = resolveInspectNetwork(req.query.network);

  if (!TX_HASH_PATTERN.test(hash)) {
    sendError(res, 400, "Provide a 32-byte transaction hash via ?tx=0x…");
    return;
  }
  if (!chain) {
    sendError(res, 400, "network must be sepolia or mainnet");
    return;
  }

  try {
    const report = await inspectTransaction({
      hash,
      chain,
      builderCode: BUILDER_CODE,
    });
    res.json({
      ok: true,
      paidVia: "x402",
      price: PRICE,
      paymentNetwork: NETWORK,
      reportType: "erc8021-compliance-audit",
      ...report,
      compliance: {
        markerPresent: report.erc8021.markerPresent,
        schemaId: report.erc8021.schemaId,
        decodedCodes: report.erc8021.decodedCodes,
        txStatus: report.status,
        blockNumber: report.blockNumber,
        gasUsed: report.gasUsed,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const missing = /not found|could not be found|TransactionNotFound/i.test(message);
    sendError(res, missing ? 404 : 502, missing ? "Transaction not found on the selected Base network." : message);
  }
});

function sendChallengeError(res, error) {
  sendError(res, challengeErrorStatus(error), error instanceof Error ? error.message : String(error));
}

app.post("/api/sepolia/challenges/verify-calldata", async (req, res) => {
  try {
    res.json(await verifyCalldataChallenge(req.body || {}));
  } catch (error) {
    sendChallengeError(res, error);
  }
});

app.post("/api/sepolia/challenges/chain/start", (_req, res) => {
  try {
    res.json(startChainChallenge());
  } catch (error) {
    sendChallengeError(res, error);
  }
});

app.post("/api/sepolia/challenges/chain/submit", (req, res) => {
  try {
    res.json(submitChainChallenge(req.body || {}));
  } catch (error) {
    sendChallengeError(res, error);
  }
});

app.post("/api/sepolia/challenges/batch-audit/lite", async (req, res) => {
  try {
    res.json(await batchAuditChallenge(req.body || {}, "lite"));
  } catch (error) {
    sendChallengeError(res, error);
  }
});

app.post("/api/sepolia/challenges/batch-audit/deep", async (req, res) => {
  try {
    res.json(await batchAuditChallenge(req.body || {}, "deep"));
  } catch (error) {
    sendChallengeError(res, error);
  }
});

app.post("/api/sepolia/challenges/boss-voucher", async (req, res) => {
  try {
    res.json(await issueBossVoucher(req.body || {}));
  } catch (error) {
    sendChallengeError(res, error);
  }
});

app.post("/api/sepolia/quests/:questId", (req, res) => {
  const questId = String(req.params.questId || "").trim();
  if (!arenaQuestRequiresUsdc(questId)) {
    sendError(res, 404, "Not found");
    return;
  }
  const payload = arenaQuestPaymentPayload(questId, req.body?.code || req.query.code);
  if (!payload) {
    sendError(res, 400, "Builder Code must match ^[a-z0-9_]{1,32}$.");
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  res.json(payload);
});

app.use(express.static(PUBLIC_DIR, { extensions: ["html"], index: "index.html" }));

app.use((req, res) => {
  if (req.path.startsWith("/api/") || req.path.startsWith("/.well-known/")) {
    sendError(res, 404, "Not found");
    return;
  }
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

const isServerless = Boolean(process.env.VERCEL);
const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (!isServerless && isDirectRun) {
  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log("[base402] listening on http://0.0.0.0:" + PORT);
    console.log(
      "[base402] network=" +
        NETWORK +
        " price=" +
        PRICE +
        " builderCodeConfigured=" +
        Boolean(BUILDER_CODE),
    );
    console.log("[base402] payTo=" + PAY_TO + " facilitator=" + FACILITATOR_URL);
  });

  const shutdown = (signal) => {
    console.log("[base402] " + signal + " received, shutting down");
    server.close(() => process.exit(0));
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

export default app;
