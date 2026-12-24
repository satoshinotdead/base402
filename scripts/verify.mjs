import { decodeCalldata } from "../lib/erc8021.mjs";
import {
  PAYABLE_FORWARD_INITCODE_BYTES,
  buildPayableForwardDeployData,
  buildPayableForwardInitCode,
  disassembleInitCode,
  simulatePayableForwardInit,
} from "../lib/deploy.mjs";
import { parseFeeEth } from "../lib/fees.mjs";
import {
  DOCS_QUESTS,
  buildAllQuestActions,
  buildTaggedQuestData,
  matchQuestCompletions,
  parseDocsQuestFeeEth,
} from "../lib/docs-quests.mjs";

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
  assert(text.includes("Base Quest"), "landing page missing Base Quest button");
  assert(text.includes("Sepolia Arena"), "landing page missing Sepolia Arena button");
  assert(text.includes('id="arena-btn"'), "landing page missing Sepolia Arena header button");
  assert(text.includes('id="arena-modal"'), "landing page missing Sepolia Arena modal");
  assert(text.includes('id="arena-connect-btn"'), "landing page missing Sepolia Arena Connect Wallet");
  assert(text.includes('id="arena-check-btn"'), "landing page missing Sepolia Arena Check button");
  assert(text.includes('id="arena-track-tabs"'), "landing page missing Sepolia Arena track tabs");
  assert(text.includes('data-arena-track="all"'), "landing page missing Sepolia Arena All filter");
  assert(text.includes('data-arena-track="track1"'), "landing page missing Sepolia Arena Track 1 filter");
  assert(text.includes('data-arena-track="track2"'), "landing page missing Sepolia Arena Track 2 filter");
  assert(!text.includes('id="arena-wallet-status"'), "landing page still shows unused Arena Connect Wallet status");
  assert(!text.includes('id="guild-wallet-status"'), "landing page still shows unused Guild Roles Connect Wallet status");
  assert(!text.includes('id="docs-quests-wallet-status"'), "landing page still shows unused Base Quest Connect Wallet status");
  assert(text.includes('id="arena-contract-status"'), "landing page missing Arena contract status");
  assert(text.includes('id="arena-refresh"'), "landing page missing Arena Refresh button");
  assert(text.includes('id="guild-connect-btn"'), "landing page missing Guild Roles Connect Wallet button");
  assert(text.includes('id="docs-quests-connect-btn"'), "landing page missing Base Quest Connect Wallet button");
  assert(!text.includes('id="arena-snippet-ts"'), "landing page still shows Arena code snippets");
  assert(text.includes('id="arena-free-pill"'), "landing page missing free testnet badge");
  assert(text.includes("Free Testnet Activity"), "landing page missing Free Testnet Activity badge");
  assert(
    text.includes("Free activity — runs on Base Sepolia testnet with free faucet ETH"),
    "landing page missing free testnet subtitle",
  );
  assert(text.includes("portal.cdp.coinbase.com/products/faucet"), "landing page missing CDP faucet");
  assert(text.includes("faucet.circle.com"), "landing page missing Circle faucet");
  assert(text.includes('id="docs-quests-btn"'), "landing page missing Docs Quests header button");
  assert(text.includes('id="docs-quests-modal"'), "landing page missing Docs Quests modal");
  assert(text.includes('id="docs-quests-list"'), "landing page missing Docs Quests list");
  assert(text.includes('id="docs-quests-progress"'), "landing page missing Docs Quests progress");
  assert(text.includes('id="docs-quests-filters"'), "landing page missing Docs Quests filters");
  assert(text.includes('id="docs-quests-refresh"'), "landing page missing Docs Quests refresh");
  assert(text.includes('data-section="get-started"'), "landing page missing Get Started quest filter");
  assert(!text.includes('id="tab-guild"'), "landing page still shows the Guild Roles tab");
  assert(!text.includes('id="panel-guild"'), "landing page still shows the Guild Roles panel");
  assert(text.includes('id="guild-btn"'), "landing page missing Guild Roles header button");
  assert(text.includes('id="guild-list"'), "landing page missing Guild Roles list");
  assert(text.includes('id="guild-modal"'), "landing page missing Guild Roles modal");
  assert(text.includes('class="guild-modal-chrome"'), "landing page missing pinned modal header");
  assert(text.includes('class="guild-modal-pin"'), "landing page missing pinned wallet controls");
  assert(text.includes('id="guild-address-input"'), "landing page missing Guild Roles address check");
  assert(text.includes('id="tx-modal"'), "landing page missing Guild Roles consent modal");
  assert(text.includes('id="tx-consent"'), "landing page missing Guild Roles consent checkbox");
  assert(text.includes("https://guild.xyz/base"), "landing page missing guild.xyz/base link");
  assert(text.includes("Tagged Tx") || text.includes("Tagged Transaction"), "landing page missing Tagged Transaction control");
  assert(text.includes("Connect Wallet"), "landing page missing Connect Wallet button");
  assert(text.includes('id="wallet-connect-btn"'), "landing page missing Connect Wallet header button");
  assert(!text.includes('id="about-btn"'), "landing page still shows the redundant About button");
  assert(text.includes('id="info-detail"'), "landing page missing focused info detail panel");
  assert(text.includes('data-info-card="what"'), "landing page missing What is Base402 card");
  assert(text.includes('id="home-view"'), "landing page missing home view");
  assert(text.includes('id="checker-view"'), "landing page missing checker view");
  assert(text.includes('id="tab-tagged"'), "landing page missing Tagged Tx tab");
  assert(text.includes('class="info-grid"'), "landing page missing What is this grid");
  assert(text.includes('class="logo-mark"'), "landing page missing hollow logo mark");
  assert(text.includes('id="splash"'), "landing page missing entry splash");
  assert(text.includes("Builders don't promise. They ship."), "landing page missing splash quote");
  assert(text.includes("background: #ffffff"), "landing page missing white splash background");
  assert(text.includes('id="fx"'), "landing page missing liquid canvas");
  const headerHtml = text.match(/<header[\s\S]*?<\/header>/)?.[0] || "";
  assert(headerHtml.includes('id="guild-btn"'), "header missing Guild Roles button");
  assert(headerHtml.includes('id="docs-quests-btn"'), "header missing Docs Quests button");
  assert(headerHtml.includes('id="arena-btn"'), "header missing Sepolia Arena button");
  assert(
    headerHtml.indexOf('id="docs-quests-btn"') < headerHtml.indexOf('id="guild-btn"'),
    "Docs Quests button should sit before Guild Roles",
  );
  assert(!headerHtml.includes('id="about-btn"'), "About button is still in the header");
  assert(!headerHtml.includes('id="board-btn"'), "Leaderboard must stay off the homepage header");
  assert(text.includes('id="arena-board-btn"'), "landing page missing Arena leaderboard link");
  assert(text.includes('id="board-modal"'), "landing page missing leaderboard modal");
  assert(text.includes('id="build-modal"'), "landing page missing Build on Base402 modal");
  assert(text.includes('id="base-account-btn"'), "landing page missing Base Account passkey option");
  assert(text.includes('data-section="equities-x402"'), "landing page missing equities quest filter");
  assert(text.includes('id="tagged-btn"'), "landing page missing Tagged Transaction button");
  assert(!text.includes('id="about-modal"'), "landing page still shows the all-sections About modal");
  assert(text.includes('id="info-detail-close"'), "landing page missing info detail close button");
  assert(text.includes("What is Base402?"), "landing page missing About copy");
  assert(text.includes("What is Tagged Transaction for?"), "landing page missing Tagged Transaction explainer");
  assert(text.includes("🇺🇸") && text.includes("🇪🇸") && text.includes("🇨🇳") && text.includes("🇯🇵") && text.includes("🇷🇺"), "landing page missing language flags");
  assert(text.includes('id="connect-modal"'), "landing page missing Connect Wallet modal");
  assert(text.includes('id="walletconnect-btn"'), "landing page missing WalletConnect option");
  assert(text.includes('id="wallet-tx-toggle"'), "landing page missing wallet transactions toggle");
  assert(text.includes('id="wallet-tx-all"'), "landing page missing wallet All transaction filter");
  assert(text.includes('id="wallet-tx-tagged"'), "landing page missing wallet tagged transaction filter");
  assert(text.includes('data-section="all"'), "landing page missing Base Quest All section filter");
  assert(text.includes('id="lang-switch"'), "landing page missing language switcher");
  assert(text.includes('id="theme-btn"'), "landing page missing theme switcher");
  assert(text.includes('id="ask-ai-btn"'), "landing page missing Ask AI button");
  assert(text.includes('id="ask-ai-drawer"'), "landing page missing Ask AI drawer");
  assert(text.includes('data-prompt="next-quest"'), "landing page missing Complete next Base Quest chip");
  assert(text.includes("Developer snippet: ERC-8021 code"), "landing page missing developer snippet chip label");
  assert(text.includes("tagged-cta"), "landing page missing Base Blue tagged CTA");
  assert(text.includes("Instant ERC-8021 builder attribution verifier for Base Mainnet and Sepolia."), "landing page missing distinct What is Base402 card");
  assert(text.includes("Verifiable onchain impact for Base Build Season, analytics, and ecosystem grants."), "landing page missing distinct Why it matters card");
  assert(text.includes("Optional 0.0001 ETH Base Mainnet transfer with an ERC-8021 Builder Code suffix"), "landing page missing distinct Tagged Transaction card");
  assert(text.includes("Verify a tx, scan a wallet, or send a tagged transaction."), "landing page missing distinct How to use card");
  assert(!/infoHowBody[\s\S]{0,180}(Base Quest|Docs Quest)/.test(text), "How to use card mentions quests");
  assert(text.includes("base402-theme"), "landing page missing theme persistence boot");
  assert(text.includes('data-theme="light"'), "landing page missing default light theme");
  assert(text.includes('var theme = "light"'), "landing page missing light theme first-load default");
  assert(!text.includes('if (stored === "light" || stored === "dark") theme = stored'), "landing page still restores a stored dark theme");
  assert(text.includes("AudioContext"), "landing page missing generated splash open sound");
  assert(text.includes("2850"), "landing page missing lengthened splash timeout");
  assert(text.includes('content="#EEF0F4"'), "landing page missing light theme-color");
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
  assert(text.includes("grid-template-columns: 1fr 1fr 1fr;"), "styles missing 3-tab checker layout");
  assert(text.includes(".modal-guild"), "styles missing Guild Roles modal");
  assert(text.includes(".modal-docs-quests") || text.includes("#docs-quests-modal"), "styles missing Docs Quests modal");
  assert(text.includes(".guild-modal-chrome"), "styles missing pinned guild modal header");
  assert(text.includes(".guild-modal-pin"), "styles missing pinned guild wallet controls");
  assert(text.includes("flex-shrink: 0"), "styles missing pinned modal header shrink lock");
  assert(text.includes("overscroll-behavior: contain"), "styles missing contained modal list scrolling");
  assert(text.includes(".docs-quests-filters .tx-filter.is-active"), "styles missing Base Quest tab outline");
  assert(text.includes(".quest-section-title"), "styles missing Base Quest section headings");
  assert(text.includes(".role-card.is-complete"), "styles missing completed card tint");
  assert(text.includes("rgba(34, 197, 94, 0.15)"), "styles missing light completed card tint");
  assert(text.includes("rgba(52, 211, 153, 0.16)"), "styles missing dark completed card tint");
  assert(text.includes("rgba(22, 163, 74, 0.34)"), "styles missing light completed card border");
  assert(text.includes("rgba(52, 211, 153, 0.36)"), "styles missing dark completed card border");
  assert(!text.includes(".role-badge"), "styles still include Ready/Open status badges");
  assert(text.includes("#tx-modal"), "styles missing tx-modal stacking");
  assert(text.includes("#docs-quests-modal"), "styles missing Docs Quests stacking");
  assert(text.includes("#arena-modal"), "styles missing Sepolia Arena stacking");
  assert(text.includes(".arena-free-pill"), "styles missing free testnet pill");
  assert(text.includes("max-width: 760px") || text.includes("min(760px, 100%)"), "styles missing Guild Roles modal width");
  assert(text.includes("--header-max: 1120px"), "styles missing wider header for feature pills");
  assert(text.includes("--bg: #06080e"), "styles missing midnight liquid background");
  assert(text.includes('html[data-theme="light"]'), "styles missing light theme");
  assert(text.includes("--bg: #eef0f4"), "styles missing light matte off-white background");
  assert(text.includes("--blue: #0052ff"), "styles missing Base Blue accent");
  assert(text.includes("backdrop-filter:"), "styles missing liquid glass blur");
  assert(text.includes("--nav-control: 38px"), "styles missing uniform navbar control height");
  assert(text.includes("--nav-radius: 12px"), "styles missing uniform navbar control radius");
  assert(text.includes(".info-detail"), "styles missing focused info detail panel");
  assert(text.includes("grid-template-columns: 1fr auto 1fr"), "styles missing centered desktop navbar");
  assert(text.includes("background: #0b0f19"), "styles missing opaque dark language menu");
  assert(text.includes("html[data-theme=\"light\"] .lang-menu") && text.includes("background: #f3f4f7"), "styles missing opaque light language menu");
  assert(text.includes("backdrop-filter: blur(28px)"), "styles missing language menu blur");
  assert(text.includes(".tagged-cta"), "styles missing tagged CTA");
  assert(text.includes("tagged-shimmer 8s"), "styles missing tagged CTA shimmer");
  assert(text.includes("#1e6bff"), "styles missing Base Blue CTA gradient");
  assert(text.includes(".ask-ai-btn"), "styles missing Ask AI button");
  assert(text.includes(".logo-mark"), "styles missing hollow logo mark");
  assert(text.includes("background: transparent"), "styles missing hollow logo interior");
  assert(text.includes("#splash.splash"), "styles missing entry splash");
  assert(text.includes("background: #ffffff"), "styles missing white splash background");
  assert(text.includes("color: #111111"), "styles missing readable splash wordmark");
  assert(text.includes("splash-dissolve 2.85s"), "styles missing lengthened splash duration");
  assert(text.includes("splash-mark-in"), "styles missing splash logo motion");
  assert(text.includes("splash-dissolve"), "styles missing splash dissolve");
  assert(text.includes("prefers-reduced-motion: reduce"), "styles missing reduced-motion handling");
  assert(text.includes("scroll-behavior: smooth"), "styles missing smooth scrolling");
  assert(text.includes(".wallet-options") && text.includes("scroll-behavior: smooth"), "styles missing wallet list smooth scrolling");
  assert(text.includes(".modal-root.is-open"), "styles missing eased modal opening");
  assert(text.includes("--motion-overlay: 0.4s"), "styles missing calmer overlay motion");
  assert(text.includes("backdrop-filter var(--motion-overlay)"), "styles missing eased modal backdrop blur");
  assert(
    text.includes(".guild-head") && text.includes("justify-content: flex-end"),
    "styles missing right-aligned Guild Roles, Base Quest, and Arena action buttons",
  );
  assert(text.includes("html.theme-switching"), "styles missing readable theme switch");
});

