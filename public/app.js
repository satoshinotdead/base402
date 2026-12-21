const $ = (id) => document.getElementById(id);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const LANG_KEY = "base402-lang";
const LANGS = ["en", "es", "zh", "ja", "ru"];
const TX_HASH_PATTERN = /^0x[0-9a-fA-F]{64}$/;
const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;
const LOCALES = {
  en: "en-US",
  es: "es-ES",
  zh: "zh-CN",
  ja: "ja-JP",
  ru: "ru-RU",
};
const HTML_LANG = {
  en: "en",
  es: "es",
  zh: "zh-CN",
  ja: "ja",
  ru: "ru",
};
const LANG_META = {
  en: { flag: "🇺🇸", name: "English" },
  es: { flag: "🇪🇸", name: "Español" },
  zh: { flag: "🇨🇳", name: "中文" },
  ja: { flag: "🇯🇵", name: "日本語" },
  ru: { flag: "🇷🇺", name: "Русский" },
};

const STRINGS = {
  en: {
    title: "Base402 — Base Builder attribution",
    description: "Paste a Base wallet address or transaction hash to check Base Build Season attribution.",
    homeAria: "Base402 home",
    langAria: "Language",
    modesAria: "Modes",
    networkAria: "Network",
    badge: "BASE BUILD SEASON · ERC-8021",
    headline: "Verify Base Builder attribution.",
    subtitle: "Paste a Base wallet or tx hash to check Base Build Season.",
    tabVerify: "Verify Tx",
    tabWallet: "Check Wallet",
    txLabel: "Transaction hash",
    txPlaceholder: "Paste a Base transaction hash",
    walletLabel: "Wallet address",
    walletPlaceholder: "Paste a Base wallet address",
    sepolia: "Sepolia",
    mainnet: "Mainnet",
    verify: "Verify",
    checkWallet: "Check Wallet",
    checking: "Checking…",
    pass: "Pass",
    fail: "Fail",
    tagged: "Tagged",
    notTagged: "Not tagged",
    noTxs: "No txs",
    network: "Network",
    result: "Result",
    time: "Time",
    taggedTxs: "Tagged txs",
    lastActivity: "Last activity",
    basescan: "View on Basescan",
    networkSepolia: "Base Sepolia",
    networkMainnet: "Base Mainnet",
    statusSuccess: "Success",
    statusReverted: "Reverted",
    statusPending: "Pending",
    errHash: "Paste a 32-byte Base transaction hash.",
    errAddress: "Paste a 20-byte Base wallet address.",
    errNetwork: "Choose Sepolia or Mainnet.",
    errNotFound: "Transaction not found on the selected Base network.",
    errVerify: "Could not verify that transaction.",
    errWallet: "Could not scan that wallet.",
    errGeneric: "Something went wrong. Try again.",
  },
  es: {
    title: "Base402 — Atribución Base Builder",
    description: "Pega una wallet o un hash de Base para comprobar la atribución de Base Build Season.",
    homeAria: "inicio de Base402",
    langAria: "Idioma",
    modesAria: "Modos",
    networkAria: "Red",
    badge: "TEMPORADA BASE BUILD · ERC-8021",
    headline: "Verifica la atribución Base Builder.",
    subtitle: "Pega una wallet o un hash de Base para revisar Base Build Season.",
    tabVerify: "Verificar tx",
    tabWallet: "Revisar wallet",
    txLabel: "Hash de transacción",
    txPlaceholder: "Pega un hash de transacción de Base",
    walletLabel: "Dirección de wallet",
    walletPlaceholder: "Pega una dirección de wallet de Base",
    sepolia: "Sepolia",
    mainnet: "Mainnet",
    verify: "Verificar",
    checkWallet: "Revisar wallet",
    checking: "Comprobando…",
    pass: "Aprobado",
    fail: "Fallido",
    tagged: "Etiquetada",
    notTagged: "Sin etiqueta",
    noTxs: "Sin txs",
    network: "Red",
    result: "Resultado",
    time: "Hora",
    taggedTxs: "Txs etiquetadas",
    lastActivity: "Última actividad",
    basescan: "Ver en Basescan",
    networkSepolia: "Base Sepolia",
    networkMainnet: "Base Mainnet",
    statusSuccess: "Éxito",
    statusReverted: "Revertida",
    statusPending: "Pendiente",
    errHash: "Pega un hash de transacción Base de 32 bytes.",
    errAddress: "Pega una dirección de wallet Base de 20 bytes.",
    errNetwork: "Elige Sepolia o Mainnet.",
    errNotFound: "No se encontró la transacción en la red Base seleccionada.",
    errVerify: "No se pudo verificar esa transacción.",
    errWallet: "No se pudo revisar esa wallet.",
    errGeneric: "Algo salió mal. Inténtalo de nuevo.",
  },
  zh: {
    title: "Base402 — Base Builder 归属验证",
    description: "粘贴 Base 钱包地址或交易哈希，检查是否计入 Base Build Season。",
    homeAria: "Base402 首页",
    langAria: "语言",
    modesAria: "模式",
    networkAria: "网络",
    badge: "BASE 构建季 · ERC-8021",
    headline: "验证 Base Builder 归属。",
    subtitle: "粘贴 Base 钱包或交易哈希，检查 Base Build Season 归属。",
    tabVerify: "验证交易",
    tabWallet: "检查钱包",
    txLabel: "交易哈希",
    txPlaceholder: "粘贴 Base 交易哈希",
    walletLabel: "钱包地址",
    walletPlaceholder: "粘贴 Base 钱包地址",
    sepolia: "Sepolia",
    mainnet: "主网",
    verify: "验证",
    checkWallet: "检查钱包",
    checking: "检查中…",
    pass: "通过",
    fail: "未通过",
    tagged: "已标记",
    notTagged: "未标记",
    noTxs: "无交易",
    network: "网络",
    result: "结果",
    time: "时间",
    taggedTxs: "已标记交易",
    lastActivity: "最近活动",
    basescan: "在 Basescan 查看",
    networkSepolia: "Base Sepolia",
    networkMainnet: "Base 主网",
    statusSuccess: "成功",
    statusReverted: "已回滚",
    statusPending: "待确认",
    errHash: "请粘贴 32 字节的 Base 交易哈希。",
    errAddress: "请粘贴 20 字节的 Base 钱包地址。",
    errNetwork: "请选择 Sepolia 或主网。",
    errNotFound: "在所选 Base 网络上未找到该交易。",
    errVerify: "无法验证该交易。",
    errWallet: "无法检查该钱包。",
    errGeneric: "出错了，请重试。",
  },
  ja: {
    title: "Base402 — Base Builder 帰属確認",
    description: "Base のウォレットまたは tx ハッシュを貼り付けて Base Build Season の帰属を確認します。",
    homeAria: "Base402 ホーム",
    langAria: "言語",
    modesAria: "モード",
    networkAria: "ネットワーク",
    badge: "BASE BUILD シーズン · ERC-8021",
    headline: "Base Builder の帰属を確認。",
    subtitle: "Base のウォレットか tx ハッシュを貼り、Base Build Season を確認。",
    tabVerify: "Txを検証",
    tabWallet: "ウォレット確認",
    txLabel: "トランザクションハッシュ",
    txPlaceholder: "Base のトランザクションハッシュを貼り付け",
    walletLabel: "ウォレットアドレス",
    walletPlaceholder: "Base のウォレットアドレスを貼り付け",
    sepolia: "Sepolia",
    mainnet: "メインネット",
    verify: "検証",
    checkWallet: "ウォレット確認",
    checking: "確認中…",
    pass: "合格",
    fail: "不合格",
    tagged: "タグあり",
    notTagged: "タグなし",
    noTxs: "Txなし",
    network: "ネットワーク",
    result: "結果",
    time: "時刻",
    taggedTxs: "タグ付きTx",
    lastActivity: "最終アクティビティ",
    basescan: "Basescan で見る",
    networkSepolia: "Base Sepolia",
    networkMainnet: "Base メインネット",
    statusSuccess: "成功",
    statusReverted: "リバート",
    statusPending: "保留中",
    errHash: "32バイトの Base トランザクションハッシュを貼り付けてください。",
    errAddress: "20バイトの Base ウォレットアドレスを貼り付けてください。",
    errNetwork: "Sepolia かメインネットを選んでください。",
    errNotFound: "選択した Base ネットワークにトランザクションが見つかりません。",
    errVerify: "そのトランザクションを検証できませんでした。",
    errWallet: "そのウォレットを確認できませんでした。",
    errGeneric: "問題が発生しました。もう一度お試しください。",
  },
  ru: {
    title: "Base402 — атрибуция Base Builder",
    description: "Вставьте адрес кошелька или хеш Base, чтобы проверить атрибуцию Base Build Season.",
    homeAria: "главная Base402",
    langAria: "Язык",
    modesAria: "Режимы",
    networkAria: "Сеть",
    badge: "СЕЗОН BASE BUILD · ERC-8021",
    headline: "Проверьте атрибуцию Base Builder.",
    subtitle: "Вставьте кошелёк или хеш Base, чтобы проверить Base Build Season.",
    tabVerify: "Проверить tx",
    tabWallet: "Проверить кошелёк",
    txLabel: "Хеш транзакции",
    txPlaceholder: "Вставьте хеш транзакции Base",
    walletLabel: "Адрес кошелька",
    walletPlaceholder: "Вставьте адрес кошелька Base",
    sepolia: "Sepolia",
    mainnet: "Mainnet",
    verify: "Проверить",
    checkWallet: "Проверить кошелёк",
    checking: "Проверка…",
    pass: "Успех",
    fail: "Отказ",
    tagged: "Есть тег",
    notTagged: "Нет тега",
    noTxs: "Нет tx",
    network: "Сеть",
    result: "Результат",
    time: "Время",
    taggedTxs: "Tx с тегом",
    lastActivity: "Активность",
    basescan: "Открыть в Basescan",
    networkSepolia: "Base Sepolia",
    networkMainnet: "Base Mainnet",
    statusSuccess: "Успешно",
    statusReverted: "Отклонена",
    statusPending: "В ожидании",
    errHash: "Вставьте 32-байтный хеш транзакции Base.",
    errAddress: "Вставьте 20-байтный адрес кошелька Base.",
    errNetwork: "Выберите Sepolia или Mainnet.",
    errNotFound: "Транзакция не найдена в выбранной сети Base.",
    errVerify: "Не удалось проверить эту транзакцию.",
    errWallet: "Не удалось проверить этот кошелёк.",
    errGeneric: "Что-то пошло не так. Попробуйте ещё раз.",
  },
};

