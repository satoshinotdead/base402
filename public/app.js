import {
  arenaReceiptSucceeded,
  isEip5792UnsupportedError,
  isUserRejectedWalletError,
  sequentialBatchCalls,
} from "./arena-batch.js";
import { paymentSignatureHeaders, stringifyJsonSafe, stringifyTypedData } from "./arena-x402.js";

const $ = (id) => document.getElementById(id);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const OVERLAY_MOTION_MS = 420;

function afterOverlayMotion(node, done) {
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    node.removeEventListener("transitionend", onEnd);
    done();
  };
  const onEnd = (event) => {
    if (event.target !== node) return;
    if (event.propertyName && event.propertyName !== "opacity") return;
    finish();
  };
  node.addEventListener("transitionend", onEnd);
  window.setTimeout(finish, OVERLAY_MOTION_MS);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function overlayIsOpen(node) {
  return Boolean(node && node.dataset.overlayOpen === "true");
}

function setOverlayOpen(node, open, onSettled) {
  if (!node) return;
  const next = Boolean(open);
  const token = (node._overlayToken = (node._overlayToken || 0) + 1);
  const reduce = prefersReducedMotion();

  const settleClosed = () => {
    if (node._overlayToken !== token) return;
    node.hidden = true;
    node.classList.remove("is-open", "is-closing");
    if (typeof onSettled === "function") onSettled();
  };

  if (next) {
    node.dataset.overlayOpen = "true";
    node.hidden = false;
    node.classList.remove("is-closing");
    if (reduce) {
      node.classList.add("is-open");
      if (typeof onSettled === "function") onSettled();
      return;
    }
    node.classList.remove("is-open");
    void node.offsetWidth;
    node.classList.add("is-open");
    if (typeof onSettled === "function") onSettled();
    return;
  }

  node.dataset.overlayOpen = "false";
  if (node.hidden) {
    node.classList.remove("is-open", "is-closing");
    if (typeof onSettled === "function") onSettled();
    return;
  }
  node.classList.add("is-closing");
  node.classList.remove("is-open");
  void node.offsetWidth;
  if (reduce) {
    settleClosed();
    return;
  }
  afterOverlayMotion(node, () => {
    if (node._overlayToken !== token) return;
    settleClosed();
  });
}

function revealSurface(node) {
  if (!node || prefersReducedMotion()) return;
  node.classList.remove("is-entering");
  void node.offsetWidth;
  node.classList.add("is-entering");
}
const LANG_KEY = "base402-lang";
const THEME_KEY = "base402-theme";
const LANGS = ["en", "es", "zh", "ja", "ru"];
const TX_HASH_PATTERN = /^0x[0-9a-fA-F]{64}$/;
const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;
const BASE_MAINNET_CHAIN_ID = "0x2105";
const BASE_SEPOLIA_CHAIN_ID = "0x14a34";
const BASE_SEPOLIA_PARAMS = {
  chainId: BASE_SEPOLIA_CHAIN_ID,
  chainName: "Base Sepolia",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://sepolia.base.org"],
  blockExplorerUrls: ["https://sepolia.basescan.org"],
};
const ARENA_CODE_PATTERN = /^[a-z0-9_]{1,32}$/;
const DEFAULT_ARENA_CODE = "bc_base402";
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
  en: { code: "EN", name: "English", flag: "🇺🇸" },
  es: { code: "ES", name: "Español", flag: "🇪🇸" },
  zh: { code: "ZH", name: "中文", flag: "🇨🇳" },
  ja: { code: "JA", name: "日本語", flag: "🇯🇵" },
  ru: { code: "RU", name: "Русский", flag: "🇷🇺" },
};

const INFO_CARDS = {
  what: {
    title: "aboutWhatTitle",
    body: ["aboutWhatBody"],
  },
  why: {
    title: "aboutWhyTitle",
    body: ["aboutWhyBody"],
  },
  tagged: {
    title: "aboutTaggedTitle",
    body: ["aboutTaggedBody"],
    points: ["aboutTaggedPointLive", "aboutTaggedPointSafe"],
  },
  how: {
    title: "aboutHowTitle",
    body: [],
    points: ["aboutHowVerify", "aboutHowWallet", "aboutHowTagged", "aboutHowConnect"],
  },
};

let activeInfoCard = "";

