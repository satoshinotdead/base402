const $ = (id) => document.getElementById(id);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const LANG_KEY = "base402-lang";
const LANGS = ["en", "es", "zh", "ja", "ru"];
const TX_HASH_PATTERN = /^0x[0-9a-fA-F]{64}$/;
const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;
const BASE_MAINNET_CHAIN_ID = "0x2105";
const BASE_MAINNET_PARAMS = {
  chainId: BASE_MAINNET_CHAIN_ID,
  chainName: "Base",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://mainnet.base.org"],
  blockExplorerUrls: ["https://basescan.org"],
};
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
    errNotFound: "Transaction not found on Base Mainnet or Base Sepolia.",
    errVerify: "Could not verify that transaction.",
    errWallet: "Could not scan that wallet.",
    errGeneric: "Something went wrong. Try again.",
    taggedTx: "Tagged Transaction",
    taggedKicker: "Wallet safety",
    taggedTitle: "Send a tagged transaction",
    taggedClose: "Close",
    taggedPointConnect:
      "Connecting only shares your public address and sends one Base Mainnet transaction that you review in your wallet.",
    taggedPointSecrets:
      "Base402 never asks for your seed phrase, private key, or token approvals.",
    taggedPointIrreversible: "Blockchain transactions are irreversible once confirmed.",
    taggedFeeLabel: "Service fee",
    taggedFeeValue: "{fee} ETH + Base gas",
    taggedConsent: "I understand the fee, network, and that this transaction is irreversible.",
    taggedSubmit: "Send tagged transaction",
    taggedCancel: "Cancel",
    taggedConnecting: "Connecting wallet…",
    taggedSending: "Confirm in wallet…",
    taggedPending: "Transaction sent. Waiting for confirmation…",
    taggedSent: "Transaction sent.",
    taggedDisabled: "Tagged Transaction is unavailable until this app is configured.",
    errNoWallet: "No wallet found. Install a Base-compatible wallet and try again.",
    errRejected: "The wallet request was rejected.",
    errWrongNetwork: "Switch to Base Mainnet to send this transaction.",
    errTagged: "Could not send the tagged transaction.",
    connectWallet: "Connect Wallet",
    checkMyWallet: "Check my wallet",
    copyAddress: "Copy address",
    copied: "Copied",
    disconnectWallet: "Disconnect",
    pickerKicker: "Wallets",
    pickerTitle: "Choose a wallet",
    pickerEmpty: "No wallets detected",
    errInstallWallet: "No browser wallet found. Install MetaMask, Rabby, or Coinbase Wallet.",
    showTxs: "Transactions ({n})",
    hideTxs: "Hide transactions",
    filterAll: "All ({n})",
    filterTagged: "Tagged ({n})",
    untagged: "Untagged",
    noFilteredTxs: "No transactions in this filter.",
    walletMenuAria: "Wallet actions",
    txFiltersAria: "Transaction filters",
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
    errNotFound: "No se encontró la transacción en Base Mainnet ni en Base Sepolia.",
    errVerify: "No se pudo verificar esa transacción.",
    errWallet: "No se pudo revisar esa wallet.",
    errGeneric: "Algo salió mal. Inténtalo de nuevo.",
    taggedTx: "Transacción etiquetada",
    taggedKicker: "Seguridad de la wallet",
    taggedTitle: "Enviar una transacción etiquetada",
    taggedClose: "Cerrar",
    taggedPointConnect:
      "Conectar solo comparte tu dirección pública y envía una transacción en Base Mainnet que revisas en tu wallet.",
    taggedPointSecrets:
      "Base402 nunca pide tu frase semilla, clave privada ni aprobaciones de tokens.",
    taggedPointIrreversible: "Las transacciones en cadena son irreversibles una vez confirmadas.",
    taggedFeeLabel: "Tarifa",
    taggedFeeValue: "{fee} ETH + gas de Base",
    taggedConsent: "Entiendo la tarifa, la red y que esta transacción es irreversible.",
    taggedSubmit: "Enviar transacción etiquetada",
    taggedCancel: "Cancelar",
    taggedConnecting: "Conectando wallet…",
    taggedSending: "Confirma en la wallet…",
    taggedPending: "Transacción enviada. Esperando confirmación…",
    taggedSent: "Transacción enviada.",
    taggedDisabled: "La transacción etiquetada no está disponible hasta configurar la app.",
    errNoWallet: "No se encontró una wallet. Instala una wallet compatible con Base.",
    errRejected: "La solicitud de la wallet fue rechazada.",
    errWrongNetwork: "Cambia a Base Mainnet para enviar esta transacción.",
    errTagged: "No se pudo enviar la transacción etiquetada.",
    connectWallet: "Conectar wallet",
    checkMyWallet: "Revisar mi wallet",
    copyAddress: "Copiar dirección",
    copied: "Copiado",
    disconnectWallet: "Desconectar",
    pickerKicker: "Wallets",
    pickerTitle: "Elige una wallet",
    pickerEmpty: "No se detectaron wallets",
    errInstallWallet: "No hay wallet en el navegador. Instala MetaMask, Rabby o Coinbase Wallet.",
    showTxs: "Transacciones ({n})",
    hideTxs: "Ocultar transacciones",
    filterAll: "Todas ({n})",
    filterTagged: "Etiquetadas ({n})",
    untagged: "Sin etiqueta",
    noFilteredTxs: "No hay transacciones en este filtro.",
    walletMenuAria: "Acciones de wallet",
    txFiltersAria: "Filtros de transacciones",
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
    errNotFound: "在 Base 主网和 Base Sepolia 上都未找到该交易。",
    errVerify: "无法验证该交易。",
    errWallet: "无法检查该钱包。",
    errGeneric: "出错了，请重试。",
    taggedTx: "标记交易",
    taggedKicker: "钱包安全",
    taggedTitle: "发送标记交易",
    taggedClose: "关闭",
    taggedPointConnect: "连接只会分享你的公开地址，并发送一笔需在钱包中确认的 Base 主网交易。",
    taggedPointSecrets: "Base402 不会索取助记词、私钥或代币授权。",
    taggedPointIrreversible: "链上交易一经确认即不可撤销。",
    taggedFeeLabel: "服务费",
    taggedFeeValue: "{fee} ETH + Base 燃料费",
    taggedConsent: "我已了解费用、网络，并确认该交易不可撤销。",
    taggedSubmit: "发送标记交易",
    taggedCancel: "取消",
    taggedConnecting: "正在连接钱包…",
    taggedSending: "请在钱包中确认…",
    taggedPending: "交易已发送，等待确认…",
    taggedSent: "交易已发送。",
    taggedDisabled: "应用完成配置前，标记交易不可用。",
    errNoWallet: "未找到钱包。请安装兼容 Base 的钱包后重试。",
    errRejected: "钱包请求已被拒绝。",
    errWrongNetwork: "请切换到 Base 主网后再发送该交易。",
    errTagged: "无法发送标记交易。",
    connectWallet: "连接钱包",
    checkMyWallet: "检查我的钱包",
    copyAddress: "复制地址",
    copied: "已复制",
    disconnectWallet: "断开连接",
    pickerKicker: "钱包",
    pickerTitle: "选择钱包",
    pickerEmpty: "未检测到钱包",
    errInstallWallet: "未找到浏览器钱包。请安装 MetaMask、Rabby 或 Coinbase Wallet。",
    showTxs: "交易 ({n})",
    hideTxs: "隐藏交易",
    filterAll: "全部 ({n})",
    filterTagged: "已标记 ({n})",
    untagged: "未标记",
    noFilteredTxs: "此筛选下没有交易。",
    walletMenuAria: "钱包操作",
    txFiltersAria: "交易筛选",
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
    errNotFound: "Base メインネットでも Base Sepolia でもトランザクションが見つかりません。",
    errVerify: "そのトランザクションを検証できませんでした。",
    errWallet: "そのウォレットを確認できませんでした。",
    errGeneric: "問題が発生しました。もう一度お試しください。",
    taggedTx: "タグ付き取引",
    taggedKicker: "ウォレットの安全性",
    taggedTitle: "タグ付き取引を送信",
    taggedClose: "閉じる",
    taggedPointConnect:
      "接続では公開アドレスだけを共有し、ウォレットで確認する Base メインネット取引を1件送ります。",
    taggedPointSecrets:
      "Base402 はシードフレーズ、秘密鍵、トークン承認を求めません。",
    taggedPointIrreversible: "確認済みのブロックチェーン取引は取り消せません。",
    taggedFeeLabel: "手数料",
    taggedFeeValue: "{fee} ETH + Base ガス",
    taggedConsent: "手数料、ネットワーク、取り消し不可であることを理解しました。",
    taggedSubmit: "タグ付き取引を送信",
    taggedCancel: "キャンセル",
    taggedConnecting: "ウォレット接続中…",
    taggedSending: "ウォレットで確認…",
    taggedPending: "取引を送信しました。確認を待っています…",
    taggedSent: "取引を送信しました。",
    taggedDisabled: "アプリの設定が完了するまでタグ付き取引は使えません。",
    errNoWallet: "ウォレットが見つかりません。Base 対応ウォレットを入れて再試行してください。",
    errRejected: "ウォレットのリクエストが拒否されました。",
    errWrongNetwork: "この取引を送るには Base メインネットへ切り替えてください。",
    errTagged: "タグ付き取引を送信できませんでした。",
    connectWallet: "ウォレット接続",
    checkMyWallet: "自分のウォレットを確認",
    copyAddress: "アドレスをコピー",
    copied: "コピー済み",
    disconnectWallet: "切断",
    pickerKicker: "ウォレット",
    pickerTitle: "ウォレットを選択",
    pickerEmpty: "ウォレットが見つかりません",
    errInstallWallet: "ブラウザウォレットが見つかりません。MetaMask、Rabby、または Coinbase Wallet をインストールしてください。",
    showTxs: "取引 ({n})",
    hideTxs: "取引を隠す",
    filterAll: "すべて ({n})",
    filterTagged: "タグあり ({n})",
    untagged: "タグなし",
    noFilteredTxs: "この絞り込みに該当する取引はありません。",
    walletMenuAria: "ウォレット操作",
    txFiltersAria: "取引フィルター",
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
    errNotFound: "Транзакция не найдена ни в Base Mainnet, ни в Base Sepolia.",
    errVerify: "Не удалось проверить эту транзакцию.",
    errWallet: "Не удалось проверить этот кошелёк.",
    errGeneric: "Что-то пошло не так. Попробуйте ещё раз.",
    taggedTx: "Транзакция с тегом",
    taggedKicker: "Безопасность кошелька",
    taggedTitle: "Отправить транзакцию с тегом",
    taggedClose: "Закрыть",
    taggedPointConnect:
      "Подключение передаёт только публичный адрес и отправляет одну транзакцию Base Mainnet, которую вы проверяете в кошельке.",
    taggedPointSecrets:
      "Base402 никогда не запрашивает сид-фразу, приватный ключ или разрешение на токены.",
    taggedPointIrreversible: "Подтверждённые транзакции в блокчейне нельзя отменить.",
    taggedFeeLabel: "Комиссия",
    taggedFeeValue: "{fee} ETH + газ Base",
    taggedConsent: "Я понимаю комиссию, сеть и то, что транзакцию нельзя отменить.",
    taggedSubmit: "Отправить транзакцию с тегом",
    taggedCancel: "Отмена",
    taggedConnecting: "Подключение кошелька…",
    taggedSending: "Подтвердите в кошельке…",
    taggedPending: "Транзакция отправлена. Ждём подтверждения…",
    taggedSent: "Транзакция отправлена.",
    taggedDisabled: "Транзакция с тегом недоступна, пока приложение не настроено.",
    errNoWallet: "Кошелёк не найден. Установите кошелёк с поддержкой Base.",
    errRejected: "Запрос кошелька был отклонён.",
    errWrongNetwork: "Переключитесь на Base Mainnet, чтобы отправить эту транзакцию.",
    errTagged: "Не удалось отправить транзакцию с тегом.",
    connectWallet: "Подключить кошелёк",
    checkMyWallet: "Проверить мой кошелёк",
    copyAddress: "Скопировать адрес",
    copied: "Скопировано",
    disconnectWallet: "Отключить",
    pickerKicker: "Кошельки",
    pickerTitle: "Выберите кошелёк",
    pickerEmpty: "Кошельки не найдены",
    errInstallWallet: "Кошелёк в браузере не найден. Установите MetaMask, Rabby или Coinbase Wallet.",
    showTxs: "Транзакции ({n})",
    hideTxs: "Скрыть транзакции",
    filterAll: "Все ({n})",
    filterTagged: "С тегом ({n})",
    untagged: "Без тега",
    noFilteredTxs: "В этом фильтре нет транзакций.",
    walletMenuAria: "Действия с кошельком",
    txFiltersAria: "Фильтры транзакций",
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
let verifyBusy = false;
let walletBusy = false;
let taggedBusy = false;
let lastVerify = null;
let lastWallet = null;
let lastVerifyError = "";
let lastWalletError = "";
let lastTaggedErrorKey = "";
let taggedConfig = { enabled: false };
let taggedStatus = null;
let walletTxsOpen = false;
let walletTxFilter = "all";
let connectedProvider = null;
let connectedAddress = "";
let connectedInfo = null;
let copyResetTimer = 0;
let toastTimer = 0;
let pickerResolver = null;
const announcedProviders = new Map();

