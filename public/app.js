const $ = (id) => document.getElementById(id);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const LANG_KEY = "base402-lang";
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
      "An instant verifier for Base onchain builder attribution (ERC-8021), built for Base Build Season. It checks whether a Base transaction or wallet carries a Builder Code suffix appended to transaction calldata.",
    aboutWhyTitle: "Why does it matter?",
    aboutWhyBody:
      "Base uses ERC-8021 Builder Codes to attribute real onchain activity back to the apps and builders behind it — making onchain impact verifiable for Base Build Season, ecosystem analytics, leaderboards, and grants.",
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
    aboutHowConnect:
      "Connect Wallet — connect via browser wallets or WalletConnect QR to check your own wallet or send a tagged transaction.",
    aboutHowGuild:
      "Guild Roles — check Base Mainnet Guild requirements and send a consented fee transaction or inert contract deploy.",
    aboutHowDocsQuests:
      "Docs Quests — complete 12 onchain quests across the Base docs with tagged Mainnet transactions.",
    aboutHowArena:
      "Sepolia Arena — free activity on Base Sepolia testnet with faucet ETH and USDC. No real funds required.",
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
    docsQuestsBtn: "Docs Quests",
    docsQuestsAria: "Open Docs Quests",
    docsQuestsKicker: "Base Docs",
    docsQuestsTitle: "Docs Quests",
    docsQuestsSubtitle: "Complete 12 onchain quests across the Base docs.",
    docsQuestsClose: "Close",
    docsQuestsAddressLabel: "Wallet address",
    docsQuestsAddressPlaceholder: "Paste a Base wallet address",
    docsQuestsCheck: "Check",
    docsQuestsRefresh: "Refresh",
    docsQuestsProgress: "{n} / 12 completed",
    docsQuestsFilterAll: "All",
    docsQuestsFilterGetStarted: "Get Started",
    docsQuestsFilterBuild: "Build on Base",
    docsQuestsFilterSdks: "SDKs & APIs",
    docsQuestsFilterChain: "Base Chain",
    docsQuestsFilterSpecs: "Specifications",
    docsQuestsFilterUpgrades: "Upgrades",
    docsQuestsNeedWallet: "Connect a wallet or paste an address to track progress.",
    docsQuestsConnected: "Connected {address}",
    docsQuestsChecked: "Checked {address}",
    docsQuestsRun: "Run · {fee}",
    docsQuestsDone: "Done",
    docsQuestsReady: "Ready",
    docsQuestsDocs: "docs.base.org ↗",
    docsQuestsLatency: "Confirmed in {n} ms",
    docsQuestModalTxTitle: "Send a Docs Quest transaction",
    docsQuestModalDeployTitle: "Deploy a minimal inert contract",
    docsQuestKindTx: "Simple ETH transfer",
    docsQuestKindDeploy: "Minimal inert contract deploy",
    docsQuestSubmitTx: "Send transaction",
    docsQuestSubmitDeploy: "Deploy contract",
    docsQuestDisabled: "Docs Quests stay unavailable until this app is configured.",
    docsQuestSent: "Quest confirmed.",
    errDocsQuest: "Could not complete that Docs Quest.",
    errDocsQuestsStatus: "Could not load Docs Quests.",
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
    arenaNeedWallet: "Connect Wallet",
    arenaConnected: "Connected {address}",
    arenaChecked: "Checked {address}",
    arenaBatchUnsupported: "This wallet does not support EIP-5792 batching. Use a batch-capable Base wallet.",
    arenaEoaSponsored: "This connected account is an EOA. Quest 4 needs a Smart Account / Paymaster so msg.sender is not tx.origin.",
    arenaPreviewAction: "Quest actions unlock after the Base Sepolia arena contract is configured.",
    arenaTxPending: "Transaction submitted. Waiting for confirmation…",
    arenaTxConfirmed: "Transaction confirmed.",
    arenaRunChallenge: "Run Challenge",
    arenaPayChallenge: "Pay test USDC and retry",
    arenaPaymentRequired: "402 Payment Required · {price} test USDC on Base Sepolia",
    arenaChallengeOk: "Challenge completed.",
    arenaPreviewStatus: "preview / not_deployed",
    arenaOwned: "owned",
    arenaMissing: "not minted",
    errArena: "Could not load Sepolia Arena.",
    errArenaStatus: "Could not read arena progress.",
    errArenaAction: "Could not complete that Arena action.",
    aboutHowArena:
      "Sepolia Arena — free activity on Base Sepolia testnet with faucet ETH and USDC. No real funds required.",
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
      "Un verificador instantáneo de la atribución onchain de builders en Base (ERC-8021), creado para Base Build Season. Comprueba si una transacción o wallet de Base lleva un sufijo de Builder Code añadido a los datos de la transacción.",
    aboutWhyTitle: "¿Por qué importa?",
    aboutWhyBody:
      "Base usa los Builder Codes de ERC-8021 para atribuir la actividad onchain real a las apps y builders que hay detrás. Así el impacto onchain se puede verificar para Base Build Season, la analítica del ecosistema, los rankings y los grants.",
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
    aboutHowConnect:
      "Conectar wallet — conéctate con wallets del navegador o un QR de WalletConnect para revisar tu wallet o enviar una transacción etiquetada.",
    aboutHowGuild:
      "Roles de Guild — revisa requisitos de Guild en Base Mainnet y envía una transacción con tarifa o un deploy inerte, siempre con consentimiento.",
    aboutHowDocsQuests:
      "Misiones Docs — completa 12 misiones onchain de la documentación de Base con transacciones etiquetadas en Mainnet.",
    aboutHowArena:
      "Arena Sepolia — actividad gratuita en el testnet Base Sepolia con ETH y USDC de faucet. No se necesitan fondos reales.",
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
    docsQuestsBtn: "Misiones Docs",
    arenaBtn: "Arena Sepolia",
    arenaAria: "Abrir Arena Sepolia",
    docsQuestsAria: "Abrir Misiones Docs",
    docsQuestsKicker: "Docs de Base",
    docsQuestsTitle: "Misiones Docs",
    docsQuestsSubtitle: "Completa 12 misiones onchain de la documentación de Base.",
    docsQuestsClose: "Cerrar",
    docsQuestsAddressLabel: "Dirección de wallet",
    docsQuestsAddressPlaceholder: "Pega una dirección de wallet de Base",
    docsQuestsCheck: "Revisar",
    docsQuestsRefresh: "Actualizar",
    docsQuestsProgress: "{n} / 12 completadas",
    docsQuestsFilterAll: "Todas",
    docsQuestsFilterGetStarted: "Primeros pasos",
    docsQuestsFilterBuild: "Construir en Base",
    docsQuestsFilterSdks: "SDKs y APIs",
    docsQuestsFilterChain: "Cadena Base",
    docsQuestsFilterSpecs: "Especificaciones",
    docsQuestsFilterUpgrades: "Actualizaciones",
    docsQuestsNeedWallet: "Conecta una wallet o pega una dirección para seguir el progreso.",
    docsQuestsConnected: "Conectada {address}",
    docsQuestsChecked: "Revisada {address}",
    docsQuestsRun: "Ejecutar · {fee}",
    docsQuestsDone: "Hecho",
    docsQuestsReady: "Listo",
    docsQuestsDocs: "docs.base.org ↗",
    docsQuestsLatency: "Confirmada en {n} ms",
    docsQuestModalTxTitle: "Enviar una transacción de Misión Docs",
    docsQuestModalDeployTitle: "Desplegar un contrato inerte mínimo",
    docsQuestKindTx: "Transferencia ETH simple",
    docsQuestKindDeploy: "Deploy de contrato inerte mínimo",
    docsQuestSubmitTx: "Enviar transacción",
    docsQuestSubmitDeploy: "Desplegar contrato",
    docsQuestDisabled: "Las Misiones Docs no están disponibles hasta configurar la app.",
    docsQuestSent: "Misión confirmada.",
    errDocsQuest: "No se pudo completar esa Misión Docs.",
    errDocsQuestsStatus: "No se pudieron cargar las Misiones Docs.",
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
    arenaBtn: "Arena Sepolia",
    arenaAria: "Abrir Arena Sepolia",
    arenaTitle: "Arena Sepolia",
    arenaFreeBadge: "Actividad de testnet gratuita",
    arenaSubtitle:
      "Actividad gratuita — funciona en el testnet Base Sepolia con ETH y USDC de faucet gratuitos, no se necesitan fondos reales",
    arenaCheck: "Revisar",
    arenaTrack1: "Pista 1 — Misiones ERC-8021 on-chain",
    arenaTrack2: "Pista 2 — Retos x402 v2",
    arenaSnippets: "Fragmentos copiables",
    arenaCopy: "Copiar",
    aboutHowArena:
      "Arena Sepolia — actividad gratuita en el testnet Base Sepolia con ETH y USDC de faucet. No se necesitan fondos reales.",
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
      "面向 Base Build Season 的即时验证工具，用于检查 Base 链上 Builder 归属（ERC-8021）。它会查看 Base 交易或钱包的 calldata 是否带有 Builder Code 后缀。",
    aboutWhyTitle: "为什么重要？",
    aboutWhyBody:
      "Base 使用 ERC-8021 Builder Code，把真实的链上活动归属到背后的应用和 Builder。这样就能为 Base Build Season、生态分析、排行榜和资助核验链上影响。",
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
    aboutHowConnect: "连接钱包 — 通过浏览器钱包或 WalletConnect 二维码连接，检查自己的钱包或发送标记交易。",
    aboutHowGuild: "Guild 角色 — 检查 Base 主网 Guild 条件，并在确认后发送手续费交易或部署惰性合约。",
    aboutHowDocsQuests: "文档任务 — 通过 Base 主网标记交易完成 Base 文档中的 12 个链上任务。",
    aboutHowArena: "Sepolia 竞技场 — Base Sepolia 测试网上的免费活动，使用水龙头 ETH 和 USDC，无需真实资金。",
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
    docsQuestsBtn: "文档任务",
    arenaBtn: "Sepolia竞技场",
    arenaAria: "打开 Sepolia 竞技场",
    docsQuestsAria: "打开文档任务",
    docsQuestsKicker: "Base 文档",
    docsQuestsTitle: "文档任务",
    docsQuestsSubtitle: "完成 Base 文档中的 12 个链上任务。",
    docsQuestsClose: "关闭",
    docsQuestsAddressLabel: "钱包地址",
    docsQuestsAddressPlaceholder: "粘贴 Base 钱包地址",
    docsQuestsCheck: "检查",
    docsQuestsRefresh: "刷新",
    docsQuestsProgress: "已完成 {n} / 12",
    docsQuestsFilterAll: "全部",
    docsQuestsFilterGetStarted: "开始使用",
    docsQuestsFilterBuild: "在 Base 上构建",
    docsQuestsFilterSdks: "SDK 与 API",
    docsQuestsFilterChain: "Base 链",
    docsQuestsFilterSpecs: "规范",
    docsQuestsFilterUpgrades: "升级",
    docsQuestsNeedWallet: "连接钱包或粘贴地址以跟踪进度。",
    docsQuestsConnected: "已连接 {address}",
    docsQuestsChecked: "已检查 {address}",
    docsQuestsRun: "执行 · {fee}",
    docsQuestsDone: "完成",
    docsQuestsReady: "就绪",
    docsQuestsDocs: "docs.base.org ↗",
    docsQuestsLatency: "{n} 毫秒内确认",
    docsQuestModalTxTitle: "发送文档任务交易",
    docsQuestModalDeployTitle: "部署最小惰性合约",
    docsQuestKindTx: "简单 ETH 转账",
    docsQuestKindDeploy: "最小惰性合约部署",
    docsQuestSubmitTx: "发送交易",
    docsQuestSubmitDeploy: "部署合约",
    docsQuestDisabled: "应用完成配置前，文档任务不可用。",
    docsQuestSent: "任务已确认。",
    errDocsQuest: "无法完成该文档任务。",
    errDocsQuestsStatus: "无法加载文档任务。",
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
    questUpgradeDenimDesc: "发送标记交易并测量 Base 确认延迟。",
    arenaTitle: "Sepolia竞技场",
    arenaFreeBadge: "免费测试网活动",
    arenaSubtitle: "免费活动 — 在 Base Sepolia 测试网运行，使用水龙头免费测试 ETH 和 USDC，无需真实资金",
    arenaCheck: "检查",
    arenaTrack1: "赛道 1 — 链上 ERC-8021 任务",
    arenaTrack2: "赛道 2 — x402 v2 挑战",
    arenaCopy: "复制",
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
      "Base Build Season 向けに作られた、Base のオンチェーン Builder 帰属（ERC-8021）の即時検証ツールです。Base のトランザクションやウォレットの calldata に Builder Code のサフィックスが付いているかを確認します。",
    aboutWhyTitle: "なぜ重要？",
    aboutWhyBody:
      "Base は ERC-8021 Builder Code を使い、実際のオンチェーン活動を背後のアプリと Builder に帰属させます。これにより Base Build Season、エコシステム分析、リーダーボード、グラント向けにオンチェーンの影響を検証できます。",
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
    aboutHowConnect:
      "ウォレット接続 — ブラウザウォレットまたは WalletConnect の QR で接続し、自分のウォレット確認やタグ付き取引の送信ができます。",
    aboutHowGuild:
      "Guildロール — Base メインネットの Guild 条件を確認し、同意のうえで手数料取引または不活性コントラクトのデプロイを送れます。",
    aboutHowDocsQuests:
      "Docsクエスト — タグ付きメインネット取引で Base Docs の 12 件のオンチェーンクエストを完了します。",
    aboutHowArena:
      "Sepoliaアリーナ — Base Sepolia テストネットの無料アクティビティです。フォーセットの ETH と USDC を使い、実際の資金は不要です。",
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
    docsQuestsBtn: "Docsクエスト",
    arenaBtn: "Sepoliaアリーナ",
    arenaAria: "Sepoliaアリーナを開く",
    docsQuestsAria: "Docsクエストを開く",
    docsQuestsKicker: "Base Docs",
    docsQuestsTitle: "Docsクエスト",
    docsQuestsSubtitle: "Base Docs の 12 件のオンチェーンクエストを完了します。",
    docsQuestsClose: "閉じる",
    docsQuestsAddressLabel: "ウォレットアドレス",
    docsQuestsAddressPlaceholder: "Base のウォレットアドレスを貼り付け",
    docsQuestsCheck: "確認",
    docsQuestsRefresh: "更新",
    docsQuestsProgress: "{n} / 12 完了",
    docsQuestsFilterAll: "すべて",
    docsQuestsFilterGetStarted: "はじめに",
    docsQuestsFilterBuild: "Base でビルド",
    docsQuestsFilterSdks: "SDK と API",
    docsQuestsFilterChain: "Base チェーン",
    docsQuestsFilterSpecs: "仕様",
    docsQuestsFilterUpgrades: "アップグレード",
    docsQuestsNeedWallet: "進捗を確認するにはウォレットを接続するかアドレスを貼り付けてください。",
    docsQuestsConnected: "接続中 {address}",
    docsQuestsChecked: "確認済み {address}",
    docsQuestsRun: "実行 · {fee}",
    docsQuestsDone: "完了",
    docsQuestsReady: "準備完了",
    docsQuestsDocs: "docs.base.org ↗",
    docsQuestsLatency: "{n} ms で確認",
    docsQuestModalTxTitle: "Docsクエスト取引を送信",
    docsQuestModalDeployTitle: "最小の不活性コントラクトをデプロイ",
    docsQuestKindTx: "シンプルな ETH 送金",
    docsQuestKindDeploy: "最小の不活性コントラクトデプロイ",
    docsQuestSubmitTx: "取引を送信",
    docsQuestSubmitDeploy: "コントラクトをデプロイ",
    docsQuestDisabled: "アプリの設定が完了するまで Docsクエストは使えません。",
    docsQuestSent: "クエストが確認されました。",
    errDocsQuest: "その Docsクエストを完了できませんでした。",
    errDocsQuestsStatus: "Docsクエストを読み込めませんでした。",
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
    arenaTitle: "Sepoliaアリーナ",
    arenaFreeBadge: "無料テストネット活動",
    arenaSubtitle:
      "無料アクティビティ — Base Sepolia テストネットで動作し、フォーセットの無料テスト ETH と USDC を使います。実際の資金は不要です",
    arenaCheck: "確認",
    arenaTrack1: "トラック 1 — オンチェーン ERC-8021 クエスト",
    arenaTrack2: "トラック 2 — x402 v2 チャレンジ",
    arenaCopy: "コピー",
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
      "Мгновенная проверка ончейн-атрибуции билдеров Base (ERC-8021), созданная для Base Build Season. Она смотрит, есть ли у транзакции или кошелька Base суффикс Builder Code в calldata.",
    aboutWhyTitle: "Почему это важно?",
    aboutWhyBody:
      "Base использует Builder Code стандарта ERC-8021, чтобы привязать реальную ончейн-активность к приложениям и билдерам. Так ончейн-влияние можно проверить для Base Build Season, аналитики экосистемы, таблиц лидеров и грантов.",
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
    aboutHowConnect:
      "Подключить кошелёк — подключитесь через кошелёк браузера или QR WalletConnect, чтобы проверить свой кошелёк или отправить транзакцию с тегом.",
    aboutHowGuild:
      "Роли Guild — проверьте требования Guild в Base Mainnet и после согласия отправьте транзакцию с комиссией или разверните инертный контракт.",
    aboutHowDocsQuests:
      "Квесты Docs — выполните 12 ончейн-квестов документации Base с tagged-транзакциями Mainnet.",
    aboutHowArena:
      "Арена Sepolia — бесплатная активность в тестнете Base Sepolia на ETH и USDC из кранов. Реальные средства не нужны.",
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
    docsQuestsBtn: "Квесты Docs",
    arenaBtn: "Арена Sepolia",
    arenaAria: "Открыть арену Sepolia",
    docsQuestsAria: "Открыть квесты Docs",
    docsQuestsKicker: "Документация Base",
    docsQuestsTitle: "Квесты Docs",
    docsQuestsSubtitle: "Выполните 12 ончейн-квестов по документации Base.",
    docsQuestsClose: "Закрыть",
    docsQuestsAddressLabel: "Адрес кошелька",
    docsQuestsAddressPlaceholder: "Вставьте адрес кошелька Base",
    docsQuestsCheck: "Проверить",
    docsQuestsRefresh: "Обновить",
    docsQuestsProgress: "{n} / 12 выполнено",
    docsQuestsFilterAll: "Все",
    docsQuestsFilterGetStarted: "Начало работы",
    docsQuestsFilterBuild: "Сборка на Base",
    docsQuestsFilterSdks: "SDK и API",
    docsQuestsFilterChain: "Сеть Base",
    docsQuestsFilterSpecs: "Спецификации",
    docsQuestsFilterUpgrades: "Обновления",
    docsQuestsNeedWallet: "Подключите кошелёк или вставьте адрес, чтобы отслеживать прогресс.",
    docsQuestsConnected: "Подключён {address}",
    docsQuestsChecked: "Проверен {address}",
    docsQuestsRun: "Запуск · {fee}",
    docsQuestsDone: "Готово",
    docsQuestsReady: "Можно начать",
    docsQuestsDocs: "docs.base.org ↗",
    docsQuestsLatency: "Подтверждено за {n} мс",
    docsQuestModalTxTitle: "Отправить транзакцию квеста Docs",
    docsQuestModalDeployTitle: "Развернуть минимальный инертный контракт",
    docsQuestKindTx: "Простой перевод ETH",
    docsQuestKindDeploy: "Деплой минимального инертного контракта",
    docsQuestSubmitTx: "Отправить транзакцию",
    docsQuestSubmitDeploy: "Развернуть контракт",
    docsQuestDisabled: "Квесты Docs недоступны, пока приложение не настроено.",
    docsQuestSent: "Квест подтверждён.",
    errDocsQuest: "Не удалось выполнить этот квест Docs.",
    errDocsQuestsStatus: "Не удалось загрузить квесты Docs.",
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
    arenaTitle: "Арена Sepolia",
    arenaFreeBadge: "Бесплатная активность",
    arenaSubtitle:
      "Бесплатная активность — работает в тестнете Base Sepolia на бесплатных тестовых ETH и USDC из кранов, реальные средства не нужны",
    arenaCheck: "Проверить",
    arenaTrack1: "Трек 1 — ончейн-квесты ERC-8021",
    arenaTrack2: "Трек 2 — испытания x402 v2",
    arenaCopy: "Копировать",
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
let docsQuestsConfig = { enabled: false, quests: [], completedCount: 0, total: 12 };
let arenaConfig = { contract: { status: "not_deployed" }, tracks: { track1: { quests: [] }, track2: { challenges: [] } } };
let arenaStatus = null;
let arenaActions = null;
let arenaBusy = false;
let arenaTxStatus = null;
const arenaChallengeState = {};
let taggedStatus = null;
let guildStatus = null;
let docsQuestsStatus = null;
let guildActionKind = "tx";
let guildClaimHot = false;
let txModalOwner = "guild";
let activeQuestId = "";
let docsQuestsFilter = "all";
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
  setText("wallet-kicker", attributed ? t("pass") : t("fail"));
  setText("wallet-title", empty ? t("noTxs") : attributed ? t("tagged") : t("notTagged"));
  setText("wallet-network", networkName(lastWallet.network));
  setText("wallet-tagged", `${lastWallet.taggedCount} / ${lastWallet.checkedCount}`);
  setText("wallet-activity", formatTime(lastWallet.latestTaggedAt || lastWallet.latestActivityAt));
  $("wallet-link").href = lastWallet.explorerUrl || "#";
  card.hidden = false;
  renderWalletTransactions();
}