const STRINGS = {
  en: {
    title: "Base402 — Base Builder attribution",
    description: "Paste a Base wallet address or transaction hash to check Base Build Season attribution.",
    homeAria: "Base402 home",
    langAria: "Language",
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
    askAi: "Ask AI",
    askAiAria: "Open Ask AI",
    askAiKicker: "Base402",
    askAiTitle: "Ask AI",
    askAiClose: "Close",
    askAiGuide: "Built-in Base402 Guide",
    askAiLive: "Live Free AI",
    askAiChipLast: "Explain my last check",
    askAiChipViem: "Developer snippet: ERC-8021 code",
    askAiChipQuest: "Base Quest guide",
    askAiChipNextQuest: "Start next Base Quest",
    askAiChipGuild: "Guild Roles guide",
    askAiThinking: "Thinking…",
    askAiInput: "Ask a question",
    askAiPlaceholder: "Ask about a check, ERC-8021, or Base Quest",
    askAiSend: "Send",
    askAiCopy: "Copy",
    askAiCopied: "Copied",
    askAiShowCode: "Show code",
    askAiHideCode: "Hide code",
    askAiError: "Could not reach Ask AI. Try again.",
    askAiPromptLast: "Explain my last check",
    askAiPromptViem: "Show ERC-8021 integration snippets for viem, wagmi, and ethers.",
    askAiPromptQuest: "How does Base Quest work?",
    askAiPromptNextQuest: "Complete next Base Quest",
    askAiPromptGuild: "How do Guild Roles work?",
    askAiQuestConnect: "Connect Wallet to Start",
    askAiQuestRun: "Complete Quest #{n} · {fee}",
    askAiQuestDone: "Completed!",
    askAiQuestAllDone: "All 16 Base Quests are complete.",
    modesAria: "Modes",
    networkAria: "Network",
    badge: "BASE BUILD SEASON · ERC-8021",
    headline: "Verify Base Builder attribution.",
    subtitle: "Paste a Base wallet or tx hash to check Base Build Season.",
    homeInputLabel: "Wallet or transaction hash",
    homePlaceholder: "Paste Base wallet 0x… or tx hash…",
    tabVerify: "Verify Tx",
    tabWallet: "Check Wallet",
    tabTagged: "Tagged Tx",
    checkerTitle: "ERC-8021 suffix Checker",
    walletCheckerTitle: "Wallet attribution Checker",
    taggedCheckerTitle: "Tagged Transaction",
    taggedCheckerBody:
      "Send an optional Base Mainnet transfer with an ERC-8021 Builder Code suffix. Review the fee in your wallet before confirming.",
    decodedResult: "Decoded Result",
    passVerified: "Pass · Verified",
    failUnverified: "Fail · Unverified",
    validSuffix: "Valid ERC-8021 suffix",
    invalidSuffix: "No ERC-8021 suffix",
    schemaLabel: "Schema",
    lengthLabel: "Length",
    attributionLabel: "Attribution",
    attributionActive: "Active",
    attributionInactive: "Inactive",
    bytesUnit: "bytes",
    infoWhatBody: "Instant ERC-8021 builder attribution verifier for Base Mainnet and Sepolia.",
    infoWhyBody: "Verifiable onchain impact for Base Build Season, analytics, and ecosystem grants.",
    infoTaggedBody:
      "Optional 0.0001 ETH Base Mainnet transfer with an ERC-8021 Builder Code suffix (no token approvals, no eth_sign).",
    infoHowBody: "Verify a tx, scan a wallet, or send a tagged transaction.",
    sendTaggedTx: "Send Tagged Tx",
    errHome: "Paste a Base wallet address or transaction hash.",
    tabGuild: "Guild Roles",
    guildBtn: "Guild Roles",
    guildAria: "Open Guild Roles",
    guildKicker: "Guild",
    guildTitle: "Guild Roles",
    guildSubtitle: "Check Base Mainnet Guild requirements and complete 1-click role actions.",
    guildClose: "Close",
    guildAddressLabel: "Wallet address",
    guildAddressPlaceholder: "Paste a Base wallet address",
    guildCheck: "Check",
    txLabel: "Transaction hash",
    txPlaceholder: "Paste a Base transaction hash",
    walletLabel: "Wallet address",
    walletPlaceholder: "Paste a Base wallet address",
    sepolia: "Sepolia",
    mainnet: "Mainnet",
    verify: "Verify",
    verifyTx: "Verify Tx",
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
    timeJustNow: "Just now",
    timeMinutes: "{n}m ago",
    timeHours: "{n}h ago",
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
    taggedFeeValue: "{fee} + Base gas",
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
    copiedAddress: "Copied",
    disconnectWallet: "Disconnect",
    connectKicker: "Wallets",
    connectTitle: "Connect Wallet",
    connectClose: "Close",
    browserWallets: "Browser wallets",
    walletConnect: "WalletConnect",
    walletConnectHint: "Scan a QR code with a mobile wallet",
    walletConnectDisabled: "WalletConnect is unavailable until a project ID is configured.",
    noBrowserWallets: "No browser wallet detected. Install MetaMask, Rabby, Coinbase Wallet, or another Base wallet.",
    browserWalletFallback: "Browser Wallet",
    connectingWallet: "Connecting…",
    baseAccountSection: "Base Account",
    baseAccount: "Base Account (Passkey)",
    baseAccountHint: "Sign in with a browser passkey. No extension required.",
    baseAccountConnecting: "Opening Base Account…",
    errConnect: "Could not connect that wallet.",
    txShow: "Transactions ({n})",
    txHide: "Hide transactions",
    txAll: "All ({n})",
    txTaggedFilter: "Tagged ({k})",
    txUntagged: "Untagged",
    aboutBtn: "About",
    aboutAria: "What is Base402?",
    aboutKicker: "Base402",
    aboutTitle: "What is this?",
    aboutClose: "Close",
    aboutGotIt: "Got it",
    aboutWhatTitle: "What is Base402?",
    aboutWhatBody:
      "Base402 is an instant ERC-8021 builder attribution verifier for Base Mainnet and Sepolia. It checks whether a transaction or wallet carries a Builder Code suffix appended to calldata.",
    aboutWhyTitle: "Why does it matter?",
    aboutWhyBody:
      "ERC-8021 Builder Codes make onchain impact verifiable for Base Build Season, ecosystem analytics, leaderboards, and grants by attributing real activity to the apps and builders behind it.",
    aboutTaggedTitle: "What is Tagged Transaction for?",
    aboutTaggedBody:
      "A Tagged Transaction is an optional, simple 0.0001 ETH transfer on Base Mainnet with an ERC-8021 Builder Code suffix attached to calldata. It lets anyone:",
    aboutTaggedPointLive:
      "Create a live, verifiable ERC-8021 tagged transaction on Base Mainnet right away — useful if a wallet currently has 0 tagged transactions in Check Wallet and wants to test or receive verified attribution immediately on BaseScan and Verify Tx.",
    aboutTaggedPointSafe:
      "Record real onchain builder activity in Base Build Season transparently and safely — just one standard ETH transfer with no seed phrases, no token approvals, and no hidden permissions.",
    aboutHowTitle: "How to use Base402",
    aboutHowVerify: "Verify Tx — paste any Base Mainnet or Sepolia tx hash.",
    aboutHowWallet: "Check Wallet — scan up to 100 recent transactions and inspect the full list.",
    aboutHowTagged: "Tagged Transaction — send an optional tagged Base Mainnet transfer.",
    aboutHowConnect:
      "Connect Wallet — connect via browser wallets or WalletConnect QR to scan your own wallet or send a tagged transaction.",
    aboutHowGuild:
      "Guild Roles — check Base Mainnet Guild requirements and send a consented fee transaction or inert contract deploy.",
    aboutHowDocsQuests:
      "Base Quest — complete 16 onchain quests across docs.base.org with tagged Mainnet transactions.",
    guildOpen: "Open guild.xyz/base ↗",
    guildClaim: "Claim on guild.xyz/base ↗",
    guildDisconnected: "Wallet disconnected",
    guildConnected: "Connected {address}",
    guildNeedWallet: "Connect a wallet to check live Base Mainnet status.",
    guildChecked: "Checked {address}",
    guildActiveTitle: "Active on Base",
    guildActiveDesc: "Make at least one transaction on Base in the past 30 days.",
    guildOnchainTitle: "Onchain",
    guildOnchainDesc: "Hold at least 0.001 ETH and send at least 1 Base transaction.",
    guildBasedTitle: "Based: 10 / 50 / 100 / 1,000 tx & Explorer (12)",
    guildBasedDesc: "Grow outgoing Base transactions toward Based and Explorer milestones.",
    guildDeployTitle: "Contract Deployed: 1 / 5 / 10+",
    guildDeployDesc: "Deploy a minimal inert contract. The ETH fee is forwarded and the contract cannot pull funds.",
    guildHoldingTitle: "Holding: $1+ / $100+ / $1,000+",
    guildHoldingDesc: "Hold at least $1, $100, or $1,000 in ETH or USDC on Base.",
    guildBasenameTitle: "Based (Basename)",
    guildBasenameDesc: "Claim a unique Basename on Base.",
    guildActionTx: "Send {fee}",
    guildActionPlusTx: "+1 tx · {fee}",
    guildActionDeploy: "Deploy Contract · {fee}",
    guildProgress: "{n} / {next}",
    guildTxCount: "{n} txs",
    guildEthBal: "{n} ETH",
    guildUsdcBal: "{n} USDC",
    guildHoldingUsd: "~${n}",
    guildHasBasename: "Basename held",
    guildNoBasename: "No Basename",
    guildBasenameLink: "base.org/names ↗",
    guildStatusReady: "Ready",
    guildStatusOpen: "Open",
    guildStatusUnknown: "Check",
    guildModalTxTitle: "Send a Guild role transaction",
    guildModalDeployTitle: "Deploy a minimal inert contract",
    guildKindTx: "Simple ETH transfer",
    guildKindDeploy: "Minimal inert contract deploy",
    guildPointDeploy:
      "The deploy forwards the ETH fee to the configured receive address and leaves a 1-byte STOP contract. It has no admin functions and cannot pull user funds.",
    guildSubmitTx: "Send transaction",
    guildSubmitDeploy: "Deploy contract",
    guildDisabled: "Guild Role actions stay unavailable until this app is configured.",
    guildSent: "Transaction confirmed.",
    errGuild: "Could not complete that Guild Role action.",
    errGuildStatus: "Could not load Guild Roles status.",
    docsQuestsBtn: "Base Quest",
    docsQuestsAria: "Open Base Quest",
    docsQuestsKicker: "Base Docs",
    docsQuestsTitle: "Base Quest",
    docsQuestsSubtitle: "Complete 16 onchain quests across docs.base.org.",
    docsQuestsClose: "Close",
    docsQuestsAddressLabel: "Wallet address",
    docsQuestsAddressPlaceholder: "Paste a Base wallet address",
    docsQuestsCheck: "Check",
    docsQuestsRefresh: "Refresh",
    docsQuestsProgress: "{n} / 16 completed",
    docsQuestsFilterAll: "All",
    docsQuestsFilterGetStarted: "Get Started",
    docsQuestsFilterBuild: "Build on Base",
    docsQuestsFilterSdks: "SDKs & APIs",
    docsQuestsFilterChain: "Base Chain",
    docsQuestsFilterSpecs: "Specifications",
    docsQuestsFilterUpgrades: "Upgrades",
    docsQuestsFilterEquities: "Equities & x402",
    equitiesLive: "Live catalog · {n} tokenized stocks",
    docsQuestsNeedWallet: "Connect a wallet or paste an address to track progress.",
    docsQuestsConnected: "Connected {address}",
    docsQuestsChecked: "Checked {address}",
    docsQuestsRun: "Run · {fee}",
    docsQuestsDone: "Done",
    docsQuestsReady: "Ready",
    docsQuestsDocs: "docs.base.org ↗",
    docsQuestsLatency: "Confirmed in {n} ms",
    docsQuestModalTxTitle: "Send a Base Quest transaction",
    docsQuestModalDeployTitle: "Deploy a minimal inert contract",
    docsQuestKindTx: "Simple ETH transfer",
    docsQuestKindDeploy: "Minimal inert contract deploy",
    docsQuestSubmitTx: "Send transaction",
    docsQuestSubmitDeploy: "Deploy contract",
    docsQuestDisabled: "Base Quest stays unavailable until this app is configured.",
    docsQuestSent: "Quest confirmed.",
    errDocsQuest: "Could not complete that Base Quest.",
    errDocsQuestsStatus: "Could not load Base Quest.",
    questGetStartedTxTitle: "First Tagged Mainnet Tx",
    questGetStartedTxDesc: "Send a first tagged Base Mainnet transaction from the Get Started docs.",
    questGetStartedVerifyTitle: "Builder Attribution Check-In",
    questGetStartedVerifyDesc: "Check in with a tagged Base Mainnet transaction for builder attribution.",
    questBuildDeployTitle: "Deploy Inert Smart Contract",
    questBuildDeployDesc: "Deploy a minimal inert contract that forwards the ETH fee and leaves a 1-byte STOP runtime.",
    questBuildX402Title: "x402 & Micropayments Ping",
    questBuildX402Desc: "Send a tagged ping for x402 payments and Base micropayments.",
    questBuildDefiB20Title: "DeFi & RWA (B20) Readiness",
    questBuildDefiB20Desc: "Check in for DeFi integrations and B20 real-world asset readiness.",
    questSdkHandshakeTitle: "Wallet Handshake (EIP-6963 / WalletConnect)",
    questSdkHandshakeDesc: "Record a tagged wallet handshake check-in for EIP-6963 and WalletConnect.",
    questSdkInspectTitle: "Public Inspector Proof",
    questSdkInspectDesc: "Send a tagged transaction that the public Base402 inspector can decode.",
    questChainBlockTitle: "Base Mainnet Block Pulse",
    questChainBlockDesc: "Pulse the current Base Mainnet block with a tagged transaction.",
    questChainGasTitle: "Low-Gas Calldata Benchmark",
    questChainGasDesc: "Send a compact tagged calldata benchmark on Base Mainnet.",
    questSpecErc8021Title: "ERC-8021 Schema 0 Proof",
    questSpecErc8021Desc: "Attach an ERC-8021 Schema 0 suffix and prove it onchain.",
    questSpecB20Title: "B20 Standard Check-In",
    questSpecB20Desc: "Check in for the B20 token standard on Base.",
    questUpgradeDenimTitle: "Denim 200ms Flashblock Speed Test",
    questUpgradeDenimDesc: "Send a tagged transaction and measure Base confirmation latency.",
    questEquitiesCatalogTitle: "Tokenized Stocks Catalog",
    questEquitiesCatalogDesc: "Check in after reading the public Base tokenized US stocks catalog.",
    questEquitiesBalanceTitle: "Onchain Equity Read",
    questEquitiesBalanceDesc: "Check in for reading a Coinbase tokenized stock balance on Base.",
    questEquitiesAgentTitle: "x402 Agent Payment Ping",
    questEquitiesAgentDesc: "Check in for the x402 agent economy and pay-per-request flow.",
    questEquitiesNavTitle: "Equity NAV Feed Check-In",
    questEquitiesNavDesc: "Check in for tokenized stock NAV reference data on Base.",
    boardOpen: "Leaderboard",
    boardAria: "Open leaderboard",
    boardKicker: "Public progress",
    boardTitle: "Leaderboard",
    boardSubtitle: "Live Arena and Quest completions. Empty boards stay empty.",
    boardClose: "Close",
    boardRefresh: "Refresh",
    boardHandleLabel: "X handle",
    boardHandlePlaceholder: "@handle (optional)",
    boardLink: "Link",
    boardShare: "Share progress",
    boardEmpty: "No completions yet.",
    boardFirst: "Be the first on the board",
    boardNeedWallet: "Connect a wallet to link a handle or share progress.",
    boardLinked: "Linked @{handle}",
    boardScore: "{arena} Arena · {quests} Quests",
    boardLinking: "Confirm the signature in your wallet…",
    boardLinkOk: "Handle linked.",
    boardShareCopied: "Share link copied.",
    errBoard: "Could not load the leaderboard.",
    errBoardLink: "Could not link that handle.",
    buildOpen: "Build on Base402",
    buildKicker: "Developers",
    buildTitle: "Build on Base402",
    buildSubtitle: "Connect an x402 endpoint or AI agent in five minutes.",
    buildClose: "Close",
    buildStep1: "Point your agent at this app’s free MCP endpoint.",
    buildStep2: "Read quests, Guild Roles, Arena status, and the leaderboard.",
    buildStep3: "Prepare unsigned transactions and sign them in the user’s wallet.",
    buildMcpLabel: "MCP",
    buildNote: "Non-custodial only. Base402 never holds keys or signs user funds.",
    buildQuickstart: "Open the 5-minute quickstart ↗",
    arenaBtn: "Sepolia Arena",
    arenaAria: "Open Sepolia Arena",
    arenaKicker: "Base Sepolia · 84532",
    arenaTitle: "Sepolia Arena",
    arenaFreeBadge: "Free Testnet Activity",
    arenaSubtitle:
      "Free activity — runs on Base Sepolia testnet with free faucet ETH & USDC, no real funds required",
    arenaClose: "Close",
    arenaAddressLabel: "Wallet address",
    arenaAddressPlaceholder: "Paste a Base Sepolia wallet address",
    arenaCheck: "Check",
    arenaTrack1: "Track 1 — On-chain ERC-8021 quests",
    arenaTrack2: "Track 2 — x402 v2 challenges",
    arenaFilterAll: "All",
    arenaFilterTrack1: "Track 1",
    arenaFilterTrack2: "Track 2",
    arenaRefresh: "Refresh",
    arenaFaucetCdp: "CDP Faucet · Base Sepolia ETH ↗",
    arenaFaucetCircle: "Circle Faucet · Base Sepolia USDC ↗",
    arenaCodeLabel: "Builder Code (optional)",
    arenaCodePlaceholder: "bc_base402",
    arenaPreview: "Arena contract is in preview until SEPOLIA_ARENA_ADDRESS is configured.",
    arenaDeployed: "Arena contract {address}",
    arenaProgressIdle: "Progress unavailable until an address is checked.",
    arenaProgress: "{n} / 5 quests · {eth} ETH · {usdc} USDC",
    arenaNeedAddress: "Paste a 0x wallet address or connect your wallet",
    arenaChecking: "Checking Base Sepolia…",
    arenaDone: "Done",
    arenaNotDone: "Not done",
    arenaCompleteQuest: "Complete Quest",
    arenaRunBatch: "Run Batch",
    arenaRunSponsored: "Run Sponsored Call",
    arenaMintPass: "Mint Pass",
    arenaNeedTwoQuests: "Complete 2 quests first",
    arenaBatchUnsupported: "This wallet does not support EIP-5792 batching. Use a batch-capable Base wallet.",
    arenaBatchFallbackStep:
      "This wallet does not support EIP-5792 batching. Sequential fallback step {step}/{total}…",
    arenaBatchFallbackPending:
      "Sequential fallback step {step}/{total} submitted. Waiting for confirmation…",
    arenaBatchFallbackSuccess: "Batch quest completed via sequential fallback.",
    arenaEoaSponsored: "This connected account is an EOA. Quest 4 needs a Smart Account / Paymaster so msg.sender is not tx.origin.",
    arenaPreviewAction: "Quest actions unlock after the Base Sepolia arena contract is configured.",
    arenaTxPending: "Transaction submitted. Waiting for confirmation…",
    arenaTxConfirmed: "Transaction confirmed.",
    arenaRunChallenge: "Run Challenge",
    arenaRunLite: "Run Lite · $0.001",
    arenaRunDeep: "Run Deep · $0.003",
    arenaClaimBossSbt: "Claim Boss SBT",
    arenaPayChallenge: "Pay test USDC and retry",
    arenaPaymentRequired: "402 Payment Required · {price} test USDC on Base Sepolia",
    arenaChallengeOk: "Challenge completed.",
    arenaPreviewStatus: "preview / not_deployed",
    arenaWrongNetwork: "Switch to Base Sepolia to send this transaction.",
    errArena: "Could not load Sepolia Arena.",
    errArenaStatus: "Could not read arena progress.",
    errArenaAction: "Could not complete that Arena action.",
  },
  es: {
    title: "Base402 — Atribución Base Builder",
    description: "Pega una wallet o un hash de Base para comprobar la atribución de Base Build Season.",
    homeAria: "inicio de Base402",
    langAria: "Idioma",
    themeToLight: "Cambiar a tema claro",
    themeToDark: "Cambiar a tema oscuro",
    askAi: "Preguntar a la IA",
    askAiAria: "Abrir Preguntar a la IA",
    askAiKicker: "Base402",
    askAiTitle: "Preguntar a la IA",
    askAiClose: "Cerrar",
    askAiGuide: "Guía integrada de Base402",
    askAiLive: "IA gratuita en vivo",
    askAiChipLast: "Explicar mi última comprobación",
    askAiChipViem: "Snippet de desarrollador: código ERC-8021",
    askAiChipQuest: "Guía de Misión Base",
    askAiChipNextQuest: "Empezar la siguiente Misión Base",
    askAiChipGuild: "Guía de Roles de Guild",
    askAiThinking: "Pensando…",
    askAiInput: "Haz una pregunta",
    askAiPlaceholder: "Pregunta por una comprobación, ERC-8021 o Misión Base",
    askAiSend: "Enviar",
    askAiCopy: "Copiar",
    askAiCopied: "Copiado",
    askAiShowCode: "Mostrar código",
    askAiHideCode: "Ocultar código",
    askAiError: "No se pudo contactar con Preguntar a la IA. Inténtalo de nuevo.",
    askAiPromptLast: "Explica mi última comprobación",
    askAiPromptViem: "Muestra snippets de integración ERC-8021 para viem, wagmi y ethers.",
    askAiPromptQuest: "¿Cómo funciona Misión Base?",
    askAiPromptNextQuest: "Completa la siguiente Misión Base",
    askAiPromptGuild: "¿Cómo funcionan los Roles de Guild?",
    askAiQuestConnect: "Conectar wallet para empezar",
    askAiQuestRun: "Completar misión #{n} · {fee}",
    askAiQuestDone: "¡Completada!",
    askAiQuestAllDone: "Las 16 misiones de Misión Base están completas.",
    modesAria: "Modos",
    networkAria: "Red",
    badge: "TEMPORADA BASE BUILD · ERC-8021",
    headline: "Verifica la atribución Base Builder.",
    subtitle: "Pega una wallet o un hash de Base para revisar Base Build Season.",
    homeInputLabel: "Wallet o hash de transacción",
    homePlaceholder: "Pega una wallet Base 0x… o un hash…",
    tabVerify: "Verificar tx",
    tabWallet: "Revisar wallet",
    tabTagged: "Tx etiquetada",
    checkerTitle: "Comprobador de sufijo ERC-8021",
    walletCheckerTitle: "Comprobador de atribución de wallet",
    taggedCheckerTitle: "Transacción etiquetada",
    taggedCheckerBody:
      "Envía una transferencia opcional en Base Mainnet con un sufijo ERC-8021. Revisa la tarifa en tu wallet antes de confirmar.",
    decodedResult: "Resultado decodificado",
    passVerified: "Aprobado · Verificado",
    failUnverified: "Fallo · No verificado",
    validSuffix: "Sufijo ERC-8021 válido",
    invalidSuffix: "Sin sufijo ERC-8021",
    schemaLabel: "Esquema",
    lengthLabel: "Longitud",
    attributionLabel: "Atribución",
    attributionActive: "Activa",
    attributionInactive: "Inactiva",
    bytesUnit: "bytes",
    infoWhatBody: "Verificador instantáneo de atribución ERC-8021 para Base Mainnet y Sepolia.",
    infoWhyBody: "Impacto onchain verificable para Base Build Season, analítica y grants del ecosistema.",
    infoTaggedBody:
      "Transferencia opcional de 0.0001 ETH en Base Mainnet con sufijo de Builder Code ERC-8021 (sin aprobaciones de tokens ni eth_sign).",
    infoHowBody: "Verifica una tx, revisa una wallet o envía una transacción etiquetada.",
    sendTaggedTx: "Enviar tx etiquetada",
    errHome: "Pega una wallet o un hash de transacción de Base.",
    tabGuild: "Roles de Guild",
    guildBtn: "Roles de Guild",
    guildAria: "Abrir Roles de Guild",
    guildKicker: "Guild",
    guildTitle: "Roles de Guild",
    guildSubtitle: "Revisa los requisitos de Guild en Base Mainnet y completa acciones de rol en 1 clic.",
    guildClose: "Cerrar",
    guildAddressLabel: "Dirección de wallet",
    guildAddressPlaceholder: "Pega una dirección de wallet de Base",
    guildCheck: "Revisar",
    txLabel: "Hash de transacción",
    txPlaceholder: "Pega un hash de transacción de Base",
    walletLabel: "Dirección de wallet",
    walletPlaceholder: "Pega una dirección de wallet de Base",
    sepolia: "Sepolia",
    mainnet: "Mainnet",
    verify: "Verificar",
    verifyTx: "Verificar tx",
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
    timeJustNow: "Ahora",
    timeMinutes: "hace {n} min",
    timeHours: "hace {n} h",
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
    taggedFeeValue: "{fee} + gas de Base",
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
    copiedAddress: "Copiada",
    disconnectWallet: "Desconectar",
    connectKicker: "Wallets",
    connectTitle: "Conectar wallet",
    connectClose: "Cerrar",
    browserWallets: "Wallets del navegador",
    walletConnect: "WalletConnect",
    walletConnectHint: "Escanea un código QR con una wallet móvil",
    walletConnectDisabled: "WalletConnect no está disponible hasta configurar un project ID.",
    noBrowserWallets: "No se detectó una wallet del navegador. Instala MetaMask, Rabby, Coinbase Wallet u otra wallet de Base.",
    browserWalletFallback: "Wallet del navegador",
    connectingWallet: "Conectando…",
    baseAccountSection: "Base Account",
    baseAccount: "Base Account (Passkey)",
    baseAccountHint: "Entra con una passkey del navegador. No hace falta extensión.",
    baseAccountConnecting: "Abriendo Base Account…",
    errConnect: "No se pudo conectar esa wallet.",
    txShow: "Transacciones ({n})",
    txHide: "Ocultar transacciones",
    txAll: "Todas ({n})",
    txTaggedFilter: "Etiquetadas ({k})",
    txUntagged: "Sin etiqueta",
    aboutBtn: "Qué es",
    aboutAria: "¿Qué es Base402?",
    aboutKicker: "Base402",
    aboutTitle: "¿Qué es esto?",
    aboutClose: "Cerrar",
    aboutGotIt: "Entendido",
    aboutWhatTitle: "¿Qué es Base402?",
    aboutWhatBody:
      "Base402 es un verificador instantáneo de atribución de builders ERC-8021 para Base Mainnet y Sepolia. Comprueba si una transacción o wallet lleva un sufijo de Builder Code en los datos de la transacción.",
    aboutWhyTitle: "¿Por qué importa?",
    aboutWhyBody:
      "Los Builder Codes de ERC-8021 hacen verificable el impacto onchain para Base Build Season, la analítica del ecosistema, los rankings y los grants, al atribuir la actividad real a las apps y builders que hay detrás.",
    aboutTaggedTitle: "¿Para qué sirve Transacción etiquetada?",
    aboutTaggedBody:
      "Una Transacción etiquetada es una transferencia opcional y sencilla de 0.0001 ETH en Base Mainnet con un sufijo de Builder Code ERC-8021 en los datos de la transacción. Permite a cualquiera:",
    aboutTaggedPointLive:
      "Crear al momento una transacción etiquetada ERC-8021 verificable en Base Mainnet. Es útil si una wallet tiene ahora 0 transacciones etiquetadas en Revisar wallet y quiere probar o recibir atribución verificada de inmediato en BaseScan y Verificar tx.",
    aboutTaggedPointSafe:
      "Registrar actividad onchain real de builders en Base Build Season de forma transparente y segura: una sola transferencia ETH estándar, sin frases semilla, sin aprobaciones de tokens y sin permisos ocultos.",
    aboutHowTitle: "Cómo usar Base402",
    aboutHowVerify: "Verificar tx — pega cualquier hash de Base Mainnet o Sepolia.",
    aboutHowWallet: "Revisar wallet — escanea hasta 100 transacciones recientes y revisa la lista completa.",
    aboutHowTagged: "Transacción etiquetada — envía una transferencia opcional etiquetada en Base Mainnet.",
    aboutHowConnect:
      "Conectar wallet — conéctate con wallets del navegador o un QR de WalletConnect para revisar tu wallet o enviar una transacción etiquetada.",
    aboutHowGuild:
      "Roles de Guild — revisa requisitos de Guild en Base Mainnet y envía una transacción con tarifa o un deploy inerte, siempre con consentimiento.",
    aboutHowDocsQuests:
      "Misión Base — completa 16 misiones onchain en docs.base.org con transacciones etiquetadas en Mainnet.",
    guildOpen: "Abrir guild.xyz/base ↗",
    guildClaim: "Reclamar en guild.xyz/base ↗",
    guildDisconnected: "Wallet desconectada",
    guildConnected: "Conectada {address}",
    guildNeedWallet: "Conecta una wallet para ver el estado en vivo de Base Mainnet.",
    guildChecked: "Revisada {address}",
    guildActiveTitle: "Active on Base",
    guildActiveDesc: "Haz al menos una transacción en Base en los últimos 30 días.",
    guildOnchainTitle: "Onchain",
    guildOnchainDesc: "Ten al menos 0.001 ETH y envía al menos 1 transacción en Base.",
    guildBasedTitle: "Based: 10 / 50 / 100 / 1.000 tx y Explorer (12)",
    guildBasedDesc: "Aumenta las transacciones salientes en Base hacia los hitos Based y Explorer.",
    guildDeployTitle: "Contract Deployed: 1 / 5 / 10+",
    guildDeployDesc: "Despliega un contrato inerte mínimo. La tarifa ETH se reenvía y el contrato no puede retirar fondos.",
    guildHoldingTitle: "Holding: $1+ / $100+ / $1,000+",
    guildHoldingDesc: "Ten al menos $1, $100 o $1,000 en ETH o USDC en Base.",
    guildBasenameTitle: "Based (Basename)",
    guildBasenameDesc: "Reclama un Basename único en Base.",
    guildActionTx: "Enviar {fee}",
    guildActionPlusTx: "+1 tx · {fee}",
    guildActionDeploy: "Desplegar contrato · {fee}",
    guildProgress: "{n} / {next}",
    guildTxCount: "{n} txs",
    guildEthBal: "{n} ETH",
    guildUsdcBal: "{n} USDC",
    guildHoldingUsd: "~${n}",
    guildHasBasename: "Basename en cartera",
    guildNoBasename: "Sin Basename",
    guildBasenameLink: "base.org/names ↗",
    guildStatusReady: "Listo",
    guildStatusOpen: "Abierto",
    guildStatusUnknown: "Revisar",
    guildModalTxTitle: "Enviar una transacción de rol Guild",
    guildModalDeployTitle: "Desplegar un contrato inerte mínimo",
    guildKindTx: "Transferencia ETH simple",
    guildKindDeploy: "Deploy de contrato inerte mínimo",
    guildPointDeploy:
      "El deploy reenvía la tarifa ETH a la dirección de recepción configurada y deja un contrato STOP de 1 byte. No tiene funciones de admin ni puede retirar fondos.",
    guildSubmitTx: "Enviar transacción",
    guildSubmitDeploy: "Desplegar contrato",
    guildDisabled: "Las acciones de Roles de Guild no están disponibles hasta configurar la app.",
    guildSent: "Transacción confirmada.",
    errGuild: "No se pudo completar esa acción de Roles de Guild.",
    errGuildStatus: "No se pudo cargar el estado de Roles de Guild.",
    docsQuestsBtn: "Misión Base",
    docsQuestsAria: "Abrir Misión Base",
    docsQuestsKicker: "Docs de Base",
    docsQuestsTitle: "Misión Base",
    docsQuestsSubtitle: "Completa 16 misiones onchain en docs.base.org.",
    docsQuestsClose: "Cerrar",
    docsQuestsAddressLabel: "Dirección de wallet",
    docsQuestsAddressPlaceholder: "Pega una dirección de wallet de Base",
    docsQuestsCheck: "Revisar",
    docsQuestsRefresh: "Actualizar",
    docsQuestsProgress: "{n} / 16 completadas",
    docsQuestsFilterAll: "Todas",
    docsQuestsFilterGetStarted: "Primeros pasos",
    docsQuestsFilterBuild: "Construir en Base",
    docsQuestsFilterSdks: "SDKs y APIs",
    docsQuestsFilterChain: "Cadena Base",
    docsQuestsFilterSpecs: "Especificaciones",
    docsQuestsFilterUpgrades: "Actualizaciones",
    docsQuestsFilterEquities: "Acciones y x402",
    equitiesLive: "Catálogo en vivo · {n} acciones tokenizadas",
    docsQuestsNeedWallet: "Conecta una wallet o pega una dirección para seguir el progreso.",
    docsQuestsConnected: "Conectada {address}",
    docsQuestsChecked: "Revisada {address}",
    docsQuestsRun: "Ejecutar · {fee}",
    docsQuestsDone: "Hecho",
    docsQuestsReady: "Listo",
    docsQuestsDocs: "docs.base.org ↗",
    docsQuestsLatency: "Confirmada en {n} ms",
    docsQuestModalTxTitle: "Enviar una transacción de Misión Base",
    docsQuestModalDeployTitle: "Desplegar un contrato inerte mínimo",
    docsQuestKindTx: "Transferencia ETH simple",
    docsQuestKindDeploy: "Deploy de contrato inerte mínimo",
    docsQuestSubmitTx: "Enviar transacción",
    docsQuestSubmitDeploy: "Desplegar contrato",
    docsQuestDisabled: "Misión Base no está disponible hasta configurar la app.",
    docsQuestSent: "Misión confirmada.",
    errDocsQuest: "No se pudo completar esa Misión Base.",
    errDocsQuestsStatus: "No se pudo cargar Misión Base.",
    questGetStartedTxTitle: "Primera tx etiquetada en Mainnet",
    questGetStartedTxDesc: "Envía una primera transacción etiquetada en Base Mainnet desde Primeros pasos.",
    questGetStartedVerifyTitle: "Check-in de atribución builder",
    questGetStartedVerifyDesc: "Haz check-in con una transacción etiquetada en Base Mainnet para atribución builder.",
    questBuildDeployTitle: "Desplegar contrato inteligente inerte",
    questBuildDeployDesc: "Despliega un contrato inerte mínimo que reenvía la tarifa ETH y deja un runtime STOP de 1 byte.",
    questBuildX402Title: "Ping de x402 y micropagos",
    questBuildX402Desc: "Envía un ping etiquetado para pagos x402 y micropagos en Base.",
    questBuildDefiB20Title: "Preparación DeFi y RWA (B20)",
    questBuildDefiB20Desc: "Haz check-in de integraciones DeFi y preparación de activos reales B20.",
    questSdkHandshakeTitle: "Handshake de wallet (EIP-6963 / WalletConnect)",
    questSdkHandshakeDesc: "Registra un check-in etiquetado de handshake para EIP-6963 y WalletConnect.",
    questSdkInspectTitle: "Prueba del inspector público",
    questSdkInspectDesc: "Envía una transacción etiquetada que el inspector público de Base402 pueda decodificar.",
    questChainBlockTitle: "Pulso de bloque de Base Mainnet",
    questChainBlockDesc: "Marca el bloque actual de Base Mainnet con una transacción etiquetada.",
    questChainGasTitle: "Benchmark de calldata de bajo gas",
    questChainGasDesc: "Envía un benchmark compacto de calldata etiquetada en Base Mainnet.",
    questSpecErc8021Title: "Prueba ERC-8021 Schema 0",
    questSpecErc8021Desc: "Adjunta un sufijo ERC-8021 Schema 0 y demuéstralo onchain.",
    questSpecB20Title: "Check-in del estándar B20",
    questSpecB20Desc: "Haz check-in del estándar de token B20 en Base.",
    questUpgradeDenimTitle: "Prueba de velocidad Flashblock Denim 200 ms",
    questUpgradeDenimDesc: "Envía una transacción etiquetada y mide la latencia de confirmación en Base.",
    questEquitiesCatalogTitle: "Catálogo de acciones tokenizadas",
    questEquitiesCatalogDesc: "Haz check-in después de leer el catálogo público de acciones tokenizadas en Base.",
    questEquitiesBalanceTitle: "Lectura de acción onchain",
    questEquitiesBalanceDesc: "Haz check-in para leer el saldo de una acción tokenizada de Coinbase en Base.",
    questEquitiesAgentTitle: "Ping de pago de agente x402",
    questEquitiesAgentDesc: "Haz check-in para la economía de agentes x402 y el flujo de pago por solicitud.",
    questEquitiesNavTitle: "Check-in del feed NAV",
    questEquitiesNavDesc: "Haz check-in para los datos de referencia NAV de acciones tokenizadas en Base.",
    boardOpen: "Clasificación",
    boardAria: "Abrir clasificación",
    boardKicker: "Progreso público",
    boardTitle: "Clasificación",
    boardSubtitle: "Completados reales de Arena y misiones. Si está vacía, se muestra vacía.",
    boardClose: "Cerrar",
    boardRefresh: "Actualizar",
    boardHandleLabel: "Usuario de X",
    boardHandlePlaceholder: "@usuario (opcional)",
    boardLink: "Vincular",
    boardShare: "Compartir progreso",
    boardEmpty: "Aún no hay completados.",
    boardFirst: "Sé el primero en la clasificación",
    boardNeedWallet: "Conecta una wallet para vincular un usuario o compartir progreso.",
    boardLinked: "Vinculado @{handle}",
    boardScore: "{arena} Arena · {quests} misiones",
    boardLinking: "Confirma la firma en tu wallet…",
    boardLinkOk: "Usuario vinculado.",
    boardShareCopied: "Enlace copiado.",
    errBoard: "No se pudo cargar la clasificación.",
    errBoardLink: "No se pudo vincular ese usuario.",
    buildOpen: "Construir en Base402",
    buildKicker: "Desarrolladores",
    buildTitle: "Construir en Base402",
    buildSubtitle: "Conecta un endpoint x402 o un agente de IA en cinco minutos.",
    buildClose: "Cerrar",
    buildStep1: "Apunta tu agente al endpoint MCP gratuito de esta app.",
    buildStep2: "Lee misiones, Roles de Guild, estado de Arena y la clasificación.",
    buildStep3: "Prepara transacciones sin firmar y fírmalas en la wallet del usuario.",
    buildMcpLabel: "MCP",
    buildNote: "Solo no custodial. Base402 nunca guarda claves ni firma fondos del usuario.",
    buildQuickstart: "Abrir la guía de 5 minutos ↗",
    arenaBtn: "Arena Sepolia",
    arenaAria: "Abrir Arena Sepolia",
    arenaKicker: "Base Sepolia · 84532",
    arenaTitle: "Arena Sepolia",
    arenaFreeBadge: "Actividad de testnet gratuita",
    arenaSubtitle:
      "Actividad gratuita — funciona en el testnet Base Sepolia con ETH y USDC de faucet gratuitos, no se necesitan fondos reales",
    arenaClose: "Cerrar",
    arenaAddressLabel: "Dirección de wallet",
    arenaAddressPlaceholder: "Pega una dirección de wallet de Base Sepolia",
    arenaCheck: "Revisar",
    arenaTrack1: "Pista 1 — Misiones ERC-8021 on-chain",
    arenaTrack2: "Pista 2 — Retos x402 v2",
    arenaFilterAll: "Todas",
    arenaFilterTrack1: "Pista 1",
    arenaFilterTrack2: "Pista 2",
    arenaRefresh: "Actualizar",
    arenaFaucetCdp: "Faucet CDP · ETH de Base Sepolia ↗",
    arenaFaucetCircle: "Faucet Circle · USDC de Base Sepolia ↗",
    arenaCodeLabel: "Builder Code (opcional)",
    arenaCodePlaceholder: "bc_base402",
    arenaPreview: "El contrato de la Arena está en vista previa hasta configurar SEPOLIA_ARENA_ADDRESS.",
    arenaDeployed: "Contrato de la Arena {address}",
    arenaProgressIdle: "El progreso no está disponible hasta revisar una dirección.",
    arenaProgress: "{n} / 5 misiones · {eth} ETH · {usdc} USDC",
    arenaNeedAddress: "Pega una dirección 0x o conecta tu wallet",
    arenaChecking: "Revisando Base Sepolia…",
    arenaDone: "Hecho",
    arenaNotDone: "Pendiente",
    arenaCompleteQuest: "Completar misión",
    arenaRunBatch: "Ejecutar lote",
    arenaRunSponsored: "Ejecutar llamada patrocinada",
    arenaMintPass: "Acuñar pase",
    arenaNeedTwoQuests: "Completa 2 misiones primero",
    arenaBatchUnsupported: "Esta wallet no admite lotes EIP-5792. Usa una wallet Base compatible con lotes.",
    arenaBatchFallbackStep:
      "Esta wallet no admite lotes EIP-5792. Paso de respaldo secuencial {step}/{total}…",
    arenaBatchFallbackPending:
      "Paso de respaldo secuencial {step}/{total} enviado. Esperando confirmación…",
    arenaBatchFallbackSuccess: "Misión de lote completada con respaldo secuencial.",
    arenaEoaSponsored: "Esta cuenta es una EOA. La misión 4 necesita una Smart Account / Paymaster para que msg.sender no sea tx.origin.",
    arenaPreviewAction: "Las acciones se desbloquean cuando el contrato de la Arena en Base Sepolia está configurado.",
    arenaTxPending: "Transacción enviada. Esperando confirmación…",
    arenaTxConfirmed: "Transacción confirmada.",
    arenaRunChallenge: "Ejecutar reto",
    arenaRunLite: "Ejecutar Lite · $0.001",
    arenaRunDeep: "Ejecutar Deep · $0.003",
    arenaClaimBossSbt: "Reclamar Boss SBT",
    arenaPayChallenge: "Pagar USDC de prueba y reintentar",
    arenaPaymentRequired: "402 Pago requerido · {price} USDC de prueba en Base Sepolia",
    arenaChallengeOk: "Reto completado.",
    arenaPreviewStatus: "vista previa / no desplegado",
    arenaWrongNetwork: "Cambia a Base Sepolia para enviar esta transacción.",
    errArena: "No se pudo cargar la Arena Sepolia.",
    errArenaStatus: "No se pudo leer el progreso de la Arena.",
    errArenaAction: "No se pudo completar esa acción de la Arena.",
  },
  zh: {
    title: "Base402 — Base Builder 归属验证",
    description: "粘贴 Base 钱包地址或交易哈希，检查是否计入 Base Build Season。",
    homeAria: "Base402 首页",
    langAria: "语言",
    themeToLight: "切换到浅色主题",
    themeToDark: "切换到深色主题",
    askAi: "询问 AI",
    askAiAria: "打开询问 AI",
    askAiKicker: "Base402",
    askAiTitle: "询问 AI",
    askAiClose: "关闭",
    askAiGuide: "内置 Base402 指南",
    askAiLive: "免费在线 AI",
    askAiChipLast: "解释我最近的检查",
    askAiChipViem: "开发者代码片段：ERC-8021",
    askAiChipQuest: "Base 任务指南",
    askAiChipNextQuest: "开始下一项 Base 任务",
    askAiChipGuild: "Guild 角色指南",
    askAiThinking: "思考中…",
    askAiInput: "提出问题",
    askAiPlaceholder: "询问检查结果、ERC-8021 或 Base 任务",
    askAiSend: "发送",
    askAiCopy: "复制",
    askAiCopied: "已复制",
    askAiShowCode: "显示代码",
    askAiHideCode: "隐藏代码",
    askAiError: "无法连接询问 AI，请重试。",
    askAiPromptLast: "解释我最近的检查",
    askAiPromptViem: "给出 viem、wagmi 和 ethers 的 ERC-8021 集成片段。",
    askAiPromptQuest: "Base 任务如何运作？",
    askAiPromptNextQuest: "完成下一项 Base 任务",
    askAiPromptGuild: "Guild 角色如何运作？",
    askAiQuestConnect: "连接钱包以开始",
    askAiQuestRun: "完成任务 #{n} · {fee}",
    askAiQuestDone: "已完成！",
    askAiQuestAllDone: "16 项 Base 任务已全部完成。",
    modesAria: "模式",
    networkAria: "网络",
    badge: "BASE 构建季 · ERC-8021",
    headline: "验证 Base Builder 归属。",
    subtitle: "粘贴 Base 钱包或交易哈希，检查 Base Build Season 归属。",
    homeInputLabel: "钱包或交易哈希",
    homePlaceholder: "粘贴 Base 钱包 0x… 或交易哈希…",
    tabVerify: "验证交易",
    tabTagged: "标记交易",
    checkerTitle: "ERC-8021 后缀检查器",
    walletCheckerTitle: "钱包归属检查器",
    taggedCheckerTitle: "标记交易",
    taggedCheckerBody: "发送一笔可选的 Base Mainnet 转账，并附带 ERC-8021 Builder Code 后缀。确认前请在钱包中核对费用。",
    decodedResult: "解码结果",
    passVerified: "通过 · 已验证",
    failUnverified: "失败 · 未验证",
    validSuffix: "有效的 ERC-8021 后缀",
    invalidSuffix: "未发现 ERC-8021 后缀",
    schemaLabel: "方案",
    lengthLabel: "长度",
    attributionLabel: "归属",
    attributionActive: "有效",
    attributionInactive: "无效",
    bytesUnit: "字节",
    infoWhatBody: "面向 Base 主网和 Sepolia 的即时 ERC-8021 构建者归属验证工具。",
    infoWhyBody: "为 Base Build Season、分析和生态资助提供可验证的链上影响。",
    infoTaggedBody: "可选的 Base 主网 0.0001 ETH 转账，附带 ERC-8021 Builder Code 后缀（无需代币授权，无需 eth_sign）。",
    infoHowBody: "验证交易、扫描钱包，或发送标记交易。",
    sendTaggedTx: "发送标记交易",
    errHome: "请粘贴 Base 钱包地址或交易哈希。",
    tabWallet: "检查钱包",
    tabGuild: "Guild 角色",
    guildBtn: "Guild 角色",
    guildAria: "打开 Guild 角色",
    guildKicker: "Guild",
    guildTitle: "Guild 角色",
    guildSubtitle: "检查 Base 主网 Guild 条件，并完成一键角色操作。",
    guildClose: "关闭",
    guildAddressLabel: "钱包地址",
    guildAddressPlaceholder: "粘贴 Base 钱包地址",
    guildCheck: "检查",
    txLabel: "交易哈希",
    txPlaceholder: "粘贴 Base 交易哈希",
    walletLabel: "钱包地址",
    walletPlaceholder: "粘贴 Base 钱包地址",
    sepolia: "Sepolia",
    mainnet: "主网",
    verify: "验证",
    verifyTx: "验证交易",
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
    timeJustNow: "刚刚",
    timeMinutes: "{n} 分钟前",
    timeHours: "{n} 小时前",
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
    taggedFeeValue: "{fee} + Base 燃料费",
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
    copiedAddress: "已复制",
    disconnectWallet: "断开连接",
    connectKicker: "钱包",
    connectTitle: "连接钱包",
    connectClose: "关闭",
    browserWallets: "浏览器钱包",
    walletConnect: "WalletConnect",
    walletConnectHint: "使用手机钱包扫描二维码",
    walletConnectDisabled: "配置 Project ID 之前，WalletConnect 不可用。",
    noBrowserWallets: "未检测到浏览器钱包。请安装 MetaMask、Rabby、Coinbase Wallet 或其他 Base 钱包。",
    browserWalletFallback: "浏览器钱包",
    connectingWallet: "连接中…",
    baseAccountSection: "Base Account",
    baseAccount: "Base Account（通行密钥）",
    baseAccountHint: "使用浏览器通行密钥登录，无需安装扩展。",
    baseAccountConnecting: "正在打开 Base Account…",
    errConnect: "无法连接该钱包。",
    txShow: "交易 ({n})",
    txHide: "隐藏交易",
    txAll: "全部 ({n})",
    txTaggedFilter: "已标记 ({k})",
    txUntagged: "未标记",
    aboutBtn: "简介",
    aboutAria: "Base402 是什么？",
    aboutKicker: "Base402",
    aboutTitle: "这是什么？",
    aboutClose: "关闭",
    aboutGotIt: "知道了",
    aboutWhatTitle: "Base402 是什么？",
    aboutWhatBody:
      "Base402 是面向 Base 主网和 Sepolia 的即时 ERC-8021 构建者归属验证工具。它会检查交易或钱包的 calldata 是否带有 Builder Code 后缀。",
    aboutWhyTitle: "为什么重要？",
    aboutWhyBody:
      "ERC-8021 Builder Code 把真实链上活动归属到背后的应用和 Builder，从而为 Base Build Season、生态分析、排行榜和资助提供可验证的链上影响。",
    aboutTaggedTitle: "标记交易有什么用？",
    aboutTaggedBody:
      "标记交易是一笔可选、简单的 Base 主网 0.0001 ETH 转账，并在 calldata 中附带 ERC-8021 Builder Code 后缀。任何人都可以：",
    aboutTaggedPointLive:
      "立刻在 Base 主网创建一笔可验证的 ERC-8021 标记交易。如果钱包在「检查钱包」中目前有 0 笔已标记交易，可用它来测试，或马上在 BaseScan 和「验证交易」中获得已验证归属。",
    aboutTaggedPointSafe:
      "透明且安全地记录 Base Build Season 中的真实链上 Builder 活动——只需一笔标准 ETH 转账，无需助记词、代币授权或隐藏权限。",
    aboutHowTitle: "如何使用 Base402",
    aboutHowVerify: "验证交易 — 粘贴任意 Base 主网或 Sepolia 交易哈希。",
    aboutHowWallet: "检查钱包 — 扫描最多 100 笔最近交易，并查看完整列表。",
    aboutHowTagged: "标记交易 — 发送一笔可选的 Base 主网标记转账。",
    aboutHowConnect: "连接钱包 — 通过浏览器钱包或 WalletConnect 二维码连接，扫描自己的钱包或发送标记交易。",
    aboutHowGuild: "Guild 角色 — 检查 Base 主网 Guild 条件，并在确认后发送手续费交易或部署惰性合约。",
    aboutHowDocsQuests: "Base 任务 — 通过 Base 主网标记交易完成 docs.base.org 上的 16 个链上任务。",
    guildOpen: "打开 guild.xyz/base ↗",
    guildClaim: "在 guild.xyz/base 领取 ↗",
    guildDisconnected: "钱包未连接",
    guildConnected: "已连接 {address}",
    guildNeedWallet: "连接钱包以查看 Base 主网实时状态。",
    guildChecked: "已检查 {address}",
    guildActiveTitle: "Active on Base",
    guildActiveDesc: "过去 30 天内至少在 Base 上完成 1 笔交易。",
    guildOnchainTitle: "Onchain",
    guildOnchainDesc: "至少持有 0.001 ETH，并发送至少 1 笔 Base 交易。",
    guildBasedTitle: "Based: 10 / 50 / 100 / 1,000 笔交易与 Explorer (12)",
    guildBasedDesc: "增加 Base 发出交易数量，迈向 Based 与 Explorer 里程碑。",
    guildDeployTitle: "Contract Deployed: 1 / 5 / 10+",
    guildDeployDesc: "部署一个最小惰性合约。ETH 手续费会被转发，合约无法提取用户资金。",
    guildHoldingTitle: "Holding: $1+ / $100+ / $1,000+",
    guildHoldingDesc: "在 Base 上持有至少 $1、$100 或 $1,000 的 ETH 或 USDC。",
    guildBasenameTitle: "Based (Basename)",
    guildBasenameDesc: "在 Base 上领取唯一的 Basename。",
    guildActionTx: "发送 {fee}",
    guildActionPlusTx: "+1 笔交易 · {fee}",
    guildActionDeploy: "部署合约 · {fee}",
    guildProgress: "{n} / {next}",
    guildTxCount: "{n} 笔交易",
    guildEthBal: "{n} ETH",
    guildUsdcBal: "{n} USDC",
    guildHoldingUsd: "~${n}",
    guildHasBasename: "已持有 Basename",
    guildNoBasename: "未持有 Basename",
    guildBasenameLink: "base.org/names ↗",
    guildStatusReady: "已满足",
    guildStatusOpen: "未满足",
    guildStatusUnknown: "待查",
    guildModalTxTitle: "发送 Guild 角色交易",
    guildModalDeployTitle: "部署最小惰性合约",
    guildKindTx: "简单 ETH 转账",
    guildKindDeploy: "最小惰性合约部署",
    guildPointDeploy:
      "部署会把 ETH 手续费转发到已配置的收款地址，并留下 1 字节 STOP 合约。它没有管理功能，也无法提取用户资金。",
    guildSubmitTx: "发送交易",
    guildSubmitDeploy: "部署合约",
    guildDisabled: "应用完成配置前，Guild 角色操作不可用。",
    guildSent: "交易已确认。",
    errGuild: "无法完成该 Guild 角色操作。",
    errGuildStatus: "无法加载 Guild 角色状态。",
    docsQuestsBtn: "Base 任务",
    docsQuestsAria: "打开 Base 任务",
    docsQuestsKicker: "Base 文档",
    docsQuestsTitle: "Base 任务",
    docsQuestsSubtitle: "在 docs.base.org 完成 16 个链上任务。",
    docsQuestsClose: "关闭",
    docsQuestsAddressLabel: "钱包地址",
    docsQuestsAddressPlaceholder: "粘贴 Base 钱包地址",
    docsQuestsCheck: "检查",
    docsQuestsRefresh: "刷新",
    docsQuestsProgress: "已完成 {n} / 16",
    docsQuestsFilterAll: "全部",
    docsQuestsFilterGetStarted: "开始使用",
    docsQuestsFilterBuild: "在 Base 上构建",
    docsQuestsFilterSdks: "SDK 与 API",
    docsQuestsFilterChain: "Base 链",
    docsQuestsFilterSpecs: "规范",
    docsQuestsFilterUpgrades: "升级",
    docsQuestsFilterEquities: "股票与 x402",
    equitiesLive: "实时目录 · {n} 只代币化股票",
    docsQuestsNeedWallet: "连接钱包或粘贴地址以跟踪进度。",
    docsQuestsConnected: "已连接 {address}",
    docsQuestsChecked: "已检查 {address}",
    docsQuestsRun: "执行 · {fee}",
    docsQuestsDone: "完成",
    docsQuestsReady: "就绪",
    docsQuestsDocs: "docs.base.org ↗",
    docsQuestsLatency: "{n} 毫秒内确认",
    docsQuestModalTxTitle: "发送 Base 任务交易",
    docsQuestModalDeployTitle: "部署最小惰性合约",
    docsQuestKindTx: "简单 ETH 转账",
    docsQuestKindDeploy: "最小惰性合约部署",
    docsQuestSubmitTx: "发送交易",
    docsQuestSubmitDeploy: "部署合约",
    docsQuestDisabled: "应用完成配置前，Base 任务不可用。",
    docsQuestSent: "任务已确认。",
    errDocsQuest: "无法完成该 Base 任务。",
    errDocsQuestsStatus: "无法加载 Base 任务。",
    questGetStartedTxTitle: "首笔主网标记交易",
    questGetStartedTxDesc: "根据开始使用文档发送首笔 Base 主网标记交易。",
    questGetStartedVerifyTitle: "Builder 归属签到",
    questGetStartedVerifyDesc: "用一笔 Base 主网标记交易完成 builder 归属签到。",
    questBuildDeployTitle: "部署惰性智能合约",
    questBuildDeployDesc: "部署最小惰性合约，转发 ETH 手续费并留下 1 字节 STOP 运行时。",
    questBuildX402Title: "x402 与微支付探测",
    questBuildX402Desc: "为 x402 支付和 Base 微支付发送标记探测交易。",
    questBuildDefiB20Title: "DeFi 与 RWA（B20）就绪",
    questBuildDefiB20Desc: "为 DeFi 集成和 B20 真实资产就绪进行签到。",
    questSdkHandshakeTitle: "钱包握手（EIP-6963 / WalletConnect）",
    questSdkHandshakeDesc: "为 EIP-6963 和 WalletConnect 记录标记钱包握手签到。",
    questSdkInspectTitle: "公共检查器证明",
    questSdkInspectDesc: "发送一笔公共 Base402 检查器可解码的标记交易。",
    questChainBlockTitle: "Base 主网区块脉冲",
    questChainBlockDesc: "用标记交易记录当前 Base 主网区块。",
    questChainGasTitle: "低燃料 calldata 基准",
    questChainGasDesc: "在 Base 主网发送紧凑的标记 calldata 基准交易。",
    questSpecErc8021Title: "ERC-8021 Schema 0 证明",
    questSpecErc8021Desc: "附加 ERC-8021 Schema 0 后缀并在链上证明。",
    questSpecB20Title: "B20 标准签到",
    questSpecB20Desc: "为 Base 上的 B20 代币标准签到。",
    questUpgradeDenimTitle: "Denim 200ms Flashblock 速度测试",
    questUpgradeDenimDesc: "发送一笔标记交易并测量 Base 确认延迟。",
    questEquitiesCatalogTitle: "代币化股票目录",
    questEquitiesCatalogDesc: "阅读 Base 公开代币化美股目录后完成签到。",
    questEquitiesBalanceTitle: "链上股票读取",
    questEquitiesBalanceDesc: "为读取 Coinbase 代币化股票在 Base 上的余额完成签到。",
    questEquitiesAgentTitle: "x402 代理支付探测",
    questEquitiesAgentDesc: "为 x402 代理经济和按请求付费流程完成签到。",
    questEquitiesNavTitle: "股票净值数据签到",
    questEquitiesNavDesc: "为 Base 上代币化股票的净值参考数据完成签到。",
    boardOpen: "排行榜",
    boardAria: "打开排行榜",
    boardKicker: "公开进度",
    boardTitle: "排行榜",
    boardSubtitle: "来自真实 Arena 与任务完成记录。没有数据时保持空白。",
    boardClose: "关闭",
    boardRefresh: "刷新",
    boardHandleLabel: "X 用户名",
    boardHandlePlaceholder: "@用户名（可选）",
    boardLink: "绑定",
    boardShare: "分享进度",
    boardEmpty: "还没有完成记录。",
    boardFirst: "成为榜上第一人",
    boardNeedWallet: "连接钱包后即可绑定用户名或分享进度。",
    boardLinked: "已绑定 @{handle}",
    boardScore: "{arena} 竞技场 · {quests} 任务",
    boardLinking: "请在钱包中确认签名…",
    boardLinkOk: "用户名已绑定。",
    boardShareCopied: "分享链接已复制。",
    errBoard: "无法加载排行榜。",
    errBoardLink: "无法绑定该用户名。",
    buildOpen: "在 Base402 上构建",
    buildKicker: "开发者",
    buildTitle: "在 Base402 上构建",
    buildSubtitle: "五分钟内接入 x402 端点或 AI 代理。",
    buildClose: "关闭",
    buildStep1: "将你的代理指向本应用的免费 MCP 端点。",
    buildStep2: "读取任务、Guild 角色、Arena 状态和排行榜。",
    buildStep3: "准备未签名交易，并由用户在自己的钱包中签名。",
    buildMcpLabel: "MCP",
    buildNote: "仅非托管。Base402 从不保存密钥，也不代签用户资金。",
    buildQuickstart: "打开 5 分钟快速入门 ↗",
    arenaBtn: "Sepolia竞技场",
    arenaAria: "打开 Sepolia 竞技场",
    arenaKicker: "Base Sepolia · 84532",
    arenaTitle: "Sepolia竞技场",
    arenaFreeBadge: "免费测试网活动",
    arenaSubtitle: "免费活动 — 在 Base Sepolia 测试网运行，使用水龙头免费测试 ETH 和 USDC，无需真实资金",
    arenaClose: "关闭",
    arenaAddressLabel: "钱包地址",
    arenaAddressPlaceholder: "粘贴 Base Sepolia 钱包地址",
    arenaCheck: "检查",
    arenaTrack1: "赛道 1 — 链上 ERC-8021 任务",
    arenaTrack2: "赛道 2 — x402 v2 挑战",
    arenaFilterAll: "全部",
    arenaFilterTrack1: "赛道 1",
    arenaFilterTrack2: "赛道 2",
    arenaRefresh: "刷新",
    arenaFaucetCdp: "CDP 水龙头 · Base Sepolia ETH ↗",
    arenaFaucetCircle: "Circle 水龙头 · Base Sepolia USDC ↗",
    arenaCodeLabel: "Builder Code（可选）",
    arenaCodePlaceholder: "bc_base402",
    arenaPreview: "在配置 SEPOLIA_ARENA_ADDRESS 之前，竞技场合约处于预览状态。",
    arenaDeployed: "竞技场合约 {address}",
    arenaProgressIdle: "检查地址之前无法显示进度。",
    arenaProgress: "{n} / 5 个任务 · {eth} ETH · {usdc} USDC",
    arenaNeedAddress: "请粘贴 0x 钱包地址或连接钱包",
    arenaChecking: "正在检查 Base Sepolia…",
    arenaDone: "已完成",
    arenaNotDone: "未完成",
    arenaCompleteQuest: "完成任务",
    arenaRunBatch: "执行批量",
    arenaRunSponsored: "执行赞助调用",
    arenaMintPass: "铸造通行证",
    arenaNeedTwoQuests: "请先完成 2 个任务",
    arenaBatchUnsupported: "此钱包不支持 EIP-5792 批量交易。请使用支持批量的 Base 钱包。",
    arenaBatchFallbackStep: "此钱包不支持 EIP-5792 批量交易。正在按顺序回退执行第 {step}/{total} 步…",
    arenaBatchFallbackPending: "顺序回退第 {step}/{total} 步已提交，正在等待确认…",
    arenaBatchFallbackSuccess: "批量任务已通过顺序回退完成。",
    arenaEoaSponsored: "当前账户是 EOA。任务 4 需要智能账户 / Paymaster，使 msg.sender 不等于 tx.origin。",
    arenaPreviewAction: "配置 Base Sepolia 竞技场合约后即可执行任务。",
    arenaTxPending: "交易已提交，正在等待确认…",
    arenaTxConfirmed: "交易已确认。",
    arenaRunChallenge: "运行挑战",
    arenaRunLite: "运行 Lite · $0.001",
    arenaRunDeep: "运行 Deep · $0.003",
    arenaClaimBossSbt: "领取 Boss SBT",
    arenaPayChallenge: "支付测试 USDC 并重试",
    arenaPaymentRequired: "402 需要付款 · Base Sepolia 上 {price} 测试 USDC",
    arenaChallengeOk: "挑战已完成。",
    arenaPreviewStatus: "预览 / 未部署",
    arenaWrongNetwork: "请切换到 Base Sepolia 后再发送该交易。",
    errArena: "无法加载 Sepolia 竞技场。",
    errArenaStatus: "无法读取竞技场进度。",
    errArenaAction: "无法完成该竞技场操作。",
  },
  ja: {
    title: "Base402 — Base Builder 帰属確認",
    description: "Base のウォレットまたは tx ハッシュを貼り付けて Base Build Season の帰属を確認します。",
    homeAria: "Base402 ホーム",
    langAria: "言語",
    themeToLight: "ライトテーマに切り替え",
    themeToDark: "ダークテーマに切り替え",
    askAi: "AIに質問",
    askAiAria: "AIに質問を開く",
    askAiKicker: "Base402",
    askAiTitle: "AIに質問",
    askAiClose: "閉じる",
    askAiGuide: "内蔵 Base402 ガイド",
    askAiLive: "無料ライブ AI",
    askAiChipLast: "直前の確認を説明",
    askAiChipViem: "開発者向けスニペット: ERC-8021 コード",
    askAiChipQuest: "Baseクエストの案内",
    askAiChipNextQuest: "次の Baseクエストを開始",
    askAiChipGuild: "Guildロールの案内",
    askAiThinking: "考え中…",
    askAiInput: "質問する",
    askAiPlaceholder: "確認結果、ERC-8021、Baseクエストについて質問",
    askAiSend: "送信",
    askAiCopy: "コピー",
    askAiCopied: "コピーしました",
    askAiShowCode: "コードを表示",
    askAiHideCode: "コードを隠す",
    askAiError: "AIに質問へ接続できませんでした。もう一度お試しください。",
    askAiPromptLast: "直前の確認を説明して",
    askAiPromptViem: "viem、wagmi、ethers 向けの ERC-8021 連携スニペットを見せて。",
    askAiPromptQuest: "Baseクエストの仕組みは？",
    askAiPromptNextQuest: "次の Baseクエストを完了して",
    askAiPromptGuild: "Guildロールの仕組みは？",
    askAiQuestConnect: "ウォレットを接続して開始",
    askAiQuestRun: "クエスト #{n} を完了 · {fee}",
    askAiQuestDone: "完了しました！",
    askAiQuestAllDone: "16 件の Baseクエストはすべて完了しています。",
    modesAria: "モード",
    networkAria: "ネットワーク",
    badge: "BASE BUILD シーズン · ERC-8021",
    headline: "Base Builder の帰属を確認。",
    subtitle: "Base のウォレットか tx ハッシュを貼り、Base Build Season を確認。",
    homeInputLabel: "ウォレットまたはトランザクションハッシュ",
    homePlaceholder: "Base ウォレット 0x… または tx ハッシュを貼り付け…",
    tabVerify: "Txを検証",
    tabWallet: "ウォレット確認",
    tabTagged: "タグ付きTx",
    checkerTitle: "ERC-8021 サフィックスチェッカー",
    walletCheckerTitle: "ウォレット帰属チェッカー",
    taggedCheckerTitle: "タグ付き取引",
    taggedCheckerBody:
      "ERC-8021 Builder Code サフィックス付きの任意の Base メインネット送金を送ります。確認前にウォレットで手数料を確認してください。",
    decodedResult: "デコード結果",
    passVerified: "合格 · 検証済み",
    failUnverified: "不合格 · 未検証",
    validSuffix: "有効な ERC-8021 サフィックス",
    invalidSuffix: "ERC-8021 サフィックスなし",
    schemaLabel: "スキーマ",
    lengthLabel: "長さ",
    attributionLabel: "帰属",
    attributionActive: "有効",
    attributionInactive: "無効",
    bytesUnit: "バイト",
    infoWhatBody: "Base メインネットと Sepolia 向けの即時 ERC-8021 ビルダー帰属検証ツールです。",
    infoWhyBody: "Base Build Season、分析、エコシステムグラント向けの検証可能なオンチェーン実績です。",
    infoTaggedBody:
      "ERC-8021 Builder Code サフィックス付きの任意の Base メインネット 0.0001 ETH 送金です（トークン承認なし、eth_sign なし）。",
    infoHowBody: "Tx を検証し、ウォレットをスキャンするか、タグ付き取引を送ります。",
    sendTaggedTx: "タグ付きTxを送信",
    errHome: "Base のウォレットアドレスかトランザクションハッシュを貼り付けてください。",
    tabGuild: "Guildロール",
    guildBtn: "Guildロール",
    guildAria: "Guildロールを開く",
    guildKicker: "Guild",
    guildTitle: "Guildロール",
    guildSubtitle: "Base メインネットの Guild 条件を確認し、ワンクリックでロール操作を完了します。",
    guildClose: "閉じる",
    guildAddressLabel: "ウォレットアドレス",
    guildAddressPlaceholder: "Base のウォレットアドレスを貼り付け",
    guildCheck: "確認",
    txLabel: "トランザクションハッシュ",
    txPlaceholder: "Base のトランザクションハッシュを貼り付け",
    walletLabel: "ウォレットアドレス",
    walletPlaceholder: "Base のウォレットアドレスを貼り付け",
    sepolia: "Sepolia",
    mainnet: "メインネット",
    verify: "検証",
    verifyTx: "Txを検証",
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
    timeJustNow: "たった今",
    timeMinutes: "{n}分前",
    timeHours: "{n}時間前",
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
    taggedFeeValue: "{fee} + Base ガス",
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
    copiedAddress: "コピー済み",
    disconnectWallet: "切断",
    connectKicker: "ウォレット",
    connectTitle: "ウォレット接続",
    connectClose: "閉じる",
    browserWallets: "ブラウザウォレット",
    walletConnect: "WalletConnect",
    walletConnectHint: "モバイルウォレットでQRコードをスキャン",
    walletConnectDisabled: "Project ID が設定されるまで WalletConnect は使えません。",
    noBrowserWallets: "ブラウザウォレットが見つかりません。MetaMask、Rabby、Coinbase Wallet など Base 対応ウォレットを入れてください。",
    browserWalletFallback: "ブラウザウォレット",
    connectingWallet: "接続中…",
    baseAccountSection: "Base Account",
    baseAccount: "Base Account（パスキー）",
    baseAccountHint: "ブラウザのパスキーでサインイン。拡張機能は不要です。",
    baseAccountConnecting: "Base Account を開いています…",
    errConnect: "そのウォレットに接続できませんでした。",
    txShow: "取引 ({n})",
    txHide: "取引を隠す",
    txAll: "すべて ({n})",
    txTaggedFilter: "タグあり ({k})",
    txUntagged: "タグなし",
    aboutBtn: "概要",
    aboutAria: "Base402とは？",
    aboutKicker: "Base402",
    aboutTitle: "これは何？",
    aboutClose: "閉じる",
    aboutGotIt: "了解",
    aboutWhatTitle: "Base402とは？",
    aboutWhatBody:
      "Base402 は Base メインネットと Sepolia 向けの即時 ERC-8021 ビルダー帰属検証ツールです。トランザクションやウォレットの calldata に Builder Code のサフィックスが付いているかを確認します。",
    aboutWhyTitle: "なぜ重要？",
    aboutWhyBody:
      "ERC-8021 Builder Code は実際のオンチェーン活動を背後のアプリと Builder に帰属させ、Base Build Season、エコシステム分析、リーダーボード、グラント向けにオンチェーンの影響を検証できるようにします。",
    aboutTaggedTitle: "タグ付き取引は何のため？",
    aboutTaggedBody:
      "タグ付き取引は、calldata に ERC-8021 Builder Code サフィックスを付けた、任意のシンプルな Base メインネット 0.0001 ETH 送金です。誰でも次のことができます。",
    aboutTaggedPointLive:
      "Base メインネット上で、検証可能な ERC-8021 タグ付き取引をすぐに作成できます。ウォレット確認でタグ付き取引が 0 件のときに試し、BaseScan と Tx検証ですぐに帰属を確認したい場合に便利です。",
    aboutTaggedPointSafe:
      "Base Build Season の実際のオンチェーン Builder 活動を、透明かつ安全に記録できます。標準の ETH 送金が1件だけで、シードフレーズ、トークン承認、隠れた権限はありません。",
    aboutHowTitle: "Base402 の使い方",
    aboutHowVerify: "Txを検証 — Base メインネットまたは Sepolia の tx ハッシュを貼り付けます。",
    aboutHowWallet: "ウォレット確認 — 直近最大100件の取引をスキャンし、一覧を確認します。",
    aboutHowTagged: "タグ付き取引 — 任意のタグ付き Base メインネット送金を送ります。",
    aboutHowConnect:
      "ウォレット接続 — ブラウザウォレットまたは WalletConnect の QR で接続し、自分のウォレットをスキャンするかタグ付き取引を送ります。",
    aboutHowGuild:
      "Guildロール — Base メインネットの Guild 条件を確認し、同意のうえで手数料取引または不活性コントラクトのデプロイを送れます。",
    aboutHowDocsQuests:
      "Baseクエスト — タグ付きメインネット取引で docs.base.org の 16 件のオンチェーンクエストを完了します。",
    guildOpen: "guild.xyz/base を開く ↗",
    guildClaim: "guild.xyz/base で受け取る ↗",
    guildDisconnected: "ウォレット未接続",
    guildConnected: "接続中 {address}",
    guildNeedWallet: "Base メインネットの状態を確認するにはウォレットを接続してください。",
    guildChecked: "確認済み {address}",
    guildActiveTitle: "Active on Base",
    guildActiveDesc: "過去30日以内に Base で少なくとも1件の取引を行います。",
    guildOnchainTitle: "Onchain",
    guildOnchainDesc: "少なくとも 0.001 ETH を保有し、Base で1件以上の取引を送ります。",
    guildBasedTitle: "Based: 10 / 50 / 100 / 1,000 tx と Explorer (12)",
    guildBasedDesc: "Based と Explorer のマイルストーンに向けて Base の送信取引数を増やします。",
    guildDeployTitle: "Contract Deployed: 1 / 5 / 10+",
    guildDeployDesc: "最小の不活性コントラクトをデプロイします。ETH 手数料は転送され、資金を引き出すことはできません。",
    guildHoldingTitle: "Holding: $1+ / $100+ / $1,000+",
    guildHoldingDesc: "Base 上で ETH または USDC を少なくとも $1、$100、$1,000 保有します。",
    guildBasenameTitle: "Based (Basename)",
    guildBasenameDesc: "Base で固有の Basename を取得します。",
    guildActionTx: "{fee} を送信",
    guildActionPlusTx: "+1 tx · {fee}",
    guildActionDeploy: "コントラクトをデプロイ · {fee}",
    guildProgress: "{n} / {next}",
    guildTxCount: "{n} txs",
    guildEthBal: "{n} ETH",
    guildUsdcBal: "{n} USDC",
    guildHoldingUsd: "~${n}",
    guildHasBasename: "Basename 保有",
    guildNoBasename: "Basename なし",
    guildBasenameLink: "base.org/names ↗",
    guildStatusReady: "達成",
    guildStatusOpen: "未達成",
    guildStatusUnknown: "確認",
    guildModalTxTitle: "Guildロール取引を送信",
    guildModalDeployTitle: "最小の不活性コントラクトをデプロイ",
    guildKindTx: "シンプルな ETH 送金",
    guildKindDeploy: "最小の不活性コントラクトデプロイ",
    guildPointDeploy:
      "デプロイは ETH 手数料を設定済みの受取アドレスへ転送し、1バイトの STOP コントラクトを残します。管理者機能はなく、ユーザー資金を引き出すこともできません。",
    guildSubmitTx: "取引を送信",
    guildSubmitDeploy: "コントラクトをデプロイ",
    guildDisabled: "アプリの設定が完了するまで Guildロール操作は使えません。",
    guildSent: "取引が確認されました。",
    errGuild: "その Guildロール操作を完了できませんでした。",
    errGuildStatus: "Guildロールの状態を読み込めませんでした。",
    docsQuestsBtn: "Baseクエスト",
    docsQuestsAria: "Baseクエストを開く",
    docsQuestsKicker: "Base Docs",
    docsQuestsTitle: "Baseクエスト",
    docsQuestsSubtitle: "docs.base.org の 16 件のオンチェーンクエストを完了します。",
    docsQuestsClose: "閉じる",
    docsQuestsAddressLabel: "ウォレットアドレス",
    docsQuestsAddressPlaceholder: "Base のウォレットアドレスを貼り付け",
    docsQuestsCheck: "確認",
    docsQuestsRefresh: "更新",
    docsQuestsProgress: "{n} / 16 完了",
    docsQuestsFilterAll: "すべて",
    docsQuestsFilterGetStarted: "はじめに",
    docsQuestsFilterBuild: "Base でビルド",
    docsQuestsFilterSdks: "SDK と API",
    docsQuestsFilterChain: "Base チェーン",
    docsQuestsFilterSpecs: "仕様",
    docsQuestsFilterUpgrades: "アップグレード",
    docsQuestsFilterEquities: "株式と x402",
    equitiesLive: "ライブカタログ · トークン化株式 {n} 件",
    docsQuestsNeedWallet: "進捗を確認するにはウォレットを接続するかアドレスを貼り付けてください。",
    docsQuestsConnected: "接続中 {address}",
    docsQuestsChecked: "確認済み {address}",
    docsQuestsRun: "実行 · {fee}",
    docsQuestsDone: "完了",
    docsQuestsReady: "準備完了",
    docsQuestsDocs: "docs.base.org ↗",
    docsQuestsLatency: "{n} ms で確認",
    docsQuestModalTxTitle: "Baseクエスト取引を送信",
    docsQuestModalDeployTitle: "最小の不活性コントラクトをデプロイ",
    docsQuestKindTx: "シンプルな ETH 送金",
    docsQuestKindDeploy: "最小の不活性コントラクトデプロイ",
    docsQuestSubmitTx: "取引を送信",
    docsQuestSubmitDeploy: "コントラクトをデプロイ",
    docsQuestDisabled: "アプリの設定が完了するまで Baseクエストは使えません。",
    docsQuestSent: "クエストが確認されました。",
    errDocsQuest: "その Baseクエストを完了できませんでした。",
    errDocsQuestsStatus: "Baseクエストを読み込めませんでした。",
    questGetStartedTxTitle: "最初のタグ付きメインネット取引",
    questGetStartedTxDesc: "はじめにドキュメントに沿って最初の Base メインネットのタグ付き取引を送ります。",
    questGetStartedVerifyTitle: "ビルダー帰属チェックイン",
    questGetStartedVerifyDesc: "ビルダー帰属のため Base メインネットのタグ付き取引でチェックインします。",
    questBuildDeployTitle: "不活性スマートコントラクトをデプロイ",
    questBuildDeployDesc: "ETH 手数料を転送し、1バイトの STOP ランタイムを残す最小の不活性コントラクトをデプロイします。",
    questBuildX402Title: "x402 とマイクロペイメントのピング",
    questBuildX402Desc: "x402 決済と Base のマイクロペイメント向けにタグ付きピングを送ります。",
    questBuildDefiB20Title: "DeFi と RWA（B20）の準備",
    questBuildDefiB20Desc: "DeFi 連携と B20 実資産の準備状況をチェックインします。",
    questSdkHandshakeTitle: "ウォレットハンドシェイク（EIP-6963 / WalletConnect）",
    questSdkHandshakeDesc: "EIP-6963 と WalletConnect のタグ付きウォレットハンドシェイクを記録します。",
    questSdkInspectTitle: "公開インスペクター証明",
    questSdkInspectDesc: "公開 Base402 インスペクターがデコードできるタグ付き取引を送ります。",
    questChainBlockTitle: "Base メインネットのブロックパルス",
    questChainBlockDesc: "タグ付き取引で現在の Base メインネットブロックを記録します。",
    questChainGasTitle: "低ガスコールデータのベンチマーク",
    questChainGasDesc: "Base メインネットでコンパクトなタグ付きコールデータのベンチマークを送ります。",
    questSpecErc8021Title: "ERC-8021 Schema 0 証明",
    questSpecErc8021Desc: "ERC-8021 Schema 0 サフィックスを付けてオンチェーンで証明します。",
    questSpecB20Title: "B20 標準チェックイン",
    questSpecB20Desc: "Base 上の B20 トークン標準をチェックインします。",
    questUpgradeDenimTitle: "Denim 200ms Flashblock 速度テスト",
    questUpgradeDenimDesc: "タグ付き取引を送り、Base の確認レイテンシを測定します。",
    questEquitiesCatalogTitle: "トークン化株式カタログ",
    questEquitiesCatalogDesc: "Base の公開トークン化米国株カタログを読んだあとチェックインします。",
    questEquitiesBalanceTitle: "オンチェーン株式の読み取り",
    questEquitiesBalanceDesc: "Base 上の Coinbase トークン化株式残高の読み取りでチェックインします。",
    questEquitiesAgentTitle: "x402 エージェント支払いピング",
    questEquitiesAgentDesc: "x402 エージェント経済とリクエスト単位の支払いフローでチェックインします。",
    questEquitiesNavTitle: "株式 NAV フィードのチェックイン",
    questEquitiesNavDesc: "Base 上のトークン化株式 NAV 参照データでチェックインします。",
    boardOpen: "リーダーボード",
    boardAria: "リーダーボードを開く",
    boardKicker: "公開進捗",
    boardTitle: "リーダーボード",
    boardSubtitle: "実際の Arena とクエスト完了だけを表示します。空なら空のままです。",
    boardClose: "閉じる",
    boardRefresh: "更新",
    boardHandleLabel: "X ハンドル",
    boardHandlePlaceholder: "@handle（任意）",
    boardLink: "連携",
    boardShare: "進捗を共有",
    boardEmpty: "まだ完了はありません。",
    boardFirst: "最初の掲載者になる",
    boardNeedWallet: "ハンドル連携や進捗共有にはウォレット接続が必要です。",
    boardLinked: "@{handle} を連携済み",
    boardScore: "Arena {arena} · クエスト {quests}",
    boardLinking: "ウォレットで署名を確認してください…",
    boardLinkOk: "ハンドルを連携しました。",
    boardShareCopied: "共有リンクをコピーしました。",
    errBoard: "リーダーボードを読み込めませんでした。",
    errBoardLink: "そのハンドルを連携できませんでした。",
    buildOpen: "Base402 でビルド",
    buildKicker: "開発者",
    buildTitle: "Base402 でビルド",
    buildSubtitle: "5 分で x402 エンドポイントや AI エージェントを接続します。",
    buildClose: "閉じる",
    buildStep1: "エージェントをこのアプリの無料 MCP エンドポイントに向けます。",
    buildStep2: "クエスト、Guild ロール、Arena 状態、リーダーボードを読み取ります。",
    buildStep3: "未署名トランザクションを用意し、ユーザーのウォレットで署名します。",
    buildMcpLabel: "MCP",
    buildNote: "ノンカストディアルのみ。Base402 は鍵を保持せず、ユーザー資金にも署名しません。",
    buildQuickstart: "5 分クイックスタートを開く ↗",
    arenaBtn: "Sepoliaアリーナ",
    arenaAria: "Sepoliaアリーナを開く",
    arenaKicker: "Base Sepolia · 84532",
    arenaTitle: "Sepoliaアリーナ",
    arenaFreeBadge: "無料テストネット活動",
    arenaSubtitle:
      "無料アクティビティ — Base Sepolia テストネットで動作し、フォーセットの無料テスト ETH と USDC を使います。実際の資金は不要です",
    arenaClose: "閉じる",
    arenaAddressLabel: "ウォレットアドレス",
    arenaAddressPlaceholder: "Base Sepolia のウォレットアドレスを貼り付け",
    arenaCheck: "確認",
    arenaTrack1: "トラック 1 — オンチェーン ERC-8021 クエスト",
    arenaTrack2: "トラック 2 — x402 v2 チャレンジ",
    arenaFilterAll: "すべて",
    arenaFilterTrack1: "トラック 1",
    arenaFilterTrack2: "トラック 2",
    arenaRefresh: "更新",
    arenaFaucetCdp: "CDP フォーセット · Base Sepolia ETH ↗",
    arenaFaucetCircle: "Circle フォーセット · Base Sepolia USDC ↗",
    arenaCodeLabel: "Builder Code（任意）",
    arenaCodePlaceholder: "bc_base402",
    arenaPreview: "SEPOLIA_ARENA_ADDRESS が設定されるまで、アリーナ契約はプレビューです。",
    arenaDeployed: "アリーナ契約 {address}",
    arenaProgressIdle: "アドレスを確認するまで進捗は表示されません。",
    arenaProgress: "{n} / 5 クエスト · {eth} ETH · {usdc} USDC",
    arenaNeedAddress: "0x のウォレットアドレスを貼り付けるか、ウォレットを接続してください",
    arenaChecking: "Base Sepolia を確認しています…",
    arenaDone: "完了",
    arenaNotDone: "未完了",
    arenaCompleteQuest: "クエストを完了",
    arenaRunBatch: "バッチを実行",
    arenaRunSponsored: "スポンサー呼び出しを実行",
    arenaMintPass: "パスをミント",
    arenaNeedTwoQuests: "先に 2 つのクエストを完了してください",
    arenaBatchUnsupported: "このウォレットは EIP-5792 バッチに対応していません。バッチ対応の Base ウォレットを使ってください。",
    arenaBatchFallbackStep:
      "このウォレットは EIP-5792 バッチに対応していません。順次フォールバック {step}/{total}…",
    arenaBatchFallbackPending: "順次フォールバック {step}/{total} を送信しました。確認を待っています…",
    arenaBatchFallbackSuccess: "バッチクエストを順次フォールバックで完了しました。",
    arenaEoaSponsored: "接続中のアカウントは EOA です。クエスト 4 では msg.sender が tx.origin と異なるよう、スマートアカウント / Paymaster が必要です。",
    arenaPreviewAction: "Base Sepolia のアリーナ契約が設定されるとクエスト操作が使えます。",
    arenaTxPending: "取引を送信しました。確認を待っています…",
    arenaTxConfirmed: "取引が確認されました。",
    arenaRunChallenge: "チャレンジを実行",
    arenaRunLite: "Lite 実行 · $0.001",
    arenaRunDeep: "Deep 実行 · $0.003",
    arenaClaimBossSbt: "Boss SBT を請求",
    arenaPayChallenge: "テスト USDC を支払って再試行",
    arenaPaymentRequired: "402 支払いが必要 · Base Sepolia のテスト USDC {price}",
    arenaChallengeOk: "チャレンジが完了しました。",
    arenaPreviewStatus: "プレビュー / 未デプロイ",
    arenaWrongNetwork: "この取引を送るには Base Sepolia へ切り替えてください。",
    errArena: "Sepoliaアリーナを読み込めませんでした。",
    errArenaStatus: "アリーナの進捗を読み取れませんでした。",
    errArenaAction: "そのアリーナ操作を完了できませんでした。",
  },
  ru: {
    title: "Base402 — атрибуция Base Builder",
    description: "Вставьте адрес кошелька или хеш Base, чтобы проверить атрибуцию Base Build Season.",
    homeAria: "главная Base402",
    langAria: "Язык",
    themeToLight: "Переключить на светлую тему",
    themeToDark: "Переключить на тёмную тему",
    askAi: "Спросить ИИ",
    askAiAria: "Открыть Спросить ИИ",
    askAiKicker: "Base402",
    askAiTitle: "Спросить ИИ",
    askAiClose: "Закрыть",
    askAiGuide: "Встроенный гид Base402",
    askAiLive: "Живой бесплатный ИИ",
    askAiChipLast: "Объяснить последнюю проверку",
    askAiChipViem: "Сниппет для разработчика: код ERC-8021",
    askAiChipQuest: "Гид по квесту Base",
    askAiChipNextQuest: "Начать следующий квест Base",
    askAiChipGuild: "Гид по ролям Guild",
    askAiThinking: "Думаю…",
    askAiInput: "Задать вопрос",
    askAiPlaceholder: "Спросите о проверке, ERC-8021 или квесте Base",
    askAiSend: "Отправить",
    askAiCopy: "Копировать",
    askAiCopied: "Скопировано",
    askAiShowCode: "Показать код",
    askAiHideCode: "Скрыть код",
    askAiError: "Не удалось связаться со Спросить ИИ. Попробуйте ещё раз.",
    askAiPromptLast: "Объясни мою последнюю проверку",
    askAiPromptViem: "Покажи сниппеты интеграции ERC-8021 для viem, wagmi и ethers.",
    askAiPromptQuest: "Как работает квест Base?",
    askAiPromptNextQuest: "Выполни следующий квест Base",
    askAiPromptGuild: "Как работают роли Guild?",
    askAiQuestConnect: "Подключить кошелёк, чтобы начать",
    askAiQuestRun: "Выполнить квест #{n} · {fee}",
    askAiQuestDone: "Выполнено!",
    askAiQuestAllDone: "Все 16 заданий квеста Base выполнены.",
    modesAria: "Режимы",
    networkAria: "Сеть",
    badge: "СЕЗОН BASE BUILD · ERC-8021",
    headline: "Проверьте атрибуцию Base Builder.",
    subtitle: "Вставьте кошелёк или хеш Base, чтобы проверить Base Build Season.",
    homeInputLabel: "Кошелёк или хеш транзакции",
    homePlaceholder: "Вставьте кошелёк Base 0x… или хеш tx…",
    tabVerify: "Проверить tx",
    tabWallet: "Проверить кошелёк",
    tabTagged: "Tx с тегом",
    checkerTitle: "Проверка суффикса ERC-8021",
    walletCheckerTitle: "Проверка атрибуции кошелька",
    taggedCheckerTitle: "Транзакция с тегом",
    taggedCheckerBody:
      "Отправьте необязательный перевод в Base Mainnet с суффиксом ERC-8021. Перед подтверждением проверьте комиссию в кошельке.",
    decodedResult: "Результат декодирования",
    passVerified: "Успех · Проверено",
    failUnverified: "Ошибка · Не проверено",
    validSuffix: "Действительный суффикс ERC-8021",
    invalidSuffix: "Суффикс ERC-8021 не найден",
    schemaLabel: "Схема",
    lengthLabel: "Длина",
    attributionLabel: "Атрибуция",
    attributionActive: "Активна",
    attributionInactive: "Неактивна",
    bytesUnit: "байт",
    infoWhatBody: "Мгновенная проверка атрибуции билдеров ERC-8021 для Base Mainnet и Sepolia.",
    infoWhyBody: "Проверяемый ончейн-вклад для Base Build Season, аналитики и грантов экосистемы.",
    infoTaggedBody:
      "Необязательный перевод 0.0001 ETH в Base Mainnet с суффиксом Builder Code ERC-8021 (без разрешений на токены и без eth_sign).",
    infoHowBody: "Проверьте tx, просканируйте кошелёк или отправьте транзакцию с тегом.",
    sendTaggedTx: "Отправить tx с тегом",
    errHome: "Вставьте адрес кошелька или хеш транзакции Base.",
    tabGuild: "Роли Guild",
    guildBtn: "Роли Guild",
    guildAria: "Открыть роли Guild",
    guildKicker: "Guild",
    guildTitle: "Роли Guild",
    guildSubtitle: "Проверьте требования Guild в Base Mainnet и выполните действия роли в один клик.",
    guildClose: "Закрыть",
    guildAddressLabel: "Адрес кошелька",
    guildAddressPlaceholder: "Вставьте адрес кошелька Base",
    guildCheck: "Проверить",
    txLabel: "Хеш транзакции",
    txPlaceholder: "Вставьте хеш транзакции Base",
    walletLabel: "Адрес кошелька",
    walletPlaceholder: "Вставьте адрес кошелька Base",
    sepolia: "Sepolia",
    mainnet: "Mainnet",
    verify: "Проверить",
    verifyTx: "Проверить tx",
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
    timeJustNow: "Только что",
    timeMinutes: "{n} мин назад",
    timeHours: "{n} ч назад",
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
    taggedFeeValue: "{fee} + газ Base",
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
    copiedAddress: "Скопировано",
    disconnectWallet: "Отключить",
    connectKicker: "Кошельки",
    connectTitle: "Подключить кошелёк",
    connectClose: "Закрыть",
    browserWallets: "Кошельки браузера",
    walletConnect: "WalletConnect",
    walletConnectHint: "Отсканируйте QR-код мобильным кошельком",
    walletConnectDisabled: "WalletConnect недоступен, пока не задан project ID.",
    noBrowserWallets: "Кошелёк браузера не найден. Установите MetaMask, Rabby, Coinbase Wallet или другой кошелёк Base.",
    browserWalletFallback: "Кошелёк браузера",
    connectingWallet: "Подключение…",
    baseAccountSection: "Base Account",
    baseAccount: "Base Account (Passkey)",
    baseAccountHint: "Войдите с passkey браузера. Расширение не нужно.",
    baseAccountConnecting: "Открываем Base Account…",
    errConnect: "Не удалось подключить этот кошелёк.",
    txShow: "Транзакции ({n})",
    txHide: "Скрыть транзакции",
    txAll: "Все ({n})",
    txTaggedFilter: "С тегом ({k})",
    txUntagged: "Без тега",
    aboutBtn: "Что это?",
    aboutAria: "Что такое Base402?",
    aboutKicker: "Base402",
    aboutTitle: "Что это?",
    aboutClose: "Закрыть",
    aboutGotIt: "Понятно",
    aboutWhatTitle: "Что такое Base402?",
    aboutWhatBody:
      "Base402 — мгновенная проверка атрибуции билдеров ERC-8021 для Base Mainnet и Sepolia. Она смотрит, есть ли у транзакции или кошелька суффикс Builder Code в calldata.",
    aboutWhyTitle: "Почему это важно?",
    aboutWhyBody:
      "Builder Code стандарта ERC-8021 привязывает реальную ончейн-активность к приложениям и билдерам, чтобы ончейн-влияние можно было проверить для Base Build Season, аналитики экосистемы, таблиц лидеров и грантов.",
    aboutTaggedTitle: "Зачем нужна транзакция с тегом?",
    aboutTaggedBody:
      "Транзакция с тегом — это необязательный простой перевод 0.0001 ETH в Base Mainnet с суффиксом Builder Code ERC-8021 в calldata. Она позволяет любому:",
    aboutTaggedPointLive:
      "Сразу создать живую проверяемую транзакцию ERC-8021 в Base Mainnet. Это полезно, если у кошелька сейчас 0 транзакций с тегом в «Проверить кошелёк» и нужно протестировать или сразу получить подтверждённую атрибуцию в BaseScan и «Проверить tx».",
    aboutTaggedPointSafe:
      "Прозрачно и безопасно зафиксировать реальную ончейн-активность билдера в Base Build Season — один обычный перевод ETH, без сид-фразы, без разрешений на токены и без скрытых прав.",
    aboutHowTitle: "Как пользоваться Base402",
    aboutHowVerify: "Проверить tx — вставьте любой хеш Base Mainnet или Sepolia.",
    aboutHowWallet: "Проверить кошелёк — просканируйте до 100 недавних транзакций и откройте полный список.",
    aboutHowTagged: "Транзакция с тегом — отправьте необязательный tagged-перевод в Base Mainnet.",
    aboutHowConnect:
      "Подключить кошелёк — подключитесь через кошелёк браузера или QR WalletConnect, чтобы просканировать свой кошелёк или отправить транзакцию с тегом.",
    aboutHowGuild:
      "Роли Guild — проверьте требования Guild в Base Mainnet и после согласия отправьте транзакцию с комиссией или разверните инертный контракт.",
    aboutHowDocsQuests:
      "Квест Base — выполните 16 ончейн-квестов на docs.base.org с tagged-транзакциями Mainnet.",
    guildOpen: "Открыть guild.xyz/base ↗",
    guildClaim: "Получить на guild.xyz/base ↗",
    guildDisconnected: "Кошелёк не подключён",
    guildConnected: "Подключён {address}",
    guildNeedWallet: "Подключите кошелёк, чтобы увидеть живой статус Base Mainnet.",
    guildChecked: "Проверен {address}",
    guildActiveTitle: "Active on Base",
    guildActiveDesc: "Сделайте хотя бы одну транзакцию в Base за последние 30 дней.",
    guildOnchainTitle: "Onchain",
    guildOnchainDesc: "Держите не меньше 0.001 ETH и отправьте хотя бы 1 транзакцию в Base.",
    guildBasedTitle: "Based: 10 / 50 / 100 / 1 000 tx и Explorer (12)",
    guildBasedDesc: "Увеличивайте число исходящих транзакций Base к рубежам Based и Explorer.",
    guildDeployTitle: "Contract Deployed: 1 / 5 / 10+",
    guildDeployDesc: "Разверните минимальный инертный контракт. Комиссия ETH пересылается, контракт не может забрать средства.",
    guildHoldingTitle: "Holding: $1+ / $100+ / $1,000+",
    guildHoldingDesc: "Держите не меньше $1, $100 или $1,000 в ETH или USDC в Base.",
    guildBasenameTitle: "Based (Basename)",
    guildBasenameDesc: "Получите уникальный Basename в Base.",
    guildActionTx: "Отправить {fee}",
    guildActionPlusTx: "+1 tx · {fee}",
    guildActionDeploy: "Развернуть контракт · {fee}",
    guildProgress: "{n} / {next}",
    guildTxCount: "{n} txs",
    guildEthBal: "{n} ETH",
    guildUsdcBal: "{n} USDC",
    guildHoldingUsd: "~${n}",
    guildHasBasename: "Basename есть",
    guildNoBasename: "Нет Basename",
    guildBasenameLink: "base.org/names ↗",
    guildStatusReady: "Готово",
    guildStatusOpen: "Открыто",
    guildStatusUnknown: "Проверка",
    guildModalTxTitle: "Отправить транзакцию роли Guild",
    guildModalDeployTitle: "Развернуть минимальный инертный контракт",
    guildKindTx: "Простой перевод ETH",
    guildKindDeploy: "Деплой минимального инертного контракта",
    guildPointDeploy:
      "Деплой пересылает комиссию ETH на настроенный адрес получения и оставляет 1-байтовый STOP-контракт. У него нет админ-функций, и он не может забрать средства пользователя.",
    guildSubmitTx: "Отправить транзакцию",
    guildSubmitDeploy: "Развернуть контракт",
    guildDisabled: "Действия ролей Guild недоступны, пока приложение не настроено.",
    guildSent: "Транзакция подтверждена.",
    errGuild: "Не удалось выполнить это действие роли Guild.",
    errGuildStatus: "Не удалось загрузить статус ролей Guild.",
    docsQuestsBtn: "Квест Base",
    docsQuestsAria: "Открыть квест Base",
    docsQuestsKicker: "Документация Base",
    docsQuestsTitle: "Квест Base",
    docsQuestsSubtitle: "Выполните 16 ончейн-квестов на docs.base.org.",
    docsQuestsClose: "Закрыть",
    docsQuestsAddressLabel: "Адрес кошелька",
    docsQuestsAddressPlaceholder: "Вставьте адрес кошелька Base",
    docsQuestsCheck: "Проверить",
    docsQuestsRefresh: "Обновить",
    docsQuestsProgress: "{n} / 16 выполнено",
    docsQuestsFilterAll: "Все",
    docsQuestsFilterGetStarted: "Начало работы",
    docsQuestsFilterBuild: "Сборка на Base",
    docsQuestsFilterSdks: "SDK и API",
    docsQuestsFilterChain: "Сеть Base",
    docsQuestsFilterSpecs: "Спецификации",
    docsQuestsFilterUpgrades: "Обновления",
    docsQuestsFilterEquities: "Акции и x402",
    equitiesLive: "Живой каталог · {n} токенизированных акций",
    docsQuestsNeedWallet: "Подключите кошелёк или вставьте адрес, чтобы отслеживать прогресс.",
    docsQuestsConnected: "Подключён {address}",
    docsQuestsChecked: "Проверен {address}",
    docsQuestsRun: "Запуск · {fee}",
    docsQuestsDone: "Готово",
    docsQuestsReady: "Можно начать",
    docsQuestsDocs: "docs.base.org ↗",
    docsQuestsLatency: "Подтверждено за {n} мс",
    docsQuestModalTxTitle: "Отправить транзакцию квеста Base",
    docsQuestModalDeployTitle: "Развернуть минимальный инертный контракт",
    docsQuestKindTx: "Простой перевод ETH",
    docsQuestKindDeploy: "Деплой минимального инертного контракта",
    docsQuestSubmitTx: "Отправить транзакцию",
    docsQuestSubmitDeploy: "Развернуть контракт",
    docsQuestDisabled: "Квест Base недоступен, пока приложение не настроено.",
    docsQuestSent: "Квест подтверждён.",
    errDocsQuest: "Не удалось выполнить этот квест Base.",
    errDocsQuestsStatus: "Не удалось загрузить квест Base.",
    questGetStartedTxTitle: "Первая tagged-транзакция в Mainnet",
    questGetStartedTxDesc: "Отправьте первую tagged-транзакцию Base Mainnet по разделу «Начало работы».",
    questGetStartedVerifyTitle: "Чекин атрибуции билдера",
    questGetStartedVerifyDesc: "Отметьтесь tagged-транзакцией Base Mainnet для атрибуции билдера.",
    questBuildDeployTitle: "Развернуть инертный смарт-контракт",
    questBuildDeployDesc: "Разверните минимальный инертный контракт, который пересылает комиссию ETH и оставляет 1-байтовый STOP.",
    questBuildX402Title: "Пинг x402 и микроплатежей",
    questBuildX402Desc: "Отправьте tagged-пинг для платежей x402 и микроплатежей Base.",
    questBuildDefiB20Title: "Готовность DeFi и RWA (B20)",
    questBuildDefiB20Desc: "Отметьтесь по интеграциям DeFi и готовности реальных активов B20.",
    questSdkHandshakeTitle: "Рукопожатие кошелька (EIP-6963 / WalletConnect)",
    questSdkHandshakeDesc: "Запишите tagged-чекин рукопожатия кошелька для EIP-6963 и WalletConnect.",
    questSdkInspectTitle: "Доказательство публичного инспектора",
    questSdkInspectDesc: "Отправьте tagged-транзакцию, которую может декодировать публичный инспектор Base402.",
    questChainBlockTitle: "Пульс блока Base Mainnet",
    questChainBlockDesc: "Зафиксируйте текущий блок Base Mainnet tagged-транзакцией.",
    questChainGasTitle: "Бенчмарк calldata с низким газом",
    questChainGasDesc: "Отправьте компактный tagged-бенчмарк calldata в Base Mainnet.",
    questSpecErc8021Title: "Доказательство ERC-8021 Schema 0",
    questSpecErc8021Desc: "Добавьте суффикс ERC-8021 Schema 0 и подтвердите его ончейн.",
    questSpecB20Title: "Чекин стандарта B20",
    questSpecB20Desc: "Отметьтесь по стандарту токена B20 в Base.",
    questUpgradeDenimTitle: "Тест скорости Denim 200 мс Flashblock",
    questUpgradeDenimDesc: "Отправьте tagged-транзакцию и измерьте задержку подтверждения Base.",
    questEquitiesCatalogTitle: "Каталог токенизированных акций",
    questEquitiesCatalogDesc: "Отметьтесь после чтения публичного каталога токенизированных акций США на Base.",
    questEquitiesBalanceTitle: "Ончейн-чтение акции",
    questEquitiesBalanceDesc: "Отметьтесь за чтение баланса токенизированной акции Coinbase на Base.",
    questEquitiesAgentTitle: "Пинг агентного платежа x402",
    questEquitiesAgentDesc: "Отметьтесь за экономику агентов x402 и оплату за запрос.",
    questEquitiesNavTitle: "Чекин NAV-фида акций",
    questEquitiesNavDesc: "Отметьтесь за справочные NAV-данные токенизированных акций на Base.",
    boardOpen: "Таблица лидеров",
    boardAria: "Открыть таблицу лидеров",
    boardKicker: "Публичный прогресс",
    boardTitle: "Таблица лидеров",
    boardSubtitle: "Только реальные завершения Arena и квестов. Пустая таблица остаётся пустой.",
    boardClose: "Закрыть",
    boardRefresh: "Обновить",
    boardHandleLabel: "Ник в X",
    boardHandlePlaceholder: "@ник (необязательно)",
    boardLink: "Привязать",
    boardShare: "Поделиться прогрессом",
    boardEmpty: "Пока нет завершений.",
    boardFirst: "Станьте первым в таблице",
    boardNeedWallet: "Подключите кошелёк, чтобы привязать ник или поделиться прогрессом.",
    boardLinked: "Привязан @{handle}",
    boardScore: "{arena} Arena · {quests} квестов",
    boardLinking: "Подтвердите подпись в кошельке…",
    boardLinkOk: "Ник привязан.",
    boardShareCopied: "Ссылка скопирована.",
    errBoard: "Не удалось загрузить таблицу лидеров.",
    errBoardLink: "Не удалось привязать этот ник.",
    buildOpen: "Собрать на Base402",
    buildKicker: "Разработчикам",
    buildTitle: "Собрать на Base402",
    buildSubtitle: "Подключите x402-эндпоинт или ИИ-агента за пять минут.",
    buildClose: "Закрыть",
    buildStep1: "Направьте агента на бесплатный MCP-эндпоинт этого приложения.",
    buildStep2: "Читайте квесты, роли Guild, статус Arena и таблицу лидеров.",
    buildStep3: "Готовьте неподписанные транзакции и подписывайте их в кошельке пользователя.",
    buildMcpLabel: "MCP",
    buildNote: "Только без кастодиана. Base402 не хранит ключи и не подписывает средства пользователя.",
    buildQuickstart: "Открыть 5-минутный quickstart ↗",
    arenaBtn: "Арена Sepolia",
    arenaAria: "Открыть арену Sepolia",
    arenaKicker: "Base Sepolia · 84532",
    arenaTitle: "Арена Sepolia",
    arenaFreeBadge: "Бесплатная активность",
    arenaSubtitle:
      "Бесплатная активность — работает в тестнете Base Sepolia на бесплатных тестовых ETH и USDC из кранов, реальные средства не нужны",
    arenaClose: "Закрыть",
    arenaAddressLabel: "Адрес кошелька",
    arenaAddressPlaceholder: "Вставьте адрес кошелька Base Sepolia",
    arenaCheck: "Проверить",
    arenaTrack1: "Трек 1 — ончейн-квесты ERC-8021",
    arenaTrack2: "Трек 2 — испытания x402 v2",
    arenaFilterAll: "Все",
    arenaFilterTrack1: "Трек 1",
    arenaFilterTrack2: "Трек 2",
    arenaRefresh: "Обновить",
    arenaFaucetCdp: "Кран CDP · ETH Base Sepolia ↗",
    arenaFaucetCircle: "Кран Circle · USDC Base Sepolia ↗",
    arenaCodeLabel: "Builder Code (необязательно)",
    arenaCodePlaceholder: "bc_base402",
    arenaPreview: "Контракт арены в режиме предпросмотра, пока не задан SEPOLIA_ARENA_ADDRESS.",
    arenaDeployed: "Контракт арены {address}",
    arenaProgressIdle: "Прогресс появится после проверки адреса.",
    arenaProgress: "{n} / 5 квестов · {eth} ETH · {usdc} USDC",
    arenaNeedAddress: "Вставьте адрес 0x или подключите кошелёк",
    arenaChecking: "Проверяем Base Sepolia…",
    arenaDone: "Готово",
    arenaNotDone: "Не выполнено",
    arenaCompleteQuest: "Выполнить квест",
    arenaRunBatch: "Запустить пакет",
    arenaRunSponsored: "Выполнить спонсируемый вызов",
    arenaMintPass: "Выпустить пропуск",
    arenaNeedTwoQuests: "Сначала выполните 2 квеста",
    arenaBatchUnsupported: "Этот кошелёк не поддерживает пакеты EIP-5792. Используйте кошелёк Base с поддержкой пакетов.",
    arenaBatchFallbackStep:
      "Этот кошелёк не поддерживает пакеты EIP-5792. Последовательный запасной шаг {step}/{total}…",
    arenaBatchFallbackPending: "Последовательный шаг {step}/{total} отправлен. Ждём подтверждения…",
    arenaBatchFallbackSuccess: "Пакетный квест выполнен через последовательный запасной путь.",
    arenaEoaSponsored: "Подключённый аккаунт — EOA. Для квеста 4 нужен Smart Account / Paymaster, чтобы msg.sender не совпадал с tx.origin.",
    arenaPreviewAction: "Действия квестов откроются после настройки контракта арены в Base Sepolia.",
    arenaTxPending: "Транзакция отправлена. Ждём подтверждения…",
    arenaTxConfirmed: "Транзакция подтверждена.",
    arenaRunChallenge: "Запустить испытание",
    arenaRunLite: "Запустить Lite · $0.001",
    arenaRunDeep: "Запустить Deep · $0.003",
    arenaClaimBossSbt: "Забрать Boss SBT",
    arenaPayChallenge: "Оплатить тестовый USDC и повторить",
    arenaPaymentRequired: "402 Требуется оплата · {price} тестового USDC в Base Sepolia",
    arenaChallengeOk: "Испытание выполнено.",
    arenaPreviewStatus: "предпросмотр / не развёрнут",
    arenaWrongNetwork: "Переключитесь на Base Sepolia, чтобы отправить эту транзакцию.",
    errArena: "Не удалось загрузить арену Sepolia.",
    errArenaStatus: "Не удалось прочитать прогресс арены.",
    errArenaAction: "Не удалось выполнить это действие арены.",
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
  revealSurface(node);
}

function readStoredTheme() {
  return "light";
}

function persistTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore quota / private mode */
  }
}