function t(key) {
  return STRINGS[currentLang]?.[key] || STRINGS.en[key] || key;
}

function tf(key, vars = {}) {
  return t(key).replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ""));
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

function shortHex(value, left = 6, right = 4) {
  const raw = String(value || "");
  if (raw.length <= left + right + 1) return raw;
  return `${raw.slice(0, left)}…${raw.slice(-right)}`;
}

function walletTransactions() {
  return Array.isArray(lastWallet?.transactions) ? lastWallet.transactions : [];
}

function renderWalletTxList() {
  const toggle = $("wallet-txs-toggle");
  const panel = $("wallet-txs");
  const list = $("wallet-tx-list");
  const txs = walletTransactions();
  const tagged = txs.filter((tx) => tx.attributed);
  const hasTxs = txs.length > 0;

  toggle.hidden = !hasTxs;
  if (!hasTxs) {
    walletTxsOpen = false;
    panel.hidden = true;
    document.body.classList.remove("wallet-txs-open");
    list.replaceChildren();
    return;
  }

  toggle.textContent = walletTxsOpen ? t("hideTxs") : tf("showTxs", { n: txs.length });
  toggle.setAttribute("aria-expanded", String(walletTxsOpen));
  panel.hidden = !walletTxsOpen;
  document.body.classList.toggle("wallet-txs-open", walletTxsOpen);

  $("wallet-filter-all").textContent = tf("filterAll", { n: txs.length });
  $("wallet-filter-tagged").textContent = tf("filterTagged", { n: tagged.length });
  $("wallet-filter-all").classList.toggle("is-active", walletTxFilter !== "tagged");
  $("wallet-filter-tagged").classList.toggle("is-active", walletTxFilter === "tagged");
  $("wallet-filter-all").parentElement?.setAttribute("aria-label", t("txFiltersAria"));

  if (!walletTxsOpen) return;

  const visible = walletTxFilter === "tagged" ? tagged : txs;
  list.replaceChildren();
  if (visible.length === 0) {
    const empty = document.createElement("p");
    empty.className = "wallet-tx-empty";
    empty.textContent = t("noFilteredTxs");
    list.append(empty);
    return;
  }

  for (const tx of visible) {
    const row = document.createElement("div");
    row.className = "wallet-tx-row";

    const badge = document.createElement("span");
    badge.className = `wallet-tx-badge ${tx.attributed ? "is-tagged" : "is-untagged"}`;
    badge.textContent = tx.attributed ? t("tagged") : t("untagged");

    const link = document.createElement("a");
    link.className = "wallet-tx-hash";
    link.href = tx.basescanUrl || "#";
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = shortHex(tx.hash);

    const time = document.createElement("span");
    time.className = "wallet-tx-time";
    time.textContent = formatTime(tx.timestamp);

    row.append(badge, link, time);
    list.append(row);
  }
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
  renderWalletTxList();
}

