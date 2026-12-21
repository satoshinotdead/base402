const $ = (id) => document.getElementById(id);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const LANG_KEY = "base402-lang";
const LANGS = ["en", "es", "zh", "ja", "ru"];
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
    description: "Verify Base Builder attribution for Base Build Season, or generate an ERC-8021 tag.",
    homeAria: "Base402 home",
    langAria: "Language",
    modesAria: "Modes",
    networkAria: "Network",
    badge: "BASE BUILD SEASON · ERC-8021",
    headline: "Verify Base Builder attribution.",
    subtitle: "Check if a Base tx counts for Base Build Season — or generate your ERC-8021 tag.",
    tabVerify: "Verify Tx",
    tabTag: "Build Tag",
    txLabel: "Transaction hash",
    txPlaceholder: "Paste a Base transaction hash",
    sepolia: "Sepolia",
    mainnet: "Mainnet",
    verify: "Verify",
    checking: "Checking…",
    pass: "Pass",
    fail: "Fail",
    tagged: "Tagged",
    notTagged: "Not tagged",
    network: "Network",
    result: "Result",
    time: "Time",
    basescan: "View on Basescan",
    codeLabel: "Your Builder Code",
    codePlaceholder: "Your Builder Code",
    copySuffix: "Copy ERC-8021 Suffix",
    copied: "Copied",
    copyFailed: "Copy failed",
    suffixReady: "Suffix ready",
    networkSepolia: "Base Sepolia",
    networkMainnet: "Base Mainnet",
    statusSuccess: "Success",
    statusReverted: "Reverted",
    statusPending: "Pending",
    errHash: "Paste a 32-byte Base transaction hash.",
    errNetwork: "Choose Sepolia or Mainnet.",
    errNotFound: "Transaction not found on the selected Base network.",
    errVerify: "Could not verify that transaction.",
    errCode: "That Builder Code is not valid.",
    errCodeEmpty: "Enter a Builder Code to generate a tag.",
    errGeneric: "Something went wrong. Try again.",
  },
  es: {
    title: "Base402 — Atribución Base Builder",
    description: "Verifica la atribución Base Builder para Base Build Season o genera una etiqueta ERC-8021.",
    homeAria: "inicio de Base402",
    langAria: "Idioma",
    modesAria: "Modos",
    networkAria: "Red",
    badge: "TEMPORADA BASE BUILD · ERC-8021",
    headline: "Verifica la atribución Base Builder.",
    subtitle: "Mira si una tx Base cuenta para Base Build Season o genera tu tag ERC-8021.",
    tabVerify: "Verificar tx",
    tabTag: "Crear etiqueta",
    txLabel: "Hash de transacción",
    txPlaceholder: "Pega un hash de transacción de Base",
    sepolia: "Sepolia",
    mainnet: "Mainnet",
    verify: "Verificar",
    checking: "Comprobando…",
    pass: "Aprobado",
    fail: "Fallido",
    tagged: "Etiquetada",
    notTagged: "Sin etiqueta",
    network: "Red",
    result: "Resultado",
    time: "Hora",
    basescan: "Ver en Basescan",
    codeLabel: "Tu Builder Code",
    codePlaceholder: "Tu Builder Code",
    copySuffix: "Copiar sufijo ERC-8021",
    copied: "Copiado",
    copyFailed: "Error al copiar",
    suffixReady: "Sufijo listo",
    networkSepolia: "Base Sepolia",
    networkMainnet: "Base Mainnet",
    statusSuccess: "Éxito",
    statusReverted: "Revertida",
    statusPending: "Pendiente",
    errHash: "Pega un hash de transacción Base de 32 bytes.",
    errNetwork: "Elige Sepolia o Mainnet.",
    errNotFound: "No se encontró la transacción en la red Base seleccionada.",
    errVerify: "No se pudo verificar esa transacción.",
    errCode: "Ese Builder Code no es válido.",
    errCodeEmpty: "Introduce un Builder Code para generar una etiqueta.",
    errGeneric: "Algo salió mal. Inténtalo de nuevo.",
  },
  zh: {
    title: "Base402 — Base Builder 归属验证",
    description: "验证交易是否计入 Base Build Season，或生成 ERC-8021 标签。",
    homeAria: "Base402 首页",
    langAria: "语言",
    modesAria: "模式",
    networkAria: "网络",
    badge: "BASE 构建季 · ERC-8021",
    headline: "验证 Base Builder 归属。",
    subtitle: "查看 Base 交易是否计入 Base Build Season，或生成 ERC-8021 标签。",
    tabVerify: "验证交易",
    tabTag: "生成标签",
    txLabel: "交易哈希",
    txPlaceholder: "粘贴 Base 交易哈希",
    sepolia: "Sepolia",
    mainnet: "主网",
    verify: "验证",
    checking: "检查中…",
    pass: "通过",
    fail: "未通过",
    tagged: "已标记",
    notTagged: "未标记",
    network: "网络",
    result: "结果",
    time: "时间",
    basescan: "在 Basescan 查看",
    codeLabel: "你的 Builder Code",
    codePlaceholder: "你的 Builder Code",
    copySuffix: "复制 ERC-8021 后缀",
    copied: "已复制",
    copyFailed: "复制失败",
    suffixReady: "后缀已就绪",
    networkSepolia: "Base Sepolia",
    networkMainnet: "Base 主网",
    statusSuccess: "成功",
    statusReverted: "已回滚",
    statusPending: "待确认",
    errHash: "请粘贴 32 字节的 Base 交易哈希。",
    errNetwork: "请选择 Sepolia 或主网。",
    errNotFound: "在所选 Base 网络上未找到该交易。",
    errVerify: "无法验证该交易。",
    errCode: "该 Builder Code 无效。",
    errCodeEmpty: "请输入 Builder Code 以生成标签。",
    errGeneric: "出错了，请重试。",
  },
  ja: {
    title: "Base402 — Base Builder 帰属確認",
    description: "Base Build Season 向けに Base Builder 帰属を確認するか、ERC-8021 タグを生成します。",
    homeAria: "Base402 ホーム",
    langAria: "言語",
    modesAria: "モード",
    networkAria: "ネットワーク",
    badge: "BASE BUILD シーズン · ERC-8021",
    headline: "Base Builder の帰属を確認。",
    subtitle: "Base tx が Base Build Season 対象か確認し、ERC-8021 タグを生成。",
    tabVerify: "Txを検証",
    tabTag: "タグ作成",
    txLabel: "トランザクションハッシュ",
    txPlaceholder: "Base のトランザクションハッシュを貼り付け",
    sepolia: "Sepolia",
    mainnet: "メインネット",
    verify: "検証",
    checking: "確認中…",
    pass: "合格",
    fail: "不合格",
    tagged: "タグあり",
    notTagged: "タグなし",
    network: "ネットワーク",
    result: "結果",
    time: "時刻",
    basescan: "Basescan で見る",
    codeLabel: "あなたの Builder Code",
    codePlaceholder: "あなたの Builder Code",
    copySuffix: "ERC-8021 サフィックスをコピー",
    copied: "コピー済み",
    copyFailed: "コピー失敗",
    suffixReady: "サフィックス準備完了",
    networkSepolia: "Base Sepolia",
    networkMainnet: "Base メインネット",
    statusSuccess: "成功",
    statusReverted: "リバート",
    statusPending: "保留中",
    errHash: "32バイトの Base トランザクションハッシュを貼り付けてください。",
    errNetwork: "Sepolia かメインネットを選んでください。",
    errNotFound: "選択した Base ネットワークにトランザクションが見つかりません。",
    errVerify: "そのトランザクションを検証できませんでした。",
    errCode: "その Builder Code は無効です。",
    errCodeEmpty: "タグを生成するには Builder Code を入力してください。",
    errGeneric: "問題が発生しました。もう一度お試しください。",
  },
  ru: {
    title: "Base402 — атрибуция Base Builder",
    description: "Проверьте атрибуцию Base Builder для Base Build Season или создайте тег ERC-8021.",
    homeAria: "главная Base402",
    langAria: "Язык",
    modesAria: "Режимы",
    networkAria: "Сеть",
    badge: "СЕЗОН BASE BUILD · ERC-8021",
    headline: "Проверьте атрибуцию Base Builder.",
    subtitle: "Узнайте, идёт ли tx Base в Base Build Season, или создайте тег ERC-8021.",
    tabVerify: "Проверить tx",
    tabTag: "Создать тег",
    txLabel: "Хеш транзакции",
    txPlaceholder: "Вставьте хеш транзакции Base",
    sepolia: "Sepolia",
    mainnet: "Mainnet",
    verify: "Проверить",
    checking: "Проверка…",
    pass: "Успех",
    fail: "Отказ",
    tagged: "Есть тег",
    notTagged: "Нет тега",
    network: "Сеть",
    result: "Результат",
    time: "Время",
    basescan: "Открыть в Basescan",
    codeLabel: "Ваш Builder Code",
    codePlaceholder: "Ваш Builder Code",
    copySuffix: "Скопировать суффикс ERC-8021",
    copied: "Скопировано",
    copyFailed: "Не скопировано",
    suffixReady: "Суффикс готов",
    networkSepolia: "Base Sepolia",
    networkMainnet: "Base Mainnet",
    statusSuccess: "Успешно",
    statusReverted: "Отклонена",
    statusPending: "В ожидании",
    errHash: "Вставьте 32-байтный хеш транзакции Base.",
    errNetwork: "Выберите Sepolia или Mainnet.",
    errNotFound: "Транзакция не найдена в выбранной сети Base.",
    errVerify: "Не удалось проверить эту транзакцию.",
    errCode: "Этот Builder Code недействителен.",
    errCodeEmpty: "Введите Builder Code, чтобы создать тег.",
    errGeneric: "Что-то пошло не так. Попробуйте ещё раз.",
  },
};