let currentTheme = readStoredTheme();

function applyTheme(theme) {
  currentTheme = theme === "dark" ? "dark" : "light";
  const root = document.documentElement;
  const snapThemeColors = !prefersReducedMotion();
  if (snapThemeColors) root.classList.add("theme-switching");
  root.setAttribute("data-theme", currentTheme);
  if (snapThemeColors) {
    void root.offsetWidth;
    requestAnimationFrame(() => {
      root.classList.remove("theme-switching");
    });
  }
  document.documentElement.style.colorScheme = currentTheme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", currentTheme === "light" ? "#EEF0F4" : "#06080E");
  const button = $("theme-btn");
  if (button) {
    const nextKey = currentTheme === "light" ? "themeToDark" : "themeToLight";
    button.setAttribute("aria-label", t(nextKey));
    button.setAttribute("aria-pressed", String(currentTheme === "light"));
    button.setAttribute("data-i18n-aria", nextKey);
  }
  persistTheme(currentTheme);
  window.dispatchEvent(new Event("base402-theme"));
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
let currentView = "home";
let currentMode = "verify";
let lastHomeError = "";
let verifyBusy = false;
let walletBusy = false;
let taggedBusy = false;
let guildBusy = false;
let questBusy = false;
let lastVerify = null;
let lastWallet = null;
let lastVerifyError = "";
let lastWalletError = "";
let lastTaggedErrorKey = "";
let lastGuildErrorKey = "";
let lastQuestErrorKey = "";
let lastConnectErrorKey = "";
let taggedConfig = { enabled: false };
let guildConfig = { enabled: false };
const QUEST_TOTAL = 16;
let docsQuestsConfig = { enabled: false, quests: [], completedCount: 0, total: QUEST_TOTAL };
let boardConfig = { rows: [], total: 0, deployed: false };
let lastBoardErrorKey = "";
let equitiesLiveCount = null;
let arenaConfig = { contract: { status: "not_deployed" }, tracks: { track1: { quests: [] }, track2: { challenges: [] } } };
let arenaStatus = null;
let arenaActions = null;
let arenaBusy = false;
let arenaTxStatus = null;
let arenaTrackFilter = "all";
const arenaChallengeState = {};
let taggedStatus = null;
let guildStatus = null;
let docsQuestsStatus = null;
let guildActionKind = "tx";
let guildClaimHot = false;
let txModalOwner = "guild";
let activeQuestId = "";
let docsQuestsFilter = "all";
let docsQuestsSpy = "all";
let docsQuestsSpyLock = false;
let docsQuestsSpyTimer = 0;
let docsQuestsSpyRaf = 0;
const QUEST_SECTIONS = [
  { id: "get-started", label: "docsQuestsFilterGetStarted" },
  { id: "build-on-base", label: "docsQuestsFilterBuild" },
  { id: "sdks", label: "docsQuestsFilterSdks" },
  { id: "base-chain", label: "docsQuestsFilterChain" },
  { id: "specifications", label: "docsQuestsFilterSpecs" },
  { id: "upgrades", label: "docsQuestsFilterUpgrades" },
  { id: "equities-x402", label: "docsQuestsFilterEquities" },
];
let docsQuestLatencyMs = null;
const ERC8021_MARKER = "80218021802180218021802180218021";
let walletConnectProjectId = null;
let discoveredProviders = [];
let injectedFallback = null;
let activeProvider = null;
let activeAddress = "";
let activeKind = "";
let walletConnectProvider = null;
let walletMenuOpen = false;
let walletTxOpen = false;
let walletTxFilter = "all";
let copyResetTimer = 0;
let connectWaiters = [];
let providerDiscoveryReady = false;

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

function formatRelative(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const delta = Date.now() - date.getTime();
  const minutes = Math.round(delta / 60000);
  if (Math.abs(minutes) < 1) return t("timeJustNow");
  if (Math.abs(minutes) < 60) return t("timeMinutes").replace("{n}", String(Math.abs(minutes)));
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 48) return t("timeHours").replace("{n}", String(Math.abs(hours)));
  return formatTime(iso);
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
  document.querySelectorAll("[data-i18n-title]").forEach((node) => {
    node.setAttribute("title", t(node.getAttribute("data-i18n-title")));
  });

  const meta = LANG_META[currentLang] || LANG_META.en;
  setText("lang-flag", meta.flag);
  setText("lang-name", meta.code);
  if (activeInfoCard) renderInfoDetail(activeInfoCard);

  document.querySelectorAll(".lang-option").forEach((button) => {
    const active = button.dataset.lang === currentLang;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  });
  applyTheme(currentTheme);
}