const ERROR_KEYS = [
  ["32-byte transaction hash", "errHash"],
  ["20-byte wallet address", "errAddress"],
  ["network must be sepolia or mainnet", "errNetwork"],
  ["Transaction not found", "errNotFound"],
  ["Unable to scan that wallet", "errWallet"],
  ["rate limited", "errWallet"],
];

function setText(id, value) {
  const node = $(id);
  if (node) node.textContent = value;
}

function showError(id, message) {
  const node = $(id);
  if (!node) return;
  if (!message) {
    node.hidden = true;
    node.textContent = "";
    return;
  }
  node.hidden = false;
  node.textContent = message;
}

function readStoredLang() {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (LANGS.includes(stored)) return stored;
  } catch {
    /* ignore quota / private mode */
  }
  return "en";
}

function persistLang(lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ignore quota / private mode */
  }
}

let currentLang = readStoredLang();
let currentMode = "verify";
let selectedNetwork = "sepolia";
let verifyBusy = false;
let walletBusy = false;
let lastVerify = null;
let lastWallet = null;
let lastVerifyError = "";
let lastWalletError = "";

function t(key) {
  return STRINGS[currentLang]?.[key] || STRINGS.en[key] || key;
}

function locale() {
  return LOCALES[currentLang] || LOCALES.en;
}