const ERROR_KEYS = [
  ["32-byte transaction hash", "errHash"],
  ["network must be sepolia or mainnet", "errNetwork"],
  ["Transaction not found", "errNotFound"],
  ["Invalid Builder Code", "errCode"],
  ["Provide a Builder Code", "errCodeEmpty"],
  ["Provide at least one Builder Code", "errCodeEmpty"],
  ["maximum of 8", "errCode"],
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
let selectedNetwork = "sepolia";
let encodedSuffix = "";
let encodeTimer = 0;
let verifyBusy = false;
let copyState = "idle";
let lastVerify = null;
let lastVerifyError = "";
let lastTagError = "";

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

function renderCopyButton() {
  const button = $("copy-btn");
  button.classList.toggle("is-copied", copyState === "copied");
  if (copyState === "copied") button.textContent = t("copied");
  else if (copyState === "failed") button.textContent = t("copyFailed");
  else button.textContent = t("copySuffix");
}

function applyI18n() {
  applyStaticI18n();
  $("verify-btn").textContent = verifyBusy ? t("checking") : t("verify");
  renderCopyButton();
  if (lastVerifyError) showError("verify-error", translateError(lastVerifyError, "errVerify"));
  if (lastTagError) showError("tag-error", translateError(lastTagError, "errCode"));
  renderVerifyCard();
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
  const verify = mode === "verify";
  $("tab-verify").classList.toggle("is-active", verify);
  $("tab-tag").classList.toggle("is-active", !verify);
  $("tab-verify").setAttribute("aria-selected", String(verify));
  $("tab-tag").setAttribute("aria-selected", String(!verify));
  $("panel-verify").classList.toggle("is-active", verify);
  $("panel-tag").classList.toggle("is-active", !verify);
  $("panel-verify").hidden = !verify;
  $("panel-tag").hidden = verify;
  document.querySelector(".tabs").dataset.mode = verify ? "verify" : "tag";
}

$("tab-verify").addEventListener("click", () => setMode("verify"));
$("tab-tag").addEventListener("click", () => setMode("tag"));

document.querySelectorAll(".net").forEach((button) => {
  button.addEventListener("click", () => {
    selectedNetwork = button.dataset.network;
    document.querySelectorAll(".net").forEach((node) => {
      node.classList.toggle("is-active", node === button);
    });
  });
});

$("verify-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  lastVerifyError = "";
  lastVerify = null;
  showError("verify-error", "");
  $("verify-card").hidden = true;

  const tx = $("tx-input").value.trim();
  const button = $("verify-btn");
  verifyBusy = true;
  button.disabled = true;
  button.textContent = t("checking");

  try {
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

async function encodeCurrentCode() {
  const code = $("code-input").value.trim();
  encodedSuffix = "";
  $("copy-btn").disabled = true;
  $("mask-pill").hidden = true;
  lastTagError = "";
  showError("tag-error", "");
  copyState = "idle";
  renderCopyButton();

  if (!code) return;

  try {
    const response = await fetch(`/api/public/encode?code=${encodeURIComponent(code)}`);
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.error || "That Builder Code is not valid.");
    }
    encodedSuffix = data.suffix;
    $("copy-btn").disabled = false;
    $("mask-pill").hidden = false;
  } catch (error) {
    lastTagError = error instanceof Error ? error.message : String(error);
    showError("tag-error", translateError(lastTagError, "errCode"));
  }
}

$("code-input").addEventListener("input", () => {
  clearTimeout(encodeTimer);
  encodeTimer = setTimeout(encodeCurrentCode, 180);
});

$("tag-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!encodedSuffix) {
    await encodeCurrentCode();
  }
  if (!encodedSuffix) return;

  try {
    await navigator.clipboard.writeText(encodedSuffix);
    copyState = "copied";
  } catch {
    copyState = "failed";
  }
  renderCopyButton();
  setTimeout(() => {
    copyState = "idle";
    renderCopyButton();
  }, 1200);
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