function formatFeeWithUsd(feeEth, feeUsd) {
  const eth = String(feeEth || "").trim() || "0";
  return feeUsd ? `${eth} ETH (${feeUsd})` : `${eth} ETH`;
}

function feeLabel() {
  const fee = taggedConfig?.feeEth || "0.0001";
  return t("taggedFeeValue").replace("{fee}", formatFeeWithUsd(fee, taggedConfig?.feeUsd));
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
  return formatFeeWithUsd(docsQuestsConfig?.feeEth || "0.0001", docsQuestsConfig?.feeUsd);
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
  renderTxModal();
  renderWalletButton();
  renderConnectModal();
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
  if (event.key !== "Escape") return;
  setLangMenuOpen(false);
  setWalletMenuOpen(false);
  if (!$("connect-modal").hidden) {
    closeConnectModal();
    return;
  }
  if (!$("tx-modal").hidden) {
    closeTxModal();
    return;
  }
  if (!$("tagged-modal").hidden) {
    closeTaggedModal();
    return;
  }
  if (!$("guild-modal").hidden) {
    closeGuildRolesModal();
    return;
  }
  if (!$("docs-quests-modal").hidden) {
    closeDocsQuestsModal();
    return;
  }
  if (!$("about-modal").hidden) closeAboutModal();
});