function feeLabel() {
  const fee = taggedConfig?.feeEth || "0.0001";
  return t("taggedFeeValue").replace("{fee}", fee);
}

function renderTaggedStatus() {
  const node = $("tagged-status");
  if (!taggedStatus) {
    node.hidden = true;
    node.textContent = "";
    return;
  }
  node.hidden = false;
  node.replaceChildren();
  node.append(document.createTextNode(`${t(taggedStatus.key)} `));
  if (taggedStatus.href) {
    const link = document.createElement("a");
    link.href = taggedStatus.href;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = t("basescan");
    node.append(link);
  }
}

function renderTaggedModal() {
  setText("tagged-network", t("networkMainnet"));
  setText("tagged-fee", feeLabel());
  const submit = $("tagged-submit");
  if (taggedBusy) {
    submit.textContent = t(submit.dataset.busyKey || "taggedSending");
  } else {
    submit.textContent = t("taggedSubmit");
  }
  submit.disabled = taggedBusy || !$("tagged-consent").checked || !taggedConfig.enabled;
  if (lastTaggedErrorKey) showError("tagged-error", t(lastTaggedErrorKey));
  else showError("tagged-error", "");
  renderTaggedStatus();
}

function applyI18n() {
  applyStaticI18n();
  $("verify-btn").textContent = verifyBusy ? t("checking") : t("verify");
  $("wallet-btn").textContent = walletBusy ? t("checking") : t("checkWallet");
  if (lastVerifyError) showError("verify-error", translateError(lastVerifyError, "errVerify"));
  if (lastWalletError) showError("wallet-error", translateError(lastWalletError, "errWallet"));
  renderVerifyCard();
  renderWalletCard();
  renderTaggedModal();
  renderWalletConnect();
  renderWalletPicker();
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
  setWalletMenuOpen(false);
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
  if (!$("wallet-connect").contains(event.target)) setWalletMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setLangMenuOpen(false);
    setWalletMenuOpen(false);
    closeWalletPicker(null);
    closeTaggedModal();
  }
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

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function inspectHash(tx) {
  const response = await fetch(
    `/api/public/inspect?tx=${encodeURIComponent(tx)}&network=auto`,
  );
  const data = await response.json();
  if (!response.ok || !data.ok) {
    const error = new Error(data.error || "Could not verify that transaction.");
    error.status = response.status;
    throw error;
  }
  return data;
}

