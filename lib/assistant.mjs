import { searchBaseDocs } from "./base-docs-kb.mjs";
import { DOCS_QUESTS } from "./docs-quests.mjs";

const QUEST_TOTAL = DOCS_QUESTS.length;

const LANGS = new Set(["en", "es", "zh", "ja", "ru"]);
const MAX_MESSAGE = 1000;
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60_000;
const PROVIDER_TIMEOUT_MS = 12_000;

const hits = new Map();

const COPY = {
  en: {
    empty: "Ask about a Verify Tx or Check Wallet result, ERC-8021 snippets, Base Quest, Guild Roles, or Tagged Transaction.",
    tooLong: "Keep the question under 1000 characters.",
    lastMissing:
      "There is no Verify Tx or Check Wallet result on screen yet. Paste a Base transaction hash or wallet address, run the check, then ask me to explain it.",
    lastVerifyPass:
      "Your last Verify Tx check passed. The transaction is on {network}, the result is {result}, ERC-8021 Schema {schema} was decoded, and attribution is active. Schema 0 means the calldata ends with a Builder Code suffix: codes, a length byte, schema id 0, then the 16-byte ERC-8021 marker.",
    lastVerifyFail:
      "Your last Verify Tx check did not pass. The transaction is on {network} with status {result}. Attribution is inactive because the calldata does not carry a valid ERC-8021 Builder Code suffix, or the transaction did not succeed. To create a tagged transaction, use Tagged Transaction: one Base Mainnet ETH transfer with the suffix attached. Base402 never asks for a seed phrase, token approval, or eth_sign.",
    lastWalletPass:
      "Your last Check Wallet scan found {tagged} tagged transactions out of {checked} recent outgoing transactions on {network}. That means this wallet already has ERC-8021 attribution in recent activity.",
    lastWalletFail:
      "Your last Check Wallet scan found {tagged} tagged transactions out of {checked} recent outgoing transactions on {network}. To add attribution, send a Tagged Transaction: a 0.0001 ETH Base Mainnet transfer with an ERC-8021 suffix. No seed phrase, token approval, or eth_sign is required.",
    schema:
      "ERC-8021 Schema 0 appends a Builder Code suffix to transaction calldata. The suffix is the Builder Code bytes, a length byte, schema id 0, and the 16-byte marker. Base402 reads that public calldata and reports whether attribution is active. It does not need your private key.",
    snippets:
      "Paste one of these snippets and replace YOUR_BUILDER_CODE with your own code. These only attach a public suffix to calldata.\n\nviem:\n```js\nimport { Attribution } from \"ox/erc8021\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nawait walletClient.sendTransaction({\n  to: recipient,\n  value: 0n,\n  dataSuffix,\n});\n```\n\nwagmi:\n```js\nimport { Attribution } from \"ox/erc8021\";\nimport { useSendTransaction } from \"wagmi\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nconst { sendTransaction } = useSendTransaction();\nsendTransaction({ to: recipient, dataSuffix });\n```\n\nethers:\n```js\nimport { Attribution } from \"ox/erc8021\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nawait signer.sendTransaction({\n  to: recipient,\n  data: dataSuffix,\n});\n```",
    quest:
      "Base Quest is a set of 16 onchain quests across docs.base.org, including an Onchain Equities and x402 track. Connect a wallet or paste an address to track progress, then complete each quest with a tagged Base Mainnet transaction. Progress is checked from public onchain history. The default fee is 0.0001 ETH plus Base gas, with a live USD equivalent when available.",
    questNext:
      "Base Quest progress is {done}/{total}. The next quest is #{n}: {title} ({docs}). The fee is {fee} plus Base gas. Use the button below to run the official Base Quest transaction: a Base Mainnet payment to the configured receive address with the ERC-8021 suffix and quest tag. No token approvals or eth_sign.",
    questNeedWallet:
      "Base Quest progress is {done}/{total}. The next quest is #{n}: {title} ({docs}). Connect a wallet to start. The fee is {fee} plus Base gas, paid on Base Mainnet with the ERC-8021 suffix.",
    questDoneAll: "All 16 Base Quest tasks are complete for this wallet.",
    guild:
      "Guild Roles checks Base Mainnet Guild requirements such as recent activity, balances, Basename, and contract deploys. You can paste any wallet or connect your own. Role actions are optional consented transactions. Base402 never asks for a seed phrase, token approval, or eth_sign.",
    tagged:
      "Tagged Transaction sends one Base Mainnet ETH transfer with an ERC-8021 Builder Code suffix. The default fee is 0.0001 ETH plus Base gas, and the UI shows a live USD equivalent when the ETH price is available. You review the transaction in your wallet. It is irreversible after confirmation.",
    safety:
      "Base402 verification is read-only. Verify Tx and Check Wallet only read public Base transactions. The app never asks for a seed phrase or private key, never requests token approvals, and never uses eth_sign. Wallet actions are limited to a standard transaction you confirm yourself.",
    fallback:
      "I can explain your last Verify Tx or Check Wallet result, share ERC-8021 snippets for viem, wagmi, and ethers, and walk through Base Quest, Guild Roles, Tagged Transaction, and wallet safety.",
    greet:
      "Hi — I can help with Base402. Ask me to explain a Verify Tx or Check Wallet result, share ERC-8021 snippets, walk through Base Quest or Guild Roles, or cover Tagged Transaction safety.",
    capabilities:
      "I can explain your last check, say why a wallet shows 0 tagged transactions, share viem / wagmi / ethers ERC-8021 snippets, guide the next Base Quest, and cover Guild Roles, Tagged Transaction, and wallet safety.",
    howWorks:
      "I read the public check context on this page and answer from the built-in Base402 guide. No paid API key is required. I never ask for a seed phrase, token approval, or eth_sign.",
    zeroTagged:
      "A wallet shows 0 tagged transactions when recent outgoing Base transactions do not carry an ERC-8021 Builder Code suffix. That does not mean the wallet is broken. To add attribution, send a Tagged Transaction: a 0.0001 ETH Base Mainnet transfer with the suffix. No token approvals or eth_sign.",
    season:
      "Base Build Season uses ERC-8021 Builder Codes to attribute real onchain activity to the apps and builders behind it. Base402 checks that public attribution on Base Mainnet and Sepolia for Verify Tx, Check Wallet, Tagged Transaction, and Base Quest.",
    langSwitched: "Sure — I’ll keep answering in English for this chat.",
    help: "I can explain a Verify Tx or Check Wallet result, start the next Base Quest, walk through Guild Roles, or answer Base questions from docs.base.org.",
    casual: "Got it. Ask me about a transaction, a wallet, Base Quest, or a Base docs topic and I’ll answer directly.",
    docsLead: "Here is the short answer from the Base docs.",
    docsSource: "Source",
    outOfScope:
      "I can help with Base402 and the official Base docs. Try verifying a transaction, starting the next Base Quest, or asking about chain ID, gas, bridging, or Builder Codes.",
    outOfScopeAlt:
      "Happy to keep going. I can check a tx, scan a wallet, start Base Quest, or look up a docs.base.org topic such as deploying a contract or connecting MetaMask.",
  },
  es: {
    empty: "Pregunta por un resultado de Verificar tx o Revisar wallet, snippets ERC-8021, Misión Base, Roles de Guild o Transacción etiquetada.",
    tooLong: "La pregunta debe tener menos de 1000 caracteres.",
    lastMissing:
      "Todavía no hay un resultado de Verificar tx o Revisar wallet en pantalla. Pega un hash o una wallet de Base, ejecuta la comprobación y luego pídeme que lo explique.",
    lastVerifyPass:
      "Tu última verificación pasó. La transacción está en {network}, el resultado es {result}, se decodificó ERC-8021 Schema {schema} y la atribución está activa. Schema 0 significa que el calldata termina con un sufijo de Builder Code: códigos, un byte de longitud, schema id 0 y el marcador ERC-8021 de 16 bytes.",
    lastVerifyFail:
      "Tu última verificación no pasó. La transacción está en {network} con estado {result}. La atribución está inactiva porque el calldata no lleva un sufijo ERC-8021 válido o la transacción no tuvo éxito. Para crear una transacción etiquetada, usa Transacción etiquetada: una transferencia ETH en Base Mainnet con el sufijo. Base402 nunca pide seed phrase, aprobación de tokens ni eth_sign.",
    lastWalletPass:
      "El último escaneo encontró {tagged} transacciones etiquetadas de {checked} transacciones salientes recientes en {network}. Esa wallet ya tiene atribución ERC-8021 en actividad reciente.",
    lastWalletFail:
      "El último escaneo encontró {tagged} transacciones etiquetadas de {checked} transacciones salientes recientes en {network}. Para añadir atribución, envía una Transacción etiquetada: una transferencia de 0.0001 ETH en Base Mainnet con sufijo ERC-8021. No hace falta seed phrase, aprobación de tokens ni eth_sign.",
    schema:
      "ERC-8021 Schema 0 añade un sufijo de Builder Code al calldata. El sufijo son los bytes del código, un byte de longitud, schema id 0 y el marcador de 16 bytes. Base402 lee ese calldata público e indica si la atribución está activa. No necesita tu clave privada.",
    snippets:
      "Pega uno de estos snippets y sustituye YOUR_BUILDER_CODE por tu propio código. Solo añaden un sufijo público al calldata.\n\nviem:\n```js\nimport { Attribution } from \"ox/erc8021\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nawait walletClient.sendTransaction({\n  to: recipient,\n  value: 0n,\n  dataSuffix,\n});\n```\n\nwagmi:\n```js\nimport { Attribution } from \"ox/erc8021\";\nimport { useSendTransaction } from \"wagmi\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nconst { sendTransaction } = useSendTransaction();\nsendTransaction({ to: recipient, dataSuffix });\n```\n\nethers:\n```js\nimport { Attribution } from \"ox/erc8021\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nawait signer.sendTransaction({\n  to: recipient,\n  data: dataSuffix,\n});\n```",
    quest:
      "Misión Base es un conjunto de 16 misiones onchain en docs.base.org, incluida la pista de acciones tokenizadas y x402. Conecta una wallet o pega una dirección para seguir el progreso y completa cada misión con una transacción etiquetada en Base Mainnet. El progreso se lee del historial público. La tarifa por defecto es 0.0001 ETH más gas de Base, con equivalente USD en vivo cuando está disponible.",
    questNext:
      "El progreso de Misión Base es {done}/{total}. La siguiente misión es #{n}: {title} ({docs}). La tarifa es {fee} más gas de Base. Usa el botón para ejecutar la transacción oficial: un pago en Base Mainnet a la dirección configurada con el sufijo ERC-8021 y la etiqueta de la misión. Sin aprobaciones de tokens ni eth_sign.",
    questNeedWallet:
      "El progreso de Misión Base es {done}/{total}. La siguiente misión es #{n}: {title} ({docs}). Conecta una wallet para empezar. La tarifa es {fee} más gas de Base, pagada en Base Mainnet con el sufijo ERC-8021.",
    questDoneAll: "Las 16 misiones de Misión Base ya están completas para esta wallet.",
    guild:
      "Roles de Guild comprueba requisitos de Guild en Base Mainnet: actividad reciente, saldos, Basename y despliegues. Puedes pegar cualquier wallet o conectar la tuya. Las acciones son transacciones opcionales con consentimiento. Base402 nunca pide seed phrase, aprobación de tokens ni eth_sign.",
    tagged:
      "Transacción etiquetada envía una transferencia ETH en Base Mainnet con un sufijo ERC-8021. La tarifa por defecto es 0.0001 ETH más gas de Base, y la UI muestra el equivalente USD en vivo cuando hay precio. Revisas la transacción en tu wallet. Es irreversible tras la confirmación.",
    safety:
      "La verificación de Base402 es de solo lectura. Verificar tx y Revisar wallet solo leen transacciones públicas de Base. La app nunca pide seed phrase ni clave privada, nunca solicita aprobaciones de tokens y nunca usa eth_sign. Las acciones de wallet se limitan a una transacción estándar que confirmas tú.",
    fallback:
      "Puedo explicar tu último resultado de Verificar tx o Revisar wallet, compartir snippets ERC-8021 para viem, wagmi y ethers, y explicar Misión Base, Roles de Guild, Transacción etiquetada y la seguridad de la wallet.",
    greet:
      "Hola — puedo ayudarte con Base402. Pídeme que explique un resultado de Verificar tx o Revisar wallet, snippets ERC-8021, Misión Base, Roles de Guild o la seguridad de Transacción etiquetada.",
    capabilities:
      "Puedo explicar tu última comprobación, decir por qué una wallet muestra 0 transacciones etiquetadas, compartir snippets ERC-8021 para viem / wagmi / ethers, guiar la siguiente Misión Base y cubrir Roles de Guild, Transacción etiquetada y seguridad.",
    howWorks:
      "Leo el contexto público de esta página y respondo con la guía integrada de Base402. No hace falta una clave de API de pago. Nunca pido seed phrase, aprobación de tokens ni eth_sign.",
    zeroTagged:
      "Una wallet muestra 0 transacciones etiquetadas cuando las salidas recientes en Base no llevan un sufijo ERC-8021 de Builder Code. Eso no significa que la wallet esté rota. Para añadir atribución, envía una Transacción etiquetada: una transferencia de 0.0001 ETH en Base Mainnet con el sufijo. Sin aprobaciones de tokens ni eth_sign.",
    season:
      "Base Build Season usa Builder Codes ERC-8021 para atribuir la actividad onchain real a las apps y builders. Base402 comprueba esa atribución pública en Base Mainnet y Sepolia con Verificar tx, Revisar wallet, Transacción etiquetada y Misión Base.",
    langSwitched: "Claro — seguiré respondiendo en español en este chat.",
    help: "Puedo explicar Verificar tx o Revisar wallet, empezar la siguiente Misión Base, repasar Roles de Guild o responder preguntas de Base con docs.base.org.",
    casual: "De acuerdo. Pregúntame por una transacción, una wallet, Misión Base o un tema de la documentación de Base y te respondo de forma directa.",
    docsLead: "Esta es la respuesta breve de la documentación de Base.",
    docsSource: "Fuente",
    outOfScope:
      "Puedo ayudarte con Base402 y la documentación oficial de Base. Prueba a verificar una transacción, empezar la siguiente Misión Base o preguntar por chain ID, gas, el puente o Builder Codes.",
    outOfScopeAlt:
      "Sigo aquí. Puedo revisar una tx, escanear una wallet, empezar Misión Base o buscar en docs.base.org cómo desplegar un contrato o conectar MetaMask.",
  },
  zh: {
    empty: "可以询问验证交易或检查钱包的结果、ERC-8021 代码片段、Base 任务、Guild 角色或标记交易。",
    tooLong: "问题请控制在 1000 个字符以内。",
    lastMissing: "屏幕上还没有验证交易或检查钱包的结果。请先粘贴 Base 交易哈希或钱包地址并完成检查，然后再让我解释。",
    lastVerifyPass:
      "你最近一次验证交易已通过。交易位于 {network}，结果为 {result}，已解码 ERC-8021 Schema {schema}，归属有效。Schema 0 表示 calldata 末尾带有 Builder Code 后缀：代码、长度字节、schema id 0，以及 16 字节 ERC-8021 标记。",
    lastVerifyFail:
      "你最近一次验证交易未通过。交易位于 {network}，状态为 {result}。归属无效，因为 calldata 没有有效的 ERC-8021 Builder Code 后缀，或交易未成功。要创建标记交易，请使用标记交易：在 Base Mainnet 发送一笔附带后缀的 ETH 转账。Base402 从不索要助记词、代币授权或 eth_sign。",
    lastWalletPass:
      "最近一次钱包扫描在 {network} 的 {checked} 笔近期转出交易中发现 {tagged} 笔标记交易。说明该钱包近期活动已带有 ERC-8021 归属。",
    lastWalletFail:
      "最近一次钱包扫描在 {network} 的 {checked} 笔近期转出交易中发现 {tagged} 笔标记交易。要添加归属，请发送标记交易：在 Base Mainnet 转账 0.0001 ETH 并附带 ERC-8021 后缀。无需助记词、代币授权或 eth_sign。",
    schema:
      "ERC-8021 Schema 0 会在交易 calldata 末尾附加 Builder Code 后缀。后缀包括代码字节、长度字节、schema id 0 和 16 字节标记。Base402 只读取这些公开 calldata 并报告归属是否有效，不需要私钥。",
    snippets:
      "粘贴以下任一片段，并把 YOUR_BUILDER_CODE 换成你自己的代码。它们只会给 calldata 附加公开后缀。\n\nviem:\n```js\nimport { Attribution } from \"ox/erc8021\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nawait walletClient.sendTransaction({\n  to: recipient,\n  value: 0n,\n  dataSuffix,\n});\n```\n\nwagmi:\n```js\nimport { Attribution } from \"ox/erc8021\";\nimport { useSendTransaction } from \"wagmi\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nconst { sendTransaction } = useSendTransaction();\nsendTransaction({ to: recipient, dataSuffix });\n```\n\nethers:\n```js\nimport { Attribution } from \"ox/erc8021\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nawait signer.sendTransaction({\n  to: recipient,\n  data: dataSuffix,\n});\n```",
    quest:
      "Base 任务是 docs.base.org 上的 16 个链上任务，其中包括链上股票与 x402 轨道。连接钱包或粘贴地址即可跟踪进度，然后用 Base Mainnet 标记交易完成每项任务。进度来自公开链上历史。默认费用为 0.0001 ETH 加 Base gas，并在可用时显示实时美元金额。",
    questNext:
      "Base 任务进度为 {done}/{total}。下一项是 #{n}：{title}（{docs}）。费用为 {fee} 加 Base gas。请使用下方按钮执行官方 Base 任务交易：在 Base Mainnet 向配置的接收地址付款，并附带 ERC-8021 后缀和任务标记。无需代币授权或 eth_sign。",
    questNeedWallet:
      "Base 任务进度为 {done}/{total}。下一项是 #{n}：{title}（{docs}）。请先连接钱包。费用为 {fee} 加 Base gas，在 Base Mainnet 支付并附带 ERC-8021 后缀。",
    questDoneAll: "该钱包的 16 项 Base 任务已全部完成。",
    guild:
      "Guild 角色会检查 Base Mainnet 上的 Guild 条件，包括近期活动、余额、Basename 和合约部署。你可以粘贴任意钱包或连接自己的钱包。角色操作是可选且需确认的交易。Base402 从不索要助记词、代币授权或 eth_sign。",
    tagged:
      "标记交易会在 Base Mainnet 发送一笔带 ERC-8021 Builder Code 后缀的 ETH 转账。默认费用为 0.0001 ETH 加 Base gas，有 ETH 价格时会显示实时美元金额。你需要在钱包中确认。确认后不可撤销。",
    safety:
      "Base402 验证是只读的。验证交易和检查钱包只读取公开的 Base 交易。应用从不索要助记词或私钥，从不请求代币授权，也从不使用 eth_sign。钱包操作仅限于你自己确认的标准交易。",
    fallback:
      "我可以解释你最近一次验证交易或检查钱包的结果，提供 viem、wagmi 和 ethers 的 ERC-8021 片段，并说明 Base 任务、Guild 角色、标记交易和钱包安全。",
    greet:
      "你好，我可以协助 Base402。你可以让我解释验证交易或检查钱包的结果、提供 ERC-8021 片段、说明 Base 任务或 Guild 角色，以及标记交易的安全事项。",
    capabilities:
      "我可以解释最近一次检查、说明钱包为何显示 0 笔标记交易、提供 viem / wagmi / ethers 的 ERC-8021 片段、指导下一项 Base 任务，并说明 Guild 角色、标记交易和钱包安全。",
    howWorks:
      "我会读取本页的公开检查上下文，并用内置 Base402 指南回答。不需要付费 API 密钥。我从不索要助记词、代币授权或 eth_sign。",
    zeroTagged:
      "如果近期转出的 Base 交易没有 ERC-8021 Builder Code 后缀，钱包就会显示 0 笔标记交易。这不代表钱包损坏。要添加归属，请发送标记交易：在 Base Mainnet 转账 0.0001 ETH 并附带后缀。无需代币授权或 eth_sign。",
    season:
      "Base Build Season 使用 ERC-8021 Builder Code，把真实链上活动归属到背后的应用和构建者。Base402 会在 Base 主网和 Sepolia 上检查这些公开归属，覆盖验证交易、检查钱包、标记交易和 Base 任务。",
    langSwitched: "好的，接下来我会在这次对话里继续用中文回答。",
    help: "我可以解释验证交易或检查钱包的结果、开始下一项 Base 任务、说明 Guild 角色，或根据 docs.base.org 回答 Base 问题。",
    casual: "好的。你可以问交易、钱包、Base 任务，或 Base 文档里的主题，我会直接回答。",
    docsLead: "这是 Base 文档里的简要说明。",
    docsSource: "来源",
    outOfScope:
      "我可以协助 Base402 和 Base 官方文档。你可以验证交易、开始下一项 Base 任务，或询问 chain ID、gas、跨链或 Builder Code。",
    outOfScopeAlt:
      "我还在。我可以检查交易、扫描钱包、开始 Base 任务，或在 docs.base.org 查找如何部署合约、连接 MetaMask。",
  },
  ja: {
    empty: "Tx検証やウォレット確認の結果、ERC-8021 スニペット、Baseクエスト、Guildロール、タグ付き取引について質問できます。",
    tooLong: "質問は 1000 文字以内にしてください。",
    lastMissing:
      "画面上に Tx検証またはウォレット確認の結果がまだありません。Base のトランザクションハッシュかウォレットアドレスを貼って確認したあと、説明を依頼してください。",
    lastVerifyPass:
      "直前の Tx検証は合格です。取引は {network} 上にあり、結果は {result}、ERC-8021 Schema {schema} がデコードされ、帰属は有効です。Schema 0 は calldata の末尾に Builder Code サフィックス（コード、長さバイト、schema id 0、16バイトの ERC-8021 マーカー）が付いていることを意味します。",
    lastVerifyFail:
      "直前の Tx検証は不合格です。取引は {network} 上にあり、状態は {result} です。有効な ERC-8021 Builder Code サフィックスがないか、取引が成功していないため帰属は無効です。タグ付き取引を作るには、サフィックス付きの Base メインネット ETH 送金を使います。Base402 はシードフレーズ、トークン承認、eth_sign を求めません。",
    lastWalletPass:
      "直前のウォレット確認では、{network} の直近の送信取引 {checked} 件のうち {tagged} 件がタグ付きでした。このウォレットの最近の活動にはすでに ERC-8021 帰属があります。",
    lastWalletFail:
      "直前のウォレット確認では、{network} の直近の送信取引 {checked} 件のうち {tagged} 件がタグ付きでした。帰属を付けるには、ERC-8021 サフィックス付きの 0.0001 ETH の Base メインネット送金を送ります。シードフレーズ、トークン承認、eth_sign は不要です。",
    schema:
      "ERC-8021 Schema 0 は取引 calldata の末尾に Builder Code サフィックスを付けます。サフィックスはコードのバイト列、長さバイト、schema id 0、16バイトマーカーです。Base402 はその公開 calldata を読み、帰属が有効かを示します。秘密鍵は不要です。",
    snippets:
      "次のいずれかを貼り付け、YOUR_BUILDER_CODE を自分のコードに置き換えてください。calldata に公開サフィックスを付けるだけです。\n\nviem:\n```js\nimport { Attribution } from \"ox/erc8021\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nawait walletClient.sendTransaction({\n  to: recipient,\n  value: 0n,\n  dataSuffix,\n});\n```\n\nwagmi:\n```js\nimport { Attribution } from \"ox/erc8021\";\nimport { useSendTransaction } from \"wagmi\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nconst { sendTransaction } = useSendTransaction();\nsendTransaction({ to: recipient, dataSuffix });\n```\n\nethers:\n```js\nimport { Attribution } from \"ox/erc8021\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nawait signer.sendTransaction({\n  to: recipient,\n  data: dataSuffix,\n});\n```",
    quest:
      "Baseクエストは docs.base.org の 16 件のオンチェーンクエストです。オンチェーン株式と x402 のトラックも含みます。ウォレットを接続するかアドレスを貼って進捗を確認し、タグ付き Base メインネット取引で各クエストを完了します。進捗は公開オンチェーン履歴から確認します。既定手数料は 0.0001 ETH と Base ガスで、可能な場合はライブ USD 相当額を表示します。",
    questNext:
      "Baseクエストの進捗は {done}/{total} です。次は #{n}: {title}（{docs}）です。手数料は {fee} と Base ガスです。下のボタンで公式の Baseクエスト取引を実行します。設定済み受取先への Base メインネット支払いで、ERC-8021 サフィックスとクエストタグが付きます。トークン承認や eth_sign は使いません。",
    questNeedWallet:
      "Baseクエストの進捗は {done}/{total} です。次は #{n}: {title}（{docs}）です。開始するにはウォレットを接続してください。手数料は {fee} と Base ガスで、ERC-8021 サフィックス付きの Base メインネット支払いです。",
    questDoneAll: "このウォレットの Baseクエスト 16 件はすべて完了しています。",
    guild:
      "Guildロールは Base メインネットの Guild 条件（最近の活動、残高、Basename、コントラクトデプロイ）を確認します。任意のウォレットを貼るか、自分のウォレットを接続できます。ロール操作は任意の同意済み取引です。Base402 はシードフレーズ、トークン承認、eth_sign を求めません。",
    tagged:
      "タグ付き取引は ERC-8021 Builder Code サフィックス付きの Base メインネット ETH 送金を 1 件送ります。既定手数料は 0.0001 ETH と Base ガスで、ETH 価格がある場合はライブ USD 相当額を表示します。ウォレットで内容を確認します。確認後は取り消せません。",
    safety:
      "Base402 の検証は読み取り専用です。Tx検証とウォレット確認は公開の Base 取引だけを読みます。アプリはシードフレーズや秘密鍵を求めず、トークン承認も eth_sign も使いません。ウォレット操作は、自分で確認する標準取引だけです。",
    fallback:
      "直前の Tx検証やウォレット確認の説明、viem / wagmi / ethers 向け ERC-8021 スニペット、Baseクエスト、Guildロール、タグ付き取引、ウォレット安全性について案内できます。",
    greet:
      "こんにちは。Base402 について案内できます。Tx検証やウォレット確認の結果、ERC-8021 スニペット、Baseクエスト、Guildロール、タグ付き取引の安全性を聞いてください。",
    capabilities:
      "直前の確認結果の説明、タグ付き取引が 0 件になる理由、viem / wagmi / ethers の ERC-8021 スニペット、次の Baseクエスト、Guildロール、タグ付き取引、ウォレット安全性を案内できます。",
    howWorks:
      "このページの公開チェック結果を読み、内蔵の Base402 ガイドで答えます。有料 API キーは不要です。シードフレーズ、トークン承認、eth_sign は求めません。",
    zeroTagged:
      "直近の Base 送信取引に ERC-8021 Builder Code サフィックスがないと、ウォレットはタグ付き取引 0 件と表示されます。ウォレットが壊れているわけではありません。帰属を付けるには、サフィックス付きの 0.0001 ETH Base メインネット送金を送ります。トークン承認や eth_sign は不要です。",
    season:
      "Base Build Season は ERC-8021 Builder Code で、実際のオンチェーン活動を背後のアプリとビルダーに帰属させます。Base402 は Base メインネットと Sepolia でその公開帰属を、Tx検証、ウォレット確認、タグ付き取引、Baseクエスト向けに確認します。",
    langSwitched: "了解です。このチャットでは日本語で答え続けます。",
    help: "Tx検証やウォレット確認の説明、次の Baseクエスト開始、Guildロールの案内、docs.base.org に基づく Base の質問に答えられます。",
    casual: "了解です。取引、ウォレット、Baseクエスト、Base ドキュメントの話題を聞いてください。直接答えます。",
    docsLead: "Base ドキュメントからの短い回答です。",
    docsSource: "出典",
    outOfScope:
      "Base402 と公式の Base ドキュメントについて案内できます。取引の検証、次の Baseクエスト、chain ID、ガス、ブリッジ、Builder Code について聞いてください。",
    outOfScopeAlt:
      "続けられます。取引の確認、ウォレット確認、Baseクエスト開始、または docs.base.org でコントラクトのデプロイや MetaMask 接続を調べられます。",
  },
  ru: {
    empty: "Спросите о результате проверки tx или кошелька, сниппетах ERC-8021, квесте Base, ролях Guild или транзакции с тегом.",
    tooLong: "Вопрос должен быть короче 1000 символов.",
    lastMissing:
      "На экране ещё нет результата проверки tx или кошелька. Вставьте хеш транзакции или адрес Base, выполните проверку и затем попросите объяснить результат.",
    lastVerifyPass:
      "Последняя проверка tx прошла успешно. Транзакция в сети {network}, результат {result}, декодирована ERC-8021 Schema {schema}, атрибуция активна. Schema 0 означает, что calldata заканчивается суффиксом Builder Code: код, байт длины, schema id 0 и 16-байтный маркер ERC-8021.",
    lastVerifyFail:
      "Последняя проверка tx не прошла. Транзакция в сети {network} со статусом {result}. Атрибуция неактивна, потому что в calldata нет действительного суффикса ERC-8021 или транзакция неуспешна. Чтобы создать транзакцию с тегом, используйте перевод ETH в Base Mainnet с суффиксом. Base402 никогда не просит seed-фразу, approve токенов или eth_sign.",
    lastWalletPass:
      "Последнее сканирование кошелька нашло {tagged} транзакций с тегом из {checked} недавних исходящих транзакций в сети {network}. У этого кошелька уже есть атрибуция ERC-8021 в недавней активности.",
    lastWalletFail:
      "Последнее сканирование кошелька нашло {tagged} транзакций с тегом из {checked} недавних исходящих транзакций в сети {network}. Чтобы добавить атрибуцию, отправьте транзакцию с тегом: перевод 0.0001 ETH в Base Mainnet с суффиксом ERC-8021. Seed-фраза, approve токенов и eth_sign не нужны.",
    schema:
      "ERC-8021 Schema 0 добавляет суффикс Builder Code к calldata транзакции. Суффикс состоит из байтов кода, байта длины, schema id 0 и 16-байтного маркера. Base402 читает эти публичные calldata и сообщает, активна ли атрибуция. Приватный ключ не нужен.",
    snippets:
      "Вставьте один из сниппетов и замените YOUR_BUILDER_CODE своим кодом. Они только добавляют публичный суффикс к calldata.\n\nviem:\n```js\nimport { Attribution } from \"ox/erc8021\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nawait walletClient.sendTransaction({\n  to: recipient,\n  value: 0n,\n  dataSuffix,\n});\n```\n\nwagmi:\n```js\nimport { Attribution } from \"ox/erc8021\";\nimport { useSendTransaction } from \"wagmi\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nconst { sendTransaction } = useSendTransaction();\nsendTransaction({ to: recipient, dataSuffix });\n```\n\nethers:\n```js\nimport { Attribution } from \"ox/erc8021\";\n\nconst dataSuffix = Attribution.toDataSuffix({\n  codes: [\"YOUR_BUILDER_CODE\"],\n});\n\nawait signer.sendTransaction({\n  to: recipient,\n  data: dataSuffix,\n});\n```",
    quest:
      "Квест Base — это 16 ончейн-квестов на docs.base.org, включая трек токенизированных акций и x402. Подключите кошелёк или вставьте адрес, чтобы отслеживать прогресс, и выполните каждый квест tagged-транзакцией в Base Mainnet. Прогресс читается из публичной ончейн-истории. Комиссия по умолчанию — 0.0001 ETH плюс газ Base, с живым эквивалентом в USD, если цена доступна.",
    questNext:
      "Прогресс квеста Base: {done}/{total}. Следующий квест #{n}: {title} ({docs}). Комиссия {fee} плюс газ Base. Кнопка ниже запускает официальную транзакцию квеста: платёж в Base Mainnet на настроенный адрес с суффиксом ERC-8021 и меткой квеста. Без approve токенов и eth_sign.",
    questNeedWallet:
      "Прогресс квеста Base: {done}/{total}. Следующий квест #{n}: {title} ({docs}). Подключите кошелёк, чтобы начать. Комиссия {fee} плюс газ Base, оплата в Base Mainnet с суффиксом ERC-8021.",
    questDoneAll: "Все 16 заданий квеста Base для этого кошелька уже выполнены.",
    guild:
      "Роли Guild проверяют требования Guild в Base Mainnet: недавняя активность, балансы, Basename и деплой контрактов. Можно вставить любой кошелёк или подключить свой. Действия роли — необязательные транзакции с подтверждением. Base402 никогда не просит seed-фразу, approve токенов или eth_sign.",
    tagged:
      "Транзакция с тегом отправляет один перевод ETH в Base Mainnet с суффиксом ERC-8021. Комиссия по умолчанию — 0.0001 ETH плюс газ Base, и интерфейс показывает живой эквивалент в USD, если есть цена ETH. Вы проверяете транзакцию в кошельке. После подтверждения она необратима.",
    safety:
      "Проверка Base402 доступна только для чтения. Проверка tx и кошелька читает только публичные транзакции Base. Приложение никогда не просит seed-фразу или приватный ключ, не запрашивает approve токенов и не использует eth_sign. Действия кошелька ограничены обычной транзакцией, которую вы подтверждаете сами.",
    fallback:
      "Я могу объяснить последний результат проверки tx или кошелька, дать сниппеты ERC-8021 для viem, wagmi и ethers и рассказать про квест Base, роли Guild, транзакцию с тегом и безопасность кошелька.",
    greet:
      "Привет — могу помочь с Base402. Попросите объяснить результат проверки tx или кошелька, дать сниппеты ERC-8021, разобрать квест Base или роли Guild, либо рассказать про безопасность транзакции с тегом.",
    capabilities:
      "Я могу объяснить последнюю проверку, сказать почему кошелёк показывает 0 транзакций с тегом, дать сниппеты ERC-8021 для viem / wagmi / ethers, провести по следующему квесту Base и рассказать про роли Guild, транзакцию с тегом и безопасность.",
    howWorks:
      "Я читаю публичный контекст проверки на этой странице и отвечаю по встроенному гиду Base402. Платный API-ключ не нужен. Я никогда не прошу seed-фразу, approve токенов или eth_sign.",
    zeroTagged:
      "Кошелёк показывает 0 транзакций с тегом, если в недавних исходящих транзакциях Base нет суффикса ERC-8021 Builder Code. Это не значит, что кошелёк сломан. Чтобы добавить атрибуцию, отправьте транзакцию с тегом: перевод 0.0001 ETH в Base Mainnet с суффиксом. Без approve токенов и eth_sign.",
    season:
      "Base Build Season использует Builder Code ERC-8021, чтобы привязать реальную ончейн-активность к приложениям и билдерам. Base402 проверяет эту публичную атрибуцию в Base Mainnet и Sepolia для проверки tx, кошелька, транзакции с тегом и квеста Base.",
    langSwitched: "Хорошо — дальше в этом чате буду отвечать по-русски.",
    help: "Могу объяснить проверку tx или кошелька, запустить следующий квест Base, разобрать роли Guild или ответить по документации Base на docs.base.org.",
    casual: "Понял. Спросите про транзакцию, кошелёк, квест Base или тему из документации Base — отвечу прямо.",
    docsLead: "Короткий ответ из документации Base.",
    docsSource: "Источник",
    outOfScope:
      "Могу помочь с Base402 и официальной документацией Base. Можно проверить транзакцию, запустить следующий квест Base или спросить про chain ID, газ, мост или Builder Code.",
    outOfScopeAlt:
      "Я на связи. Могу проверить tx, просканировать кошелёк, запустить квест Base или найти в docs.base.org, как задеплоить контракт или подключить MetaMask.",
  },
};

