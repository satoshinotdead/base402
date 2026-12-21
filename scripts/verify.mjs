const BASE = process.env.BASE_URL || `http://127.0.0.1:${process.env.PORT || 3000}`;
const EXPECTED_BUILDER_CODE = String(process.env.BUILDER_CODE || "").trim();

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
  assert(text.includes("Tagged Transaction"), "landing page missing Tagged Transaction button");
  assert(text.includes("Connect Wallet"), "landing page missing Connect Wallet button");
  assert(text.includes('id="wallet-connect-btn"'), "landing page missing Connect Wallet header button");
  assert(text.includes('id="about-btn"'), "landing page missing About header button");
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

await check("GET /app.js", "/app.js", async ({ response, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  for (const label of ["About", "Qué es", "简介", "概要", "Что это?", "Got it", "Entendido", "知道了", "了解", "Понятно"]) {
    assert(text.includes(label), `app.js missing localized About string: ${label}`);
  }
  assert(text.includes("aboutWhatBody"), "app.js missing About translations");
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
    assert(typeof json.feeWeiHex === "string" && json.feeWeiHex.startsWith("0x"), "tagged-tx.feeWeiHex");
    assert(String(json.to).toLowerCase() === payTo, "tagged-tx.to");
    assert(typeof json.data === "string" && json.data.startsWith("0x"), "tagged-tx.data");
    assert(json.data.toLowerCase().endsWith("80218021802180218021802180218021"), "tagged-tx.data marker");
  }
  if (builder) {
    assert(!text.includes(builder), "tagged-tx leaked BUILDER_CODE");
  }
  assertNoOwnerSecrets("tagged-tx", text);
});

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

console.log("all checks passed");