await check("GET /app.js motion", "/app.js", async ({ response, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(text.includes("setOverlayOpen"), "app.js missing eased overlay helper");
  assert(text.includes("prefersReducedMotion"), "app.js missing reduced-motion overlay handling");
  assert(text.includes("theme-switching"), "app.js missing readable theme switch");
  assert(text.includes("wallet-tx-all"), "app.js missing restored wallet All filter");
  assert(!text.includes("arena-wallet-status"), "app.js still updates the removed Arena wallet status");
  assert(!text.includes("guild-wallet-status"), "app.js still updates the removed Guild Roles wallet status");
  assert(!text.includes("docs-quests-wallet-status"), "app.js still updates the removed Base Quest wallet status");
});

await check("GET /app.js", "/app.js", async ({ response, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  for (const label of ["About", "Qué es", "简介", "概要", "Что это?"]) {
    assert(text.includes(label), `app.js missing localized About string: ${label}`);
  }
  for (const label of ["What is Base402?", "¿Qué es Base402?", "Base402 是什么？", "Base402とは？", "Что такое Base402?"]) {
    assert(text.includes(label), `app.js missing localized About aria/tooltip: ${label}`);
  }
  assert(text.includes("toggleInfoCard"), "app.js missing focused info card toggle");
  assert(text.includes("updateDocsQuestsSpy"), "app.js missing Base Quest scrollspy");
  assert(text.includes("scrollDocsQuestsTo"), "app.js missing Base Quest section jump");
  assert(text.includes("role-card is-complete"), "app.js missing completed card class");
  assert(!text.includes("role-badge"), "app.js still renders Ready/Open status badges");
  assert(text.includes("data-quest-section") || text.includes("questSection"), "app.js missing Base Quest section anchors");
  assert(text.includes("askAiShowCode"), "app.js missing collapsible code toggle");
  assert(text.includes("Показать код"), "app.js missing Russian show-code label");
  assert(text.includes("🇺🇸") && text.includes("🇪🇸") && text.includes("🇨🇳") && text.includes("🇯🇵") && text.includes("🇷🇺"), "app.js missing language flags");
  assert(text.includes("aboutWhatBody"), "app.js missing About translations");
  for (const label of ["Guild Roles", "Roles de Guild", "Guild 角色", "Guildロール", "Роли Guild"]) {
    assert(text.includes(label), `app.js missing localized Guild Roles label: ${label}`);
  }
  for (const label of ["Open Guild Roles", "Abrir Roles de Guild", "打开 Guild 角色", "Guildロールを開く", "Открыть роли Guild"]) {
    assert(text.includes(label), `app.js missing localized Guild Roles aria: ${label}`);
  }
  assert(text.includes("guildDeployDesc"), "app.js missing Guild Roles translations");
  assert(text.includes("guildSubtitle"), "app.js missing Guild Roles modal subtitle translations");
  for (const label of ["Base Quest", "Misión Base", "Base 任务", "Baseクエスト", "Квест Base"]) {
    assert(text.includes(label), `app.js missing localized Base Quest label: ${label}`);
  }
  for (const label of ["Open Base Quest", "Abrir Misión Base", "打开 Base 任务", "Baseクエストを開く", "Открыть квест Base"]) {
    assert(text.includes(label), `app.js missing localized Base Quest aria: ${label}`);
  }
  assert(text.includes("docs.base.org"), "app.js missing docs.base.org quest mention");
  assert(text.includes("docsQuestsSubtitle"), "app.js missing Docs Quests modal subtitle translations");
  assert(text.includes("questUpgradeDenimTitle"), "app.js missing Docs Quests title translations");
  assert(text.includes('$("tx-modal")'), "app.js missing tx-modal stacking");
  assert(text.includes("closeTxModal"), "app.js missing tx-modal close handler");
  assert(text.includes("docs-quests-modal"), "app.js missing Docs Quests modal handler");
  assert(text.includes("sendArenaQuest"), "app.js missing Sepolia Arena 1-click quest handler");
  assert(text.includes("connectBaseAccount"), "app.js missing Base Account connect");
  assert(text.includes("setBoardModalOpen"), "app.js missing leaderboard modal handler");
  assert(text.includes("setBuildModalOpen"), "app.js missing Build on Base402 modal handler");
  for (const label of ["Leaderboard", "Clasificación", "排行榜", "リーダーボード", "Таблица лидеров"]) {
    assert(text.includes(label), `app.js missing localized Leaderboard label: ${label}`);
  }
  for (const label of [
    "Base Account (Passkey)",
    "Base Account（通行密钥）",
    "Base Account（パスキー）",
  ]) {
    assert(text.includes(label), `app.js missing localized Base Account label: ${label}`);
  }
  for (const label of [
    "Build on Base402",
    "Construir en Base402",
    "在 Base402 上构建",
    "Base402 でビルド",
    "Собрать на Base402",
  ]) {
    assert(text.includes(label), `app.js missing localized Build on Base402 label: ${label}`);
  }
  assert(text.includes("wallet_sendCalls"), "app.js missing native EIP-5792 wallet_sendCalls path");
  assert(text.includes("sendArenaSequentialBatch"), "app.js missing sequential EIP-5792 fallback");
  assert(text.includes("isEip5792UnsupportedError"), "app.js missing EIP-5792 unsupported detection");
  assert(text.includes("isUserRejectedWalletError"), "app.js missing wallet rejection guard");
  assert(text.includes("arenaBatchFallbackStep"), "app.js missing sequential fallback status copy");
  assert(text.includes("arenaBatchFallbackSuccess"), "app.js missing sequential fallback success copy");
  for (const label of [
    "Sequential fallback step {step}/{total}",
    "Paso de respaldo secuencial {step}/{total}",
    "正在按顺序回退执行第 {step}/{total} 步",
    "順次フォールバック {step}/{total}",
    "Последовательный запасной шаг {step}/{total}",
  ]) {
    assert(text.includes(label), `app.js missing localized sequential fallback step: ${label}`);
  }
  assert(text.includes("runArenaChallenge"), "app.js missing Sepolia Arena 1-click challenge handler");
  assert(text.includes("arenaNeedAddress"), "app.js missing empty Arena address validation");
  assert(!text.includes("arena-snippet-ts"), "app.js still wires Arena snippet copy buttons");
  assert(
    text.includes("Free activity — runs on Base Sepolia testnet with free faucet ETH & USDC, no real funds required"),
    "app.js missing English free testnet subtitle",
  );
  assert(
    text.includes("Бесплатная активность — работает в тестнете Base Sepolia на бесплатных тестовых ETH и USDC из кранов, реальные средства не нужны"),
    "app.js missing Russian free testnet subtitle",
  );
  assert(text.includes("base402-theme"), "app.js missing theme persistence");
  assert(text.includes('return "light"'), "app.js missing light theme fallback");
  assert(!text.includes('if (stored === "light" || stored === "dark") return stored'), "app.js still restores a stored dark theme");
  assert(text.includes("/api/v1/assistant"), "app.js missing Ask AI endpoint");
  for (const label of ["Ask AI", "Preguntar a la IA", "询问 AI", "AIに質問", "Спросить ИИ"]) {
    assert(text.includes(label), `app.js missing localized Ask AI label: ${label}`);
  }
  for (const label of [
    "Start next Base Quest",
    "Empezar la siguiente Misión Base",
    "开始下一项 Base 任务",
    "次の Baseクエストを開始",
    "Начать следующий квест Base",
  ]) {
    assert(text.includes(label), `app.js missing localized next-quest chip: ${label}`);
  }
  for (const label of [
    "Instant ERC-8021 builder attribution verifier for Base Mainnet and Sepolia.",
    "Verificador instantáneo de atribución ERC-8021 para Base Mainnet y Sepolia.",
    "面向 Base 主网和 Sepolia 的即时 ERC-8021 构建者归属验证工具。",
    "Base メインネットと Sepolia 向けの即時 ERC-8021 ビルダー帰属検証ツールです。",
    "Мгновенная проверка атрибуции билдеров ERC-8021 для Base Mainnet и Sepolia.",
  ]) {
    assert(text.includes(label), `app.js missing distinct What is Base402 summary: ${label}`);
  }
  const howBodies = [...text.matchAll(/infoHowBody:\s*"([^"]+)"/g)].map((match) => match[1]);
  assert(howBodies.length === 5, `expected 5 How to use summaries, got ${howBodies.length}`);
  for (const body of howBodies) {
    assert(!/(Base Quest|Docs Quest|Misión Base|Base 任务|Baseクエスト|Квест Base)/.test(body), `How to use card mentions quests: ${body}`);
  }
  for (const label of [
    "Switch to light theme",
    "Cambiar a tema claro",
    "切换到浅色主题",
    "ライトテーマに切り替え",
    "Переключить на светлую тему",
  ]) {
    assert(text.includes(label), `app.js missing localized theme label: ${label}`);
  }
  if (EXPECTED_BUILDER_CODE) {
    assert(!text.includes(EXPECTED_BUILDER_CODE), "app.js leaked BUILDER_CODE");
  }
  assertNoOwnerSecrets("app.js", text);
});

{
  const response = await fetch(`${BASE}/api/v1/assistant`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "How does Base Quest work?", lang: "en" }),
  });
  const text = await response.text();
  const json = JSON.parse(text);
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(json.ok === true, "assistant.ok");
  assert(json.mode === "guide" || json.mode === "live", "assistant.mode");
  assert(typeof json.reply === "string" && json.reply.length > 0, "assistant.reply");
  assert(!/"builderCode"\s*:/.test(text), "assistant exposed builderCode");
  assertNoOwnerSecrets("assistant", text);
  console.log("ok  POST /api/v1/assistant fallback");
}