function suffixLengthBytes(report) {
  if (report?.codesLength != null && Number.isFinite(Number(report.codesLength))) {
    return Number(report.codesLength) + 18;
  }
  if (report?.calldataBytes != null && Number.isFinite(Number(report.calldataBytes))) {
    return Number(report.calldataBytes);
  }
  return null;
}

function renderVerifyCard() {
  if (!lastVerify) return;
  const attributed = Boolean(lastVerify.attributed);
  const card = $("verify-card");
  card.classList.toggle("is-pass", attributed);
  card.classList.toggle("is-fail", !attributed);
  setText("card-kicker", attributed ? t("passVerified") : t("failUnverified"));
  setText("card-title", t("decodedResult"));
  setText("card-network", networkName(lastVerify.network));
  setText("card-result", attributed ? t("validSuffix") : t("invalidSuffix"));
  setText("card-time", formatRelative(lastVerify.timestamp));
  const schema = lastVerify.schemaId == null ? "—" : String(lastVerify.schemaId);
  const length = suffixLengthBytes(lastVerify);
  const lengthLabel = length == null ? "—" : `${length} ${t("bytesUnit")}`;
  const attribution = attributed ? t("attributionActive") : t("attributionInactive");
  setText(
    "card-breakdown",
    `${t("schemaLabel")}: ${schema} · ${t("lengthLabel")}: ${lengthLabel} · ${t("attributionLabel")}: ${attribution}`,
  );
  const icon = card.querySelector(".card-status-icon");
  if (icon) {
    icon.innerHTML = attributed
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>';
  }
  $("card-link").href = lastVerify.basescanUrl || "#";
  card.hidden = false;
  revealSurface(card);
}

