import { Attribution } from "ox/erc8021";

export const SERVICE_NAME = "base402-erc8021-api";
export const NETWORK = "eip155:84532";
export const PRICE = "$0.001";
export const FACILITATOR_URL = "https://x402.org/facilitator";
export const BASE_SEPOLIA_USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
export const DEFAULT_PAY_TO = "0x0000000000000000000000000000000000008021";
export const DEFAULT_BUILDER_CODE = "bc_5ex1t71w";
export const GITHUB_REPO = "https://github.com/satoshinotdead/base402";
export const DEMOS_REPO = "https://github.com/satoshinotdead/base-x402-erc8021-demos";
export const BUILDER_CODE_PATTERN = /^[a-z0-9_]{1,32}$/;
export const TX_HASH_PATTERN = /^0x[0-9a-fA-F]{64}$/;

export const PAY_TO = process.env.PAY_TO || DEFAULT_PAY_TO;
export const BUILDER_CODE = process.env.BASE_BUILDER_CODE || DEFAULT_BUILDER_CODE;
export const PORT = Number(process.env.PORT || 3000);

if (!BUILDER_CODE_PATTERN.test(BUILDER_CODE)) {
  throw new Error(
    `BASE_BUILDER_CODE must match ${BUILDER_CODE_PATTERN}. Received: ${BUILDER_CODE}`,
  );
}

if (!/^0x[0-9a-fA-F]{40}$/.test(PAY_TO)) {
  throw new Error(`PAY_TO must be a 20-byte hex address. Received: ${PAY_TO}`);
}

export const ERC8021_SUFFIX = Attribution.toDataSuffix({ codes: [BUILDER_CODE] });
export const ERC8021_MARKER = Attribution.ercSuffix;

export const CHAINS = {
  sepolia: {
    key: "sepolia",
    name: "Base Sepolia",
    network: "eip155:84532",
    chainId: 84532,
    rpc: process.env.BASE_SEPOLIA_RPC || "https://sepolia.base.org",
    explorerTx: "https://sepolia.basescan.org/tx/",
  },
  mainnet: {
    key: "mainnet",
    name: "Base Mainnet",
    network: "eip155:8453",
    chainId: 8453,
    rpc: process.env.BASE_MAINNET_RPC || "https://mainnet.base.org",
    explorerTx: "https://basescan.org/tx/",
  },
  vibenet: {
    key: "vibenet",
    name: "Base Vibenet",
    network: "eip155:84538453",
    chainId: 84538453,
    rpc: process.env.BASE_VIBENET_RPC || "https://rpc.vibes.base.org",
    explorerTx: "https://chain.base.org/vibenet/explorer/tx/",
  },
};

export function resolveInspectNetwork(value) {
  const raw = String(value || "sepolia").trim().toLowerCase();
  if (raw === "sepolia" || raw === "base-sepolia" || raw === "84532" || raw === "eip155:84532") {
    return CHAINS.sepolia;
  }
  if (raw === "mainnet" || raw === "base" || raw === "base-mainnet" || raw === "8453" || raw === "eip155:8453") {
    return CHAINS.mainnet;
  }
  return null;
}