{
  const response = await fetch(`${BASE}/api/v1/assistant`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      message: "Explain my last check",
      lang: "en",
      context: {
        kind: "verify",
        attributed: true,
        network: "mainnet",
        result: "success",
        schemaId: 0,
      },
    }),
  });
  const json = await response.json();
  assert(response.ok, "assistant context request failed");
  assert(/Schema 0|schema 0|Schema \{schema\}/i.test(json.reply) || /Schema 0/.test(json.reply) || json.mode === "live", "assistant context reply missing schema explanation");
  console.log("ok  POST /api/v1/assistant context");
}

{
  const response = await fetch(`${BASE}/api/v1/assistant`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      message: "Complete next Base Quest",
      lang: "en",
      context: {
        quests: {
          completedCount: 1,
          total: 12,
          completedIds: ["get-started-tx"],
          nextQuestId: "get-started-verify",
          nextQuestTitle: "Builder Attribution Check-In",
          nextQuestDocs: "https://docs.base.org/get-started",
          nextQuestNumber: 2,
          feeEth: "0.0001",
          feeUsd: "~$0.15",
          connected: false,
          enabled: true,
        },
      },
    }),
  });
  const text = await response.text();
  const json = JSON.parse(text);
  assert(response.ok, "assistant quest context request failed");
  assert(json.action?.type === "connect-wallet", "assistant quest action should ask to connect");
  assert(json.action?.questId === "get-started-verify", "assistant quest action missing next quest");
  assert(/0\.0001 ETH/.test(json.reply) || json.mode === "live", "assistant quest reply missing fee");
  assert(!/"builderCode"\s*:/.test(text), "assistant quest context exposed builderCode");
  assertNoOwnerSecrets("assistant quest", text);
  console.log("ok  POST /api/v1/assistant quest context");
}