function copyFor(lang) {
  return COPY[LANGS.has(lang) ? lang : "en"];
}

function fill(template, values) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? "—"));
}

export function clientIp(req) {
  const forwarded = String(req.get("x-forwarded-for") || "")
    .split(",")[0]
    .trim();
  return forwarded || req.ip || req.socket?.remoteAddress || "unknown";
}

export function takeRateLimit(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((stamp) => now - stamp < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

const QUEST_IDS = new Set(DOCS_QUESTS.map((quest) => quest.id));

function sanitizeQuests(raw) {
  if (!raw || typeof raw !== "object") return null;
  const completedIds = Array.isArray(raw.completedIds)
    ? raw.completedIds.map((id) => String(id)).filter((id) => QUEST_IDS.has(id)).slice(0, QUEST_TOTAL)
    : [];
  const nextQuestId = QUEST_IDS.has(String(raw.nextQuestId || "")) ? String(raw.nextQuestId) : null;
  return {
    completedCount: Math.max(0, Math.min(QUEST_TOTAL, Number(raw.completedCount) || completedIds.length)),
    total: QUEST_TOTAL,
    completedIds,
    nextQuestId,
    nextQuestTitle: String(raw.nextQuestTitle || "").slice(0, 80),
    nextQuestDocs: String(raw.nextQuestDocs || "https://docs.base.org").slice(0, 120),
    nextQuestNumber: Math.max(1, Math.min(QUEST_TOTAL, Number(raw.nextQuestNumber) || completedIds.length + 1)),
    feeEth: String(raw.feeEth || "0.0001").slice(0, 24),
    feeUsd: raw.feeUsd ? String(raw.feeUsd).slice(0, 24) : null,
    connected: Boolean(raw.connected),
    enabled: Boolean(raw.enabled),
  };
}

export function sanitizeContext(raw) {
  if (!raw || typeof raw !== "object") return null;
  const context = {};
  const kind = raw.kind === "wallet" ? "wallet" : raw.kind === "verify" ? "verify" : null;
  if (kind) {
    context.kind = kind;
    context.attributed = Boolean(raw.attributed);
    context.network = raw.network === "sepolia" ? "Base Sepolia" : "Base Mainnet";
    context.result = String(raw.result || "").slice(0, 80);
    context.schemaId = raw.schemaId == null ? null : Number(raw.schemaId);
    context.taggedCount = Number.isFinite(Number(raw.taggedCount)) ? Number(raw.taggedCount) : null;
    context.checkedCount = Number.isFinite(Number(raw.checkedCount)) ? Number(raw.checkedCount) : null;
    if (context.schemaId != null && !Number.isFinite(context.schemaId)) context.schemaId = null;
  }
  const quests = sanitizeQuests(raw.quests);
  if (quests) context.quests = quests;
  return Object.keys(context).length ? context : null;
}

function feeLabel(quests) {
  const fee = quests?.feeEth || "0.0001";
  return quests?.feeUsd ? `${fee} ETH (${quests.feeUsd})` : `${fee} ETH`;
}

export function questAssistantAction(context) {
  const quests = context?.quests;
  if (!quests) {
    return { type: "complete-quest", questId: null, questNumber: 1 };
  }
  if (!quests.nextQuestId || quests.completedCount >= 12) {
    return { type: "quests-complete" };
  }
  return {
    type: quests.connected ? "complete-quest" : "connect-wallet",
    questId: quests.nextQuestId,
    questNumber: quests.nextQuestNumber,
    title: quests.nextQuestTitle,
    feeEth: quests.feeEth,
    feeUsd: quests.feeUsd,
  };
}

const LANG_SWITCH = [
  { lang: "ru", pattern: /(reply in russian|speak russian|write in russian|in russian|на русском|по-русски|пиши на русском|давай на русском|отвечай по-русски)/i },
  { lang: "es", pattern: /(reply in spanish|speak spanish|write in spanish|in spanish|en español|responde en español|habla español)/i },
  { lang: "zh", pattern: /(reply in chinese|speak chinese|write in chinese|in chinese|用中文|请用中文|说中文)/i },
  { lang: "ja", pattern: /(reply in japanese|speak japanese|write in japanese|in japanese|日本語で|日本語にして)/i },
  { lang: "en", pattern: /(reply in english|speak english|write in english|in english|на английском|en inglés|用英文|英語で)/i },
];

export function detectRequestedLang(message) {
  const text = String(message || "");
  for (const item of LANG_SWITCH) {
    if (item.pattern.test(text)) return item.lang;
  }
  return null;
}

export function detectMessageLang(message) {
  const text = String(message || "");
  if (/[\u0400-\u04FF]/.test(text)) return "ru";
  if (/[\u3040-\u30FF]/.test(text)) return "ja";
  if (/[\u4E00-\u9FFF]/.test(text)) return "zh";
  if (/\b(hola|gracias|qué|cómo|porque|español|wallet|transacci[oó]n|etiquetad)/i.test(text) && /[áéíóúñ¿¡]/i.test(text)) {
    return "es";
  }
  if (/\b(hola|gracias|qué puedes|cómo funciona|misión base)\b/i.test(text)) return "es";
  return null;
}

export function resolveAssistantLang({ message, lang, preferredLang }) {
  return (
    detectRequestedLang(message) ||
    detectMessageLang(message) ||
    (LANGS.has(preferredLang) ? preferredLang : null) ||
    (LANGS.has(lang) ? lang : "en")
  );
}

function detectIntent(message) {
  const text = message.toLowerCase();
  if (detectRequestedLang(message) && text.replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/).length <= 8) {
    return "lang";
  }
  if (/^(hi|hello|hey|hola|привет|здравствуй|你好|こんにちは|やあ)\b/i.test(text) || /^(привет|你好|こんにちは)[\s!.]*$/i.test(text)) {
    return "greet";
  }
  if (/(what can you do|what do you do|help|qué puedes|qué sabes|ayuda|что ты умеешь|что умеешь|помощь|помоги|你能做什么|帮助|何ができる|助けて)/i.test(text)) {
    return "help";
  }
  if (/^(ok|okay|thanks|thank you|спасибо|хорошо|gracias|谢谢|ありがとう)[\s!.]*$/i.test(text)) {
    return "casual";
  }
  if (/(how do you work|how does this work|cómo funcionas|как ты работаешь|你怎么工作|どう動く|仕組み)/i.test(text)) {
    return "howWorks";
  }
  if (/(0 tagged|zero tagged|no tagged|0 транзакц|0 etiquetad|0 笔标记|タグ付き.?0)/i.test(text)) {
    return "zeroTagged";
  }
  if (/(last check|explain my|resultado|última|最近|直前|последн|почему.*(0|нул)|why.*(0|zero|no tagged))/i.test(text) || /explain/.test(text)) {
    return "last";
  }
  if (/(viem|wagmi|ethers|snippet|suffix|schema|erc-?8021|integrat|сниппет|代码|スニペット)/i.test(text)) {
    return /snippet|viem|wagmi|ethers|paste|código|代码|スニペット|сниппет|интеграц/.test(text) ? "snippets" : "schema";
  }
  if (/(base quest|quest|misión base|任务|クエスト|квест)/i.test(text)) return "quest";
  if (/(guild|гильд)/i.test(text)) return "guild";
  if (/(tagged|etiqueta|标记|タグ|тег)/i.test(text)) return "tagged";
  if (/(build season|base season|сезон)/i.test(text)) return "season";
  if (/(safe|seguridad|安全|безопас|seed|approval|eth_sign|read-only|solo lectura|одобрен)/i.test(text)) {
    return "safety";
  }
  if (/(base402|verify|wallet|кошел|провер|verifica|钱包|検証)/i.test(text)) return "capabilities";
  return "outOfScope";
}

export function builtinAnswer({ message, lang, context }) {
  const copy = copyFor(lang);
  const intent = detectIntent(message);
  if (intent === "lang") return copy.langSwitched;
  if (intent === "casual") return copy.casual;
  if (intent === "last" || intent === "zeroTagged") {
    if (intent === "zeroTagged" && context?.kind !== "wallet") return copy.zeroTagged;
    if (!context?.kind) return intent === "zeroTagged" ? copy.zeroTagged : copy.lastMissing;
    if (context.kind === "wallet") {
      if ((context.taggedCount ?? 0) === 0 || intent === "zeroTagged") {
        return fill(copy.lastWalletFail, {
          network: context.network,
          tagged: context.taggedCount ?? 0,
          checked: context.checkedCount ?? 0,
        });
      }
      return fill(context.attributed ? copy.lastWalletPass : copy.lastWalletFail, {
        network: context.network,
        tagged: context.taggedCount ?? 0,
        checked: context.checkedCount ?? 0,
      });
    }
    return fill(context.attributed ? copy.lastVerifyPass : copy.lastVerifyFail, {
      network: context.network,
      result: context.result || "—",
      schema: context.schemaId ?? "—",
    });
  }
  if (intent === "quest") {
    const quests = context?.quests;
    if (quests && (!quests.nextQuestId || quests.completedCount >= QUEST_TOTAL)) return copy.questDoneAll;
    if (quests?.nextQuestId) {
      return fill(quests.connected ? copy.questNext : copy.questNeedWallet, {
        done: quests.completedCount,
        total: quests.total || QUEST_TOTAL,
        n: quests.nextQuestNumber,
        title: quests.nextQuestTitle || quests.nextQuestId,
        docs: quests.nextQuestDocs || "docs.base.org",
        fee: feeLabel(quests),
      });
    }
  }
  const docs = searchBaseDocs(message, lang);
  if (docs && !["quest", "last", "snippets", "guild", "tagged", "safety", "zeroTagged"].includes(intent)) {
    return `${copy.docsLead} ${docs.summary}\n\n${copy.docsSource}: ${docs.url}`;
  }
  if (intent === "help") return copy.help;
  if (copy[intent] && intent !== "outOfScope") return copy[intent];
  return message.length % 2 === 0 ? copy.outOfScope : copy.outOfScopeAlt;
}

function configuredProvider() {
  const gemini = String(process.env.GEMINI_API_KEY || "").trim();
  if (gemini) return { name: "gemini", key: gemini };
  const groq = String(process.env.GROQ_API_KEY || "").trim();
  if (groq) return { name: "groq", key: groq };
  const openrouter = String(process.env.OPENROUTER_API_KEY || "").trim();
  if (openrouter) return { name: "openrouter", key: openrouter };
  return null;
}

function systemPrompt(lang, context, docs) {
  return [
    "You are the Base402 assistant. Answer in the user's language.",
    `Language code: ${lang}.`,
    "Base402 verifies public Base transactions and wallets for ERC-8021 Builder Code attribution.",
    "Never ask for a seed phrase, private key, token approval, or eth_sign.",
    "Never invent a Builder Code, suffix hex, wallet address, or API key.",
    "Use YOUR_BUILDER_CODE in snippets. Mention docs.base.org for Base Quest.",
    "When the user asks about Base Quest, explain the next uncompleted quest, the 0.0001 ETH fee, and that the UI button runs the official tagged Mainnet quest transaction.",
    "Tagged Transaction default fee is 0.0001 ETH plus Base gas.",
    "If code is needed, put a short prose explanation first and wrap code in a fenced block.",
    docs ? `Matched docs.base.org context: ${docs.summary} Source: ${docs.url}` : "No matched docs.base.org section.",
    context ? `Current public check context: ${JSON.stringify(context)}` : "No current check context.",
  ].join(" ");
}

async function readProviderText(response) {
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(`provider ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return json;
}

async function askGemini(key, lang, message, context, docs) {
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt(lang, context, docs) }] },
        contents: [{ role: "user", parts: [{ text: message }] }],
      }),
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    },
  );
  const json = await readProviderText(response);
  return String(json?.candidates?.[0]?.content?.parts?.map((part) => part.text).join("") || "").trim();
}

async function askOpenAiCompat(url, key, model, lang, message, context, extraHeaders = {}, docs = null) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${key}`,
      ...extraHeaders,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt(lang, context, docs) },
        { role: "user", content: message },
      ],
    }),
    signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
  });
  const json = await readProviderText(response);
  return String(json?.choices?.[0]?.message?.content || "").trim();
}

