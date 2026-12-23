import { createPublicClient, createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { baseSepolia } from "viem/chains";
import { compileArenaFeeContract } from "../lib/compile-arena.mjs";
import { parseFeeEth } from "../lib/fees.mjs";
import { isPlaceholderPayTo } from "../lib/tagged.mjs";

const RPC = process.env.BASE_SEPOLIA_RPC || "https://sepolia.base.org";
const KEY_PATTERN = /^0x[0-9a-fA-F]{64}$/;
const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;
const DEFAULT_FEE_ETH = "0.0001";

function requireEnv(name) {
  const value = String(process.env[name] || "").trim();
  if (!value) {
    throw new Error(`Set ${name} in the environment before deploying. Never hardcode keys or addresses.`);
  }
  return value;
}

const deployerKey = requireEnv("SEPOLIA_DEPLOYER_KEY");
const voucherSigner = requireEnv("SEPOLIA_VOUCHER_SIGNER");
const payTo = requireEnv("PAY_TO");
const fee = parseFeeEth(process.env.SEPOLIA_ARENA_FEE_ETH, DEFAULT_FEE_ETH);

if (!KEY_PATTERN.test(deployerKey)) {
  throw new Error("SEPOLIA_DEPLOYER_KEY must be a 0x-prefixed 32-byte hex private key.");
}
if (!ADDRESS_PATTERN.test(voucherSigner)) {
  throw new Error("SEPOLIA_VOUCHER_SIGNER must be a 0x-prefixed 20-byte address.");
}
if (isPlaceholderPayTo(payTo)) {
  throw new Error("PAY_TO must be a real receive address. Never hardcode it in the repository.");
}
if (!fee) {
  throw new Error("SEPOLIA_ARENA_FEE_ETH must be a positive ETH amount with up to 18 decimal places.");
}

const account = privateKeyToAccount(deployerKey);
const compiled = compileArenaFeeContract();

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

console.log("[base402] compiling Base402SepoliaArenaFee");
console.log(`[base402] deployer=${account.address}`);
console.log(`[base402] voucherSigner=${voucherSigner}`);
console.log(`[base402] feeEth=${fee.feeEth}`);
console.log("[base402] payTo=configured from PAY_TO");
console.log(`[base402] rpc=${RPC}`);

const hash = await walletClient.deployContract({
  abi: compiled.abi,
  bytecode: compiled.bytecode,
  args: [voucherSigner, payTo, fee.wei],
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
console.log(`1. Export the runtime address: SEPOLIA_ARENA_FEE_ADDRESS=${address}`);
console.log("2. Keep SEPOLIA_ARENA_ADDRESS set to the existing non-payable arena until you switch.");
console.log("3. Set SEPOLIA_ARENA_FEE_ETH to the same amount used at deploy (default 0.0001).");
console.log("4. Confirm chain id 84532 on https://sepolia.basescan.org/address/" + address);
console.log("5. Verify source on Basescan:");
console.log("   - Contract name: Base402SepoliaArenaFee");
console.log("   - Compiler: solc 0.8.24+ (repo uses 0.8.28)");
console.log("   - Constructor args: voucherSigner, PAY_TO, feeWei");
console.log("   - Source: contracts/Base402SepoliaArenaFee.sol");
console.log("6. Optional Foundry verify:");
console.log(
  `   forge verify-contract ${address} contracts/Base402SepoliaArenaFee.sol:Base402SepoliaArenaFee --chain 84532 --constructor-args $(cast abi-encode "constructor(address,address,uint256)" ${voucherSigner} "$PAY_TO" ${fee.wei.toString()})`,
);
console.log("7. Set SEPOLIA_VOUCHER_SIGNER_KEY on the API host to the matching signer key (never commit it).");
console.log("8. Leave this contract undeployed until the owner approves.");