function formatTime(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(locale(), {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function networkName(key) {
  return key === "mainnet" ? t("networkMainnet") : t("networkSepolia");
}

function resultLabel(status) {
  if (status === "success") return t("statusSuccess");
  if (status === "reverted") return t("statusReverted");
  if (status === "pending") return t("statusPending");
  return status || "—";
}

function translateError(message, fallbackKey) {
  const raw = String(message || "");
  for (const [needle, key] of ERROR_KEYS) {
    if (raw.includes(needle)) return t(key);
  }
  return t(fallbackKey || "errGeneric");
}

function detectInput(value) {
  const raw = String(value || "").trim();
  if (TX_HASH_PATTERN.test(raw)) return "tx";
  if (ADDRESS_PATTERN.test(raw)) return "wallet";
  return null;
}

function applyStaticI18n() {
  document.documentElement.lang = HTML_LANG[currentLang] || "en";
  document.title = t("title");
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute("content", t("description"));

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.setAttribute("placeholder", t(node.getAttribute("data-i18n-placeholder")));
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
    node.setAttribute("aria-label", t(node.getAttribute("data-i18n-aria")));
  });

  const meta = LANG_META[currentLang] || LANG_META.en;
  setText("lang-flag", meta.flag);
  setText("lang-name", meta.name);

  document.querySelectorAll(".lang-option").forEach((button) => {
    const active = button.dataset.lang === currentLang;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  });
}

function renderVerifyCard() {
  if (!lastVerify) return;
  const attributed = Boolean(lastVerify.attributed);
  const card = $("verify-card");
  card.classList.toggle("is-pass", attributed);
  card.classList.toggle("is-fail", !attributed);
  setText("card-kicker", attributed ? t("pass") : t("fail"));
  setText("card-title", attributed ? t("tagged") : t("notTagged"));
  setText("card-network", networkName(lastVerify.network));
  setText("card-result", resultLabel(lastVerify.status));
  setText("card-time", formatTime(lastVerify.timestamp));
  $("card-link").href = lastVerify.basescanUrl || "#";
  card.hidden = false;
}

function renderWalletCard() {
  if (!lastWallet) return;
  const empty = lastWallet.checkedCount === 0;
  const attributed = Boolean(lastWallet.hasTagged);
  const card = $("wallet-card");
  card.classList.toggle("is-pass", attributed);
  card.classList.toggle("is-fail", !attributed);
  setText("wallet-kicker", attributed ? t("pass") : t("fail"));
  setText("wallet-title", empty ? t("noTxs") : attributed ? t("tagged") : t("notTagged"));
  setText("wallet-network", networkName(lastWallet.network));
  setText("wallet-tagged", `${lastWallet.taggedCount} / ${lastWallet.checkedCount}`);
  setText("wallet-activity", formatTime(lastWallet.latestTaggedAt || lastWallet.latestActivityAt));
  $("wallet-link").href = lastWallet.explorerUrl || "#";
  card.hidden = false;
}

function applyI18n() {
  applyStaticI18n();
  $("verify-btn").textContent = verifyBusy ? t("checking") : t("verify");
  $("wallet-btn").textContent = walletBusy ? t("checking") : t("checkWallet");
  if (lastVerifyError) showError("verify-error", translateError(lastVerifyError, "errVerify"));
  if (lastWalletError) showError("wallet-error", translateError(lastWalletError, "errWallet"));
  renderVerifyCard();
  renderWalletCard();
}

function setLang(lang) {
  currentLang = LANGS.includes(lang) ? lang : "en";
  persistLang(currentLang);
  applyI18n();
}

function setLangMenuOpen(open) {
  const menu = $("lang-menu");
  const trigger = $("lang-trigger");
  const wrap = $("lang-switch");
  menu.hidden = !open;
  wrap.classList.toggle("is-open", open);
  trigger.setAttribute("aria-expanded", String(open));
}

$("lang-trigger").addEventListener("click", (event) => {
  event.stopPropagation();
  setLangMenuOpen($("lang-menu").hidden);
});

document.querySelectorAll(".lang-option").forEach((button) => {
  button.addEventListener("click", () => {
    setLang(button.dataset.lang);
    setLangMenuOpen(false);
    $("lang-trigger").focus();
  });
});

document.addEventListener("click", (event) => {
  if (!$("lang-switch").contains(event.target)) setLangMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setLangMenuOpen(false);
});

function setMode(mode) {
  currentMode = mode === "wallet" ? "wallet" : "verify";
  const verify = currentMode === "verify";
  $("tab-verify").classList.toggle("is-active", verify);
  $("tab-wallet").classList.toggle("is-active", !verify);
  $("tab-verify").setAttribute("aria-selected", String(verify));
  $("tab-wallet").setAttribute("aria-selected", String(!verify));
  $("panel-verify").classList.toggle("is-active", verify);
  $("panel-wallet").classList.toggle("is-active", !verify);
  $("panel-verify").hidden = !verify;
  $("panel-wallet").hidden = verify;
  document.querySelector(".tabs").dataset.mode = currentMode;
}

function syncNetworkButtons() {
  document.querySelectorAll(".net").forEach((node) => {
    node.classList.toggle("is-active", node.dataset.network === selectedNetwork);
  });
}

function maybeSwitchMode(value, fromMode) {
  const kind = detectInput(value);
  if (kind === "wallet" && fromMode === "verify") {
    $("wallet-input").value = value.trim();
    setMode("wallet");
    $("wallet-input").focus();
    return true;
  }
  if (kind === "tx" && fromMode === "wallet") {
    $("tx-input").value = value.trim();
    setMode("verify");
    $("tx-input").focus();
    return true;
  }
  return false;
}

$("tab-verify").addEventListener("click", () => setMode("verify"));
$("tab-wallet").addEventListener("click", () => setMode("wallet"));

document.querySelectorAll(".net").forEach((button) => {
  button.addEventListener("click", () => {
    selectedNetwork = button.dataset.network;
    syncNetworkButtons();
  });
});

$("tx-input").addEventListener("input", () => {
  maybeSwitchMode($("tx-input").value, "verify");
});
$("wallet-input").addEventListener("input", () => {
  maybeSwitchMode($("wallet-input").value, "wallet");
});
$("tx-input").addEventListener("paste", (event) => {
  const text = event.clipboardData?.getData("text") || "";
  if (detectInput(text) === "wallet") {
    event.preventDefault();
    maybeSwitchMode(text, "verify");
  }
});
$("wallet-input").addEventListener("paste", (event) => {
  const text = event.clipboardData?.getData("text") || "";
  if (detectInput(text) === "tx") {
    event.preventDefault();
    maybeSwitchMode(text, "wallet");
  }
});

$("verify-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const tx = $("tx-input").value.trim();
  if (maybeSwitchMode(tx, "verify")) {
    $("wallet-form").requestSubmit();
    return;
  }

  lastVerifyError = "";
  lastVerify = null;
  showError("verify-error", "");
  $("verify-card").hidden = true;

  const button = $("verify-btn");
  verifyBusy = true;
  button.disabled = true;
  button.textContent = t("checking");

  try {
    if (!TX_HASH_PATTERN.test(tx)) {
      throw new Error("Provide a 32-byte transaction hash via ?tx=0x…");
    }
    const response = await fetch(
      `/api/public/inspect?tx=${encodeURIComponent(tx)}&network=${encodeURIComponent(selectedNetwork)}`,
    );
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.error || "Could not verify that transaction.");
    }

    lastVerify = {
      attributed: Boolean(data.grantAttribution?.ready),
      network: data.network,
      status: data.status,
      timestamp: data.timestamp,
      basescanUrl: data.basescanUrl,
    };
    renderVerifyCard();
  } catch (error) {
    lastVerifyError = error instanceof Error ? error.message : String(error);
    showError("verify-error", translateError(lastVerifyError, "errVerify"));
  } finally {
    verifyBusy = false;
    button.disabled = false;
    button.textContent = t("verify");
  }
});