function applyVerifyReport(data) {
  lastVerify = {
    attributed: Boolean(data.grantAttribution?.ready),
    network: data.network,
    status: data.status,
    timestamp: data.timestamp,
    basescanUrl: data.basescanUrl,
  };
  renderVerifyCard();
}

async function runVerify(tx, { poll = false } = {}) {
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

    const attempts = poll ? 16 : 1;
    let lastError = null;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        const data = await inspectHash(tx);
        applyVerifyReport(data);
        lastError = null;
        if (!poll || data.status === "success" || data.status === "reverted") {
          return data;
        }
      } catch (error) {
        lastError = error;
        if (!poll || error.status !== 404) throw error;
      }
      if (attempt < attempts - 1) await sleep(1500);
    }
    if (lastError) throw lastError;
    return lastVerify;
  } catch (error) {
    lastVerifyError = error instanceof Error ? error.message : String(error);
    showError("verify-error", translateError(lastVerifyError, "errVerify"));
    return null;
  } finally {
    verifyBusy = false;
    button.disabled = false;
    button.textContent = t("verify");
  }
}

$("verify-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const tx = $("tx-input").value.trim();
  if (maybeSwitchMode(tx, "verify")) {
    $("wallet-form").requestSubmit();
    return;
  }
  await runVerify(tx);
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
  walletTxsOpen = false;
  walletTxFilter = "all";
  document.body.classList.remove("wallet-txs-open");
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
      `/api/public/wallet?address=${encodeURIComponent(address)}&network=auto`,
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
      transactions: Array.isArray(data.transactions) ? data.transactions : [],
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

function walletErrorCode(error) {
  return error?.code ?? error?.data?.code ?? error?.error?.code ?? null;
}

function setTaggedModalOpen(open) {
  const modal = $("tagged-modal");
  modal.hidden = !open;
  document.body.classList.toggle("modal-open", open);
  if (open) {
    $("tagged-consent").checked = false;
    lastTaggedErrorKey = taggedConfig.enabled ? "" : "taggedDisabled";
    renderTaggedModal();
    $("tagged-consent").focus();
  }
}

function closeTaggedModal() {
  if ($("tagged-modal").hidden) return;
  if (taggedBusy) return;
  setTaggedModalOpen(false);
}

async function loadTaggedConfig() {
  try {
    const response = await fetch("/api/public/tagged-tx");
    const data = await response.json();
    taggedConfig = data && data.enabled ? data : { enabled: false };
  } catch {
    taggedConfig = { enabled: false };
  }
  renderTaggedModal();
}

async function ensureBaseMainnet(ethereum) {
  const current = String(await ethereum.request({ method: "eth_chainId" }) || "").toLowerCase();
  if (current === BASE_MAINNET_CHAIN_ID) return;

  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: BASE_MAINNET_CHAIN_ID }],
    });
  } catch (error) {
    if (walletErrorCode(error) === 4001) throw error;
    try {
      await ethereum.request({
        method: "wallet_addEthereumChain",
        params: [BASE_MAINNET_PARAMS],
      });
    } catch (addError) {
      if (walletErrorCode(addError) === 4001) throw addError;
      const next = new Error("wrong-network");
      next.code = "wrong-network";
      throw next;
    }
  }

  const switched = String(await ethereum.request({ method: "eth_chainId" }) || "").toLowerCase();
  if (switched !== BASE_MAINNET_CHAIN_ID) {
    const next = new Error("wrong-network");
    next.code = "wrong-network";
    throw next;
  }
}