function shortenHex(value) {
  const raw = String(value || "");
  if (raw.length < 12) return raw || "—";
  return `${raw.slice(0, 6)}…${raw.slice(-4)}`;
}

function walletTransactions() {
  return Array.isArray(lastWallet?.transactions) ? lastWallet.transactions : [];
}

function renderWalletTransactions() {
  const txs = walletTransactions();
  const toggle = $("wallet-tx-toggle");
  const panel = $("wallet-tx-panel");
  const list = $("wallet-tx-list");
  if (!toggle || !panel || !list) return;

  if (!lastWallet || txs.length === 0) {
    toggle.hidden = true;
    panel.hidden = true;
    walletTxOpen = false;
    list.replaceChildren();
    return;
  }

  const taggedCount = txs.filter((tx) => tx.attributed).length;
  toggle.hidden = false;
  toggle.classList.toggle("is-open", walletTxOpen);
  toggle.textContent = walletTxOpen ? t("txHide") : t("txShow").replace("{n}", String(txs.length));
  $("wallet-tx-all").textContent = t("txAll").replace("{n}", String(txs.length));
  $("wallet-tx-tagged").textContent = t("txTaggedFilter").replace("{k}", String(taggedCount));
  $("wallet-tx-all").classList.toggle("is-active", walletTxFilter !== "tagged");
  $("wallet-tx-tagged").classList.toggle("is-active", walletTxFilter === "tagged");
  panel.hidden = !walletTxOpen;
  if (walletTxOpen) revealSurface(panel);

  const visible = walletTxFilter === "tagged" ? txs.filter((tx) => tx.attributed) : txs;
  list.replaceChildren();
  for (const tx of visible) {
    const row = document.createElement("div");
    row.className = "tx-row";

    const badge = document.createElement("span");
    badge.className = `tx-badge ${tx.attributed ? "is-tagged" : "is-untagged"}`;
    badge.textContent = tx.attributed ? t("tagged") : t("txUntagged");

    const link = document.createElement("a");
    link.className = "tx-hash";
    link.href = tx.basescanUrl || "#";
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = shortenHex(tx.hash);

    const time = document.createElement("span");
    time.className = "tx-time";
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
  setText("wallet-kicker", attributed ? t("passVerified") : t("failUnverified"));
  setText("wallet-title", empty ? t("noTxs") : attributed ? t("tagged") : t("notTagged"));
  setText("wallet-network", networkName(lastWallet.network));
  setText("wallet-tagged", `${lastWallet.taggedCount} / ${lastWallet.checkedCount}`);
  setText("wallet-activity", formatTime(lastWallet.latestTaggedAt || lastWallet.latestActivityAt));
  const walletIcon = card.querySelector(".card-status-icon");
  if (walletIcon) {
    walletIcon.innerHTML = attributed
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>';
  }
  $("wallet-link").href = lastWallet.explorerUrl || "#";
  card.hidden = false;
  revealSurface(card);
  renderWalletTransactions();
}

function formatFeeWithUsd(feeEth, feeUsd) {
  const eth = String(feeEth || "").trim() || "0";
  return feeUsd ? `${eth} ETH (${feeUsd})` : `${eth} ETH`;
}

function liveFeeUsd(feeEth, feeUsd, ethUsdPrice) {
  if (feeUsd) return feeUsd;
  const eth = Number(feeEth);
  if (typeof ethUsdPrice !== "number" || !Number.isFinite(ethUsdPrice) || !Number.isFinite(eth) || eth <= 0) {
    return null;
  }
  const usd = eth * ethUsdPrice;
  if (usd >= 0.01) return `~$${usd.toFixed(2)}`;
  if (usd >= 0.0001) return `~$${usd.toFixed(4)}`;
  return `~$${usd.toFixed(6)}`;
}

function taggedFeeSummary() {
  const fee = taggedConfig?.feeEth || "0.0001";
  return formatFeeWithUsd(fee, liveFeeUsd(fee, taggedConfig?.feeUsd, taggedConfig?.ethUsdPrice));
}

function feeLabel() {
  return t("taggedFeeValue").replace("{fee}", taggedFeeSummary());
}

function renderTaggedFeeButtons() {
  const label = `${t("sendTaggedTx")} · ${taggedFeeSummary()}`;
  document.querySelectorAll(".tagged-fee-btn").forEach((button) => {
    button.textContent = label;
  });
}

function guildTxFeeLabel() {
  return formatFeeWithUsd(guildConfig?.txFeeEth || "0.0001", guildConfig?.txFeeUsd);
}

function guildDeployFeeLabel() {
  return formatFeeWithUsd(guildConfig?.deployFeeEth || "0.001", guildConfig?.deployFeeUsd);
}

function renderStatusLine(id, status) {
  const node = $(id);
  if (!node) return;
  if (!status) {
    node.hidden = true;
    node.textContent = "";
    return;
  }
  node.hidden = false;
  node.replaceChildren();
  node.append(document.createTextNode(`${t(status.key)} `));
  if (status.href) {
    const link = document.createElement("a");
    link.href = status.href;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = t("basescan");
    node.append(link);
  }
}

function renderTaggedStatus() {
  renderStatusLine("tagged-status", taggedStatus);
}

function renderGuildStatus() {
  renderStatusLine("guild-status", guildStatus);
}

function renderDocsQuestsStatus() {
  const node = $("docs-quests-status");
  if (!node) return;
  if (!docsQuestsStatus) {
    node.hidden = true;
    node.textContent = "";
    return;
  }
  node.hidden = false;
  node.replaceChildren();
  const label =
    docsQuestsStatus.key === "docsQuestsLatency"
      ? t("docsQuestsLatency").replace("{n}", String(docsQuestLatencyMs ?? "—"))
      : t(docsQuestsStatus.key);
  node.append(document.createTextNode(`${label} `));
  if (docsQuestsStatus.href) {
    const link = document.createElement("a");
    link.href = docsQuestsStatus.href;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = t("basescan");
    node.append(link);
  }
}

function docsQuestFeeLabel() {
  const fee = docsQuestsConfig?.feeEth || "0.0001";
  return formatFeeWithUsd(fee, liveFeeUsd(fee, docsQuestsConfig?.feeUsd, docsQuestsConfig?.ethUsdPrice));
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
  if ($("home-verify-btn")) {
    $("home-verify-btn").textContent = verifyBusy || walletBusy ? t("checking") : t("verify");
  }
  $("verify-btn").textContent = verifyBusy ? t("checking") : t("verifyTx");
  $("wallet-btn").textContent = walletBusy ? t("checking") : t("checkWallet");
  renderTaggedFeeButtons();
  if (lastHomeError) showError("home-error", t(lastHomeError));
  if ($("guild-check-btn") && !$("guild-check-btn").disabled) {
    $("guild-check-btn").textContent = t("guildCheck");
  }
  if ($("docs-quests-check-btn") && !$("docs-quests-check-btn").disabled) {
    $("docs-quests-check-btn").textContent = t("docsQuestsCheck");
  }
  if ($("arena-check-btn") && !$("arena-check-btn").disabled) {
    $("arena-check-btn").textContent = t("arenaCheck");
  }
  if (lastVerifyError) showError("verify-error", translateError(lastVerifyError, "errVerify"));
  if (lastWalletError) showError("wallet-error", translateError(lastWalletError, "errWallet"));
  renderVerifyCard();
  renderWalletCard();
  renderTaggedModal();
  renderGuildPanel();
  renderDocsQuestsPanel();
  renderArenaPanel();
  renderBoardPanel();
  renderTxModal();
  renderWalletButton();
  renderConnectModal();
  renderAskAiChrome();
}

function setLang(lang) {
  currentLang = LANGS.includes(lang) ? lang : "en";
  persistLang(currentLang);
  askAiLang = currentLang;
  applyI18n();
}

function setLangMenuOpen(open) {
  const menu = $("lang-menu");
  const trigger = $("lang-trigger");
  const wrap = $("lang-switch");
  setOverlayOpen(menu, open);
  wrap.classList.toggle("is-open", open);
  trigger.setAttribute("aria-expanded", String(open));
}

$("theme-btn")?.addEventListener("click", () => {
  applyTheme(currentTheme === "light" ? "dark" : "light");
});

$("lang-trigger").addEventListener("click", (event) => {
  event.stopPropagation();
  setWalletMenuOpen(false);
  setLangMenuOpen(!overlayIsOpen($("lang-menu")));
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
  if (event.key !== "Escape") return;
  setLangMenuOpen(false);
  setWalletMenuOpen(false);
  if (overlayIsOpen($("connect-modal"))) {
    closeConnectModal();
    return;
  }
  if (overlayIsOpen($("tx-modal"))) {
    closeTxModal();
    return;
  }
  if (overlayIsOpen($("tagged-modal"))) {
    closeTaggedModal();
    return;
  }
  if (overlayIsOpen($("guild-modal"))) {
    closeGuildRolesModal();
    return;
  }
  if (overlayIsOpen($("docs-quests-modal"))) {
    closeDocsQuestsModal();
    return;
  }
  if (overlayIsOpen($("board-modal"))) {
    closeBoardModal();
    return;
  }
  if (overlayIsOpen($("build-modal"))) {
    closeBuildModal();
    return;
  }
  if (overlayIsOpen($("arena-modal"))) {
    closeArenaModal();
    return;
  }
  if (activeInfoCard) closeInfoDetail();
  if (overlayIsOpen($("ask-ai-drawer"))) setAskAiOpen(false);
});

let askAiBusy = false;
let askAiMode = "guide";
let askAiLang = "";
let askAiQuestWatch = false;
let askAiPendingQuestId = "";

function nextOpenQuest() {
  const quests = Array.isArray(docsQuestsConfig?.quests) ? docsQuestsConfig.quests : [];
  return quests.find((quest) => !quest.completed) || null;
}

function questAssistantState() {
  const quests = Array.isArray(docsQuestsConfig?.quests) ? docsQuestsConfig.quests : [];
  const completed = quests.filter((quest) => quest.completed);
  const next = nextOpenQuest();
  const nextIndex = next ? quests.findIndex((quest) => quest.id === next.id) + 1 : QUEST_TOTAL;
  const copy = next ? QUEST_COPY[next.id] || {} : {};
  return {
    completedCount: Number(docsQuestsConfig?.completedCount) || completed.length,
    total: QUEST_TOTAL,
    completedIds: completed.map((quest) => quest.id),
    nextQuestId: next?.id || null,
    nextQuestTitle: next ? (copy.title ? t(copy.title) : next.title) : "",
    nextQuestDocs: next?.docsUrl || "https://docs.base.org",
    nextQuestNumber: next ? nextIndex : QUEST_TOTAL,
    feeEth: docsQuestsConfig?.feeEth || "0.0001",
    feeUsd: liveFeeUsd(
      docsQuestsConfig?.feeEth || "0.0001",
      docsQuestsConfig?.feeUsd,
      docsQuestsConfig?.ethUsdPrice,
    ),
    connected: ADDRESS_PATTERN.test(activeAddress),
    enabled: Boolean(docsQuestsConfig?.enabled),
  };
}

function assistantContext() {
  const context = { quests: questAssistantState() };
  if (lastVerify) {
    context.kind = "verify";
    context.attributed = Boolean(lastVerify.attributed);
    context.network = lastVerify.network;
    context.result = lastVerify.status || "";
    context.schemaId = lastVerify.schemaId;
  } else if (lastWallet) {
    context.kind = "wallet";
    context.attributed = Boolean(lastWallet.hasTagged);
    context.network = lastWallet.network;
    context.taggedCount = lastWallet.taggedCount;
    context.checkedCount = lastWallet.checkedCount;
  }
  return context;
}

function renderAskAiChrome() {
  const mode = $("ask-ai-mode");
  if (mode) mode.textContent = askAiMode === "live" ? t("askAiLive") : t("askAiGuide");
}

function setAskAiOpen(open) {
  const drawer = $("ask-ai-drawer");
  const button = $("ask-ai-btn");
  if (!drawer || !button) return;
  setOverlayOpen(drawer, open);
  button.setAttribute("aria-expanded", String(open));
  if (open) {
    loadDocsQuests();
    $("ask-ai-input")?.focus();
  }
}

function localQuestAction() {
  const state = questAssistantState();
  if (!state.nextQuestId || state.completedCount >= 12) return { type: "quests-complete" };
  return {
    type: state.connected ? "complete-quest" : "connect-wallet",
    questId: state.nextQuestId,
    questNumber: state.nextQuestNumber,
  };
}

function appendAskAiQuestAction(bubble, action) {
  if (!bubble || !action) return;
  if (action.type === "quests-complete") {
    const done = document.createElement("p");
    done.className = "ask-ai-quest-status";
    done.textContent = t("askAiQuestAllDone");
    bubble.append(done);
    return;
  }
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn ask-ai-quest-btn";
  button.dataset.questAction = action.type;
  button.dataset.questId = action.questId || "";
  if (action.type === "connect-wallet" || !ADDRESS_PATTERN.test(activeAddress)) {
    button.textContent = t("askAiQuestConnect");
  } else {
    button.textContent = t("askAiQuestRun")
      .replace("{n}", String(action.questNumber || questAssistantState().nextQuestNumber || 1))
      .replace("{fee}", docsQuestFeeLabel());
  }
  button.addEventListener("click", () => startAskAiQuest(button.dataset.questId));
  bubble.append(button);
}

async function startAskAiQuest(questId) {
  if (!ADDRESS_PATTERN.test(activeAddress)) {
    askAiPendingQuestId = questId || nextOpenQuest()?.id || "";
    setConnectModalOpen(true);
    return;
  }
  await loadDocsQuests();
  const next = questId
    ? (docsQuestsConfig.quests || []).find((quest) => quest.id === questId)
    : nextOpenQuest();
  if (!next || next.completed) {
    appendAskAiMessage("assistant", t("askAiQuestAllDone"), localQuestAction());
    return;
  }
  askAiQuestWatch = true;
  openDocsQuestAction(next.id);
}

function reportAskAiQuestResult(hash, report) {
  if (!askAiQuestWatch) return;
  askAiQuestWatch = false;
  const bubble = appendAskAiMessage("assistant", report ? t("askAiQuestDone") : t("taggedPending"));
  if (bubble && TX_HASH_PATTERN.test(String(hash || ""))) {
    const link = document.createElement("a");
    link.className = "ask-ai-quest-link";
    link.href = `https://basescan.org/tx/${hash}`;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = t("basescan");
    bubble.append(link);
  }
  if (report) appendAskAiQuestAction(bubble, localQuestAction());
}

function resumeAskAiQuestAfterConnect() {
  if (!askAiPendingQuestId || !ADDRESS_PATTERN.test(activeAddress)) return;
  const questId = askAiPendingQuestId;
  askAiPendingQuestId = "";
  startAskAiQuest(questId);
}

function appendAskAiProse(bubble, text) {
  const value = String(text || "").trim();
  if (!value) return;
  const p = document.createElement("p");
  const pattern = /(https:\/\/docs\.base\.org[^\s]+)/g;
  let last = 0;
  let match = pattern.exec(value);
  if (!match) {
    p.textContent = value;
    bubble.append(p);
    return;
  }
  while (match) {
    if (match.index > last) p.append(document.createTextNode(value.slice(last, match.index)));
    const link = document.createElement("a");
    link.href = match[1];
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = match[1];
    p.append(link);
    last = match.index + match[1].length;
    match = pattern.exec(value);
  }
  if (last < value.length) p.append(document.createTextNode(value.slice(last)));
  bubble.append(p);
}

function appendAskAiCode(bubble, code) {
  const wrap = document.createElement("div");
  wrap.className = "ask-ai-code";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "ask-ai-code-toggle";
  toggle.textContent = t("askAiShowCode");
  const pre = document.createElement("pre");
  const block = document.createElement("code");
  block.textContent = String(code || "").trim();
  pre.append(block);
  pre.hidden = true;
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "ask-ai-copy";
  copy.textContent = t("askAiCopy");
  copy.hidden = true;
  toggle.addEventListener("click", () => {
    const open = pre.hidden;
    pre.hidden = !open;
    copy.hidden = !open;
    toggle.textContent = open ? t("askAiHideCode") : t("askAiShowCode");
    if (open) revealSurface(pre);
  });
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(block.textContent || "");
      copy.textContent = t("askAiCopied");
    } catch {
      copy.textContent = t("askAiError");
    }
  });
  wrap.append(toggle, pre, copy);
  bubble.append(wrap);
}

function splitAskAiParts(text) {
  const source = String(text || "");
  const parts = [];
  const fence = /```(?:js|ts|javascript)?\n?([\s\S]*?)```/g;
  let last = 0;
  let match = fence.exec(source);
  while (match) {
    if (match.index > last) parts.push({ type: "prose", text: source.slice(last, match.index) });
    parts.push({ type: "code", text: match[1] });
    last = match.index + match[0].length;
    match = fence.exec(source);
  }
  const tail = source.slice(last);
  if (/^\s*(import |const |await |function )/m.test(tail) && /toDataSuffix|sendTransaction/.test(tail)) {
    const codeStart = tail.search(/^\s*(import |const |await |function )/m);
    if (codeStart > 0) parts.push({ type: "prose", text: tail.slice(0, codeStart) });
    parts.push({ type: "code", text: tail.slice(Math.max(codeStart, 0)) });
  } else if (tail.trim()) {
    parts.push({ type: "prose", text: tail });
  }
  return parts;
}

function appendAskAiMessage(role, text, action) {
  const log = $("ask-ai-log");
  if (!log) return null;
  const bubble = document.createElement("article");
  bubble.className = `ask-ai-msg is-${role}`;
  const parts = splitAskAiParts(text);
  const hasProse = parts.some((part) => part.type === "prose" && part.text.trim());
  if (role === "assistant" && !hasProse && parts.some((part) => part.type === "code")) {
    appendAskAiProse(bubble, t("askAiPromptViem"));
  }
  for (const part of parts) {
    if (part.type === "code") appendAskAiCode(bubble, part.text);
    else appendAskAiProse(bubble, part.text);
  }
  if (role === "assistant") appendAskAiQuestAction(bubble, action);
  log.append(bubble);
  log.scrollTop = log.scrollHeight;
  return bubble;
}

async function sendAskAi(message) {
  const text = String(message || "").trim();
  if (!text || askAiBusy) return;
  askAiBusy = true;
  appendAskAiMessage("user", text);
  const loading = $("ask-ai-loading");
  if (loading) loading.hidden = false;
  try {
    await loadDocsQuests();
    const response = await fetch("/api/v1/assistant", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        message: text,
        lang: currentLang,
        preferredLang: askAiLang || currentLang,
        context: assistantContext(),
      }),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.error || "assistant");
    }
    askAiMode = data.mode === "live" ? "live" : "guide";
    if (data.lang) askAiLang = data.lang;
    renderAskAiChrome();
    const action = data.action || (/(quest|misión base|任务|クエスト|квест)/i.test(text) ? localQuestAction() : null);
    appendAskAiMessage("assistant", data.reply || "", action);
  } catch {
    appendAskAiMessage("assistant", t("askAiError"));
  } finally {
    askAiBusy = false;
    if (loading) loading.hidden = true;
  }
}

$("ask-ai-btn")?.addEventListener("click", () => setAskAiOpen(!overlayIsOpen($("ask-ai-drawer"))));
$("ask-ai-close")?.addEventListener("click", () => setAskAiOpen(false));
$("ask-ai-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("ask-ai-input");
  const value = input?.value || "";
  if (input) input.value = "";
  sendAskAi(value);
});
document.querySelectorAll("#ask-ai-chips [data-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    const key = {
      last: "askAiPromptLast",
      viem: "askAiPromptViem",
      quest: "askAiPromptQuest",
      "next-quest": "askAiPromptNextQuest",
      guild: "askAiPromptGuild",
    }[button.dataset.prompt];
    sendAskAi(t(key || "askAiPromptLast"));
  });
});

function setView(view) {
  currentView = view === "checker" ? "checker" : "home";
  const home = $("home-view");
  const checker = $("checker-view");
  if (home) home.hidden = currentView !== "home";
  if (checker) checker.hidden = currentView !== "checker";
  document.querySelector(".shell").dataset.view = currentView;
  revealSurface(currentView === "checker" ? checker : home);
}

function setMode(mode) {
  currentMode = mode === "wallet" || mode === "tagged" ? mode : "verify";
  const verify = currentMode === "verify";
  const wallet = currentMode === "wallet";
  const tagged = currentMode === "tagged";
  $("tab-verify").classList.toggle("is-active", verify);
  $("tab-wallet").classList.toggle("is-active", wallet);
  $("tab-tagged").classList.toggle("is-active", tagged);
  $("tab-verify").setAttribute("aria-selected", String(verify));
  $("tab-wallet").setAttribute("aria-selected", String(wallet));
  $("tab-tagged").setAttribute("aria-selected", String(tagged));
  $("panel-verify").classList.toggle("is-active", verify);
  $("panel-wallet").classList.toggle("is-active", wallet);
  $("panel-tagged").classList.toggle("is-active", tagged);
  $("panel-verify").hidden = !verify;
  $("panel-wallet").hidden = !wallet;
  $("panel-tagged").hidden = !tagged;
  document.querySelector(".tabs").dataset.mode = currentMode;
  document.querySelector(".shell").dataset.mode = currentMode;
  revealSurface(verify ? $("panel-verify") : wallet ? $("panel-wallet") : $("panel-tagged"));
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
$("tab-tagged").addEventListener("click", () => setMode("tagged"));

document.querySelector(".logo")?.addEventListener("click", (event) => {
  event.preventDefault();
  setView("home");
});

$("home-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const value = $("home-input").value.trim();
  const kind = detectInput(value);
  lastHomeError = "";
  showError("home-error", "");
  if (!kind) {
    lastHomeError = "errHome";
    showError("home-error", t("errHome"));
    return;
  }
  setView("checker");
  if (kind === "wallet") {
    $("wallet-input").value = value;
    setMode("wallet");
    $("wallet-form").requestSubmit();
    return;
  }
  $("tx-input").value = value;
  setMode("verify");
  $("verify-form").requestSubmit();
});

$("home-check-wallet")?.addEventListener("click", () => {
  const value = $("home-input").value.trim();
  setView("checker");
  setMode("wallet");
  if (ADDRESS_PATTERN.test(value)) {
    $("wallet-input").value = value;
    $("wallet-form").requestSubmit();
    return;
  }
  $("wallet-input").focus();
});

document.querySelectorAll("[data-info-card]").forEach((button) => {
  button.addEventListener("click", () => toggleInfoCard(button.dataset.infoCard));
});
$("info-detail-close")?.addEventListener("click", () => closeInfoDetail());

document.querySelectorAll("[data-tagged-open]").forEach((button) => {
  button.addEventListener("click", () => setTaggedModalOpen(true));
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
    schemaId: data.erc8021?.schemaId ?? null,
    codesLength: data.erc8021?.codesLength ?? null,
    calldataBytes: data.calldataBytes ?? null,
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
    button.textContent = t("verifyTx");
  }
}

$("verify-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  setView("checker");
  const tx = $("tx-input").value.trim();
  if (maybeSwitchMode(tx, "verify")) {
    $("wallet-form").requestSubmit();
    return;
  }
  await runVerify(tx);
});

