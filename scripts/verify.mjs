const BASE = process.env.BASE_URL || `http://127.0.0.1:${process.env.PORT || 3000}`;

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

await check("GET /", "/", async ({ response, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(text.includes("base402"), "landing page missing base402 lockup");
  assert(text.includes("bc_5ex1t71w"), "landing page missing builder code");
});

await check("GET /api/v1/health", "/api/v1/health", async ({ response, json }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(json.ok === true, "health.ok");
  assert(json.service === "base402-erc8021-api", "health.service");
  assert(json.network === "eip155:84532", "health.network");
  assert(json.price === "$0.001", "health.price");
  assert(json.builderCode === "bc_5ex1t71w", "health.builderCode");
  assert(
    json.erc8021Suffix === "0x62635f35657831743731770b0080218021802180218021802180218021",
    `unexpected suffix ${json.erc8021Suffix}`,
  );
  assert(json.facilitator === "https://x402.org/facilitator", "health.facilitator");
});

await check("GET /.well-known/x402.json", "/.well-known/x402.json", async ({ response, json }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(json.x402Version === 2, "manifest version");
  assert(json.builderCode === "bc_5ex1t71w", "manifest builder code");
  assert(json.network === "eip155:84532", "manifest network");
  assert(json.github === "https://github.com/satoshinotdead/base402", "manifest github");
  assert(Array.isArray(json.resources) && json.resources.length >= 2, "manifest resources");
});

await check(
  "GET /api/public/encode",
  "/api/public/encode?code=bc_5ex1t71w",
  async ({ response, json }) => {
    assert(response.ok, `expected 200, got ${response.status}`);
    assert(json.byteLength === 29, `expected 29-byte suffix, got ${json.byteLength}`);
    assert(json.schemaId === 0, "schema 0");
    assert(json.marker === "0x80218021802180218021802180218021", "marker");
    assert(json.snippets?.viem?.includes("dataSuffix"), "viem snippet");
    assert(json.snippets?.x402?.includes("BUILDER_CODE_KEY"), "x402 snippet");
  },
);

await check("GET /api/public/pulse", "/api/public/pulse", async ({ response, json }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(json.networks?.sepolia?.ok, `sepolia pulse failed: ${json.networks?.sepolia?.error}`);
  assert(typeof json.networks.sepolia.latestBlock === "number", "sepolia block");
});

await check("GET /api/v1/base-pulse unpaid", "/api/v1/base-pulse", async ({ response }) => {
  assert(response.status === 402, `expected 402, got ${response.status}`);
  const header = response.headers.get("payment-required") || response.headers.get("PAYMENT-REQUIRED");
  assert(header, "missing PAYMENT-REQUIRED header");
  const decoded = JSON.parse(Buffer.from(header, "base64").toString("utf8"));
  const accepts = decoded.accepts?.[0];
  assert(accepts?.network === "eip155:84532", `unexpected network ${accepts?.network}`);
  assert(
    String(accepts?.asset).toLowerCase() === "0x036cbd53842c5426634e7929541ec2318f3dcf7e",
    `unexpected asset ${accepts?.asset}`,
  );
  assert(accepts?.payTo, "missing payTo");
});

console.log("all checks passed");