function taggedErrorKey(error) {
  const code = walletErrorCode(error);
  if (code === 4001) return "errRejected";
  if (code === "wrong-network" || error?.message === "wrong-network") return "errWrongNetwork";
  if (error?.code === "no-wallet" || error?.message === "no-wallet") return "errInstallWallet";
  if (!connectedProvider && listWalletProviders().length === 0) return "errInstallWallet";
  return "errTagged";
}

async function sendTaggedTransaction() {
  if (!taggedConfig.enabled) {
    lastTaggedErrorKey = "taggedDisabled";
    renderTaggedModal();
    return;
  }
  if (!$("tagged-consent").checked) return;

  taggedBusy = true;
  lastTaggedErrorKey = "";
  $("tagged-submit").dataset.busyKey = "taggedConnecting";
  renderTaggedModal();

  try {
    const session = await ensureWalletSession();
    const ethereum = session.provider;
    const from = session.address;
    if (!ethereum?.request || !ADDRESS_PATTERN.test(from || "")) {
      const missing = new Error("no-wallet");
      missing.code = "no-wallet";
      throw missing;
    }

    await ensureBaseMainnet(ethereum);
    $("tagged-submit").dataset.busyKey = "taggedSending";
    renderTaggedModal();

    const hash = await ethereum.request({
      method: "eth_sendTransaction",
      params: [
        {
          from,
          to: taggedConfig.to,
          value: taggedConfig.feeWeiHex,
          data: taggedConfig.data,
          chainId: BASE_MAINNET_CHAIN_ID,
        },
      ],
    });

    if (!TX_HASH_PATTERN.test(String(hash || ""))) {
      throw new Error("missing-hash");
    }

    taggedBusy = false;
    setTaggedModalOpen(false);
    taggedStatus = {
      key: "taggedPending",
      href: `https://basescan.org/tx/${hash}`,
    };
    renderTaggedStatus();
    setMode("verify");
    $("tx-input").value = hash;
    const report = await runVerify(hash, { poll: true });
    taggedStatus = {
      key: report ? "taggedSent" : "taggedPending",
      href: `https://basescan.org/tx/${hash}`,
    };
    renderTaggedStatus();
  } catch (error) {
    lastTaggedErrorKey = taggedErrorKey(error);
    taggedBusy = false;
    renderTaggedModal();
  } finally {
    taggedBusy = false;
    delete $("tagged-submit").dataset.busyKey;
    renderTaggedModal();
  }
}