function setMode(mode) {
  currentMode = mode === "wallet" ? "wallet" : "verify";
  const verify = currentMode === "verify";
  const wallet = currentMode === "wallet";
  $("tab-verify").classList.toggle("is-active", verify);
  $("tab-wallet").classList.toggle("is-active", wallet);
  $("tab-verify").setAttribute("aria-selected", String(verify));
  $("tab-wallet").setAttribute("aria-selected", String(wallet));
  $("panel-verify").classList.toggle("is-active", verify);
  $("panel-wallet").classList.toggle("is-active", wallet);
  $("panel-verify").hidden = !verify;
  $("panel-wallet").hidden = !wallet;
  document.querySelector(".tabs").dataset.mode = currentMode;
  document.querySelector(".shell").dataset.mode = currentMode;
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

function syncModalOpen() {
  const open =
    !$("tagged-modal").hidden ||
    !$("guild-modal").hidden ||
    !$("docs-quests-modal").hidden ||
    !$("arena-modal").hidden ||
    !$("tx-modal").hidden ||
    !$("connect-modal").hidden ||
    !$("about-modal").hidden;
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
  return !$("arena-modal").hidden;
}

function refreshArenaIfOpen() {
  if (!arenaModalOpen()) return;
  renderArenaPanel();
  if (arenaLookupAddress()) loadArenaStatus();
}

function setAboutModalOpen(open) {
  const modal = $("about-modal");
  const button = $("about-btn");
  modal.hidden = !open;
  button.setAttribute("aria-expanded", String(open));
  syncModalOpen();
  if (open) {
    setWalletMenuOpen(false);
    setLangMenuOpen(false);
    $("about-close").focus();
  } else {
    button.focus();
  }
}

function closeAboutModal() {
  if ($("about-modal").hidden) return;
  setAboutModalOpen(false);
}

function setTaggedModalOpen(open) {
  const modal = $("tagged-modal");
  modal.hidden = !open;
  syncModalOpen();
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
    taggedConfig = data && data.enabled ? data : { enabled: false, feeUsd: data?.feeUsd || null };
    if (!taggedConfig.enabled) {
      taggedConfig.ethUsdPrice = data?.ethUsdPrice ?? null;
    }
  } catch {
    taggedConfig = { enabled: false };
  }
  renderTaggedModal();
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
  const status = $("guild-wallet-status");
  const connect = $("guild-connect-btn");
  const list = $("guild-list");
  const claimWrap = $("guild-claim-wrap");
  const claim = $("guild-claim-link");
  if (!status || !connect || !list) return;

  const lookup = guildLookupAddress();
  if (activeAddress) {
    status.textContent = t("guildConnected").replace("{address}", shortenHex(activeAddress));
    connect.hidden = true;
  } else if (lookup) {
    status.textContent = t("guildChecked").replace("{address}", shortenHex(lookup));
    connect.hidden = false;
    connect.textContent = t("connectWallet");
  } else {
    status.textContent = t("guildNeedWallet");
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
    article.className = "role-card";

    const head = document.createElement("div");
    head.className = "role-card-head";
    const title = document.createElement("h3");
    title.textContent = card.title;
    const badge = document.createElement("span");
    badge.className = `role-badge${card.badge.ready ? " is-ready" : ""}`;
    badge.textContent = t(card.badge.key);
    head.append(title, badge);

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
};

function activeQuest() {
  const quests = Array.isArray(docsQuestsConfig?.quests) ? docsQuestsConfig.quests : [];
  return quests.find((quest) => quest.id === activeQuestId) || null;
}

function renderDocsQuestsPanel() {
  const status = $("docs-quests-wallet-status");
  const connect = $("docs-quests-connect-btn");
  const list = $("docs-quests-list");
  const progress = $("docs-quests-progress");
  const fill = $("docs-quests-bar-fill");
  if (!status || !connect || !list) return;

  const lookup = docsQuestsLookupAddress();
  if (activeAddress) {
    status.textContent = t("docsQuestsConnected").replace("{address}", shortenHex(activeAddress));
    connect.hidden = true;
  } else if (lookup) {
    status.textContent = t("docsQuestsChecked").replace("{address}", shortenHex(lookup));
    connect.hidden = false;
    connect.textContent = t("connectWallet");
  } else {
    status.textContent = t("docsQuestsNeedWallet");
    connect.hidden = false;
    connect.textContent = t("connectWallet");
  }

  const quests = Array.isArray(docsQuestsConfig?.quests) ? docsQuestsConfig.quests : [];
  const completedCount = Number(docsQuestsConfig?.completedCount) || quests.filter((quest) => quest.completed).length;
  const total = Number(docsQuestsConfig?.total) || 12;
  if (progress) {
    progress.textContent = t("docsQuestsProgress").replace("{n}", String(completedCount));
  }
  if (fill) {
    fill.style.width = `${Math.max(0, Math.min(100, (completedCount / total) * 100))}%`;
  }

  document.querySelectorAll("#docs-quests-filters [data-section]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.section === docsQuestsFilter);
  });

  const fee = docsQuestFeeLabel();
  const canAct = Boolean(docsQuestsConfig?.enabled);
  const visible =
    docsQuestsFilter === "all" ? quests : quests.filter((quest) => quest.section === docsQuestsFilter);

  list.replaceChildren();
  for (const quest of visible) {
    const copy = QUEST_COPY[quest.id] || {};
    const article = document.createElement("article");
    article.className = "role-card";

    const head = document.createElement("div");
    head.className = "role-card-head";
    const title = document.createElement("h3");
    title.textContent = copy.title ? t(copy.title) : quest.title;
    const badge = document.createElement("span");
    badge.className = `role-badge${quest.completed ? " is-ready" : ""}`;
    badge.textContent = quest.completed ? t("docsQuestsDone") : t("docsQuestsReady");
    head.append(title, badge);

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
    list.append(article);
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
    docsQuestsConfig = data || { enabled: false, quests: [], completedCount: 0, total: 12 };
    lastQuestErrorKey = data?.progressError ? "errDocsQuestsStatus" : "";
  } catch {
    docsQuestsConfig = { enabled: false, quests: [], completedCount: 0, total: 12 };
    lastQuestErrorKey = "errDocsQuestsStatus";
  }
  renderDocsQuestsPanel();
  renderTxModal();
}