$("wallet-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  setView("checker");
  const address = $("wallet-input").value.trim();
  if (maybeSwitchMode(address, "wallet")) {
    $("verify-form").requestSubmit();
    return;
  }

  lastWalletError = "";
  lastWallet = null;
  walletTxOpen = false;
  showError("wallet-error", "");
  $("wallet-card").hidden = true;
  renderWalletTransactions();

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
    walletTxOpen = false;
    walletTxFilter = "all";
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
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let frame = 0;
  const blobs = [
    { x: 0.18, y: 0.22, r: 0.34, color: "0, 82, 255", speed: 0.00018, phase: 0.2 },
    { x: 0.78, y: 0.18, r: 0.28, color: "37, 99, 235", speed: 0.00014, phase: 1.4 },
    { x: 0.62, y: 0.74, r: 0.32, color: "56, 189, 248", speed: 0.00016, phase: 2.6 },
    { x: 0.28, y: 0.78, r: 0.26, color: "99, 102, 241", speed: 0.00012, phase: 3.8 },
  ];

  function resize() {
    width = canvas.width = window.innerWidth * devicePixelRatio;
    height = canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
  }

  function draw(now = 0) {
    frame = now;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.scale(devicePixelRatio, devicePixelRatio);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const light = document.documentElement.getAttribute("data-theme") === "light";
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    for (const blob of blobs) {
      const t = reduceMotion ? blob.phase : blob.phase + frame * blob.speed;
      const x = (blob.x + Math.sin(t) * 0.08) * w;
      const y = (blob.y + Math.cos(t * 0.85) * 0.07) * h;
      const radius = blob.r * Math.max(w, h);
      const color = light
        ? blob.color === "56, 189, 248"
          ? "147, 197, 253"
          : blob.color === "37, 99, 235"
            ? "59, 130, 246"
            : blob.color
        : blob.color;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, `rgba(${color}, ${light ? 0.22 : 0.28})`);
      gradient.addColorStop(0.45, `rgba(${color}, ${light ? 0.1 : 0.1})`);
      gradient.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", () => {
    resize();
    if (reduceMotion) draw(0);
  });
  window.addEventListener("base402-theme", () => {
    if (reduceMotion) draw(0);
  });
  requestAnimationFrame(draw);
}

function walletErrorCode(error) {
  return error?.code ?? error?.data?.code ?? error?.error?.code ?? null;
}

function syncModalOpen() {
  const open =
    !$("tagged-modal").hidden ||
    !$("guild-modal").hidden ||
    !$("docs-quests-modal").hidden ||
    !$("arena-modal").hidden ||
    !$("board-modal")?.hidden ||
    !$("build-modal")?.hidden ||
    !$("tx-modal").hidden ||
    !$("connect-modal").hidden;
  document.body.classList.toggle("modal-open", open);
}

function guildRolesOpen() {
  return !$("guild-modal").hidden;
}

function guildLookupAddress() {
  const typed = String($("guild-address-input")?.value || "").trim();
  if (ADDRESS_PATTERN.test(typed)) return typed;
  return ADDRESS_PATTERN.test(activeAddress) ? activeAddress : "";
}

function refreshGuildIfOpen() {
  if (guildRolesOpen()) loadGuildRoles();
}

function docsQuestsOpen() {
  return !$("docs-quests-modal").hidden;
}

function docsQuestsLookupAddress() {
  const typed = String($("docs-quests-address-input")?.value || "").trim();
  if (ADDRESS_PATTERN.test(typed)) return typed;
  return ADDRESS_PATTERN.test(activeAddress) ? activeAddress : "";
}

function refreshDocsQuestsIfOpen() {
  if (docsQuestsOpen()) loadDocsQuests();
}

function arenaModalOpen() {
  return Boolean($("arena-modal") && !$("arena-modal").hidden);
}

function refreshArenaIfOpen() {
  if (!arenaModalOpen()) return;
  if (ADDRESS_PATTERN.test(activeAddress) && $("arena-address-input") && !$("arena-address-input").value.trim()) {
    $("arena-address-input").value = activeAddress;
  }
  loadArena()
    .then(() => loadArenaActions())
    .then(() => {
      if (arenaLookupAddress()) return loadArenaStatus();
      renderArenaPanel();
    });
}

function renderInfoDetail(cardId) {
  const spec = INFO_CARDS[cardId];
  const card = document.querySelector(`[data-info-card="${cardId}"]`);
  const icon = $("info-detail-icon");
  const title = $("info-detail-title");
  const body = $("info-detail-body");
  if (!spec || !card || !icon || !title || !body) return;
  icon.replaceChildren(card.querySelector(".info-icon")?.cloneNode(true)?.firstElementChild || "");
  title.textContent = t(spec.title);
  body.replaceChildren();
  for (const key of spec.body) {
    const p = document.createElement("p");
    p.textContent = t(key);
    body.append(p);
  }
  if (spec.points?.length) {
    const list = document.createElement("ul");
    for (const key of spec.points) {
      const item = document.createElement("li");
      item.textContent = t(key);
      list.append(item);
    }
    body.append(list);
  }
  if (cardId === "how") {
    const links = document.createElement("div");
    links.className = "info-detail-links";
    const board = document.createElement("button");
    board.className = "info-detail-link";
    board.type = "button";
    board.textContent = t("boardOpen");
    board.addEventListener("click", () => {
      closeInfoDetail();
      setBoardModalOpen(true);
    });
    const build = document.createElement("button");
    build.className = "info-detail-link";
    build.type = "button";
    build.textContent = t("buildOpen");
    build.addEventListener("click", () => {
      closeInfoDetail();
      setBuildModalOpen(true);
    });
    links.append(board, build);
    body.append(links);
  }
}

function setInfoCard(cardId) {
  const panel = $("info-detail");
  if (!panel) return;
  activeInfoCard = cardId || "";
  document.querySelectorAll("[data-info-card]").forEach((button) => {
    const active = button.dataset.infoCard === activeInfoCard;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-expanded", String(active));
  });
  if (!activeInfoCard) {
    panel.classList.remove("is-open");
    const hidePanel = () => {
      if (!activeInfoCard) panel.hidden = true;
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) hidePanel();
    else window.setTimeout(hidePanel, 400);
    return;
  }
  renderInfoDetail(activeInfoCard);
  panel.hidden = false;
  requestAnimationFrame(() => {
    panel.classList.add("is-open");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      if (!activeInfoCard) return;
      const rect = panel.getBoundingClientRect();
      const ask = $("ask-ai-btn")?.getBoundingClientRect();
      const limit = Math.min(window.innerHeight, ask?.top || window.innerHeight) - 8;
      const overflow = rect.bottom - limit;
      if (rect.top < 0 || overflow > 0) {
        window.scrollBy({ top: Math.max(overflow, rect.top < 0 ? rect.top - 12 : 0), behavior: reduceMotion ? "auto" : "smooth" });
      }
    }, reduceMotion ? 0 : 400);
  });
}

function toggleInfoCard(cardId) {
  setInfoCard(activeInfoCard === cardId ? "" : cardId);
}

function closeInfoDetail() {
  if (!activeInfoCard) return;
  setInfoCard("");
}

function setTaggedModalOpen(open) {
  const modal = $("tagged-modal");
  setOverlayOpen(modal, open, syncModalOpen);
  syncModalOpen();
  if (open) {
    $("tagged-consent").checked = false;
    lastTaggedErrorKey = taggedConfig.enabled ? "" : "taggedDisabled";
    renderTaggedModal();
    $("tagged-consent").focus();
  }
}

function closeTaggedModal() {
  if (!overlayIsOpen($("tagged-modal"))) return;
  if (taggedBusy) return;
  setTaggedModalOpen(false);
}

async function loadTaggedConfig() {
  try {
    const response = await fetch("/api/public/tagged-tx");
    const data = await response.json();
    taggedConfig = data && data.enabled
      ? data
      : { enabled: false, feeEth: data?.feeEth || "0.0001", feeUsd: data?.feeUsd || null };
    if (!taggedConfig.enabled) {
      taggedConfig.ethUsdPrice = data?.ethUsdPrice ?? null;
    }
  } catch {
    taggedConfig = { enabled: false, feeEth: "0.0001" };
  }
  renderTaggedModal();
  renderTaggedFeeButtons();
}

function nextBasedMilestone(txCount) {
  const marks = [10, 12, 50, 100, 1000];
  if (txCount == null) return 10;
  return marks.find((mark) => txCount < mark) || 1000;
}

function holdingUsd(wallet) {
  if (!wallet) return null;
  const usdc = Number(wallet.usdcBalance);
  const eth = Number(wallet.ethBalance);
  const price = guildConfig?.ethUsdPrice;
  const usdcUsd = Number.isFinite(usdc) ? usdc : null;
  const ethUsd =
    typeof price === "number" && Number.isFinite(price) && Number.isFinite(eth) ? eth * price : null;
  if (usdcUsd == null && ethUsd == null) return null;
  return (usdcUsd || 0) + (ethUsd || 0);
}

function holdingReady(wallet) {
  if (!wallet) return null;
  const usdc = Number(wallet.usdcBalance);
  if (Number.isFinite(usdc) && usdc >= 1) return true;
  const eth = Number(wallet.ethBalance);
  const price = guildConfig?.ethUsdPrice;
  if (typeof price === "number" && Number.isFinite(price) && Number.isFinite(eth)) {
    return eth * price >= 1;
  }
  if (Number.isFinite(usdc) && usdc < 1 && (price == null || !Number.isFinite(eth))) {
    return Number.isFinite(usdc) ? false : null;
  }
  return Number.isFinite(usdc) || Number.isFinite(eth) ? false : null;
}

function roleBadge(state) {
  if (state === true) return { key: "guildStatusReady", ready: true };
  if (state === false) return { key: "guildStatusOpen", ready: false };
  return { key: "guildStatusUnknown", ready: false };
}

function renderGuildPanel() {
  const connect = $("guild-connect-btn");
  const list = $("guild-list");
  const claimWrap = $("guild-claim-wrap");
  const claim = $("guild-claim-link");
  if (!connect || !list) return;

  if (activeAddress) {
    connect.hidden = true;
  } else {
    connect.hidden = false;
    connect.textContent = t("connectWallet");
  }

  const wallet = guildConfig?.wallet || null;
  const txCount = wallet?.txCount;
  const eth = wallet?.ethBalance;
  const next = nextBasedMilestone(txCount);
  const usd = holdingUsd(wallet);
  const txFee = guildTxFeeLabel();
  const deployFee = guildDeployFeeLabel();
  const canAct = Boolean(guildConfig?.enabled);

  const cards = [
    {
      title: t("guildActiveTitle"),
      desc: t("guildActiveDesc"),
      badge: roleBadge(txCount == null ? null : txCount >= 1),
      meta: txCount == null ? "" : t("guildTxCount").replace("{n}", String(txCount)),
      action: { kind: "tx", label: t("guildActionTx").replace("{fee}", txFee) },
    },
    {
      title: t("guildOnchainTitle"),
      desc: t("guildOnchainDesc"),
      badge: roleBadge(
        eth == null || txCount == null ? null : Number(eth) >= 0.001 && txCount >= 1,
      ),
      meta: [
        eth == null ? "" : t("guildEthBal").replace("{n}", eth),
        txCount == null ? "" : t("guildTxCount").replace("{n}", String(txCount)),
      ]
        .filter(Boolean)
        .join(" · "),
      action: { kind: "tx", label: t("guildActionTx").replace("{fee}", txFee) },
    },
    {
      title: t("guildBasedTitle"),
      desc: t("guildBasedDesc"),
      badge: roleBadge(txCount == null ? null : txCount >= 1000),
      meta:
        txCount == null
          ? ""
          : t("guildProgress").replace("{n}", String(txCount)).replace("{next}", String(next)),
      action: { kind: "tx", label: t("guildActionPlusTx").replace("{fee}", txFee) },
    },
    {
      title: t("guildDeployTitle"),
      desc: t("guildDeployDesc"),
      badge: roleBadge(null),
      meta: "",
      action: { kind: "deploy", label: t("guildActionDeploy").replace("{fee}", deployFee) },
    },
    {
      title: t("guildHoldingTitle"),
      desc: t("guildHoldingDesc"),
      badge: roleBadge(holdingReady(wallet)),
      meta: [
        eth == null ? "" : t("guildEthBal").replace("{n}", eth),
        wallet?.usdcBalance == null ? "" : t("guildUsdcBal").replace("{n}", wallet.usdcBalance),
        usd == null ? "" : t("guildHoldingUsd").replace("{n}", usd.toFixed(2)),
      ]
        .filter(Boolean)
        .join(" · "),
    },
    {
      title: t("guildBasenameTitle"),
      desc: t("guildBasenameDesc"),
      badge: roleBadge(wallet?.hasBasename == null ? null : Boolean(wallet.hasBasename)),
      meta:
        wallet?.hasBasename == null
          ? ""
          : wallet.hasBasename
            ? t("guildHasBasename")
            : t("guildNoBasename"),
      link: { href: "https://www.base.org/names", label: t("guildBasenameLink") },
    },
  ];

  list.replaceChildren();
  for (const card of cards) {
    const article = document.createElement("article");
    article.className = card.badge.ready ? "role-card is-complete" : "role-card";

    const head = document.createElement("div");
    head.className = "role-card-head";
    const title = document.createElement("h3");
    title.textContent = card.title;
    head.append(title);

    const desc = document.createElement("p");
    desc.textContent = card.desc;
    article.append(head, desc);

    if (card.meta) {
      const meta = document.createElement("div");
      meta.className = "role-meta";
      meta.textContent = card.meta;
      article.append(meta);
    }

    if (card.action || card.link) {
      const actions = document.createElement("div");
      actions.className = "role-actions";
      if (card.action) {
        const button = document.createElement("button");
        button.className = "role-action";
        button.type = "button";
        button.dataset.guildAction = card.action.kind;
        button.textContent = card.action.label;
        button.disabled = !canAct;
        button.addEventListener("click", () => openGuildAction(card.action.kind));
        actions.append(button);
      }
      if (card.link) {
        const link = document.createElement("a");
        link.className = "role-link";
        link.href = card.link.href;
        link.target = "_blank";
        link.rel = "noreferrer";
        link.textContent = card.link.label;
        actions.append(link);
      }
      article.append(actions);
    }

    list.append(article);
  }

  if (claimWrap && claim) {
    claimWrap.hidden = false;
    claim.classList.toggle("is-hot", guildClaimHot);
    claim.textContent = t("guildClaim");
  }

  if (lastGuildErrorKey) showError("guild-error", t(lastGuildErrorKey));
  else showError("guild-error", "");
  renderGuildStatus();
}

const QUEST_COPY = {
  "get-started-tx": { title: "questGetStartedTxTitle", desc: "questGetStartedTxDesc" },
  "get-started-verify": { title: "questGetStartedVerifyTitle", desc: "questGetStartedVerifyDesc" },
  "build-deploy": { title: "questBuildDeployTitle", desc: "questBuildDeployDesc" },
  "build-x402": { title: "questBuildX402Title", desc: "questBuildX402Desc" },
  "build-defi-b20": { title: "questBuildDefiB20Title", desc: "questBuildDefiB20Desc" },
  "sdk-handshake": { title: "questSdkHandshakeTitle", desc: "questSdkHandshakeDesc" },
  "sdk-inspect": { title: "questSdkInspectTitle", desc: "questSdkInspectDesc" },
  "chain-block": { title: "questChainBlockTitle", desc: "questChainBlockDesc" },
  "chain-gas": { title: "questChainGasTitle", desc: "questChainGasDesc" },
  "spec-erc8021": { title: "questSpecErc8021Title", desc: "questSpecErc8021Desc" },
  "spec-b20": { title: "questSpecB20Title", desc: "questSpecB20Desc" },
  "upgrade-denim": { title: "questUpgradeDenimTitle", desc: "questUpgradeDenimDesc" },
  "equities-catalog": { title: "questEquitiesCatalogTitle", desc: "questEquitiesCatalogDesc" },
  "equities-balance": { title: "questEquitiesBalanceTitle", desc: "questEquitiesBalanceDesc" },
  "equities-agent": { title: "questEquitiesAgentTitle", desc: "questEquitiesAgentDesc" },
  "equities-nav": { title: "questEquitiesNavTitle", desc: "questEquitiesNavDesc" },
};

function activeQuest() {
  const quests = Array.isArray(docsQuestsConfig?.quests) ? docsQuestsConfig.quests : [];
  return quests.find((quest) => quest.id === activeQuestId) || null;
}

function docsQuestsScrollBody() {
  return document.querySelector("#docs-quests-dialog .guild-modal-body");
}

function setDocsQuestsSpy(section) {
  docsQuestsSpy = section || "all";
  document.querySelectorAll("#docs-quests-filters [data-section]").forEach((button) => {
    const active = button.dataset.section === docsQuestsSpy;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function updateDocsQuestsSpy() {
  if (docsQuestsSpyLock || $("docs-quests-modal")?.hidden) return;
  const body = docsQuestsScrollBody();
  if (!body) return;
  if (body.scrollTop <= 8) {
    setDocsQuestsSpy("all");
    return;
  }
  const sections = [...body.querySelectorAll("[data-quest-section]")];
  if (!sections.length) {
    setDocsQuestsSpy("all");
    return;
  }
  const atBottom = body.scrollTop + body.clientHeight >= body.scrollHeight - 4;
  if (atBottom) {
    setDocsQuestsSpy(sections[sections.length - 1].dataset.questSection || "all");
    return;
  }
  const marker = body.getBoundingClientRect().top + 16;
  let current = sections[0].dataset.questSection || "get-started";
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= marker) current = section.dataset.questSection;
  }
  setDocsQuestsSpy(current);
}

function scrollDocsQuestsTo(section) {
  const body = docsQuestsScrollBody();
  docsQuestsFilter = section || "all";
  setDocsQuestsSpy(docsQuestsFilter);
  if (!body) return;
  docsQuestsSpyLock = true;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior = reduceMotion ? "auto" : "smooth";
  if (docsQuestsFilter === "all") {
    body.scrollTo({ top: 0, behavior });
  } else {
    const target = body.querySelector(`[data-quest-section="${docsQuestsFilter}"]`);
    if (target) {
      const delta = target.getBoundingClientRect().top - body.getBoundingClientRect().top;
      body.scrollTo({ top: Math.max(0, body.scrollTop + delta - 4), behavior });
    }
  }
  window.clearTimeout(docsQuestsSpyTimer);
  const unlock = () => {
    docsQuestsSpyLock = false;
    updateDocsQuestsSpy();
  };
  docsQuestsSpyTimer = window.setTimeout(unlock, reduceMotion ? 40 : 720);
}

function bindDocsQuestsSpy() {
  const body = docsQuestsScrollBody();
  if (!body || body.dataset.spyBound === "1") return;
  body.dataset.spyBound = "1";
  body.addEventListener(
    "scroll",
    () => {
      if (docsQuestsSpyRaf) return;
      docsQuestsSpyRaf = window.requestAnimationFrame(() => {
        docsQuestsSpyRaf = 0;
        updateDocsQuestsSpy();
      });
    },
    { passive: true },
  );
  body.addEventListener("scrollend", () => {
    if (!docsQuestsSpyLock) return;
    window.clearTimeout(docsQuestsSpyTimer);
    docsQuestsSpyLock = false;
    updateDocsQuestsSpy();
  });
}

function renderDocsQuestsPanel() {
  const connect = $("docs-quests-connect-btn");
  const list = $("docs-quests-list");
  const progress = $("docs-quests-progress");
  const fill = $("docs-quests-bar-fill");
  if (!connect || !list) return;

  if (activeAddress) {
    connect.hidden = true;
  } else {
    connect.hidden = false;
    connect.textContent = t("connectWallet");
  }

  const quests = Array.isArray(docsQuestsConfig?.quests) ? docsQuestsConfig.quests : [];
  const completedCount = Number(docsQuestsConfig?.completedCount) || quests.filter((quest) => quest.completed).length;
  const total = Number(docsQuestsConfig?.total) || QUEST_TOTAL;
  if (progress) {
    progress.textContent = t("docsQuestsProgress").replace("{n}", String(completedCount));
  }
  if (fill) {
    fill.style.width = `${Math.max(0, Math.min(100, (completedCount / total) * 100))}%`;
  }

  const fee = docsQuestFeeLabel();
  const canAct = Boolean(docsQuestsConfig?.enabled);
  const scrollBody = docsQuestsScrollBody();
  const savedScroll = scrollBody ? scrollBody.scrollTop : 0;

  list.replaceChildren();
  for (const section of QUEST_SECTIONS) {
    const sectionQuests = quests.filter((quest) => quest.section === section.id);
    if (!sectionQuests.length) continue;
    const group = document.createElement("section");
    group.className = "quest-section";
    group.dataset.questSection = section.id;
    const heading = document.createElement("h3");
    heading.className = "quest-section-title";
    heading.textContent = t(section.label);
    group.append(heading);

    for (const quest of sectionQuests) {
      const copy = QUEST_COPY[quest.id] || {};
      const article = document.createElement("article");
      article.className = quest.completed ? "role-card is-complete" : "role-card";

      const head = document.createElement("div");
      head.className = "role-card-head";
      const title = document.createElement("h3");
      title.textContent = copy.title ? t(copy.title) : quest.title;
      head.append(title);

      const desc = document.createElement("p");
      desc.textContent = copy.desc ? t(copy.desc) : quest.description;
      article.append(head, desc);

      const actions = document.createElement("div");
      actions.className = "role-actions";
      const docs = document.createElement("a");
      docs.className = "role-link";
      docs.href = quest.docsUrl || "https://docs.base.org/get-started";
      docs.target = "_blank";
      docs.rel = "noreferrer";
      docs.textContent = t("docsQuestsDocs");
      actions.append(docs);

      if (quest.completed && quest.basescanUrl) {
        const txLink = document.createElement("a");
        txLink.className = "quest-done-link";
        txLink.href = quest.basescanUrl;
        txLink.target = "_blank";
        txLink.rel = "noreferrer";
        txLink.textContent = t("basescan");
        actions.append(txLink);
      } else {
        const button = document.createElement("button");
        button.className = "role-action";
        button.type = "button";
        button.dataset.questId = quest.id;
        button.textContent = t("docsQuestsRun").replace("{fee}", fee);
        button.disabled = !canAct;
        button.addEventListener("click", () => openDocsQuestAction(quest.id));
        actions.append(button);
      }

      article.append(actions);
      group.append(article);
    }
    list.append(group);
  }

  if (scrollBody) scrollBody.scrollTop = savedScroll;
  if (docsQuestsSpyLock) setDocsQuestsSpy(docsQuestsSpy);
  else updateDocsQuestsSpy();

  const live = $("equities-live");
  if (live) {
    if (Number.isFinite(equitiesLiveCount) && equitiesLiveCount > 0) {
      live.hidden = false;
      live.textContent = t("equitiesLive").replace("{n}", String(equitiesLiveCount));
    } else {
      live.hidden = true;
      live.textContent = "";
    }
  }

  if (lastQuestErrorKey) showError("docs-quests-error", t(lastQuestErrorKey));
  else showError("docs-quests-error", "");
  renderDocsQuestsStatus();
}

function renderTxModal() {
  const questMode = txModalOwner === "quest";
  const quest = questMode ? activeQuest() : null;
  const deploy = questMode ? quest?.kind === "inert_deploy" : guildActionKind === "deploy";
  const busy = questMode ? questBusy : guildBusy;
  const enabled = questMode ? Boolean(docsQuestsConfig?.enabled) : Boolean(guildConfig?.enabled);
  const errorKey = questMode ? lastQuestErrorKey : lastGuildErrorKey;

  setText(
    "tx-title",
    questMode
      ? deploy
        ? t("docsQuestModalDeployTitle")
        : t("docsQuestModalTxTitle")
      : deploy
        ? t("guildModalDeployTitle")
        : t("guildModalTxTitle"),
  );
  setText(
    "tx-point-kind",
    questMode
      ? deploy
        ? t("docsQuestKindDeploy")
        : t("docsQuestKindTx")
      : deploy
        ? t("guildKindDeploy")
        : t("guildKindTx"),
  );
  $("tx-point-deploy").hidden = !deploy;
  setText("tx-network", `${t("networkMainnet")} · 8453`);
  setText(
    "tx-fee",
    t("taggedFeeValue").replace(
      "{fee}",
      questMode ? docsQuestFeeLabel() : deploy ? guildDeployFeeLabel() : guildTxFeeLabel(),
    ),
  );
  const submit = $("tx-submit");
  if (busy) {
    submit.textContent = t(submit.dataset.busyKey || "taggedSending");
  } else {
    submit.textContent = questMode
      ? deploy
        ? t("docsQuestSubmitDeploy")
        : t("docsQuestSubmitTx")
      : deploy
        ? t("guildSubmitDeploy")
        : t("guildSubmitTx");
  }
  submit.disabled = busy || !$("tx-consent").checked || !enabled;
  if (errorKey && !$("tx-modal").hidden) {
    showError("tx-modal-error", t(errorKey));
  } else {
    showError("tx-modal-error", "");
  }
}

async function loadGuildRoles() {
  const address = guildLookupAddress();
  const query = address ? `?address=${encodeURIComponent(address)}` : "";
  try {
    const response = await fetch(`/api/public/guild-roles${query}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "guild-status");
    guildConfig = data || { enabled: false };
    lastGuildErrorKey = "";
  } catch {
    guildConfig = { enabled: false };
    lastGuildErrorKey = "errGuildStatus";
  }
  renderGuildPanel();
  renderTxModal();
}

async function loadDocsQuests() {
  const address = docsQuestsLookupAddress();
  const query = address ? `?address=${encodeURIComponent(address)}` : "";
  try {
    const response = await fetch(`/api/public/docs-quests${query}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "docs-quests-status");
    docsQuestsConfig = data || { enabled: false, quests: [], completedCount: 0, total: QUEST_TOTAL };
    lastQuestErrorKey = data?.progressError ? "errDocsQuestsStatus" : "";
  } catch {
    docsQuestsConfig = { enabled: false, quests: [], completedCount: 0, total: QUEST_TOTAL };
    lastQuestErrorKey = "errDocsQuestsStatus";
  }
  renderDocsQuestsPanel();
  renderTxModal();
}

async function loadEquitiesLive() {
  try {
    const response = await fetch("/api/public/equities");
    const data = await response.json();
    equitiesLiveCount = Number(data?.count);
    if (!Number.isFinite(equitiesLiveCount)) equitiesLiveCount = null;
  } catch {
    equitiesLiveCount = null;
  }
  if (docsQuestsOpen()) renderDocsQuestsPanel();
}

function arenaLookupAddress() {
  const typed = String($("arena-address-input")?.value || "").trim();
  if (ADDRESS_PATTERN.test(typed)) return typed;
  return ADDRESS_PATTERN.test(activeAddress) ? activeAddress : "";
}

function arenaBuilderCode() {
  return DEFAULT_ARENA_CODE;
}

function arenaQuestDone(quest) {
  const flags = arenaStatus?.quests || {};
  if (quest.bit === 0) return Boolean(flags.attributionCheckIn);
  if (quest.bit === 1) return Boolean(flags.coBuild);
  if (quest.bit === 2) return Boolean(flags.atomicBatch);
  if (quest.bit === 3) return Boolean(flags.sponsoredCall);
  return Boolean(arenaStatus?.builderPass?.owned);
}

function arenaQuestActionLabel(quest) {
  if (quest.action === "batch") return t("arenaRunBatch");
  if (quest.action === "sponsored") return t("arenaRunSponsored");
  if (quest.action === "mint") return t("arenaMintPass");
  return t("arenaCompleteQuest");
}

function renderArenaTxStatus() {
  const node = $("arena-tx-status");
  if (!node) return;
  if (!arenaTxStatus) {
    node.hidden = true;
    node.replaceChildren();
    return;
  }
  node.hidden = false;
  node.replaceChildren();
  node.append(document.createTextNode(arenaTxStatus.text));
  if (arenaTxStatus.href) {
    node.append(document.createTextNode(" "));
    const link = document.createElement("a");
    link.href = arenaTxStatus.href;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = t("basescan");
    node.append(link);
  }
}

function renderArenaPanel() {
  if (!$("arena-modal")) return;
  const contract = arenaConfig.contract || {};
  const address = contract.address;
  setText(
    "arena-contract-status",
    address ? t("arenaDeployed").replace("{address}", address) : t("arenaPreview"),
  );

  const connect = $("arena-connect-btn");
  if (connect) {
    if (activeAddress) {
      connect.hidden = true;
    } else {
      connect.hidden = false;
      connect.textContent = t("connectWallet");
    }
  }

  document.querySelectorAll("#arena-track-tabs [data-arena-track]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.arenaTrack === arenaTrackFilter);
  });
  document.querySelectorAll("[data-arena-track-panel]").forEach((panel) => {
    panel.hidden = arenaTrackFilter !== "all" && panel.dataset.arenaTrackPanel !== arenaTrackFilter;
  });

  const deployed = Boolean(address);
  const completedBits = Number(arenaStatus?.quests?.mask) || 0;
  const completedQuestBits = [1, 2, 4, 8].filter((bit) => completedBits & bit).length;
  const quests = arenaConfig.tracks?.track1?.quests || [];
  const questRoot = $("arena-quest-list");
  if (questRoot) {
    questRoot.replaceChildren();
    for (const quest of quests) {
      const done = arenaQuestDone(quest);
      const card = document.createElement("article");
      card.className = `role-card${done ? " is-complete" : ""}`;
      const head = document.createElement("div");
      head.className = "role-card-head";
      const title = document.createElement("h3");
      title.textContent = quest.title;
      head.append(title);
      const desc = document.createElement("p");
      desc.textContent = quest.summary;
      const actions = document.createElement("div");
      actions.className = "role-actions";
      const button = document.createElement("button");
      button.className = "role-action";
      button.type = "button";
      button.dataset.arenaQuest = quest.id;
      const mintLocked = quest.action === "mint" && completedQuestBits < 2;
      button.textContent = done
        ? t("arenaDone")
        : mintLocked
          ? t("arenaNeedTwoQuests")
          : arenaQuestActionLabel(quest);
      button.disabled = arenaBusy || done || !deployed || mintLocked;
      actions.append(button);
      card.append(head, desc, actions);
      questRoot.append(card);
    }
  }

  const challengeRoot = $("arena-challenge-list");
  if (challengeRoot) {
    challengeRoot.replaceChildren();
    for (const challenge of arenaConfig.tracks?.track2?.challenges || []) {
      const state = arenaChallengeState[challenge.id] || {};
      const isBoss = challenge.id === "boss-voucher";
      const bossClaimed = isBoss && Boolean(arenaStatus?.bossBadge?.owned || state.bossClaimed);
      const isBatch = Boolean(challenge.deepPath);
      const cardComplete = isBoss
        ? bossClaimed
        : isBatch
          ? Boolean(state.liteOk && state.deepOk)
          : Boolean(state.ok);
      const card = document.createElement("article");
      card.className = `role-card${cardComplete ? " is-complete" : ""}`;
      const head = document.createElement("div");
      head.className = "role-card-head";
      const title = document.createElement("h3");
      title.textContent = `${challenge.title} · ${challenge.price}${challenge.deepPrice ? ` / ${challenge.deepPrice}` : ""}`;
      head.append(title);
      const desc = document.createElement("p");
      desc.textContent = challenge.summary;
      const actions = document.createElement("div");
      actions.className = "role-actions";
      if (isBatch) {
        const liteBtn = document.createElement("button");
        liteBtn.className = "role-action";
        liteBtn.type = "button";
        liteBtn.dataset.arenaChallenge = challenge.id;
        liteBtn.dataset.arenaDepth = "lite";
        liteBtn.textContent = state.liteOk ? t("arenaDone") : t("arenaRunLite");
        liteBtn.disabled = arenaBusy || Boolean(state.liteOk);
        const deepBtn = document.createElement("button");
        deepBtn.className = "role-action";
        deepBtn.type = "button";
        deepBtn.dataset.arenaChallenge = challenge.id;
        deepBtn.dataset.arenaDepth = "deep";
        deepBtn.textContent = state.deepOk ? t("arenaDone") : t("arenaRunDeep");
        deepBtn.disabled = arenaBusy || Boolean(state.deepOk);
        actions.append(liteBtn, deepBtn);
      } else if (isBoss && !bossClaimed && state.claimAction?.to) {
        const claimBtn = document.createElement("button");
        claimBtn.className = "role-action";
        claimBtn.type = "button";
        claimBtn.dataset.arenaBossClaim = "true";
        claimBtn.textContent = t("arenaClaimBossSbt");
        claimBtn.disabled = arenaBusy;
        actions.append(claimBtn);
      } else {
        const button = document.createElement("button");
        button.className = "role-action";
        button.type = "button";
        button.dataset.arenaChallenge = challenge.id;
        button.textContent = cardComplete
          ? t("arenaDone")
          : state.needsPayment
            ? t("arenaPayChallenge")
            : t("arenaRunChallenge");
        button.disabled = arenaBusy || cardComplete;
        actions.append(button);
      }
      card.append(head, desc, actions);
      if (state.message && !cardComplete) {
        const result = document.createElement("p");
        result.className = "arena-card-result";
        result.textContent = state.message;
        card.append(result);
      }
      challengeRoot.append(card);
    }
  }

  if (arenaStatus) {
    const eth = Number(arenaStatus.ethBalance);
    const ethLabel = arenaStatus.ethBalance == null || !Number.isFinite(eth) ? "—" : eth.toFixed(5);
    const progress = t("arenaProgress")
      .replace("{n}", String(arenaStatus.quests?.completedCount || 0))
      .replace("{eth}", ethLabel)
      .replace("{usdc}", arenaStatus.usdcBalance == null ? "—" : String(arenaStatus.usdcBalance));
    const preview =
      arenaStatus.preview || arenaStatus.status === "not_deployed" ? ` · ${t("arenaPreviewStatus")}` : "";
    setText("arena-progress", `${progress}${preview}`);
  } else if ($("arena-error")?.hidden !== false) {
    setText("arena-progress", t("arenaProgressIdle"));
  }
  renderArenaTxStatus();
}