{
  const response = await fetch(`${BASE}/api/v1/assistant`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "привет, что ты умеешь?", lang: "en" }),
  });
  const json = await response.json();
  assert(response.ok, "assistant Russian detect request failed");
  assert(json.lang === "ru", `assistant should detect Russian, got ${json.lang}`);
  assert(/могу|провер|кошел|Base402/i.test(json.reply), "assistant Russian reply missing");
  console.log("ok  POST /api/v1/assistant detects Russian");
}

{
  const switched = await fetch(`${BASE}/api/v1/assistant`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "пиши на русском", lang: "en" }),
  });
  const switchedJson = await switched.json();
  assert(switched.ok, "assistant language switch failed");
  assert(switchedJson.lang === "ru", "assistant did not switch to Russian");
  assert(/русск/i.test(switchedJson.reply), "assistant language switch reply missing");

  const follow = await fetch(`${BASE}/api/v1/assistant`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      message: "ok",
      lang: "en",
      preferredLang: switchedJson.lang,
    }),
  });
  const followJson = await follow.json();
  assert(follow.ok, "assistant remembered language request failed");
  assert(followJson.lang === "ru", "assistant did not remember Russian");
  console.log("ok  POST /api/v1/assistant remembers requested language");
}

{
  const response = await fetch(`${BASE}/api/v1/assistant`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "What's the weather in Paris?", lang: "en" }),
  });
  const json = await response.json();
  assert(response.ok, "assistant out-of-scope request failed");
  assert(/Base402/i.test(json.reply), "assistant out-of-scope reply should stay on Base402");
  assert(!/Paris|weather forecast/i.test(json.reply), "assistant answered an unrelated question");
  assert(!/I can only help with Base402 right now/i.test(json.reply), "assistant used the robotic refusal");
  console.log("ok  POST /api/v1/assistant out of scope");
}

