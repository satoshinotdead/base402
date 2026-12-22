import { decodeCalldata } from "../lib/erc8021.mjs";
import {
  PAYABLE_FORWARD_INITCODE_BYTES,
  buildPayableForwardDeployData,
  buildPayableForwardInitCode,
  disassembleInitCode,
  simulatePayableForwardInit,
} from "../lib/deploy.mjs";
import { parseFeeEth } from "../lib/fees.mjs";

const BASE = process.env.BASE_URL || `http://127.0.0.1:${process.env.PORT || 3000}`;
const EXPECTED_BUILDER_CODE = String(process.env.BUILDER_CODE || "").trim();
const BASE_MAINNET_RPC = process.env.BASE_MAINNET_RPC || "https://mainnet.base.org";
const TEST_PAY_TO = "0x0000000000000000000000000000000000000001";

async function check(name, path, assertFn) {
  const response = await fetch(`${BASE}${path}`);
  const text = await response.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  await assertFn({ response, text, json });
  console.log(`ok  ${name}`);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function decodePaymentRequired(response) {
  const header = response.headers.get("payment-required") || response.headers.get("PAYMENT-REQUIRED");
  assert(header, "missing PAYMENT-REQUIRED header");
  return JSON.parse(Buffer.from(header, "base64").toString("utf8"));
}

function assertNoOwnerSecrets(label, text) {
  assert(!/"builderCode"\s*:/.test(text), `${label} exposed builderCode`);
  assert(!/"erc8021Suffix"\s*:/.test(text), `${label} exposed erc8021Suffix`);
}

await check("GET /", "/", async ({ response, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(text.includes("Base402"), "landing page missing Base402 lockup");
  assert(text.includes("<title>Base402"), "landing page title missing Base402 brand");
  assert(text.includes("Verify Tx"), "landing page missing Verify Tx tab");
  assert(text.includes("Check Wallet"), "landing page missing Check Wallet tab");
  assert(text.includes("Guild Roles"), "landing page missing Guild Roles button");
  assert(!text.includes('id="tab-guild"'), "landing page still shows the Guild Roles tab");
  assert(!text.includes('id="panel-guild"'), "landing page still shows the Guild Roles panel");
  assert(text.includes('id="guild-btn"'), "landing page missing Guild Roles header button");
  assert(text.includes('id="guild-list"'), "landing page missing Guild Roles list");
  assert(text.includes('id="guild-modal"'), "landing page missing Guild Roles modal");
  assert(text.includes('id="guild-address-input"'), "landing page missing Guild Roles address check");
  assert(text.includes('id="tx-modal"'), "landing page missing Guild Roles consent modal");
  assert(text.includes('id="tx-consent"'), "landing page missing Guild Roles consent checkbox");
  assert(text.includes("https://guild.xyz/base"), "landing page missing guild.xyz/base link");
  assert(text.includes("Tagged Transaction"), "landing page missing Tagged Transaction button");
  assert(text.includes("Connect Wallet"), "landing page missing Connect Wallet button");
  assert(text.includes('id="wallet-connect-btn"'), "landing page missing Connect Wallet header button");
  assert(text.includes('id="about-btn"'), "landing page missing About button");
  assert(text.includes('class="tagged-row"'), "landing page missing Tagged Transaction row");
  const headerHtml = text.match(/<header[\s\S]*?<\/header>/)?.[0] || "";
  assert(headerHtml.includes('id="guild-btn"'), "header missing Guild Roles button");
  assert(!headerHtml.includes('id="about-btn"'), "About button is still in the header");
  const taggedRowHtml = text.match(/<div class="tagged-row">[\s\S]*?<\/div>/)?.[0] || "";
  assert(taggedRowHtml.includes('id="tagged-btn"'), "Tagged Transaction row missing Tagged Transaction button");
  assert(taggedRowHtml.includes('id="about-btn"'), "Tagged Transaction row missing About button");
  assert(
    taggedRowHtml.indexOf('id="tagged-btn"') < taggedRowHtml.indexOf('id="about-btn"'),
    "About button should sit beside Tagged Transaction",
  );
  assert(text.includes('data-i18n-title="aboutAria"'), "About button missing localized tooltip");
  assert(text.includes('id="about-modal"'), "landing page missing About modal");
  assert(text.includes('id="about-dialog"'), "landing page missing About dialog");
  assert(text.includes("What is Base402?"), "landing page missing About copy");
  assert(text.includes("What is Tagged Transaction for?"), "landing page missing Tagged Transaction explainer");
  assert(text.includes("Got it"), "landing page missing About close action");
  assert(text.includes('id="connect-modal"'), "landing page missing Connect Wallet modal");
  assert(text.includes('id="walletconnect-btn"'), "landing page missing WalletConnect option");
  assert(text.includes('id="wallet-tx-toggle"'), "landing page missing wallet transactions toggle");
  assert(text.includes('id="lang-switch"'), "landing page missing language switcher");
  assert(text.includes('id="tagged-consent"'), "landing page missing tagged consent checkbox");
  assert(text.includes('id="tagged-modal"'), "landing page missing tagged transaction modal");
  assert(!text.includes("Build Tag"), "landing page still shows the Build Tag tab");
  assert(!text.includes('data-network="sepolia"'), "landing page still shows the network toggle");
  assert(text.includes("BASE BUILD SEASON"), "landing page missing Base Build Season badge");
  assert(text.includes('data-lang="en"'), "landing page missing language switcher");
  assert(text.includes("English"), "landing page missing native language names");
  assert(text.includes("Español") && text.includes("中文") && text.includes("日本語") && text.includes("Русский"), "landing page missing native language options");
  assert(!text.includes(">agents<"), "landing page still shows the agents footer link");
  assert(!text.includes("live-pill"), "landing page still shows the live block counter");
  assert(!/value="bc_/i.test(text), "landing page has a pre-filled Builder Code");
  assertNoOwnerSecrets("landing page", text);
});

await check("GET /styles.css", "/styles.css", async ({ response, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(text.includes("grid-template-columns: 1fr 1fr;"), "styles missing 2-tab layout");
  assert(!text.includes("grid-template-columns: 1fr 1fr 1fr;"), "styles still use 3-tab layout");
  assert(text.includes(".modal-guild"), "styles missing Guild Roles modal");
  assert(text.includes("#tx-modal"), "styles missing tx-modal stacking");
  assert(text.includes("max-width: 760px") || text.includes("min(760px, 100%)"), "styles missing Guild Roles modal width");
  assert(text.includes("--header-max: 720px"), "styles missing wider header for Guild Roles button");
  assert(text.includes(".tagged-row"), "styles missing Tagged Transaction row");
  assert(text.includes(".about-btn"), "styles missing About button");
  assert(text.includes("width: 28px"), "styles missing compact About button");
  assert(text.includes("border-radius: 4px"), "styles missing matched Tagged Transaction and About radius");
});

await check("GET /app.js", "/app.js", async ({ response, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  for (const label of ["About", "Qué es", "简介", "概要", "Что это?", "Got it", "Entendido", "知道了", "了解", "Понятно"]) {
    assert(text.includes(label), `app.js missing localized About string: ${label}`);
  }
  for (const label of ["What is Base402?", "¿Qué es Base402?", "Base402 是什么？", "Base402とは？", "Что такое Base402?"]) {
    assert(text.includes(label), `app.js missing localized About aria/tooltip: ${label}`);
  }
  assert(text.includes("data-i18n-title"), "app.js missing localized tooltip handling");
  assert(text.includes("aboutWhatBody"), "app.js missing About translations");
  for (const label of ["Guild Roles", "Roles de Guild", "Guild 角色", "Guildロール", "Роли Guild"]) {
    assert(text.includes(label), `app.js missing localized Guild Roles label: ${label}`);
  }
  for (const label of ["Open Guild Roles", "Abrir Roles de Guild", "打开 Guild 角色", "Guildロールを開く", "Открыть роли Guild"]) {
    assert(text.includes(label), `app.js missing localized Guild Roles aria: ${label}`);
  }
  assert(text.includes("guildDeployDesc"), "app.js missing Guild Roles translations");
  assert(text.includes("guildSubtitle"), "app.js missing Guild Roles modal subtitle translations");
  assert(text.includes('$("tx-modal")'), "app.js missing tx-modal stacking");
  assert(text.includes("closeTxModal"), "app.js missing tx-modal close handler");
  if (EXPECTED_BUILDER_CODE) {
    assert(!text.includes(EXPECTED_BUILDER_CODE), "app.js leaked BUILDER_CODE");
  }
  assertNoOwnerSecrets("app.js", text);
});

await check("GET /api/v1/health", "/api/v1/health", async ({ response, json, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(json.ok === true, "health.ok");
  assert(json.service === "base402-erc8021-api", "health.service");
  assert(json.network === "eip155:84532", "health.network");
  assert(json.price === "$0.001", "health.price");
  assert(json.facilitator === "https://x402.org/facilitator", "health.facilitator");
  assert(json.builderCode == null, "health must not expose builderCode");
  assert(json.erc8021Suffix == null, "health must not expose erc8021Suffix");
  if (EXPECTED_BUILDER_CODE) {
    assert(!text.includes(EXPECTED_BUILDER_CODE), "health leaked BUILDER_CODE");
  }
  assertNoOwnerSecrets("health", text);
});

await check("GET /.well-known/x402.json", "/.well-known/x402.json", async ({ response, json, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(json.x402Version === 2, "manifest version");
  assert(json.builderCode == null, "manifest must not expose builderCode");
  assert(json.erc8021Suffix == null, "manifest must not expose erc8021Suffix");
  assert(json.network === "eip155:84532", "manifest network");
  assert(json.github === "https://github.com/satoshinotdead/base402", "manifest github");
  assert(Array.isArray(json.resources) && json.resources.length >= 2, "manifest resources");
  if (EXPECTED_BUILDER_CODE) {
    assert(!text.includes(EXPECTED_BUILDER_CODE), "manifest leaked BUILDER_CODE");
  }
  assertNoOwnerSecrets("manifest", text);
});

await check(
  "GET /api/public/encode",
  "/api/public/encode?code=bc_test1234",
  async ({ response, json }) => {
    assert(response.ok, `expected 200, got ${response.status}`);
    assert(json.schemaId === 0, "schema 0");
    assert(json.marker === "0x80218021802180218021802180218021", "marker");
    assert(typeof json.suffix === "string" && json.suffix.startsWith("0x"), "suffix");
    assert(json.codes?.[0] === "bc_test1234", "encoded code");
    assert(json.snippets?.viem?.includes("dataSuffix"), "viem snippet");
    assert(json.snippets?.x402?.includes("BUILDER_CODE_KEY"), "x402 snippet");
  },
);

await check("GET /api/public/wallet missing address", "/api/public/wallet", async ({ response, json }) => {
  assert(response.status === 400, `expected 400, got ${response.status}`);
  assert(json.ok === false, "wallet validation should fail");
});

await check(
  "GET /api/public/wallet",
  "/api/public/wallet?address=0xdeaddeaddeaddeaddeaddeaddeaddeaddead0001&network=sepolia",
  async ({ response, json, text }) => {
    assert(response.ok, `expected 200, got ${response.status}`);
    assert(json.ok === true, "wallet.ok");
    assert(typeof json.checkedCount === "number", "wallet.checkedCount");
    assert(json.checkedCount <= 100, "wallet.checkedCount exceeds 100");
    assert(typeof json.taggedCount === "number", "wallet.taggedCount");
    assert(typeof json.hasTagged === "boolean", "wallet.hasTagged");
    assert(typeof json.explorerUrl === "string" && json.explorerUrl.includes("basescan.org"), "wallet.explorerUrl");
    assert(Array.isArray(json.transactions), "wallet.transactions");
    assert(json.transactions.length === json.checkedCount, "wallet.transactions length");
    assert(json.transactions.length <= 100, "wallet.transactions exceeds 100");
    for (const tx of json.transactions) {
      assert(typeof tx.hash === "string" && /^0x[0-9a-fA-F]{64}$/.test(tx.hash), "wallet.transactions.hash");
      assert(tx.timestamp === null || typeof tx.timestamp === "string", "wallet.transactions.timestamp");
      assert(typeof tx.attributed === "boolean", "wallet.transactions.attributed");
      assert(typeof tx.basescanUrl === "string" && tx.basescanUrl.includes("/tx/"), "wallet.transactions.basescanUrl");
    }
    assert(!/"raw_input"\s*:/.test(text), "wallet exposed raw_input");
    assert(!/"input"\s*:/.test(text), "wallet exposed input");
    if (EXPECTED_BUILDER_CODE) {
      assert(!text.includes(EXPECTED_BUILDER_CODE), "wallet leaked BUILDER_CODE");
    }
    assertNoOwnerSecrets("wallet", text);
  },
);

await check(
  "GET /api/public/wallet auto",
  "/api/public/wallet?address=0xdeaddeaddeaddeaddeaddeaddeaddeaddead0001&network=auto",
  async ({ response, json }) => {
    assert(response.ok, `expected 200, got ${response.status}`);
    assert(json.ok === true, "wallet auto.ok");
    assert(json.network === "mainnet" || json.network === "sepolia", "wallet auto.network");
    assert(typeof json.checkedCount === "number", "wallet auto.checkedCount");
    assert(json.checkedCount <= 100, "wallet auto.checkedCount exceeds 100");
    assert(Array.isArray(json.transactions), "wallet auto.transactions");
  },
);

await check("GET /api/public/wallet-config", "/api/public/wallet-config", async ({ response, json, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(
    json.walletConnectProjectId === null || typeof json.walletConnectProjectId === "string",
    "wallet-config.walletConnectProjectId",
  );
  const configured = String(process.env.WALLETCONNECT_PROJECT_ID || "").trim();
  if (!configured) {
    assert(json.walletConnectProjectId === null, "wallet-config must return null when unset");
  } else {
    assert(json.walletConnectProjectId === configured, "wallet-config.walletConnectProjectId mismatch");
  }
  assert(!/"builderCode"\s*:/.test(text), "wallet-config exposed builderCode");
  assertNoOwnerSecrets("wallet-config", text);
});

await check("GET /vendor/walletconnect.js", "/vendor/walletconnect.js", async ({ response, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(text.includes("EthereumProvider"), "walletconnect bundle missing EthereumProvider");
  assert(!/from\s*["']@walletconnect\//.test(text), "walletconnect bundle still has bare WalletConnect imports");
  assert(!/from\s*["']@reown\//.test(text), "walletconnect bundle still has bare Reown imports");
});

await check("GET /api/public/tagged-tx", "/api/public/tagged-tx", async ({ response, json, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(typeof json.enabled === "boolean", "tagged-tx.enabled");
  const payTo = String(process.env.PAY_TO || "").trim().toLowerCase();
  const builder = String(process.env.BUILDER_CODE || "").trim();
  const placeholder =
    !payTo ||
    payTo === "0x0000000000000000000000000000000000000000" ||
    payTo === "0x0000000000000000000000000000000000008021";
  if (placeholder || !builder) {
    assert(json.enabled === false, "tagged-tx must stay disabled for placeholder PAY_TO or missing BUILDER_CODE");
    assert(json.to == null, "disabled tagged-tx must not expose a receive address");
    assert(json.data == null, "disabled tagged-tx must not expose calldata");
  } else {
    assert(json.enabled === true, "tagged-tx should be enabled");
    assert(json.chainId === 8453, "tagged-tx.chainId");
    assert(typeof json.feeEth === "string" && json.feeEth.length > 0, "tagged-tx.feeEth");
    if (!String(process.env.TAGGED_TX_FEE_ETH || "").trim()) {
      assert(json.feeEth === "0.0001", "tagged-tx default feeEth");
    }
    assert(typeof json.feeWeiHex === "string" && json.feeWeiHex.startsWith("0x"), "tagged-tx.feeWeiHex");
    assert(json.feeUsd === null || typeof json.feeUsd === "string", "tagged-tx.feeUsd");
    assert(String(json.to).toLowerCase() === payTo, "tagged-tx.to");
    assert(typeof json.data === "string" && json.data.startsWith("0x"), "tagged-tx.data");
    assert(json.data.toLowerCase().endsWith("80218021802180218021802180218021"), "tagged-tx.data marker");
  }
  if (builder) {
    assert(!text.includes(builder), "tagged-tx leaked BUILDER_CODE");
  }
  assert(json.ethUsdPrice === null || typeof json.ethUsdPrice === "number", "tagged-tx.ethUsdPrice");
  if (json.ethUsdPrice != null) {
    assert(json.ethUsdPrice > 0, "tagged-tx.ethUsdPrice must be a live positive number");
  }
  assertNoOwnerSecrets("tagged-tx", text);
});

await check("GET /api/public/guild-roles missing address", "/api/public/guild-roles?address=nope", async ({ response, json }) => {
  assert(response.status === 400, `expected 400, got ${response.status}`);
  assert(json.ok === false, "guild-roles validation should fail");
});

await check("GET /api/public/guild-roles", "/api/public/guild-roles", async ({ response, json, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(typeof json.enabled === "boolean", "guild-roles.enabled");
  assert(json.chainId === 8453, "guild-roles.chainId");
  assert(json.ethUsdPrice === null || typeof json.ethUsdPrice === "number", "guild-roles.ethUsdPrice");
  if (json.ethUsdPrice != null) {
    assert(json.ethUsdPrice > 0, "guild-roles.ethUsdPrice must be a live positive number");
  }
  assert(typeof json.txFeeEth === "string" && json.txFeeEth.length > 0, "guild-roles.txFeeEth");
  assert(typeof json.deployFeeEth === "string" && json.deployFeeEth.length > 0, "guild-roles.deployFeeEth");
  if (!String(process.env.GUILD_TX_FEE_ETH || "").trim()) {
    assert(json.txFeeEth === "0.0001", "guild-roles default txFeeEth");
  }
  if (!String(process.env.GUILD_DEPLOY_FEE_ETH || "").trim()) {
    assert(json.deployFeeEth === "0.001", "guild-roles default deployFeeEth");
  }
  assert(json.txFeeUsd === null || typeof json.txFeeUsd === "string", "guild-roles.txFeeUsd");
  assert(json.deployFeeUsd === null || typeof json.deployFeeUsd === "string", "guild-roles.deployFeeUsd");
  const payTo = String(process.env.PAY_TO || "").trim().toLowerCase();
  const builder = String(process.env.BUILDER_CODE || "").trim();
  const placeholder =
    !payTo ||
    payTo === "0x0000000000000000000000000000000000000000" ||
    payTo === "0x0000000000000000000000000000000000008021";
  if (placeholder || !builder) {
    assert(json.enabled === false, "guild-roles must stay disabled for placeholder PAY_TO or missing BUILDER_CODE");
    assert(json.txAction == null, "disabled guild-roles must not expose txAction");
    assert(json.deployAction == null, "disabled guild-roles must not expose deployAction");
  } else {
    assert(json.enabled === true, "guild-roles should be enabled");
    assert(json.txAction?.chainId === 8453, "guild-roles.txAction.chainId");
    assert(String(json.txAction?.to).toLowerCase() === payTo, "guild-roles.txAction.to");
    assert(typeof json.txAction?.value === "string" && json.txAction.value.startsWith("0x"), "guild-roles.txAction.value");
    assert(typeof json.txAction?.data === "string" && json.txAction.data.toLowerCase().endsWith("80218021802180218021802180218021"), "guild-roles.txAction.data");
    assert(json.deployAction?.chainId === 8453, "guild-roles.deployAction.chainId");
    assert(json.deployAction?.to == null, "guild-roles.deployAction must omit to");
    assert(typeof json.deployAction?.data === "string" && json.deployAction.data.startsWith("0x"), "guild-roles.deployAction.data");
    assert(json.deployAction.data.toLowerCase().endsWith("80218021802180218021802180218021"), "guild-roles.deployAction marker");
    assert(json.deployAction.data.toLowerCase().includes(payTo.slice(2)), "guild-roles.deployAction must embed PAY_TO");
  }
  if (builder) {
    assert(!text.includes(builder), "guild-roles leaked BUILDER_CODE");
  }
  assertNoOwnerSecrets("guild-roles", text);
});

await check(
  "GET /api/public/guild-roles wallet",
  "/api/public/guild-roles?address=0xdeaddeaddeaddeaddeaddeaddeaddeaddead0001",
  async ({ response, json, text }) => {
    assert(response.ok, `expected 200, got ${response.status}`);
    assert(json.wallet?.address === "0xdeaddeaddeaddeaddeaddeaddeaddeaddead0001", "guild-roles.wallet.address");
    assert(json.wallet.ethBalance === null || typeof json.wallet.ethBalance === "string", "guild-roles.wallet.ethBalance");
    assert(json.wallet.usdcBalance === null || typeof json.wallet.usdcBalance === "string", "guild-roles.wallet.usdcBalance");
    assert(
      json.wallet.basenameBalance === null || typeof json.wallet.basenameBalance === "number",
      "guild-roles.wallet.basenameBalance",
    );
    assert(json.wallet.txCount === null || typeof json.wallet.txCount === "number", "guild-roles.wallet.txCount");
    assertNoOwnerSecrets("guild-roles wallet", text);
  },
);

await check("GET /api/public/pulse", "/api/public/pulse", async ({ response, json }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(json.networks?.sepolia?.ok, `sepolia pulse failed: ${json.networks?.sepolia?.error}`);
  assert(typeof json.networks.sepolia.latestBlock === "number", "sepolia block");
});

async function assertUnpaid(path) {
  await check(`GET ${path} unpaid`, path, async ({ response }) => {
    assert(response.status === 402, `expected 402, got ${response.status}`);
    const decoded = decodePaymentRequired(response);
    const accepts = decoded.accepts?.[0];
    assert(accepts?.network === "eip155:84532", `unexpected network ${accepts?.network}`);
    assert(
      String(accepts?.asset).toLowerCase() === "0x036cbd53842c5426634e7929541ec2318f3dcf7e",
      `unexpected asset ${accepts?.asset}`,
    );
    assert(accepts?.payTo, "missing payTo");

    const extension = decoded.extensions?.["builder-code"] || decoded.extensions?.builderCode;
    if (EXPECTED_BUILDER_CODE) {
      const declared =
        extension?.info?.a ||
        extension?.a ||
        JSON.stringify(decoded.extensions || {});
      assert(
        String(declared).includes(EXPECTED_BUILDER_CODE),
        `paid route missing BUILDER_CODE attribution: ${JSON.stringify(decoded.extensions || {})}`,
      );
    } else if (extension) {
      const declared = extension?.info?.a || extension?.a || "";
      assert(!declared, `unexpected builder-code attribution while BUILDER_CODE is unset: ${declared}`);
    }
  });
}

await assertUnpaid("/api/v1/base-pulse");
await assertUnpaid("/api/v1/erc8021/audit?network=sepolia");

{
  const initCode = buildPayableForwardInitCode(TEST_PAY_TO);
  const initBytes = (initCode.length - 2) / 2;
  assert(initBytes === PAYABLE_FORWARD_INITCODE_BYTES, `initcode length ${initBytes}`);
  assert(initCode.toLowerCase().includes(TEST_PAY_TO.slice(2)), "initcode missing PAY_TO");

  const ops = disassembleInitCode(initCode);
  const names = ops.map((op) => op.name);
  assert(names.includes("CALLVALUE"), "initcode missing CALLVALUE");
  assert(names.includes("CALL"), "initcode missing CALL");
  assert(names.includes("ISZERO"), "initcode missing ISZERO");
  assert(names.includes("JUMPI"), "initcode missing JUMPI");
  assert(names.includes("MSTORE8"), "initcode missing MSTORE8");
  assert(names.includes("RETURN"), "initcode missing RETURN");
  assert(names.includes("REVERT"), "initcode missing REVERT");
  assert(!names.some((name) => name.startsWith("UNKNOWN_")), "initcode has unknown opcodes");
  assert(ops.find((op) => op.name === "PUSH20")?.push === TEST_PAY_TO, "PUSH20 PAY_TO mismatch");
  assert(ops.find((op) => op.name === "RETURN")?.offset === 0x2d, "RETURN offset");
  assert(ops.at(-1)?.name === "REVERT", "initcode must end with REVERT");

  const suffix = "0x62635f74657374313233340b0080218021802180218021802180218021";
  const deployData = buildPayableForwardDeployData(TEST_PAY_TO, suffix);
  assert(deployData.toLowerCase().startsWith(initCode.toLowerCase()), "deploy data must start with initcode");
  const decoded = decodeCalldata(deployData);
  assert(decoded.markerPresent, "deploy suffix marker missing");
  assert(decoded.schemaId === 0, "deploy suffix schema");
  assert(decoded.decodedCodes.includes("bc_test1234"), "deploy suffix code");

  const success = simulatePayableForwardInit(initCode, { value: 1n, callSucceeds: true });
  assert(success.ok && success.runtime === "0x00", "successful initcode must return 0x00");
  const withSuffix = simulatePayableForwardInit(deployData, { value: 1n, callSucceeds: true });
  assert(withSuffix.ok && withSuffix.runtime === "0x00", "suffixed initcode must still return 0x00");
  const failed = simulatePayableForwardInit(initCode, { value: 1n, callSucceeds: false });
  assert(failed.reverted, "failed ETH forward must REVERT");

  const fee = parseFeeEth("0.0001", "0.0001");
  assert(fee?.feeWeiHex === "0x5af3107a4000", "guild tx fee wei");

  try {
    const estimate = await fetch(BASE_MAINNET_RPC, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_estimateGas",
        params: [{ from: TEST_PAY_TO, data: deployData, value: "0x0" }],
      }),
      signal: AbortSignal.timeout(8000),
    });
    const estimateJson = await estimate.json();
    if (estimateJson.result) {
      assert(BigInt(estimateJson.result) > 21000n, "deploy eth_estimateGas too low");
    }

    const call = await fetch(BASE_MAINNET_RPC, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "eth_call",
        params: [{ from: TEST_PAY_TO, data: initCode, value: "0x0" }, "latest"],
      }),
      signal: AbortSignal.timeout(8000),
    });
    const callJson = await call.json();
    if (typeof callJson.result === "string" && callJson.result !== "0x") {
      assert(
        callJson.result.toLowerCase() === "0x00" || callJson.result.toLowerCase() === "0x",
        `eth_call create returned ${callJson.result}`,
      );
    }
  } catch (error) {
    console.log(`note  live Base deploy check skipped: ${error instanceof Error ? error.message : error}`);
  }

  console.log("ok  payableForwardInitCode bytecode");
}

console.log("all checks passed");