async function loadArena() {
  try {
    const response = await fetch("/api/sepolia/arena");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "arena");
    arenaConfig = data;
    showError("arena-error", "");
  } catch {
    showError("arena-error", t("errArena"));
  }
  renderArenaPanel();
}

async function loadArenaActions() {
  const code = arenaBuilderCode() || DEFAULT_ARENA_CODE;
  try {
    const response = await fetch(`/api/sepolia/quests/actions?code=${encodeURIComponent(code)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "arena-actions");
    arenaActions = data;
  } catch {
    arenaActions = null;
  }
}

async function loadArenaStatus() {
  const typed = String($("arena-address-input")?.value || "").trim();
  if (!typed && ADDRESS_PATTERN.test(activeAddress)) {
    $("arena-address-input").value = activeAddress;
  }
  const address = arenaLookupAddress();
  if (!address) {
    arenaStatus = null;
    showError("arena-error", typed ? t("errAddress") : t("arenaNeedAddress"));
    setText("arena-progress", t("arenaNeedAddress"));
    renderArenaPanel();
    return;
  }
  showError("arena-error", "");
  setText("arena-progress", t("arenaChecking"));
  try {
    const response = await fetch(`/api/sepolia/quests/status?address=${encodeURIComponent(address)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "arena-status");
    arenaStatus = data;
    showError("arena-error", "");
  } catch (error) {
    arenaStatus = null;
    showError("arena-error", error instanceof Error && error.message ? error.message : t("errArenaStatus"));
    setText("arena-progress", t("errArenaStatus"));
  }
  renderArenaPanel();
}

function setArenaModalOpen(open) {
  const modal = $("arena-modal");
  const button = $("arena-btn");
  setOverlayOpen(modal, open, syncModalOpen);
  button.setAttribute("aria-expanded", String(open));
  syncModalOpen();
  if (open) {
    closeInfoDetail();
    closeGuildRolesModal();
    closeDocsQuestsModal();
    setWalletMenuOpen(false);
    setLangMenuOpen(false);
    if (ADDRESS_PATTERN.test(activeAddress) && !$("arena-address-input").value.trim()) {
      $("arena-address-input").value = activeAddress;
    }
    const body = modal.querySelector(".guild-modal-body");
    if (body) body.scrollTop = 0;
    loadArena()
      .then(() => loadArenaActions())
      .then(() => {
        if (arenaLookupAddress()) return loadArenaStatus();
        renderArenaPanel();
      });
    $("arena-close").focus();
  } else {
    button.focus();
  }
}

function closeArenaModal() {
  if (!overlayIsOpen($("arena-modal"))) return;
  if (overlayIsOpen($("tx-modal")) || overlayIsOpen($("connect-modal"))) return;
  setArenaModalOpen(false);
}

async function ensureBaseSepolia(ethereum) {
  const current = String((await ethereum.request({ method: "eth_chainId" })) || "").toLowerCase();
  if (current === BASE_SEPOLIA_CHAIN_ID) return;
  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: BASE_SEPOLIA_CHAIN_ID }],
    });
  } catch (error) {
    if (walletErrorCode(error) === 4001) throw error;
    try {
      await ethereum.request({
        method: "wallet_addEthereumChain",
        params: [BASE_SEPOLIA_PARAMS],
      });
    } catch (addError) {
      if (walletErrorCode(addError) === 4001) throw addError;
      const next = new Error("wrong-network");
      next.code = "wrong-network";
      throw next;
    }
  }
  const switched = String((await ethereum.request({ method: "eth_chainId" })) || "").toLowerCase();
  if (switched !== BASE_SEPOLIA_CHAIN_ID) {
    const next = new Error("wrong-network");
    next.code = "wrong-network";
    throw next;
  }
}

async function waitForArenaReceipt(hash) {
  for (let i = 0; i < 20; i++) {
    const response = await fetch("https://sepolia.base.org", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_getTransactionReceipt",
        params: [hash],
      }),
    });
    const json = await response.json();
    if (json.result) return json.result;
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  return null;
}

async function sendArenaQuest(questId) {
  const quest = (arenaConfig.tracks?.track1?.quests || []).find((entry) => entry.id === questId);
  if (!quest) return;
  if (!arenaConfig.contract?.address) {
    showError("arena-error", t("arenaPreviewAction"));
    return;
  }
  if (!arenaBuilderCode()) {
    showError("arena-error", t("errArenaAction"));
    return;
  }

  arenaBusy = true;
  showError("arena-error", "");
  renderArenaPanel();
  try {
    const connected = await ensureConnectedProvider();
    const ethereum = connected.provider;
    const from = connected.from;
    if ($("arena-address-input")) $("arena-address-input").value = from;
    await ensureBaseSepolia(ethereum);
    await loadArenaActions();
    const action = arenaActions?.actions?.[questId];
    if (!action?.to) throw new Error("missing-action");

    if (quest.action === "sponsored" && !arenaStatus?.smartAccount) {
      await loadArenaStatus();
      if (!arenaStatus?.smartAccount) {
        showError("arena-error", t("arenaEoaSponsored"));
        return;
      }
    }

    await payArenaQuestIfNeeded(questId);

    let hash = "";
    let sequentialFallback = false;
    if (quest.action === "batch") {
      try {
        const result = await ethereum.request({
          method: "wallet_sendCalls",
          params: [
            {
              version: "2.0.0",
              from,
              chainId: BASE_SEPOLIA_CHAIN_ID,
              atomicRequired: true,
              calls: action.calls.map((call) => ({
                to: call.to,
                data: call.data,
                value: call.value || "0x0",
              })),
              capabilities: { dataSuffix: { value: action.dataSuffix } },
            },
          ],
        });
        hash = typeof result === "string" ? result : result?.id || "";
      } catch (error) {
        if (isUserRejectedWalletError(error) || walletErrorCode(error) === 4001) throw error;
        if (!isEip5792UnsupportedError(error)) throw error;
        sequentialFallback = true;
        hash = await sendArenaSequentialBatch({ ethereum, from, action });
      }
    } else {
      hash = await ethereum.request({
        method: "eth_sendTransaction",
        params: [{ from, to: action.to, data: action.data, value: action.value || "0x0" }],
      });
    }

    if (sequentialFallback) {
      arenaTxStatus = {
        text: t("arenaBatchFallbackSuccess"),
        href: TX_HASH_PATTERN.test(String(hash || "")) ? `https://sepolia.basescan.org/tx/${hash}` : "",
      };
      renderArenaTxStatus();
    } else if (TX_HASH_PATTERN.test(String(hash || ""))) {
      arenaTxStatus = {
        text: t("arenaTxPending"),
        href: `https://sepolia.basescan.org/tx/${hash}`,
      };
      renderArenaTxStatus();
      await waitForArenaReceipt(hash);
      arenaTxStatus = {
        text: t("arenaTxConfirmed"),
        href: `https://sepolia.basescan.org/tx/${hash}`,
      };
    } else {
      arenaTxStatus = { text: t("arenaTxPending") };
    }
    await loadArenaStatus();
  } catch (error) {
    const rejected = isUserRejectedWalletError(error) || walletErrorCode(error) === 4001;
    showError(
      "arena-error",
      rejected ? t("errRejected") : error?.message === "wrong-network" ? t("arenaWrongNetwork") : t("errArenaAction"),
    );
  } finally {
    arenaBusy = false;
    renderArenaPanel();
  }
}

async function sendArenaSequentialBatch({ ethereum, from, action }) {
  const calls = sequentialBatchCalls(action);
  if (!calls.length) throw new Error("missing-batch-calls");
  let lastHash = "";
  for (let index = 0; index < calls.length; index++) {
    const step = index + 1;
    const total = calls.length;
    arenaTxStatus = {
      text: t("arenaBatchFallbackStep").replace("{step}", String(step)).replace("{total}", String(total)),
    };
    renderArenaTxStatus();
    const call = calls[index];
    const hash = await ethereum.request({
      method: "eth_sendTransaction",
      params: [{ from, to: call.to, data: call.data, value: call.value || "0x0" }],
    });
    lastHash = hash;
    if (!TX_HASH_PATTERN.test(String(hash || ""))) {
      throw new Error("missing-batch-hash");
    }
    arenaTxStatus = {
      text: t("arenaBatchFallbackPending").replace("{step}", String(step)).replace("{total}", String(total)),
      href: `https://sepolia.basescan.org/tx/${hash}`,
    };
    renderArenaTxStatus();
    const receipt = await waitForArenaReceipt(hash);
    if (!arenaReceiptSucceeded(receipt)) {
      throw new Error("batch-step-failed");
    }
  }
  return lastHash;
}

async function arenaChallengeBody(challenge) {
  const address = arenaLookupAddress() || activeAddress;
  const code = arenaBuilderCode() || DEFAULT_ARENA_CODE;
  if (challenge.id === "verify-calldata") {
    const encoded = await fetch(`/api/public/encode?code=${encodeURIComponent(code)}`).then((res) => res.json());
    return { calldata: encoded.suffix };
  }
  if (challenge.id === "batch-audit") {
    const encoded = await fetch(`/api/public/encode?code=${encodeURIComponent(`${code},bc_partner`)}`).then((res) =>
      res.json(),
    );
    return { items: [{ calldata: encoded.suffix }] };
  }
  if (challenge.id === "boss-voucher") {
    return { builderAddress: address, builderCode: code };
  }
  return {};
}

async function payArenaQuestIfNeeded(questId) {
  if (!arenaActions?.usdcQuestPayment) return;
  if (!Array.isArray(arenaActions.usdcPaidQuests) || !arenaActions.usdcPaidQuests.includes(questId)) {
    return;
  }
  const path = `/api/sepolia/quests/${questId}`;
  const body = { code: arenaBuilderCode() || DEFAULT_ARENA_CODE };
  let response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.status === 402) {
    const header = response.headers.get("payment-required") || response.headers.get("PAYMENT-REQUIRED");
    if (!header) throw new Error("missing-payment");
    response = await payArenaChallenge(path, body, header);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || t("errArenaAction"));
}

async function payArenaChallenge(url, body, paymentRequiredHeader) {
  const connected = await ensureConnectedProvider();
  await ensureBaseSepolia(connected.provider);
  const x402 = await import("/vendor/x402-arena.js");
  const paymentRequired = x402.decodePaymentRequiredHeader(paymentRequiredHeader);
  const client = new x402.x402Client();
  x402.registerExactEvmScheme(client, {
    signer: {
      address: connected.from,
      signTypedData: ({ domain, types, primaryType, message }) =>
        connected.provider.request({
          method: "eth_signTypedData_v4",
          params: [
            connected.from,
            stringifyTypedData({
              domain,
              types: {
                EIP712Domain: [
                  { name: "name", type: "string" },
                  { name: "version", type: "string" },
                  { name: "chainId", type: "uint256" },
                  { name: "verifyingContract", type: "address" },
                ],
                ...types,
              },
              primaryType,
              message,
            }),
          ],
        }),
    },
    networks: ["eip155:84532"],
  });
  const payload = await client.createPaymentPayload(paymentRequired);
  const headers = {
    "content-type": "application/json",
    ...paymentSignatureHeaders(x402.encodePaymentSignatureHeader(payload)),
  };
  return fetch(url, { method: "POST", headers, body: JSON.stringify(body) });
}

async function claimArenaBossBadge() {
  const state = arenaChallengeState["boss-voucher"];
  const action = state?.claimAction;
  if (!action?.to || !action?.data) return;

  arenaBusy = true;
  showError("arena-error", "");
  renderArenaPanel();
  try {
    const connected = await ensureConnectedProvider();
    await ensureBaseSepolia(connected.provider);
    const hash = await connected.provider.request({
      method: "eth_sendTransaction",
      params: [{ from: connected.from, to: action.to, data: action.data, value: action.value || "0x0" }],
    });
    if (TX_HASH_PATTERN.test(String(hash || ""))) {
      arenaTxStatus = {
        text: t("arenaTxPending"),
        href: `https://sepolia.basescan.org/tx/${hash}`,
      };
      renderArenaTxStatus();
      await waitForArenaReceipt(hash);
      arenaTxStatus = {
        text: t("arenaTxConfirmed"),
        href: `https://sepolia.basescan.org/tx/${hash}`,
      };
    }
    arenaChallengeState["boss-voucher"] = {
      ...state,
      ok: true,
      bossClaimed: true,
      message: "",
    };
    await loadArenaStatus();
  } catch (error) {
    const rejected = isUserRejectedWalletError(error) || walletErrorCode(error) === 4001;
    showError(
      "arena-error",
      rejected ? t("errRejected") : error?.message === "wrong-network" ? t("arenaWrongNetwork") : t("errArenaAction"),
    );
  } finally {
    arenaBusy = false;
    renderArenaPanel();
  }
}

async function runArenaChallenge(challengeId, pay = false, depth = "lite") {
  const challenge = (arenaConfig.tracks?.track2?.challenges || []).find((entry) => entry.id === challengeId);
  if (!challenge) return;
  if (challenge.id === "boss-voucher" && !ADDRESS_PATTERN.test(arenaLookupAddress() || activeAddress || "")) {
    showError("arena-error", t("arenaNeedAddress"));
    return;
  }

  const prev = arenaChallengeState[challengeId] || {};
  const isDeep = depth === "deep" && Boolean(challenge.deepPath);
  const price = isDeep ? challenge.deepPrice || challenge.price : challenge.price;
  const markSuccess = (payload) => {
    const next = {
      ...prev,
      ok: true,
      needsPayment: false,
      message: "",
      data: payload,
    };
    if (challenge.deepPath) {
      if (isDeep) next.deepOk = true;
      else next.liteOk = true;
      next.ok = Boolean(next.liteOk && next.deepOk);
    }
    if (challenge.id === "boss-voucher" && payload?.claim?.action?.to) {
      next.claimAction = payload.claim.action;
    }
    arenaChallengeState[challengeId] = next;
  };

  arenaBusy = true;
  arenaChallengeState[challengeId] = { ...prev, message: t("checking") };
  renderArenaPanel();
  try {
    const path = isDeep ? challenge.deepPath : challenge.path;
    const body = await arenaChallengeBody(challenge);
    let response;
    if (challenge.id === "hmac-chain") {
      const start = await fetch(challenge.path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      });
      if (start.status === 402) {
        response = start;
      } else {
        const started = await start.json();
        response = await fetch(challenge.submitPath, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ challengeToken: started.challengeToken, suffix: started.encodeHint }),
        });
      }
    } else {
      response = await fetch(path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
    }

    if (response.status === 402) {
      const header = response.headers.get("payment-required") || response.headers.get("PAYMENT-REQUIRED");
      arenaChallengeState[challengeId] = {
        ...prev,
        needsPayment: true,
        message: t("arenaPaymentRequired").replace("{price}", price),
        header,
        path: challenge.id === "hmac-chain" ? challenge.path : path,
        body,
      };
      if (header) {
        pay = true;
      }
      if (pay && header) {
        if (challenge.id === "hmac-chain") {
          const paidStart = await payArenaChallenge(challenge.path, {}, header);
          const started = await paidStart.json().catch(() => ({}));
          if (!paidStart.ok) throw new Error(started.error || t("errArenaAction"));
          let submit = await fetch(challenge.submitPath, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ challengeToken: started.challengeToken, suffix: started.encodeHint }),
          });
          if (submit.status === 402) {
            const submitHeader = submit.headers.get("payment-required") || submit.headers.get("PAYMENT-REQUIRED");
            submit = await payArenaChallenge(
              challenge.submitPath,
              { challengeToken: started.challengeToken, suffix: started.encodeHint },
              submitHeader,
            );
          }
          const submitJson = await submit.json().catch(() => ({}));
          if (!submit.ok) throw new Error(submitJson.error || t("errArenaAction"));
          markSuccess(submitJson);
        } else {
          const paid = await payArenaChallenge(path, body, header);
          const paidJson = await paid.json().catch(() => ({}));
          if (!paid.ok) throw new Error(paidJson.error || t("errArenaAction"));
          markSuccess(paidJson);
        }
      }
      return;
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || t("errArenaAction"));
    markSuccess(data);
  } catch (error) {
    arenaChallengeState[challengeId] = {
      ...prev,
      message: error instanceof Error ? error.message : t("errArenaAction"),
    };
  } finally {
    arenaBusy = false;
    renderArenaPanel();
  }
}

function setDocsQuestsModalOpen(open) {
  const modal = $("docs-quests-modal");
  const button = $("docs-quests-btn");
  setOverlayOpen(modal, open, syncModalOpen);
  button.setAttribute("aria-expanded", String(open));
  syncModalOpen();
  if (open) {
    closeInfoDetail();
    closeGuildRolesModal();
    closeArenaModal();
    setWalletMenuOpen(false);
    setLangMenuOpen(false);
    if (ADDRESS_PATTERN.test(activeAddress) && !$("docs-quests-address-input").value.trim()) {
      $("docs-quests-address-input").value = activeAddress;
    }
    bindDocsQuestsSpy();
    const body = docsQuestsScrollBody();
    if (body) body.scrollTop = 0;
    docsQuestsFilter = "all";
    setDocsQuestsSpy("all");
    loadDocsQuests();
    loadEquitiesLive();
    $("docs-quests-close").focus();
  } else {
    button.focus();
  }
}

function closeDocsQuestsModal() {
  if (!overlayIsOpen($("docs-quests-modal"))) return;
  if (overlayIsOpen($("tx-modal")) || overlayIsOpen($("connect-modal"))) return;
  setDocsQuestsModalOpen(false);
}

function setGuildRolesModalOpen(open) {
  const modal = $("guild-modal");
  const button = $("guild-btn");
  setOverlayOpen(modal, open, syncModalOpen);
  button.setAttribute("aria-expanded", String(open));
  syncModalOpen();
  if (open) {
    closeInfoDetail();
    closeDocsQuestsModal();
    closeArenaModal();
    setWalletMenuOpen(false);
    setLangMenuOpen(false);
    if (ADDRESS_PATTERN.test(activeAddress) && !$("guild-address-input").value.trim()) {
      $("guild-address-input").value = activeAddress;
    }
    loadGuildRoles();
    $("guild-close").focus();
  } else {
    button.focus();
  }
}

function closeGuildRolesModal() {
  if (!overlayIsOpen($("guild-modal"))) return;
  if (overlayIsOpen($("tx-modal")) || overlayIsOpen($("connect-modal"))) return;
  setGuildRolesModalOpen(false);
}

function setTxModalOpen(open) {
  const modal = $("tx-modal");
  setOverlayOpen(modal, open, syncModalOpen);
  syncModalOpen();
  if (open) {
    $("tx-consent").checked = false;
    if (txModalOwner === "quest") {
      lastQuestErrorKey = docsQuestsConfig.enabled ? "" : "docsQuestDisabled";
    } else {
      lastGuildErrorKey = guildConfig.enabled ? "" : "guildDisabled";
    }
    renderTxModal();
    $("tx-consent").focus();
  }
}

function closeTxModal() {
  if (!overlayIsOpen($("tx-modal"))) return;
  if (guildBusy || questBusy) return;
  setTxModalOpen(false);
  if (guildRolesOpen()) $("guild-close").focus();
  else if (docsQuestsOpen()) $("docs-quests-close").focus();
}

function openGuildAction(kind) {
  txModalOwner = "guild";
  guildActionKind = kind === "deploy" ? "deploy" : "tx";
  setTxModalOpen(true);
}

function openDocsQuestAction(questId) {
  txModalOwner = "quest";
  activeQuestId = questId;
  setTxModalOpen(true);
}

function guildErrorKey(error) {
  const code = walletErrorCode(error);
  if (code === 4001) return "errRejected";
  if (code === "wrong-network" || error?.message === "wrong-network") return "errWrongNetwork";
  if (error?.message === "connect-cancelled") return "errRejected";
  if (!activeProvider) return "errNoWallet";
  return "errGuild";
}

function validGuildTxAction(action) {
  return Boolean(
    action &&
      action.chainId === 8453 &&
      ADDRESS_PATTERN.test(action.to || "") &&
      typeof action.value === "string" &&
      action.value.startsWith("0x") &&
      typeof action.data === "string" &&
      action.data.toLowerCase().endsWith(ERC8021_MARKER),
  );
}

function validGuildDeployAction(action) {
  return Boolean(
    action &&
      action.chainId === 8453 &&
      action.to == null &&
      typeof action.value === "string" &&
      action.value.startsWith("0x") &&
      typeof action.data === "string" &&
      action.data.toLowerCase().endsWith(ERC8021_MARKER),
  );
}

function validDocsQuestAction(quest) {
  const action = quest?.action;
  if (!quest || !action) return false;
  if (quest.kind === "inert_deploy") return validGuildDeployAction(action);
  return validGuildTxAction(action);
}

function docsQuestErrorKey(error) {
  const code = walletErrorCode(error);
  if (code === 4001) return "errRejected";
  if (code === "wrong-network" || error?.message === "wrong-network") return "errWrongNetwork";
  if (error?.message === "connect-cancelled") return "errRejected";
  if (!activeProvider) return "errNoWallet";
  return "errDocsQuest";
}

async function sendDocsQuest() {
  if (!docsQuestsConfig.enabled) {
    lastQuestErrorKey = "docsQuestDisabled";
    renderTxModal();
    return;
  }
  if (!$("tx-consent").checked) return;

  const quest = activeQuest();
  const action = quest?.action;
  const deploy = quest?.kind === "inert_deploy";
  if (!validDocsQuestAction(quest)) {
    lastQuestErrorKey = "docsQuestDisabled";
    renderTxModal();
    return;
  }

  questBusy = true;
  lastQuestErrorKey = "";
  $("tx-submit").dataset.busyKey = "taggedConnecting";
  renderTxModal();

  try {
    const connected = await ensureConnectedProvider();
    const ethereum = connected.provider;
    const from = connected.from;
    if (!ethereum?.request || !ADDRESS_PATTERN.test(from || "")) {
      throw new Error("missing-account");
    }

    await ensureBaseMainnet(ethereum);
    $("tx-submit").dataset.busyKey = "taggedSending";
    renderTxModal();

    const tx = {
      from,
      value: action.value,
      data: action.data,
      chainId: BASE_MAINNET_CHAIN_ID,
    };
    if (!deploy) tx.to = action.to;

    const started = Date.now();
    const hash = await ethereum.request({
      method: "eth_sendTransaction",
      params: [tx],
    });

    if (!TX_HASH_PATTERN.test(String(hash || ""))) {
      throw new Error("missing-hash");
    }

    questBusy = false;
    setTxModalOpen(false);
    docsQuestsStatus = {
      key: "taggedPending",
      href: `https://basescan.org/tx/${hash}`,
    };
    renderDocsQuestsStatus();
    const report = await runVerify(hash, { poll: true });
    docsQuestLatencyMs = Date.now() - started;
    docsQuestsStatus = {
      key: report ? "docsQuestSent" : "taggedPending",
      href: `https://basescan.org/tx/${hash}`,
    };
    if (quest?.id === "upgrade-denim" && report) {
      docsQuestsStatus.key = "docsQuestsLatency";
    }
    if (ADDRESS_PATTERN.test(from) && $("docs-quests-address-input")) {
      $("docs-quests-address-input").value = from;
    }
    await loadDocsQuests();
    renderDocsQuestsStatus();
    reportAskAiQuestResult(hash, report);
  } catch (error) {
    lastQuestErrorKey = docsQuestErrorKey(error);
    questBusy = false;
    renderTxModal();
    if (askAiQuestWatch) {
      askAiQuestWatch = false;
      appendAskAiMessage("assistant", t(docsQuestErrorKey(error)));
    }
  } finally {
    questBusy = false;
    delete $("tx-submit").dataset.busyKey;
    renderTxModal();
  }
}