function arenaLookupAddress() {
  const typed = String($("arena-address-input")?.value || "").trim();
  if (ADDRESS_PATTERN.test(typed)) return typed;
  return ADDRESS_PATTERN.test(activeAddress) ? activeAddress : "";
}

function arenaBuilderCode() {
  const typed = String($("arena-code-input")?.value || "").trim();
  if (!typed) return DEFAULT_ARENA_CODE;
  return ARENA_CODE_PATTERN.test(typed) ? typed : "";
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
  const contract = arenaConfig.contract || {};
  const address = contract.address;
  setText(
    "arena-contract-status",
    address ? t("arenaDeployed").replace("{address}", address) : t("arenaPreview"),
  );

  const walletStatus = $("arena-wallet-status");
  const connect = $("arena-connect-btn");
  const lookup = arenaLookupAddress();
  if (walletStatus && connect) {
    if (activeAddress) {
      walletStatus.textContent = t("arenaConnected").replace("{address}", shortenHex(activeAddress));
      connect.hidden = true;
    } else if (lookup) {
      walletStatus.textContent = t("arenaChecked").replace("{address}", shortenHex(lookup));
      connect.hidden = false;
      connect.textContent = t("connectWallet");
    } else {
      walletStatus.textContent = t("arenaNeedWallet");
      connect.hidden = false;
      connect.textContent = t("connectWallet");
    }
  }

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
      const badge = document.createElement("span");
      badge.className = `role-badge${done ? " is-ready" : ""}`;
      badge.textContent = done ? t("arenaDone") : t("arenaNotDone");
      head.append(title, badge);
      const desc = document.createElement("p");
      desc.textContent = quest.summary;
      const actions = document.createElement("div");
      actions.className = "role-actions";
      const button = document.createElement("button");
      button.className = "role-action";
      button.type = "button";
      button.dataset.arenaQuest = quest.id;
      const mintLocked = quest.action === "mint" && completedQuestBits < 2;
      button.textContent = mintLocked ? t("arenaNeedTwoQuests") : arenaQuestActionLabel(quest);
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
      const card = document.createElement("article");
      card.className = `role-card${state.ok ? " is-complete" : ""}`;
      const head = document.createElement("div");
      head.className = "role-card-head";
      const title = document.createElement("h3");
      title.textContent = `${challenge.title} · ${challenge.price}${challenge.deepPrice ? ` / ${challenge.deepPrice}` : ""}`;
      const badge = document.createElement("span");
      badge.className = `role-badge${state.ok ? " is-ready" : ""}`;
      badge.textContent = state.ok ? t("arenaDone") : t("arenaNotDone");
      head.append(title, badge);
      const desc = document.createElement("p");
      desc.textContent = challenge.summary;
      const actions = document.createElement("div");
      actions.className = "role-actions";
      const button = document.createElement("button");
      button.className = "role-action";
      button.type = "button";
      button.dataset.arenaChallenge = challenge.id;
      button.textContent = state.needsPayment ? t("arenaPayChallenge") : t("arenaRunChallenge");
      button.disabled = arenaBusy;
      actions.append(button);
      card.append(head, desc, actions);
      if (state.message) {
        const result = document.createElement("p");
        result.className = "arena-card-result";
        result.textContent = state.message;
        card.append(result);
      }
      challengeRoot.append(card);
    }
  }

  if (arenaStatus) {
    const progress = t("arenaProgress")
      .replace("{n}", String(arenaStatus.quests?.completedCount || 0))
      .replace("{eth}", arenaStatus.ethBalance == null ? "—" : String(arenaStatus.ethBalance))
      .replace("{usdc}", arenaStatus.usdcBalance == null ? "—" : String(arenaStatus.usdcBalance));
    const preview =
      arenaStatus.preview || arenaStatus.status === "not_deployed" ? ` · ${t("arenaPreviewStatus")}` : "";
    setText("arena-progress", `${progress}${preview}`);
  } else {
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
  modal.hidden = !open;
  button.setAttribute("aria-expanded", String(open));
  syncModalOpen();
  if (open) {
    closeAboutModal();
    closeGuildRolesModal();
    closeDocsQuestsModal();
    setWalletMenuOpen(false);
    setLangMenuOpen(false);
    if (ADDRESS_PATTERN.test(activeAddress) && !$("arena-address-input").value.trim()) {
      $("arena-address-input").value = activeAddress;
    }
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
  if ($("arena-modal").hidden) return;
  if (!$("tx-modal").hidden || !$("connect-modal").hidden) return;
  setArenaModalOpen(false);
}

function setDocsQuestsModalOpen(open) {
  const modal = $("docs-quests-modal");
  const button = $("docs-quests-btn");
  modal.hidden = !open;
  button.setAttribute("aria-expanded", String(open));
  syncModalOpen();
  if (open) {
    closeAboutModal();
    closeGuildRolesModal();
    closeArenaModal();
    setWalletMenuOpen(false);
    setLangMenuOpen(false);
    if (ADDRESS_PATTERN.test(activeAddress) && !$("docs-quests-address-input").value.trim()) {
      $("docs-quests-address-input").value = activeAddress;
    }
    loadDocsQuests();
    $("docs-quests-close").focus();
  } else {
    button.focus();
  }
}

function closeDocsQuestsModal() {
  if ($("docs-quests-modal").hidden) return;
  if (!$("tx-modal").hidden || !$("connect-modal").hidden) return;
  setDocsQuestsModalOpen(false);
}

function setGuildRolesModalOpen(open) {
  const modal = $("guild-modal");
  const button = $("guild-btn");
  modal.hidden = !open;
  button.setAttribute("aria-expanded", String(open));
  syncModalOpen();
  if (open) {
    closeAboutModal();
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
  if ($("guild-modal").hidden) return;
  if (!$("tx-modal").hidden || !$("connect-modal").hidden) return;
  setGuildRolesModalOpen(false);
}

function setTxModalOpen(open) {
  const modal = $("tx-modal");
  modal.hidden = !open;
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
  if ($("tx-modal").hidden) return;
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
  } catch (error) {
    lastQuestErrorKey = docsQuestErrorKey(error);
    questBusy = false;
    renderTxModal();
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

    let hash = "";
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
              calls: action.calls.map((call) => ({ to: call.to, data: call.data, value: "0x0" })),
              capabilities: { dataSuffix: { value: action.dataSuffix } },
            },
          ],
        });
        hash = typeof result === "string" ? result : result?.id || "";
      } catch (error) {
        if (walletErrorCode(error) === 4001) throw error;
        showError("arena-error", t("arenaBatchUnsupported"));
        return;
      }
    } else {
      hash = await ethereum.request({
        method: "eth_sendTransaction",
        params: [{ from, to: action.to, data: action.data, value: "0x0" }],
      });
    }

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
    } else {
      arenaTxStatus = { text: t("arenaTxPending") };
    }
    await loadArenaStatus();
  } catch (error) {
    const code = walletErrorCode(error);
    showError(
      "arena-error",
      code === 4001 ? t("errRejected") : error?.message === "wrong-network" ? t("errWrongNetwork") : t("errArenaAction"),
    );
  } finally {
    arenaBusy = false;
    renderArenaPanel();
  }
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
            JSON.stringify({
              domain,
              types: { EIP712Domain: [{ name: "name", type: "string" }, { name: "version", type: "string" }, { name: "chainId", type: "uint256" }, { name: "verifyingContract", type: "address" }], ...types },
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
    ...x402.encodePaymentSignatureHeader(payload),
  };
  return fetch(url, { method: "POST", headers, body: JSON.stringify(body) });
}

