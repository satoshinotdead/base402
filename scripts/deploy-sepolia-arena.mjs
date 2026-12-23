import { createPublicClient, createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { baseSepolia } from "viem/chains";
import { compileArenaContract } from "../lib/compile-arena.mjs";

const RPC = process.env.BASE_SEPOLIA_RPC || "https://sepolia.base.org";
const KEY_PATTERN = /^0x[0-9a-fA-F]{64}$/;
const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;

function requireEnv(name) {
  const value = String(process.env[name] || "").trim();
  if (!value) {
    throw new Error(`Set ${name} in the environment before deploying. Never hardcode keys or addresses.`);
  }
  return value;
}

const deployerKey = requireEnv("SEPOLIA_DEPLOYER_KEY");
const voucherSigner = requireEnv("SEPOLIA_VOUCHER_SIGNER");

if (!KEY_PATTERN.test(deployerKey)) {
  throw new Error("SEPOLIA_DEPLOYER_KEY must be a 0x-prefixed 32-byte hex private key.");
}
if (!ADDRESS_PATTERN.test(voucherSigner)) {
  throw new Error("SEPOLIA_VOUCHER_SIGNER must be a 0x-prefixed 20-byte address.");
}

const account = privateKeyToAccount(deployerKey);
const compiled = compileArenaContract();

const publicClient = createPublicClient({
  chain: baseSepolia,
  transport: http(RPC),
});
const walletClient = createWalletClient({
  account,
  chain: baseSepolia,
  transport: http(RPC),
});

const chainId = await publicClient.getChainId();
if (chainId !== 84532) {
  throw new Error(`Refusing to deploy: RPC chain id is ${chainId}, expected Base Sepolia 84532.`);
}

console.log("[base402] compiling Base402SepoliaArena");
console.log(`[base402] deployer=${account.address}`);
console.log(`[base402] voucherSigner=${voucherSigner}`);
console.log(`[base402] rpc=${RPC}`);

const hash = await walletClient.deployContract({
  abi: compiled.abi,
  bytecode: compiled.bytecode,
  args: [voucherSigner],
});

console.log(`[base402] deploy tx=${hash}`);
const receipt = await publicClient.waitForTransactionReceipt({ hash });
if (receipt.status !== "success" || !receipt.contractAddress) {
  throw new Error(`Deploy failed: status=${receipt.status}`);
}

const address = receipt.contractAddress;
console.log(`[base402] deployed=${address}`);
console.log("");
console.log("Verification instructions:");
console.log(`1. Export the runtime address: SEPOLIA_ARENA_ADDRESS=${address}`);
console.log("2. Confirm chain id 84532 on https://sepolia.basescan.org/address/" + address);
console.log("3. Verify source on Basescan:");
console.log("   - Contract name: Base402SepoliaArena");
console.log("   - Compiler: solc 0.8.24+ (repo uses 0.8.28)");
console.log("   - Constructor arg: voucherSigner address above");
console.log("   - Source: contracts/Base402SepoliaArena.sol");
console.log("4. Optional Foundry verify:");
console.log(
  `   forge verify-contract ${address} contracts/Base402SepoliaArena.sol:Base402SepoliaArena --chain 84532 --constructor-args $(cast abi-encode "constructor(address)" ${voucherSigner})`,
);
console.log("5. Set SEPOLIA_VOUCHER_SIGNER_KEY on the API host to the matching signer key (never commit it).");