function showWalletToast(message) {
  const node = $("wallet-toast");
  if (!node) return;
  clearTimeout(toastTimer);
  if (!message) {
    node.hidden = true;
    node.textContent = "";
    return;
  }
  node.hidden = false;
  node.textContent = message;
  toastTimer = setTimeout(() => {
    node.hidden = true;
    node.textContent = "";
  }, 4200);
}

function safeWalletIcon(icon) {
  const raw = String(icon || "");
  return raw.startsWith("data:image/") ? raw : "";
}

function fallbackProviderDetail() {
  if (!window.ethereum?.request) return null;
  const name = window.ethereum.isRabby
    ? "Rabby"
    : window.ethereum.isCoinbaseWallet
      ? "Coinbase Wallet"
      : window.ethereum.isMetaMask
        ? "MetaMask"
        : "Browser wallet";
  return {
    info: {
      uuid: "injected",
      name,
      icon: "",
      rdns: "injected",
    },
    provider: window.ethereum,
  };
}

function listWalletProviders() {
  const announced = [...announcedProviders.values()];
  if (announced.length > 0) return announced;
  const fallback = fallbackProviderDetail();
  return fallback ? [fallback] : [];
}

let discoveryStarted = false;

function startProviderDiscovery() {
  if (discoveryStarted) {
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    return;
  }
  discoveryStarted = true;
  window.addEventListener("eip6963:announceProvider", (event) => {
    const detail = event.detail;
    const uuid = detail?.info?.uuid;
    if (!uuid || !detail?.provider?.request) return;
    announcedProviders.set(uuid, {
      info: {
        uuid,
        name: String(detail.info.name || "Wallet"),
        icon: safeWalletIcon(detail.info.icon),
        rdns: String(detail.info.rdns || ""),
      },
      provider: detail.provider,
    });
    if (!$("wallet-picker").hidden) renderWalletPicker();
  });
  window.dispatchEvent(new Event("eip6963:requestProvider"));
}