{
  const response = await fetch(`${BASE}/api/v1/assistant`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "какой chain id у Base?", lang: "en" }),
  });
  const json = await response.json();
  assert(response.ok, "assistant docs request failed");
  assert(json.lang === "ru", "assistant docs query should stay Russian");
  assert(/8453/.test(json.reply), "assistant docs reply missing Base chain ID");
  assert(/https:\/\/docs\.base\.org\/get-started\/connect-to-base/.test(json.reply), "assistant docs reply missing source link");
  console.log("ok  POST /api/v1/assistant docs.base.org knowledge");
}

{
  const response = await fetch(`${BASE}/api/v1/assistant`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      message: "Show ERC-8021 integration snippets for viem, wagmi, and ethers.",
      lang: "en",
    }),
  });
  const json = await response.json();
  assert(response.ok, "assistant snippets request failed");
  assert(/YOUR_BUILDER_CODE/.test(json.reply), "assistant snippets missing placeholder");
  assert(/```/.test(json.reply), "assistant snippets missing fenced code");
  assert(/Paste one of these snippets|snippet/i.test(json.reply), "assistant snippets missing prose lead-in");
  console.log("ok  POST /api/v1/assistant snippets");
}

{
  const response = await fetch(`${BASE}/api/v1/assistant`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "x".repeat(1001), lang: "en" }),
  });
  assert(response.status === 400, `assistant length cap expected 400, got ${response.status}`);
  console.log("ok  POST /api/v1/assistant length cap");
}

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
  assert(
    Array.isArray(json.free) && json.free.some((entry) => entry.path === "/api/public/docs-quests"),
    "manifest missing free /api/public/docs-quests",
  );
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

await check("GET /vendor/base-account.js", "/vendor/base-account.js", async ({ response, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(text.includes("createBaseAccountSDK"), "base-account bundle missing createBaseAccountSDK");
  assert(!/from\s*["']@base-org\//.test(text), "base-account bundle still has bare imports");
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

await check("GET /api/public/docs-quests missing address", "/api/public/docs-quests?address=nope", async ({ response, json }) => {
  assert(response.status === 400, `expected 400, got ${response.status}`);
  assert(json.ok === false, "docs-quests validation should fail");
});

await check("GET /api/public/docs-quests", "/api/public/docs-quests", async ({ response, json, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(typeof json.enabled === "boolean", "docs-quests.enabled");
  assert(json.chainId === 8453, "docs-quests.chainId");
  assert(json.ethUsdPrice === null || typeof json.ethUsdPrice === "number", "docs-quests.ethUsdPrice");
  if (json.ethUsdPrice != null) {
    assert(json.ethUsdPrice > 0, "docs-quests.ethUsdPrice must be a live positive number");
  }
  assert(typeof json.feeEth === "string" && json.feeEth.length > 0, "docs-quests.feeEth");
  if (!String(process.env.DOCS_QUEST_FEE_ETH || "").trim()) {
    assert(json.feeEth === "0.0001", "docs-quests default feeEth");
  }
  assert(json.feeUsd === null || typeof json.feeUsd === "string", "docs-quests.feeUsd");
  assert(json.total === 16, "docs-quests.total");
  assert(Array.isArray(json.quests) && json.quests.length === 16, "docs-quests.quests");
  assert(Array.isArray(json.sections) && json.sections.length === 7, "docs-quests.sections");
  const ids = json.quests.map((quest) => quest.id);
  for (const id of [
    "get-started-tx",
    "get-started-verify",
    "build-deploy",
    "build-x402",
    "build-defi-b20",
    "sdk-handshake",
    "sdk-inspect",
    "chain-block",
    "chain-gas",
    "spec-erc8021",
    "spec-b20",
    "upgrade-denim",
    "equities-catalog",
    "equities-balance",
    "equities-agent",
    "equities-nav",
  ]) {
    assert(ids.includes(id), `docs-quests missing ${id}`);
  }
  assert(
    json.sections.some((section) => section.id === "equities-x402"),
    "docs-quests missing equities-x402 section",
  );
  const payTo = String(process.env.PAY_TO || "").trim().toLowerCase();
  const builder = String(process.env.BUILDER_CODE || "").trim();
  const placeholder =
    !payTo ||
    payTo === "0x0000000000000000000000000000000000000000" ||
    payTo === "0x0000000000000000000000000000000000008021";
  if (placeholder || !builder) {
    assert(json.enabled === false, "docs-quests must stay disabled for placeholder PAY_TO or missing BUILDER_CODE");
    assert(
      json.quests.every((quest) => quest.action == null),
      "disabled docs-quests must not expose quest actions",
    );
  } else {
    assert(json.enabled === true, "docs-quests should be enabled");
    for (const quest of json.quests) {
      assert(quest.action?.chainId === 8453, `${quest.id} action.chainId`);
      assert(typeof quest.action?.value === "string" && quest.action.value.startsWith("0x"), `${quest.id} action.value`);
      assert(typeof quest.action?.data === "string" && quest.action.data.startsWith("0x"), `${quest.id} action.data`);
      assert(
        quest.action.data.toLowerCase().endsWith("80218021802180218021802180218021"),
        `${quest.id} action marker`,
      );
      const decoded = decodeCalldata(quest.action.data);
      assert(decoded.markerPresent, `${quest.id} suffix marker`);
      assert(decoded.schemaId === 0, `${quest.id} suffix schema`);
      if (quest.kind === "inert_deploy") {
        assert(quest.action.to == null, "build-deploy must omit to");
        const initCode = buildPayableForwardInitCode(payTo);
        assert(
          quest.action.data.toLowerCase().startsWith(initCode.toLowerCase()),
          "build-deploy must preserve the 52-byte inert initcode",
        );
      } else {
        assert(String(quest.action.to).toLowerCase() === payTo, `${quest.id} action.to`);
        const prefix = Buffer.from(quest.action.data.slice(2, -((decoded.suffix.length - 2))), "hex").toString("utf8");
        assert(prefix.startsWith(`base402:q:${quest.id}`), `${quest.id} calldata prefix`);
      }
    }
  }
  if (builder) {
    assert(!text.includes(builder), "docs-quests leaked BUILDER_CODE");
  }
  assertNoOwnerSecrets("docs-quests", text);
});

await check(
  "GET /api/public/docs-quests wallet",
  "/api/public/docs-quests?address=0xdeaddeaddeaddeaddeaddeaddeaddeaddead0001",
  async ({ response, json, text }) => {
    assert(response.ok, `expected 200, got ${response.status}`);
    assert(json.address === "0xdeaddeaddeaddeaddeaddeaddeaddeaddead0001", "docs-quests.address");
    assert(Array.isArray(json.quests) && json.quests.length === 16, "docs-quests wallet quests");
    assert(typeof json.completedCount === "number", "docs-quests.completedCount");
    for (const quest of json.quests) {
      assert(typeof quest.completed === "boolean", `${quest.id} completed`);
      assert(quest.txHash === null || /^0x[0-9a-fA-F]{64}$/.test(quest.txHash), `${quest.id} txHash`);
    }
    assert(!/"input"\s*:/.test(text), "docs-quests exposed input");
    assertNoOwnerSecrets("docs-quests wallet", text);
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

{
  const suffix = "0x62635f74657374313233340b0080218021802180218021802180218021";
  const fee = parseDocsQuestFeeEth("0.0001");
  assert(fee?.feeEth === "0.0001", "docs quest default fee parse");
  assert(DOCS_QUESTS.length === 16, "docs quest catalog size");
  assert(new Set(DOCS_QUESTS.map((quest) => quest.section)).size === 7, "docs quests must cover 7 sections");

  const built = buildAllQuestActions({
    payTo: TEST_PAY_TO,
    suffix,
    fee,
    blockNumber: 12345678,
  });
  assert(built.length === 16, "built quest count");

  const initCode = buildPayableForwardInitCode(TEST_PAY_TO);
  for (const quest of built) {
    const data = quest.action?.data;
    assert(typeof data === "string" && data.startsWith("0x"), `${quest.id} data`);
    const decoded = decodeCalldata(data);
    assert(decoded.markerPresent, `${quest.id} marker`);
    assert(decoded.schemaId === 0, `${quest.id} schema 0`);
    assert(decoded.decodedCodes.includes("bc_test1234"), `${quest.id} decoded code`);
    assert(data.toLowerCase().endsWith(suffix.slice(2)), `${quest.id} suffix tail`);
    if (quest.kind === "inert_deploy") {
      assert(quest.action.to == null, "build-deploy omits to");
      assert(data.toLowerCase().startsWith(initCode.toLowerCase()), "build-deploy initcode prefix");
      const initBytes = (initCode.length - 2) / 2;
      assert(initBytes === PAYABLE_FORWARD_INITCODE_BYTES, "build-deploy initcode length");
    } else {
      assert(quest.action.to === TEST_PAY_TO, `${quest.id} to`);
      const prefixHex = data.slice(2, data.length - (suffix.length - 2));
      const prefix = Buffer.from(prefixHex, "hex").toString("utf8");
      if (quest.id === "chain-block") {
        assert(prefix === "base402:q:chain-block:12345678", "chain-block prefix includes block");
      } else {
        assert(prefix === `base402:q:${quest.id}`, `${quest.id} prefix`);
      }
    }
  }

  const tagged = buildTaggedQuestData("get-started-tx", suffix);
  const verifyTagged = buildTaggedQuestData("get-started-verify", suffix);
  const blockTagged = buildTaggedQuestData("chain-block", suffix, "99");
  const deployData = buildPayableForwardDeployData(TEST_PAY_TO, suffix);
  const matches = matchQuestCompletions([
    {
      hash: `0x${"11".repeat(32)}`,
      status: "reverted",
      to: TEST_PAY_TO,
      input: tagged,
      timestamp: "2026-01-03T00:00:00.000Z",
    },
    {
      hash: `0x${"22".repeat(32)}`,
      status: "success",
      to: TEST_PAY_TO,
      input: tagged,
      timestamp: "2026-01-02T00:00:00.000Z",
    },
    {
      hash: `0x${"33".repeat(32)}`,
      status: "success",
      to: TEST_PAY_TO,
      input: verifyTagged,
      timestamp: "2026-01-04T00:00:00.000Z",
    },
    {
      hash: `0x${"44".repeat(32)}`,
      status: "success",
      to: null,
      input: deployData,
      timestamp: "2026-01-05T00:00:00.000Z",
    },
    {
      hash: `0x${"55".repeat(32)}`,
      status: "success",
      to: TEST_PAY_TO,
      input: blockTagged,
      timestamp: "2026-01-06T00:00:00.000Z",
    },
    {
      hash: `0x${"66".repeat(32)}`,
      status: "success",
      to: TEST_PAY_TO,
      input: deployData,
      timestamp: "2026-01-07T00:00:00.000Z",
    },
  ]);
  assert(matches.get("get-started-tx")?.txHash === `0x${"22".repeat(32)}`, "match get-started-tx");
  assert(matches.get("get-started-verify")?.txHash === `0x${"33".repeat(32)}`, "match get-started-verify");
  assert(matches.get("build-deploy")?.txHash === `0x${"44".repeat(32)}`, "match build-deploy create");
  assert(matches.get("chain-block")?.txHash === `0x${"55".repeat(32)}`, "match chain-block");
  assert(!matches.has("upgrade-denim"), "unrelated quests stay incomplete");
  console.log("ok  docs quest payloads and progress matching");
}

await check("GET /skills/quickstart.md", "/skills/quickstart.md", async ({ response, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(text.includes("5-minute x402 builder quickstart"), "quickstart title missing");
  assert(text.includes("/api/mcp"), "quickstart missing MCP endpoint");
  assert(text.includes("bc_yourcode"), "quickstart missing placeholder Builder Code");
  assert(!/"builderCode"\s*:/.test(text), "quickstart exposed builderCode");
  assertNoOwnerSecrets("quickstart", text);
});

await check("GET /api/public/leaderboard", "/api/public/leaderboard", async ({ response, json, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(json.ok === true, "leaderboard.ok");
  assert(typeof json.cached === "boolean", "leaderboard.cached");
  assert(typeof json.total === "number", "leaderboard.total");
  assert(Array.isArray(json.rows), "leaderboard.rows");
  assert(json.rows.length === json.total || json.rows.length <= 25, "leaderboard row cap");
  if (json.total === 0) {
    assert(json.rows.length === 0, "empty leaderboard must not fabricate rows");
  }
  for (const row of json.rows) {
    assert(typeof row.display === "string" && row.display.length > 0, "leaderboard.display");
    assert(typeof row.score === "number", "leaderboard.score");
  }
  const cached = await fetch(`${BASE}/api/public/leaderboard`).then((res) => res.json());
  assert(cached.cached === true, "leaderboard second read should be cached");
  assertNoOwnerSecrets("leaderboard", text);
});

await check("GET /api/mcp", "/api/mcp", async ({ response, json, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(json.ok === true, "mcp discovery ok");
  assert(json.custodial === false, "mcp must be non-custodial");
  for (const tool of [
    "get_quests",
    "get_guild_roles",
    "get_arena_status",
    "get_leaderboard",
    "prepare_quest_tx",
    "prepare_arena_step",
  ]) {
    assert(json.tools.includes(tool), `mcp missing ${tool}`);
  }
  assertNoOwnerSecrets("mcp discovery", text);
});

{
  const listed = await fetch(`${BASE}/api/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
  });
  const listedJson = await listed.json();
  assert(listed.ok, "mcp tools/list failed");
  assert(Array.isArray(listedJson.result?.tools) && listedJson.result.tools.length === 6, "mcp tools/list size");

  const quests = await fetch(`${BASE}/api/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: "get_quests", arguments: {} },
    }),
  });
  const questsText = await quests.text();
  const questsJson = JSON.parse(questsText);
  assert(quests.ok, "mcp get_quests failed");
  assert(questsJson.result?.structuredContent?.total === 16, "mcp get_quests total");
  assertNoOwnerSecrets("mcp get_quests", questsText);

  const prepared = await fetch(`${BASE}/api/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: { name: "prepare_quest_tx", arguments: { questId: "equities-catalog" } },
    }),
  });
  const preparedText = await prepared.text();
  const preparedJson = JSON.parse(preparedText);
  assert(prepared.ok, "mcp prepare_quest_tx failed");
  assert(preparedJson.result?.structuredContent?.custodial === false || preparedJson.result?.structuredContent?.transaction?.custodial === false, "mcp prepare must stay non-custodial");
  assertNoOwnerSecrets("mcp prepare_quest_tx", preparedText);
  console.log("ok  POST /api/mcp tools");
}

await check(
  "GET /api/og/progress",
  "/api/og/progress?address=0xdeaddeaddeaddeaddeaddeaddeaddeaddead0001",
  async ({ response, text }) => {
    assert(response.ok, `expected 200, got ${response.status}`);
    assert(String(response.headers.get("content-type") || "").includes("image/svg+xml"), "og content type");
    assert(text.includes("<svg"), "og svg missing");
    assert(text.includes("Base402"), "og missing brand");
    assert(!text.includes("0xdeaddeaddeaddeaddeaddeaddeaddeaddead0001"), "og must not dump the raw address");
    assertNoOwnerSecrets("og progress", text);
  },
);

await check("GET /api/og/progress missing address", "/api/og/progress", async ({ response, json }) => {
  assert(response.status === 400, `expected 400, got ${response.status}`);
  assert(json.ok === false, "og validation should fail");
});

await check("GET /api/public/equities", "/api/public/equities", async ({ response, json, text }) => {
  assert(response.ok, `expected 200, got ${response.status}`);
  assert(json.ok === true, "equities.ok");
  assert(typeof json.count === "number", "equities.count");
  assert(Array.isArray(json.tickers), "equities.tickers");
  assertNoOwnerSecrets("equities", text);
});

console.log("all checks passed");