async function runArenaChallenge(challengeId, pay = false) {
  const challenge = (arenaConfig.tracks?.track2?.challenges || []).find((entry) => entry.id === challengeId);
  if (!challenge) return;
  if (challenge.id === "boss-voucher" && !ADDRESS_PATTERN.test(arenaLookupAddress() || activeAddress || "")) {
    showError("arena-error", t("arenaNeedAddress"));
    return;
  }

  arenaBusy = true;
  arenaChallengeState[challengeId] = { message: t("checking") };
  renderArenaPanel();
  try {
    const path = challenge.id === "batch-audit" ? challenge.path : challenge.path;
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
        needsPayment: true,
        message: t("arenaPaymentRequired").replace("{price}", challenge.price),
        header,
        path: challenge.id === "hmac-chain" ? challenge.path : path,
        body,
      };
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
          arenaChallengeState[challengeId] = {
            ok: true,
            message: `${t("arenaChallengeOk")} ${JSON.stringify(submitJson).slice(0, 280)}`,
          };
        } else {
          const paid = await payArenaChallenge(path, body, header);
          const paidJson = await paid.json().catch(() => ({}));
          if (!paid.ok) throw new Error(paidJson.error || t("errArenaAction"));
          arenaChallengeState[challengeId] = {
            ok: true,
            message: `${t("arenaChallengeOk")} ${JSON.stringify(paidJson).slice(0, 280)}`,
          };
        }
      }
      return;
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || t("errArenaAction"));
    arenaChallengeState[challengeId] = {
      ok: true,
      message: `${t("arenaChallengeOk")} ${JSON.stringify(data).slice(0, 280)}`,
    };
  } catch (error) {
    arenaChallengeState[challengeId] = {
      message: error instanceof Error ? error.message : t("errArenaAction"),
    };
  } finally {
    arenaBusy = false;
    renderArenaPanel();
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
  menu.hidden = !walletMenuOpen;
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
  modal.hidden = !open;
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
  if ($("connect-modal").hidden) return;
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

$("about-btn").addEventListener("click", (event) => {
  event.stopPropagation();
  if ($("about-modal").hidden) {
    closeGuildRolesModal();
    closeDocsQuestsModal();
    closeArenaModal();
  }
  setAboutModalOpen($("about-modal").hidden);
});
$("about-close").addEventListener("click", closeAboutModal);
$("about-got-it").addEventListener("click", closeAboutModal);
$("about-backdrop").addEventListener("click", closeAboutModal);

$("guild-btn").addEventListener("click", (event) => {
  event.stopPropagation();
  setGuildRolesModalOpen($("guild-modal").hidden);
});
$("docs-quests-btn").addEventListener("click", (event) => {
  event.stopPropagation();
  setDocsQuestsModalOpen($("docs-quests-modal").hidden);
});
$("arena-btn").addEventListener("click", (event) => {
  event.stopPropagation();
  setArenaModalOpen($("arena-modal").hidden);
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
$("arena-code-input").addEventListener("change", () => {
  loadArenaActions();
});
$("arena-quest-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-arena-quest]");
  if (!button || button.disabled) return;
  sendArenaQuest(button.dataset.arenaQuest);
});
$("arena-challenge-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-arena-challenge]");
  if (!button || button.disabled) return;
  const id = button.dataset.arenaChallenge;
  runArenaChallenge(id, Boolean(arenaChallengeState[id]?.needsPayment));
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
    docsQuestsFilter = button.dataset.section || "all";
    renderDocsQuestsPanel();
  });
});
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

applyI18n();
startGrid();
loadTaggedConfig();
loadWalletConfig();
loadGuildRoles();
loadDocsQuests();
document.querySelector(".shell").dataset.mode = currentMode;