async function sendGuildAction() {
  if (!guildConfig.enabled) {
    lastGuildErrorKey = "guildDisabled";
    renderTxModal();
    return;
  }
  if (!$("tx-consent").checked) return;

  const deploy = guildActionKind === "deploy";
  const action = deploy ? guildConfig.deployAction : guildConfig.txAction;
  if (deploy ? !validGuildDeployAction(action) : !validGuildTxAction(action)) {
    lastGuildErrorKey = "guildDisabled";
    renderTxModal();
    return;
  }

  guildBusy = true;
  lastGuildErrorKey = "";
  $("tx-submit").dataset.busyKey = "taggedConnecting";
  renderTxModal();

  try {
    const connected = await ensureConnectedProvider();
    const ethereum = connected.provider;
    const from = connected.from;
    if (!ethereum?.request || !ADDRESS_PATTERN.test(from || "")) {
      throw new Error("missing-account");
    }

    await ensureBaseMainnet(ethereum);
    $("tx-submit").dataset.busyKey = "taggedSending";
    renderTxModal();

    const tx = {
      from,
      value: action.value,
      data: action.data,
      chainId: BASE_MAINNET_CHAIN_ID,
    };
    if (!deploy) tx.to = action.to;

    const hash = await ethereum.request({
      method: "eth_sendTransaction",
      params: [tx],
    });

    if (!TX_HASH_PATTERN.test(String(hash || ""))) {
      throw new Error("missing-hash");
    }

    guildBusy = false;
    setTxModalOpen(false);
    guildStatus = {
      key: "taggedPending",
      href: `https://basescan.org/tx/${hash}`,
    };
    renderGuildStatus();
    const report = await runVerify(hash, { poll: true });
    guildStatus = {
      key: report ? "guildSent" : "taggedPending",
      href: `https://basescan.org/tx/${hash}`,
    };
    guildClaimHot = true;
    if (ADDRESS_PATTERN.test(from) && $("guild-address-input")) {
      $("guild-address-input").value = from;
    }
    await loadGuildRoles();
    renderGuildStatus();
  } catch (error) {
    lastGuildErrorKey = guildErrorKey(error);
    guildBusy = false;
    renderTxModal();
  } finally {
    guildBusy = false;
    delete $("tx-submit").dataset.busyKey;
    renderTxModal();
  }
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
  if (error?.message === "connect-cancelled") return "errRejected";
  if (!activeProvider) return "errNoWallet";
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
    const connected = await ensureConnectedProvider();
    const ethereum = connected.provider;
    const from = connected.from;
    if (!ethereum?.request || !ADDRESS_PATTERN.test(from || "")) {
      throw new Error("missing-account");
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
    setView("checker");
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

function browserWalletChoices() {
  if (discoveredProviders.length > 0) {
    return discoveredProviders.map((item) => ({
      id: item.uuid,
      name: item.name,
      icon: item.icon,
      provider: item.provider,
      kind: "injected",
    }));
  }
  if (injectedFallback?.request) {
    return [
      {
        id: "injected-fallback",
        name: t("browserWalletFallback"),
        icon: "",
        provider: injectedFallback,
        kind: "injected",
      },
    ];
  }
  return [];
}

function renderWalletButton() {
  const button = $("wallet-connect-btn");
  if (!button) return;
  button.replaceChildren();
  if (activeAddress) {
    const dot = document.createElement("span");
    dot.className = "wallet-dot";
    dot.setAttribute("aria-hidden", "true");
    button.append(dot, document.createTextNode(shortenHex(activeAddress)));
    button.classList.add("is-connected");
    button.setAttribute("aria-haspopup", "menu");
  } else {
    button.textContent = t("connectWallet");
    button.classList.remove("is-connected");
    button.setAttribute("aria-haspopup", "dialog");
  }
}

function setWalletMenuOpen(open) {
  walletMenuOpen = Boolean(open && activeAddress);
  const menu = $("wallet-menu");
  const wrap = $("wallet-connect");
  const button = $("wallet-connect-btn");
  if (!menu || !wrap || !button) return;
  setOverlayOpen(menu, walletMenuOpen);
  wrap.classList.toggle("is-open", walletMenuOpen);
  button.setAttribute("aria-expanded", String(walletMenuOpen));
}

function renderConnectModal() {
  const list = $("browser-wallet-list");
  const empty = $("browser-wallet-empty");
  const wcButton = $("walletconnect-btn");
  const wcHint = $("walletconnect-hint");
  if (!list || !empty || !wcButton || !wcHint) return;

  const choices = browserWalletChoices();
  list.replaceChildren();
  for (const choice of choices) {
    const button = document.createElement("button");
    button.className = "wallet-option";
    button.type = "button";
    button.dataset.walletId = choice.id;

    if (choice.icon) {
      const img = document.createElement("img");
      img.className = "wallet-option-icon";
      img.src = choice.icon;
      img.alt = "";
      button.append(img);
    } else {
      const fallback = document.createElement("span");
      fallback.className = "wallet-option-icon wallet-option-wc";
      fallback.textContent = "Ξ";
      button.append(fallback);
    }

    const name = document.createElement("span");
    name.className = "wallet-option-name";
    name.textContent = choice.name;
    button.append(name);
    button.addEventListener("click", () => {
      connectBrowserWallet(choice);
    });
    list.append(button);
  }

  empty.hidden = choices.length > 0 || !providerDiscoveryReady;
  const wcEnabled = Boolean(walletConnectProjectId);
  wcButton.disabled = !wcEnabled;
  wcHint.textContent = wcEnabled ? t("walletConnectHint") : t("walletConnectDisabled");
  if (lastConnectErrorKey) showError("connect-error", t(lastConnectErrorKey));
  else showError("connect-error", "");
}

function setConnectModalOpen(open) {
  const modal = $("connect-modal");
  setOverlayOpen(modal, open, syncModalOpen);
  $("wallet-connect-btn").setAttribute("aria-expanded", String(open && !activeAddress));
  syncModalOpen();
  if (open) {
    lastConnectErrorKey = "";
    setWalletMenuOpen(false);
    setLangMenuOpen(false);
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    renderConnectModal();
    $("connect-close").focus();
  }
}

function closeConnectModal(cancelled = true) {
  if (!overlayIsOpen($("connect-modal"))) return;
  setConnectModalOpen(false);
  if (cancelled) rejectConnectWaiters(new Error("connect-cancelled"));
}

function resolveConnectWaiters() {
  const waiters = connectWaiters;
  connectWaiters = [];
  waiters.forEach((waiter) => waiter.resolve());
}

function rejectConnectWaiters(error) {
  const waiters = connectWaiters;
  connectWaiters = [];
  waiters.forEach((waiter) => waiter.reject(error));
}

function unbindProvider(provider) {
  if (!provider) return;
  try {
    provider.removeListener?.("accountsChanged", handleAccountsChanged);
    provider.removeListener?.("disconnect", handleProviderDisconnect);
    provider.off?.("accountsChanged", handleAccountsChanged);
    provider.off?.("disconnect", handleProviderDisconnect);
  } catch {
    /* ignore provider listener cleanup errors */
  }
}

function bindProvider(provider) {
  if (!provider) return;
  provider.on?.("accountsChanged", handleAccountsChanged);
  provider.on?.("disconnect", handleProviderDisconnect);
}

function handleAccountsChanged(accounts) {
  const next = Array.isArray(accounts) ? String(accounts[0] || "") : "";
  if (!ADDRESS_PATTERN.test(next)) {
    clearActiveWallet();
    return;
  }
  activeAddress = next;
  renderWalletButton();
  if ($("guild-address-input") && ADDRESS_PATTERN.test(next)) {
    $("guild-address-input").value = next;
  }
  if ($("docs-quests-address-input") && ADDRESS_PATTERN.test(next)) {
    $("docs-quests-address-input").value = next;
  }
  if ($("arena-address-input") && ADDRESS_PATTERN.test(next)) {
    $("arena-address-input").value = next;
  }
  refreshGuildIfOpen();
  refreshDocsQuestsIfOpen();
  refreshArenaIfOpen();
  if (overlayIsOpen($("board-modal"))) renderBoardPanel();
  resumeAskAiQuestAfterConnect();
}

function handleProviderDisconnect() {
  clearActiveWallet();
}

function clearActiveWallet() {
  unbindProvider(activeProvider);
  activeProvider = null;
  activeAddress = "";
  activeKind = "";
  setWalletMenuOpen(false);
  renderWalletButton();
  guildConfig = { ...guildConfig, wallet: null };
  if (guildRolesOpen()) renderGuildPanel();
  if (docsQuestsOpen()) renderDocsQuestsPanel();
  if (arenaModalOpen()) renderArenaPanel();
  if (overlayIsOpen($("board-modal"))) renderBoardPanel();
}

function setActiveWallet(provider, address, kind) {
  unbindProvider(activeProvider);
  activeProvider = provider;
  activeAddress = address;
  activeKind = kind;
  bindProvider(provider);
  renderWalletButton();
  resolveConnectWaiters();
  if ($("guild-address-input") && ADDRESS_PATTERN.test(address)) {
    $("guild-address-input").value = address;
  }
  if ($("docs-quests-address-input") && ADDRESS_PATTERN.test(address)) {
    $("docs-quests-address-input").value = address;
  }
  if ($("arena-address-input") && ADDRESS_PATTERN.test(address)) {
    $("arena-address-input").value = address;
  }
  refreshGuildIfOpen();
  refreshDocsQuestsIfOpen();
  refreshArenaIfOpen();
  if (overlayIsOpen($("board-modal"))) renderBoardPanel();
  resumeAskAiQuestAfterConnect();
}

async function connectBrowserWallet(choice) {
  lastConnectErrorKey = "";
  renderConnectModal();
  try {
    const accounts = await choice.provider.request({ method: "eth_requestAccounts" });
    const address = Array.isArray(accounts) ? String(accounts[0] || "") : "";
    if (!ADDRESS_PATTERN.test(address)) throw new Error("missing-account");
    setActiveWallet(choice.provider, address, "injected");
    setConnectModalOpen(false);
  } catch (error) {
    lastConnectErrorKey = walletErrorCode(error) === 4001 ? "errRejected" : "errConnect";
    renderConnectModal();
  }
}

async function loadWalletConnectModule() {
  return import("/vendor/walletconnect.js");
}

async function connectBaseAccount() {
  lastConnectErrorKey = "";
  const button = $("base-account-btn");
  if (button) button.disabled = true;
  try {
    const mod = await import("/vendor/base-account.js");
    const createBaseAccountSDK = mod.createBaseAccountSDK || mod.default;
    if (!createBaseAccountSDK) throw new Error("missing-base-account");
    const sdk = createBaseAccountSDK({
      appName: "Base402",
      appChainIds: [8453, 84532],
    });
    const provider = sdk.getProvider();
    let accounts = [];
    try {
      const connected = await provider.request({
        method: "wallet_connect",
        params: [{ version: "1" }],
      });
      accounts = Array.isArray(connected?.accounts)
        ? connected.accounts.map((entry) => (typeof entry === "string" ? entry : entry?.address))
        : [];
    } catch {
      accounts = await provider.request({ method: "eth_requestAccounts" });
    }
    const address = Array.isArray(accounts) ? String(accounts[0] || "") : "";
    if (!ADDRESS_PATTERN.test(address)) throw new Error("missing-account");
    setActiveWallet(provider, address, "baseaccount");
    setConnectModalOpen(false);
  } catch (error) {
    lastConnectErrorKey = walletErrorCode(error) === 4001 ? "errRejected" : "errConnect";
    renderConnectModal();
  } finally {
    if (button) button.disabled = false;
  }
}

async function connectWalletConnect() {
  if (!walletConnectProjectId) return;
  lastConnectErrorKey = "";
  const hint = $("walletconnect-hint");
  hint.textContent = t("connectingWallet");
  try {
    const mod = await loadWalletConnectModule();
    const EthereumProvider = mod.EthereumProvider || mod.default;
    if (!EthereumProvider?.init) throw new Error("missing-walletconnect");

    if (walletConnectProvider?.disconnect) {
      try {
        await walletConnectProvider.disconnect();
      } catch {
        /* ignore stale WalletConnect sessions */
      }
    }

    walletConnectProvider = await EthereumProvider.init({
      projectId: walletConnectProjectId,
      chains: [8453],
      optionalChains: [84532],
      showQrModal: true,
      metadata: {
        name: "Base402",
        description: "Base402 wallet connection",
        url: window.location.origin,
        icons: [`${window.location.origin}/favicon.ico`],
      },
      rpcMap: {
        8453: "https://mainnet.base.org",
        84532: "https://sepolia.base.org",
      },
    });

    setConnectModalOpen(false);
    await walletConnectProvider.connect();
    const accounts =
      walletConnectProvider.accounts ||
      (await walletConnectProvider.request({ method: "eth_accounts" }));
    const address = Array.isArray(accounts) ? String(accounts[0] || "") : "";
    if (!ADDRESS_PATTERN.test(address)) throw new Error("missing-account");
    setActiveWallet(walletConnectProvider, address, "walletconnect");
  } catch (error) {
    lastConnectErrorKey = walletErrorCode(error) === 4001 ? "errRejected" : "errConnect";
    setConnectModalOpen(true);
    renderConnectModal();
  }
}

async function disconnectWallet() {
  const provider = activeProvider;
  const kind = activeKind;
  clearActiveWallet();
  if (kind === "walletconnect" && provider?.disconnect) {
    try {
      await provider.disconnect();
    } catch {
      /* ignore WalletConnect disconnect errors */
    }
  }
  try {
    await provider?.request?.({
      method: "wallet_revokePermissions",
      params: [{ eth_accounts: {} }],
    });
  } catch {
    /* ignore wallet_revokePermissions errors */
  }
}

async function ensureConnectedProvider() {
  if (activeProvider?.request && ADDRESS_PATTERN.test(activeAddress)) {
    return { provider: activeProvider, from: activeAddress };
  }

  const choices = browserWalletChoices();
  if (choices.length === 1 && !walletConnectProjectId) {
    await connectBrowserWallet(choices[0]);
    if (activeProvider?.request && ADDRESS_PATTERN.test(activeAddress)) {
      return { provider: activeProvider, from: activeAddress };
    }
  }

  setConnectModalOpen(true);
  await new Promise((resolve, reject) => {
    connectWaiters.push({ resolve, reject });
  });
  if (!activeProvider?.request || !ADDRESS_PATTERN.test(activeAddress)) {
    throw new Error("connect-cancelled");
  }
  return { provider: activeProvider, from: activeAddress };
}

async function loadWalletConfig() {
  try {
    const response = await fetch("/api/public/wallet-config");
    const data = await response.json();
    const projectId = typeof data?.walletConnectProjectId === "string" ? data.walletConnectProjectId.trim() : "";
    walletConnectProjectId = projectId || null;
  } catch {
    walletConnectProjectId = null;
  }
  renderConnectModal();
}

function rememberProvider(detail) {
  const info = detail?.info;
  const provider = detail?.provider;
  if (!info?.uuid || !provider?.request) return;
  if (discoveredProviders.some((item) => item.uuid === info.uuid)) return;
  discoveredProviders.push({
    uuid: info.uuid,
    name: info.name || t("browserWalletFallback"),
    icon: info.icon || "",
    rdns: info.rdns || "",
    provider,
  });
  renderConnectModal();
}

window.addEventListener("eip6963:announceProvider", (event) => {
  rememberProvider(event.detail);
});
window.dispatchEvent(new Event("eip6963:requestProvider"));
setTimeout(() => {
  providerDiscoveryReady = true;
  if (discoveredProviders.length === 0 && window.ethereum?.request) {
    injectedFallback = window.ethereum;
  }
  renderConnectModal();
}, 250);

$("wallet-connect-btn").addEventListener("click", (event) => {
  event.stopPropagation();
  if (activeAddress) {
    setLangMenuOpen(false);
    setWalletMenuOpen(!walletMenuOpen);
    return;
  }
  setConnectModalOpen(true);
});

$("wallet-check-btn").addEventListener("click", async () => {
  if (!ADDRESS_PATTERN.test(activeAddress)) return;
  setWalletMenuOpen(false);
  setView("checker");
  setMode("wallet");
  $("wallet-input").value = activeAddress;
  $("wallet-form").requestSubmit();
});

$("wallet-copy-btn").addEventListener("click", async () => {
  if (!activeAddress) return;
  const button = $("wallet-copy-btn");
  try {
    await navigator.clipboard.writeText(activeAddress);
    button.textContent = t("copiedAddress");
  } catch {
    button.textContent = t("errGeneric");
  }
  clearTimeout(copyResetTimer);
  copyResetTimer = setTimeout(() => {
    button.textContent = t("copyAddress");
  }, 1200);
});

$("wallet-disconnect-btn").addEventListener("click", () => {
  setWalletMenuOpen(false);
  disconnectWallet();
});

$("connect-close").addEventListener("click", () => closeConnectModal(true));
$("connect-backdrop").addEventListener("click", () => closeConnectModal(true));
$("walletconnect-btn").addEventListener("click", () => {
  connectWalletConnect();
});
$("base-account-btn")?.addEventListener("click", () => {
  connectBaseAccount();
});

$("wallet-tx-toggle").addEventListener("click", () => {
  walletTxOpen = !walletTxOpen;
  renderWalletTransactions();
});
$("wallet-tx-all").addEventListener("click", () => {
  walletTxFilter = "all";
  renderWalletTransactions();
});
$("wallet-tx-tagged").addEventListener("click", () => {
  walletTxFilter = "tagged";
  renderWalletTransactions();
});

$("guild-btn").addEventListener("click", (event) => {
  event.stopPropagation();
  setGuildRolesModalOpen(!overlayIsOpen($("guild-modal")));
});
$("docs-quests-btn").addEventListener("click", (event) => {
  event.stopPropagation();
  setDocsQuestsModalOpen(!overlayIsOpen($("docs-quests-modal")));
});
$("arena-btn").addEventListener("click", (event) => {
  event.stopPropagation();
  setArenaModalOpen(!overlayIsOpen($("arena-modal")));
});
$("arena-close").addEventListener("click", closeArenaModal);
$("arena-backdrop").addEventListener("click", closeArenaModal);
$("arena-address-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("arena-check-btn");
  button.disabled = true;
  button.textContent = t("checking");
  setText("arena-progress", t("arenaChecking"));
  try {
    await loadArenaStatus();
  } finally {
    button.disabled = false;
    button.textContent = t("arenaCheck");
  }
});
$("arena-connect-btn").addEventListener("click", () => setConnectModalOpen(true));
$("arena-refresh").addEventListener("click", () => {
  loadArena()
    .then(() => loadArenaActions())
    .then(() => loadArenaStatus());
});
$("arena-quest-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-arena-quest]");
  if (!button || button.disabled) return;
  sendArenaQuest(button.dataset.arenaQuest);
});
$("arena-challenge-list").addEventListener("click", (event) => {
  const claimBtn = event.target.closest("[data-arena-boss-claim]");
  if (claimBtn && !claimBtn.disabled) {
    claimArenaBossBadge();
    return;
  }
  const button = event.target.closest("[data-arena-challenge]");
  if (!button || button.disabled) return;
  const id = button.dataset.arenaChallenge;
  const depth = button.dataset.arenaDepth || "lite";
  runArenaChallenge(id, true, depth);
});
document.querySelectorAll("#arena-track-tabs [data-arena-track]").forEach((button) => {
  button.addEventListener("click", () => {
    arenaTrackFilter = button.dataset.arenaTrack || "all";
    renderArenaPanel();
  });
});
$("docs-quests-close").addEventListener("click", closeDocsQuestsModal);
$("docs-quests-backdrop").addEventListener("click", closeDocsQuestsModal);
$("docs-quests-refresh").addEventListener("click", () => {
  loadDocsQuests();
});
$("docs-quests-connect-btn").addEventListener("click", () => setConnectModalOpen(true));
$("docs-quests-address-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const address = $("docs-quests-address-input").value.trim();
  if (address && !ADDRESS_PATTERN.test(address)) {
    lastQuestErrorKey = "";
    showError("docs-quests-error", t("errAddress"));
    return;
  }
  const button = $("docs-quests-check-btn");
  button.disabled = true;
  button.textContent = t("checking");
  try {
    await loadDocsQuests();
  } finally {
    button.disabled = false;
    button.textContent = t("docsQuestsCheck");
  }
});
document.querySelectorAll("#docs-quests-filters [data-section]").forEach((button) => {
  button.addEventListener("click", () => {
    scrollDocsQuestsTo(button.dataset.section || "all");
  });
});
bindDocsQuestsSpy();
$("guild-close").addEventListener("click", closeGuildRolesModal);
$("guild-backdrop").addEventListener("click", closeGuildRolesModal);
$("guild-address-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const address = $("guild-address-input").value.trim();
  if (address && !ADDRESS_PATTERN.test(address)) {
    lastGuildErrorKey = "";
    showError("guild-error", t("errAddress"));
    return;
  }
  const button = $("guild-check-btn");
  button.disabled = true;
  button.textContent = t("checking");
  try {
    await loadGuildRoles();
  } finally {
    button.disabled = false;
    button.textContent = t("guildCheck");
  }
});

$("tagged-btn").addEventListener("click", () => setTaggedModalOpen(true));
$("tagged-close").addEventListener("click", closeTaggedModal);
$("tagged-cancel").addEventListener("click", closeTaggedModal);
$("tagged-backdrop").addEventListener("click", closeTaggedModal);
$("tagged-consent").addEventListener("change", () => renderTaggedModal());
$("tagged-submit").addEventListener("click", () => {
  sendTaggedTransaction();
});

$("guild-connect-btn").addEventListener("click", () => setConnectModalOpen(true));
$("tx-close").addEventListener("click", closeTxModal);
$("tx-cancel").addEventListener("click", closeTxModal);
$("tx-backdrop").addEventListener("click", closeTxModal);
$("tx-consent").addEventListener("change", () => renderTxModal());
$("tx-submit").addEventListener("click", () => {
  if (txModalOwner === "quest") sendDocsQuest();
  else sendGuildAction();
});

function utf8ToHex(text) {
  return `0x${Array.from(new TextEncoder().encode(String(text || "")))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")}`;
}

function boardModalOpen() {
  return overlayIsOpen($("board-modal"));
}

function renderBoardPanel() {
  const list = $("board-list");
  const empty = $("board-empty");
  const status = $("board-wallet-status");
  const connect = $("board-connect-btn");
  if (!list || !empty || !status || !connect) return;

  if (activeAddress) {
    status.textContent = t("docsQuestsConnected").replace("{address}", shortenHex(activeAddress));
    connect.hidden = true;
  } else {
    status.textContent = t("boardNeedWallet");
    connect.hidden = false;
    connect.textContent = t("connectWallet");
  }

  const rows = Array.isArray(boardConfig?.rows) ? boardConfig.rows : [];
  list.replaceChildren();
  empty.hidden = rows.length > 0;
  for (const row of rows) {
    const article = document.createElement("article");
    article.className = "board-row";
    const rank = document.createElement("span");
    rank.className = "board-rank";
    rank.textContent = String(row.rank || "");
    const copy = document.createElement("div");
    const name = document.createElement("div");
    name.className = "board-name";
    name.textContent = row.display || shortenHex(row.address || "");
    const meta = document.createElement("div");
    meta.className = "board-meta";
    meta.textContent = t("boardScore")
      .replace("{arena}", String(row.arenaCompleted || 0))
      .replace("{quests}", String(row.questsCompleted || 0));
    copy.append(name, meta);
    article.append(rank, copy);
    list.append(article);
  }

  if (lastBoardErrorKey) showError("board-error", t(lastBoardErrorKey));
  else showError("board-error", "");
}

async function loadLeaderboard() {
  try {
    const response = await fetch("/api/public/leaderboard");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "board");
    boardConfig = data || { rows: [], total: 0 };
    lastBoardErrorKey = "";
  } catch {
    boardConfig = { rows: [], total: 0 };
    lastBoardErrorKey = "errBoard";
  }
  renderBoardPanel();
}

function setBoardModalOpen(open) {
  const modal = $("board-modal");
  if (!modal) return;
  setOverlayOpen(modal, open, syncModalOpen);
  syncModalOpen();
  if (open) {
    closeInfoDetail();
    closeGuildRolesModal();
    closeDocsQuestsModal();
    setWalletMenuOpen(false);
    setLangMenuOpen(false);
    loadLeaderboard();
    $("board-close")?.focus();
  }
}

function closeBoardModal() {
  if (!boardModalOpen()) return;
  if (overlayIsOpen($("tx-modal")) || overlayIsOpen($("connect-modal"))) return;
  setBoardModalOpen(false);
}

function setBuildModalOpen(open) {
  const modal = $("build-modal");
  if (!modal) return;
  setOverlayOpen(modal, open, syncModalOpen);
  syncModalOpen();
  if (open) {
    closeInfoDetail();
    closeBoardModal();
    $("build-close")?.focus();
  }
}

function closeBuildModal() {
  if (!overlayIsOpen($("build-modal"))) return;
  setBuildModalOpen(false);
}

async function linkBoardHandle(event) {
  event.preventDefault();
  lastBoardErrorKey = "";
  if (!ADDRESS_PATTERN.test(activeAddress) || !activeProvider?.request) {
    lastBoardErrorKey = "boardNeedWallet";
    renderBoardPanel();
    setConnectModalOpen(true);
    return;
  }
  const handle = String($("board-handle-input")?.value || "").trim();
  const button = $("board-link-btn");
  if (button) {
    button.disabled = true;
    button.textContent = t("boardLinking");
  }
  try {
    const challenge = await fetch(
      `/api/public/leaderboard/challenge?address=${encodeURIComponent(activeAddress)}&handle=${encodeURIComponent(handle)}`,
    ).then((res) => res.json());
    if (!challenge?.message) throw new Error("challenge");
    const signature = await activeProvider.request({
      method: "personal_sign",
      params: [utf8ToHex(challenge.message), activeAddress],
    });
    const linked = await fetch("/api/public/leaderboard/link", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        address: activeAddress,
        handle,
        message: challenge.message,
        signature,
      }),
    }).then((res) => res.json());
    if (!linked?.ok) throw new Error(linked?.error || "link");
    lastBoardErrorKey = "";
    await loadLeaderboard();
    showError("board-error", t("boardLinkOk"));
  } catch (error) {
    lastBoardErrorKey = walletErrorCode(error) === 4001 ? "errRejected" : "errBoardLink";
    renderBoardPanel();
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = t("boardLink");
    }
  }
}

async function shareBoardProgress() {
  const address = ADDRESS_PATTERN.test(activeAddress) ? activeAddress : "";
  if (!address) {
    lastBoardErrorKey = "boardNeedWallet";
    renderBoardPanel();
    setConnectModalOpen(true);
    return;
  }
  const url = `${window.location.origin}/share/progress?address=${encodeURIComponent(address)}`;
  try {
    await navigator.clipboard.writeText(url);
    showError("board-error", t("boardShareCopied"));
  } catch {
    window.open(url, "_blank", "noopener");
  }
}

$("arena-board-btn")?.addEventListener("click", () => setBoardModalOpen(true));
$("board-close")?.addEventListener("click", closeBoardModal);
$("board-backdrop")?.addEventListener("click", closeBoardModal);
$("board-refresh")?.addEventListener("click", () => loadLeaderboard());
$("board-connect-btn")?.addEventListener("click", () => setConnectModalOpen(true));
$("board-handle-form")?.addEventListener("submit", linkBoardHandle);
$("board-share-btn")?.addEventListener("click", () => shareBoardProgress());
$("board-first-btn")?.addEventListener("click", () => {
  closeBoardModal();
  setArenaModalOpen(true);
});
$("build-close")?.addEventListener("click", closeBuildModal);
$("build-backdrop")?.addEventListener("click", closeBuildModal);

applyI18n();
startGrid();
loadTaggedConfig();
loadWalletConfig();
loadGuildRoles();
loadDocsQuests();
setView("home");
setMode(currentMode);
document.querySelector(".shell").dataset.mode = currentMode;