async function discoverWalletProviders() {
  startProviderDiscovery();
  if (announcedProviders.size > 0) return listWalletProviders();
  await sleep(280);
  window.dispatchEvent(new Event("eip6963:requestProvider"));
  await sleep(80);
  return listWalletProviders();
}

function setWalletMenuOpen(open) {
  const menu = $("wallet-menu");
  const button = $("wallet-connect-btn");
  const wrap = $("wallet-connect");
  if (!connectedAddress) open = false;
  menu.hidden = !open;
  wrap.classList.toggle("is-open", open);
  button.setAttribute("aria-expanded", String(open));
}

function renderWalletConnect() {
  const button = $("wallet-connect-btn");
  const copy = $("wallet-copy");
  $("wallet-menu").setAttribute("aria-label", t("walletMenuAria"));
  if (connectedAddress) {
    button.classList.add("is-connected");
    button.removeAttribute("data-i18n");
    button.replaceChildren();
    const dot = document.createElement("span");
    dot.className = "wallet-dot";
    dot.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.textContent = shortHex(connectedAddress);
    button.append(dot, label);
    button.setAttribute("aria-label", connectedAddress);
  } else {
    button.classList.remove("is-connected");
    button.setAttribute("data-i18n", "connectWallet");
    button.textContent = t("connectWallet");
    button.removeAttribute("aria-label");
    setWalletMenuOpen(false);
  }
  if (!copy.classList.contains("is-copied")) {
    copy.textContent = t("copyAddress");
  }
}

function unbindProvider(provider) {
  if (!provider?.removeListener) return;
  try {
    provider.removeListener("accountsChanged", onAccountsChanged);
  } catch {
    /* ignore wallets that do not support removeListener */
  }
}

function bindProvider(provider) {
  if (!provider?.on) return;
  try {
    provider.on("accountsChanged", onAccountsChanged);
  } catch {
    /* ignore wallets that do not support event listeners */
  }
}

function onAccountsChanged(accounts) {
  const next = Array.isArray(accounts) ? String(accounts[0] || "") : "";
  if (!ADDRESS_PATTERN.test(next)) {
    clearConnectedWallet();
    return;
  }
  connectedAddress = next;
  renderWalletConnect();
}

function clearConnectedWallet() {
  unbindProvider(connectedProvider);
  connectedProvider = null;
  connectedAddress = "";
  connectedInfo = null;
  setWalletMenuOpen(false);
  renderWalletConnect();
}

async function connectWithProvider(detail) {
  const provider = detail?.provider;
  if (!provider?.request) {
    const missing = new Error("no-wallet");
    missing.code = "no-wallet";
    throw missing;
  }
  const accounts = await provider.request({ method: "eth_requestAccounts" });
  const address = Array.isArray(accounts) ? String(accounts[0] || "") : "";
  if (!ADDRESS_PATTERN.test(address)) {
    throw new Error("missing-account");
  }
  if (connectedProvider && connectedProvider !== provider) unbindProvider(connectedProvider);
  connectedProvider = provider;
  connectedAddress = address;
  connectedInfo = detail.info || null;
  bindProvider(provider);
  renderWalletConnect();
  return { provider, address };
}

function renderWalletPicker() {
  const list = $("wallet-picker-list");
  const empty = $("wallet-picker-empty");
  const providers = listWalletProviders();
  list.replaceChildren();
  empty.hidden = providers.length > 0;
  for (const detail of providers) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "wallet-picker-item";
    const iconUrl = safeWalletIcon(detail.info?.icon);
    if (iconUrl) {
      const img = document.createElement("img");
      img.className = "wallet-picker-icon";
      img.src = iconUrl;
      img.alt = "";
      button.append(img);
    } else {
      const fallback = document.createElement("span");
      fallback.className = "wallet-picker-fallback";
      fallback.setAttribute("aria-hidden", "true");
      fallback.textContent = String(detail.info?.name || "W").slice(0, 1).toUpperCase();
      button.append(fallback);
    }
    const name = document.createElement("span");
    name.textContent = detail.info?.name || "Wallet";
    button.append(name);
    button.addEventListener("click", () => closeWalletPicker(detail));
    list.append(button);
  }
}