$("wallet-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const address = $("wallet-input").value.trim();
  if (maybeSwitchMode(address, "wallet")) {
    $("verify-form").requestSubmit();
    return;
  }

  lastWalletError = "";
  lastWallet = null;
  showError("wallet-error", "");
  $("wallet-card").hidden = true;

  const button = $("wallet-btn");
  walletBusy = true;
  button.disabled = true;
  button.textContent = t("checking");

  try {
    if (!ADDRESS_PATTERN.test(address)) {
      throw new Error("Provide a 20-byte wallet address via ?address=0x…");
    }
    const response = await fetch(
      `/api/public/wallet?address=${encodeURIComponent(address)}&network=${encodeURIComponent(selectedNetwork)}`,
    );
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.error || "Could not scan that wallet.");
    }

    lastWallet = {
      network: data.network,
      checkedCount: Number(data.checkedCount) || 0,
      taggedCount: Number(data.taggedCount) || 0,
      hasTagged: Boolean(data.hasTagged),
      latestTaggedAt: data.latestTaggedAt,
      latestActivityAt: data.latestActivityAt,
      explorerUrl: data.explorerUrl,
    };
    renderWalletCard();
  } catch (error) {
    lastWalletError = error instanceof Error ? error.message : String(error);
    showError("wallet-error", translateError(lastWalletError, "errWallet"));
  } finally {
    walletBusy = false;
    button.disabled = false;
    button.textContent = t("checkWallet");
  }
});

function startGrid() {
  const canvas = $("fx");
  if (!canvas || reduceMotion) {
    if (canvas) canvas.hidden = true;
    return;
  }

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let frame = 0;

  function resize() {
    width = canvas.width = window.innerWidth * devicePixelRatio;
    height = canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
  }

  function draw() {
    frame += 1;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.scale(devicePixelRatio, devicePixelRatio);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const step = 42;
    const drift = (frame * 0.15) % step;

    ctx.strokeStyle = "rgba(43, 127, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let x = -step + drift; x < w + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = -step + drift * 0.6; y < h + step; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const scanY = ((frame * 0.7) % (h + 80)) - 40;
    const gradient = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
    gradient.addColorStop(0, "rgba(61, 255, 243, 0)");
    gradient.addColorStop(0.5, "rgba(61, 255, 243, 0.08)");
    gradient.addColorStop(1, "rgba(61, 255, 243, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, scanY - 30, w, 60);
    ctx.restore();
    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(draw);
}

applyI18n();
startGrid();