export async function answerAssistant({ message, lang, preferredLang, context }) {
  const text = String(message || "").trim();
  const safeLang = resolveAssistantLang({ message: text, lang, preferredLang });
  if (!text) {
    return { ok: false, status: 400, error: copyFor(safeLang).empty };
  }
  if (text.length > MAX_MESSAGE) {
    return { ok: false, status: 400, error: copyFor(safeLang).tooLong };
  }

  const safeContext = sanitizeContext(context);
  const provider = configuredProvider();
  const intent = detectIntent(text);
  const action = intent === "quest" ? questAssistantAction(safeContext) : null;
  const docs = searchBaseDocs(text, safeLang);

  if (provider) {
    try {
      let reply = "";
      if (provider.name === "gemini") {
        reply = await askGemini(provider.key, safeLang, text, safeContext, docs);
      } else if (provider.name === "groq") {
        reply = await askOpenAiCompat(
          "https://api.groq.com/openai/v1/chat/completions",
          provider.key,
          "llama-3.3-70b-versatile",
          safeLang,
          text,
          safeContext,
          {},
          docs,
        );
      } else {
        reply = await askOpenAiCompat(
          "https://openrouter.ai/api/v1/chat/completions",
          provider.key,
          "openrouter/free",
          safeLang,
          text,
          safeContext,
          { "HTTP-Referer": "https://base402.vercel.app", "X-Title": "Base402" },
          docs,
        );
      }
      if (reply) {
        return { ok: true, mode: "live", provider: provider.name, reply, action, lang: safeLang };
      }
    } catch {
      /* fall through to the built-in guide */
    }
  }

  return {
    ok: true,
    mode: "guide",
    provider: null,
    reply: builtinAnswer({ message: text, lang: safeLang, context: safeContext }),
    action,
    lang: safeLang,
  };
}

export { MAX_MESSAGE };