function setWalletPickerOpen(open) {
  $("wallet-picker").hidden = !open;
  document.body.classList.toggle("modal-open", open || !$("tagged-modal").hidden);
  if (open) {
    renderWalletPicker();
    $("wallet-picker-close").focus();
  }
}

function closeWalletPicker(detail) {
  if ($("wallet-picker").hidden && !pickerResolver) return;
  setWalletPickerOpen(false);
  const resolve = pickerResolver;
  pickerResolver = null;
  if (resolve) resolve(detail || null);
}

function openWalletPicker() {
  return new Promise((resolve) => {
    pickerResolver = resolve;
    setWalletPickerOpen(true);
  });
}

async function ensureWalletSession() {
  if (connectedProvider?.request && ADDRESS_PATTERN.test(connectedAddress)) {
    return { provider: connectedProvider, address: connectedAddress };
  }

  const providers = await discoverWalletProviders();
  if (providers.length === 0) {
    const missing = new Error("no-wallet");
    missing.code = "no-wallet";
    throw missing;
  }

  let chosen = providers[0];
  if (providers.length > 1) {
    chosen = await openWalletPicker();
    if (!chosen) {
      const cancelled = new Error("rejected");
      cancelled.code = 4001;
      throw cancelled;
    }
  }
  return connectWithProvider(chosen);
}

async function connectFromHeader() {
  showWalletToast("");
  try {
    await ensureWalletSession();
  } catch (error) {
    if (walletErrorCode(error) === 4001) return;
    if (error?.code === "no-wallet" || error?.message === "no-wallet") {
      showWalletToast(t("errInstallWallet"));
      return;
    }
    showWalletToast(t("errRejected"));
  }
}

async function disconnectWallet() {
  const provider = connectedProvider;
  clearConnectedWallet();
  try {
    await provider?.request?.({
      method: "wallet_revokePermissions",
      params: [{ eth_accounts: {} }],
    });
  } catch {
    /* some wallets do not support wallet_revokePermissions */
  }
}

async function copyConnectedAddress() {
  if (!connectedAddress) return;
  const button = $("wallet-copy");
  try {
    await navigator.clipboard.writeText(connectedAddress);
    button.classList.add("is-copied");
    button.textContent = t("copied");
  } catch {
    button.textContent = t("copyAddress");
  }
  clearTimeout(copyResetTimer);
  copyResetTimer = setTimeout(() => {
    button.classList.remove("is-copied");
    button.textContent = t("copyAddress");
  }, 1200);
}

async function checkConnectedWallet() {
  if (!ADDRESS_PATTERN.test(connectedAddress)) return;
  setWalletMenuOpen(false);
  setMode("wallet");
  $("wallet-input").value = connectedAddress;
  $("wallet-form").requestSubmit();
}

$("wallet-connect-btn").addEventListener("click", (event) => {
  event.stopPropagation();
  if (connectedAddress) {
    setLangMenuOpen(false);
    setWalletMenuOpen($("wallet-menu").hidden);
    return;
  }
  connectFromHeader();
});

$("wallet-check-mine").addEventListener("click", () => {
  checkConnectedWallet();
});
$("wallet-copy").addEventListener("click", () => {
  copyConnectedAddress();
});
$("wallet-disconnect").addEventListener("click", () => {
  disconnectWallet();
});
$("wallet-picker-close").addEventListener("click", () => closeWalletPicker(null));
$("wallet-picker-backdrop").addEventListener("click", () => closeWalletPicker(null));

$("wallet-txs-toggle").addEventListener("click", () => {
  walletTxsOpen = !walletTxsOpen;
  renderWalletTxList();
});
$("wallet-filter-all").addEventListener("click", () => {
  walletTxFilter = "all";
  renderWalletTxList();
});
$("wallet-filter-tagged").addEventListener("click", () => {
  walletTxFilter = "tagged";
  renderWalletTxList();
});

$("tagged-btn").addEventListener("click", () => setTaggedModalOpen(true));
$("tagged-close").addEventListener("click", closeTaggedModal);
$("tagged-cancel").addEventListener("click", closeTaggedModal);
$("tagged-backdrop").addEventListener("click", closeTaggedModal);
$("tagged-consent").addEventListener("change", () => renderTaggedModal());
$("tagged-submit").addEventListener("click", () => {
  sendTaggedTransaction();
});

startProviderDiscovery();
applyI18n();
startGrid();
loadTaggedConfig();
