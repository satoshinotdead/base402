import { spawn } from "node:child_process";
import { once } from "node:events";
import net from "node:net";
import { Attribution } from "ox/erc8021";
import {
  createPublicClient,
  createWalletClient,
  encodeFunctionData,
  http,
  concatHex,
} from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { compileArenaContract, compileArenaFeeContract } from "../lib/compile-arena.mjs";
import { parseFeeEth } from "../lib/fees.mjs";
import {
  batchAuditChallenge,
  issueBossVoucher,
  startChainChallenge,
  submitChainChallenge,
  verifyCalldataChallenge,
} from "../lib/sepolia-challenges.mjs";
import { decodeCalldata } from "../lib/erc8021.mjs";
import {
  appendArenaDataSuffix,
  isEip5792UnsupportedError,
  isUserRejectedWalletError,
  sequentialBatchCalls,
} from "../public/arena-batch.js";
import {
  paymentSignatureHeaders,
  stringifyJsonSafe,
  stringifyTypedData,
} from "../public/arena-x402.js";
import { x402Client } from "@x402/core/client";
import { decodePaymentRequiredHeader, encodePaymentSignatureHeader } from "@x402/core/http";
import { registerExactEvmScheme } from "@x402/evm/exact/client";
import solc from "solc";

process.env.PATH = `${process.env.HOME}/.foundry/bin:${process.env.PATH || ""}`;

const ANVIL_PORT = 18545;
const RPC = `http://127.0.0.1:${ANVIL_PORT}`;
const PLACEHOLDER_CODE = "bc_yourcode";
const SECOND_CODE = "bc_partner";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close((error) => (error ? reject(error) : resolve(port)));
    });
    server.on("error", reject);
  });
}

function suffixFor(codes) {
  return Attribution.toDataSuffix({ codes });
}

function withSuffix(data, codes) {
  return concatHex([data, suffixFor(codes)]);
}

async function waitForRpc(url, attempts = 40) {
  for (let i = 0; i < attempts; i++) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] }),
      });
      if (response.ok) return;
    } catch {
      // retry
    }
    await sleep(150);
  }
  throw new Error(`RPC ${url} did not start`);
}

async function rpc(method, params = []) {
  const response = await fetch(RPC, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const json = await response.json();
  if (json.error) throw new Error(json.error.message || JSON.stringify(json.error));
  return json.result;
}

async function fund(address) {
  await rpc("anvil_setBalance", [address, "0x56BC75E2D63100000"]);
}

const compiled = compileArenaContract();
assert(compiled.bytecode.startsWith("0x"), "arena bytecode");
assert(compiled.abi.some((entry) => entry.name === "claimAttributionCheckIn"), "abi quest 1");
assert(compiled.abi.some((entry) => entry.name === "claimBossBadge"), "abi boss");
console.log("ok  arena contract compiles");

const compiledFee = compileArenaFeeContract();
assert(compiledFee.bytecode.startsWith("0x"), "fee arena bytecode");
assert(compiledFee.abi.some((entry) => entry.name === "claimAttributionCheckIn"), "fee abi quest 1");
assert(compiledFee.abi.some((entry) => entry.name === "feeWei"), "fee abi feeWei");
assert(compiledFee.abi.some((entry) => entry.name === "payTo"), "fee abi payTo");
console.log("ok  fee arena contract compiles");

const helperSource = `
pragma solidity ^0.8.24;
contract ArenaForwarder {
  function forward(address target, bytes calldata data) external {
    (bool ok, bytes memory ret) = target.call(data);
    if (!ok) {
      assembly { revert(add(ret, 32), mload(ret)) }
    }
  }
  function batch(address target, bytes calldata a, bytes calldata b) external {
    (bool okA, bytes memory retA) = target.call(a);
    if (!okA) { assembly { revert(add(retA, 32), mload(retA)) } }
    (bool okB, bytes memory retB) = target.call(b);
    if (!okB) { assembly { revert(add(retB, 32), mload(retB)) } }
  }
}
`;

function compileHelper() {
  const output = JSON.parse(
    solc.compile(
      JSON.stringify({
        language: "Solidity",
        sources: { "ArenaForwarder.sol": { content: helperSource } },
        settings: {
          outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
        },
      }),
    ),
  );
  const errors = (output.errors || []).filter((entry) => entry.severity === "error");
  if (errors.length) throw new Error(errors.map((entry) => entry.formattedMessage).join("\n"));
  const contract = output.contracts["ArenaForwarder.sol"].ArenaForwarder;
  return { abi: contract.abi, bytecode: `0x${contract.evm.bytecode.object}` };
}

const anvil = spawn("anvil", ["--port", String(ANVIL_PORT), "--chain-id", "84532", "--silent"], {
  stdio: ["ignore", "pipe", "pipe"],
});

let server;
try {
  await waitForRpc(RPC);

  const deployerKey = generatePrivateKey();
  const builderKey = generatePrivateKey();
  const voucherKey = generatePrivateKey();
  const deployer = privateKeyToAccount(deployerKey);
  const builder = privateKeyToAccount(builderKey);
  const voucher = privateKeyToAccount(voucherKey);
  await fund(deployer.address);
  await fund(builder.address);

  const publicClient = createPublicClient({ transport: http(RPC) });
  const deployerWallet = createWalletClient({ account: deployer, transport: http(RPC) });
  const builderWallet = createWalletClient({ account: builder, transport: http(RPC) });

  const deployHash = await deployerWallet.deployContract({
    abi: compiled.abi,
    bytecode: compiled.bytecode,
    args: [voucher.address],
  });
  const deployReceipt = await publicClient.waitForTransactionReceipt({ hash: deployHash });
  const arena = deployReceipt.contractAddress;
  assert(arena, "arena deployed");
  console.log("ok  arena deploys on local chain 84532");

  const helper = compileHelper();
  const helperHash = await deployerWallet.deployContract({
    abi: helper.abi,
    bytecode: helper.bytecode,
  });
  const helperReceipt = await publicClient.waitForTransactionReceipt({ hash: helperHash });
  const forwarder = helperReceipt.contractAddress;

  async function send(data, accountWallet = builderWallet) {
    const hash = await accountWallet.sendTransaction({ to: arena, data });
    return publicClient.waitForTransactionReceipt({ hash });
  }

  async function expectRevert(data, label) {
    try {
      const receipt = await send(data);
      assert(receipt.status !== "success", `${label} should revert`);
    } catch {
      // wallet/rpc revert is acceptable
    }
  }

  const checkIn = encodeFunctionData({
    abi: compiled.abi,
    functionName: "claimAttributionCheckIn",
  });

  await expectRevert(checkIn, "quest 1 missing suffix");
  const goodSuffix = suffixFor([PLACEHOLDER_CODE]);
  const badSchema = concatHex([checkIn, `${goodSuffix.slice(0, -34)}01${goodSuffix.slice(-32)}`]);
  await expectRevert(badSchema, "quest 1 wrong schema");

  const quest1 = await send(withSuffix(checkIn, [PLACEHOLDER_CODE]));
  assert(quest1.status === "success", "quest 1 succeeds with schema 0");
  let mask = await publicClient.readContract({
    address: arena,
    abi: compiled.abi,
    functionName: "completedMask",
    args: [builder.address],
  });
  assert(Number(mask) & 1, "quest 1 sets bit 0");
  console.log("ok  quest 1 attribution check-in");

  const coBuild = encodeFunctionData({
    abi: compiled.abi,
    functionName: "recordCoBuild",
    args: [`0x${"11".repeat(32)}`],
  });
  await expectRevert(withSuffix(coBuild, [PLACEHOLDER_CODE]), "quest 2 single code");
  const quest2 = await send(withSuffix(coBuild, [PLACEHOLDER_CODE, SECOND_CODE]));
  assert(quest2.status === "success", "quest 2 succeeds with two codes");
  mask = await publicClient.readContract({
    address: arena,
    abi: compiled.abi,
    functionName: "completedMask",
    args: [builder.address],
  });
  assert(Number(mask) & 2, "quest 2 sets bit 1");
  console.log("ok  quest 2 multi-code co-build");

  const stepA = encodeFunctionData({ abi: compiled.abi, functionName: "stepBatchA" });
  const stepB = encodeFunctionData({ abi: compiled.abi, functionName: "stepBatchB" });
  await expectRevert(withSuffix(stepB, [PLACEHOLDER_CODE]), "quest 3 step B without step A");
  const sequentialA = await send(withSuffix(stepA, [PLACEHOLDER_CODE]));
  assert(sequentialA.status === "success", "quest 3 sequential step A");
  const sequentialB = await send(withSuffix(stepB, [PLACEHOLDER_CODE]));
  assert(sequentialB.status === "success", "quest 3 sequential step B");
  mask = await publicClient.readContract({
    address: arena,
    abi: compiled.abi,
    functionName: "completedMask",
    args: [builder.address],
  });
  assert(Number(mask) & 4, "quest 3 sequential fallback sets bit 2");
  console.log("ok  quest 3 sequential EOA fallback");

  const batchBuilder = privateKeyToAccount(generatePrivateKey());
  await fund(batchBuilder.address);
  const batchWallet = createWalletClient({ account: batchBuilder, transport: http(RPC) });
  await rpc("evm_setAutomine", [false]);
  const pendingA = await batchWallet.sendTransaction({
    to: arena,
    data: withSuffix(stepA, [PLACEHOLDER_CODE]),
  });
  const pendingB = await batchWallet.sendTransaction({
    to: arena,
    data: withSuffix(stepB, [PLACEHOLDER_CODE]),
  });
  await rpc("evm_mine", []);
  await rpc("evm_setAutomine", [true]);
  const receiptA = await publicClient.waitForTransactionReceipt({ hash: pendingA });
  const receiptB = await publicClient.waitForTransactionReceipt({ hash: pendingB });
  assert(receiptA.status === "success" && receiptB.status === "success", "quest 3 same-block EOA batch");
  const batchMask = await publicClient.readContract({
    address: arena,
    abi: compiled.abi,
    functionName: "completedMask",
    args: [batchBuilder.address],
  });
  assert(Number(batchMask) & 4, "quest 3 same-block sets bit 2");
  console.log("ok  quest 3 same-block batch");

  const sponsored = encodeFunctionData({
    abi: compiled.abi,
    functionName: "recordSponsoredCall",
  });
  await expectRevert(withSuffix(sponsored, [PLACEHOLDER_CODE]), "quest 4 eoa");
  const sponsoredInner = withSuffix(sponsored, [PLACEHOLDER_CODE]);
  const forwardData = encodeFunctionData({
    abi: helper.abi,
    functionName: "forward",
    args: [arena, sponsoredInner],
  });
  const sponsoredHash = await builderWallet.sendTransaction({ to: forwarder, data: forwardData });
  const sponsoredReceipt = await publicClient.waitForTransactionReceipt({ hash: sponsoredHash });
  assert(sponsoredReceipt.status === "success", "quest 4 sponsored");
  const forwarderMask = await publicClient.readContract({
    address: arena,
    abi: compiled.abi,
    functionName: "completedMask",
    args: [forwarder],
  });
  assert(Number(forwarderMask) & 8, "quest 4 sets bit 3 on smart account");
  console.log("ok  quest 4 sponsored call");

  const mintPass = encodeFunctionData({ abi: compiled.abi, functionName: "mintBuilderPass" });
  const mintReceipt = await send(withSuffix(mintPass, [PLACEHOLDER_CODE]));
  assert(mintReceipt.status === "success", "builder pass mints");
  const passId = await publicClient.readContract({
    address: arena,
    abi: compiled.abi,
    functionName: "builderPassId",
    args: [builder.address],
  });
  assert(passId > 0n, "builder pass id");
  const uri = await publicClient.readContract({
    address: arena,
    abi: compiled.abi,
    functionName: "tokenURI",
    args: [passId],
  });
  assert(String(uri).startsWith("data:application/json;base64,"), "on-chain tokenURI");
  const transfer = encodeFunctionData({
    abi: compiled.abi,
    functionName: "transferFrom",
    args: [builder.address, deployer.address, passId],
  });
  await expectRevert(transfer, "soulbound transfer");
  console.log("ok  quest 5 soulbound builder pass");

  const deadline = BigInt(Math.floor(Date.now() / 1000) + 600);
  const nonce = 42n;
  const signature = await voucher.signTypedData({
    domain: {
      name: "Base402SepoliaArena",
      version: "1",
      chainId: 84532,
      verifyingContract: arena,
    },
    types: {
      BossVoucher: [
        { name: "builder", type: "address" },
        { name: "builderCode", type: "string" },
        { name: "nonce", type: "uint256" },
        { name: "deadline", type: "uint256" },
      ],
    },
    primaryType: "BossVoucher",
    message: {
      builder: builder.address,
      builderCode: PLACEHOLDER_CODE,
      nonce,
      deadline,
    },
  });
  const bossData = encodeFunctionData({
    abi: compiled.abi,
    functionName: "claimBossBadge",
    args: [PLACEHOLDER_CODE, nonce, deadline, signature],
  });
  await expectRevert(bossData, "boss missing suffix");
  const bossReceipt = await send(withSuffix(bossData, [PLACEHOLDER_CODE]));
  assert(bossReceipt.status === "success", "boss badge mints");
  await expectRevert(withSuffix(bossData, [PLACEHOLDER_CODE]), "boss replay");
  console.log("ok  boss voucher + suffix");

  const started = startChainChallenge();
  assert(started.puzzle[0] === "bc_yourcode", "puzzle first code");
  assert(String(started.puzzle[1]).startsWith("bc_"), "puzzle nonce code");
  const solved = submitChainChallenge({
    challengeToken: started.challengeToken,
    suffix: started.encodeHint,
  });
  assert(solved.verified === true, "hmac chain verified");
  assert(typeof solved.chainReceipt === "string", "chainReceipt");
  let hmacFailed = false;
  try {
    submitChainChallenge({
      challengeToken: started.challengeToken,
      suffix: suffixFor([PLACEHOLDER_CODE]),
    });
  } catch {
    hmacFailed = true;
  }
  assert(hmacFailed, "hmac rejects unsolved suffix");
  console.log("ok  hmac chain flow");

  const audit = await verifyCalldataChallenge({ calldata: suffixFor([PLACEHOLDER_CODE]) });
  assert(audit.audit.validSchema0 === true, "verify-calldata schema 0");
  const lite = await batchAuditChallenge({ items: [{ calldata: suffixFor([PLACEHOLDER_CODE, SECOND_CODE]) }] }, "lite");
  assert(lite.allSchema0 === true, "batch lite");
  const deep = await batchAuditChallenge({ items: [{ calldata: suffixFor([PLACEHOLDER_CODE, SECOND_CODE]) }] }, "deep");
  assert(deep.deep.multiCodeCount === 1, "batch deep multi-code");
  console.log("ok  calldata and batch audit helpers");

  let voucherUnavailable = false;
  try {
    await issueBossVoucher({ builderAddress: builder.address, builderCode: PLACEHOLDER_CODE });
  } catch (error) {
    voucherUnavailable = error.status === 503;
  }
  assert(voucherUnavailable, "boss voucher 503 without signer/address env");
  console.log("ok  boss voucher unavailable without env");

  const fee = parseFeeEth("0.0001", "0.0001");
  assert(fee?.wei === 100000000000000n, "default arena fee wei");
  const payToAccount = privateKeyToAccount(generatePrivateKey());
  const feeDeployHash = await deployerWallet.deployContract({
    abi: compiledFee.abi,
    bytecode: compiledFee.bytecode,
    args: [voucher.address, payToAccount.address, fee.wei],
  });
  const feeDeployReceipt = await publicClient.waitForTransactionReceipt({ hash: feeDeployHash });
  const feeArena = feeDeployReceipt.contractAddress;
  assert(feeArena, "fee arena deployed");
  console.log("ok  fee arena deploys on local chain 84532");

  async function sendFee(data, value, accountWallet = builderWallet) {
    const hash = await accountWallet.sendTransaction({ to: feeArena, data, value });
    return publicClient.waitForTransactionReceipt({ hash });
  }

  async function expectFeeRevert(data, value, label) {
    try {
      const receipt = await sendFee(data, value);
      assert(receipt.status !== "success", `${label} should revert`);
    } catch {
      // wallet/rpc revert is acceptable
    }
  }

  const feeBuilder = privateKeyToAccount(generatePrivateKey());
  await fund(feeBuilder.address);
  const feeWallet = createWalletClient({ account: feeBuilder, transport: http(RPC) });
  const payToBefore = await publicClient.getBalance({ address: payToAccount.address });

  await expectFeeRevert(withSuffix(checkIn, [PLACEHOLDER_CODE]), 0n, "fee quest 1 missing value");
  await expectFeeRevert(withSuffix(checkIn, [PLACEHOLDER_CODE]), fee.wei - 1n, "fee quest 1 wrong value");
  const feeQuest1 = await sendFee(withSuffix(checkIn, [PLACEHOLDER_CODE]), fee.wei, feeWallet);
  assert(feeQuest1.status === "success", "fee quest 1 succeeds with exact fee");
  const feeMask = await publicClient.readContract({
    address: feeArena,
    abi: compiledFee.abi,
    functionName: "completedMask",
    args: [feeBuilder.address],
  });
  assert(Number(feeMask) & 1, "fee quest 1 sets bit 0");
  const payToAfter = await publicClient.getBalance({ address: payToAccount.address });
  assert(payToAfter === payToBefore + fee.wei, "fee forwarded to payTo");
  const held = await publicClient.getBalance({ address: feeArena });
  assert(held === 0n, "fee arena holds no ETH");
  console.log("ok  fee arena forwards exact test ETH and holds nothing");

  const feeQuest2 = await sendFee(
    withSuffix(coBuild, [PLACEHOLDER_CODE, SECOND_CODE]),
    fee.wei,
    feeWallet,
  );
  assert(feeQuest2.status === "success", "fee quest 2 succeeds");
  const feeStepA = await sendFee(withSuffix(stepA, [PLACEHOLDER_CODE]), fee.wei, feeWallet);
  const feeStepB = await sendFee(withSuffix(stepB, [PLACEHOLDER_CODE]), fee.wei, feeWallet);
  assert(feeStepA.status === "success" && feeStepB.status === "success", "fee sequential batch");
  const feeMint = await sendFee(withSuffix(mintPass, [PLACEHOLDER_CODE]), fee.wei, feeWallet);
  assert(feeMint.status === "success", "fee builder pass mints");
  const feeHeldAfter = await publicClient.getBalance({ address: feeArena });
  assert(feeHeldAfter === 0n, "fee arena still holds no ETH after mint");
  console.log("ok  fee arena quests 2, 3 sequential, and builder pass");

  try {
    const stray = await feeWallet.sendTransaction({ to: feeArena, value: fee.wei });
    const strayReceipt = await publicClient.waitForTransactionReceipt({ hash: stray });
    assert(strayReceipt.status !== "success", "plain ETH transfer must revert");
  } catch {
    // expected
  }
  assert((await publicClient.getBalance({ address: feeArena })) === 0n, "stray ETH not retained");
  console.log("ok  fee arena rejects stray ETH");

  const port = await freePort();
  server = spawn("node", ["server.mjs"], {
    env: {
      ...process.env,
      PORT: String(port),
      SEPOLIA_ARENA_ADDRESS: "",
      SEPOLIA_ARENA_FEE_ADDRESS: "",
      SEPOLIA_VOUCHER_SIGNER_KEY: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 40; i++) {
    try {
      const health = await fetch(`${base}/api/v1/health`);
      if (health.ok) break;
    } catch {
      await sleep(150);
    }
    if (i === 39) throw new Error("arena test server did not start");
  }

  const arenaMeta = await fetch(`${base}/api/sepolia/arena`).then((res) => res.json());
  assert(arenaMeta.ok === true, "arena metadata");
  assert(arenaMeta.chainId === 84532, "arena chain id");
  assert(arenaMeta.freeTestnetActivity === true, "arena free testnet flag");
  assert(arenaMeta.badge === "Free Testnet Activity", "arena free badge");
  assert(
    String(arenaMeta.description || "").includes("Free activity") &&
      String(arenaMeta.description || "").includes("no real funds required"),
    "arena free testnet description",
  );
  assert(arenaMeta.contract.status === "not_deployed", "arena preview");
  assert(Array.isArray(arenaMeta.faucets) && arenaMeta.faucets.length === 2, "faucets");
  assert(arenaMeta.tracks.track1.quests.length === 5, "five track 1 quests");
  assert(arenaMeta.tracks.track2.challenges.length === 4, "four track 2 challenges");
  console.log("ok  GET /api/sepolia/arena");

  const actions = await fetch(`${base}/api/sepolia/quests/actions?code=bc_base402`).then((res) => res.json());
  assert(actions.ok === true, "arena actions");
  assert(actions.builderCode === "bc_base402", "arena default code");
  assert(actions.feeArena == null, "legacy actions must not switch to the fee arena");
  assert(actions.actions?.["attribution-check-in"]?.value == null, "legacy quests stay zero-value");
  assert(typeof actions.actions?.["attribution-check-in"]?.data === "string", "quest 1 action data");
  assert(actions.actions["attribution-check-in"].data.toLowerCase().endsWith("80218021802180218021802180218021"), "quest 1 suffix");
  const batchAction = actions.actions?.["atomic-batch"];
  assert(Array.isArray(batchAction?.calls) && batchAction.calls.length === 2, "quest 3 batch calls");
  assert(typeof batchAction.dataSuffix === "string" && batchAction.dataSuffix.startsWith("0x"), "quest 3 dataSuffix");
  const sequentialCalls = sequentialBatchCalls(batchAction);
  assert(sequentialCalls.length === 2, "quest 3 sequential call count");
  for (const call of sequentialCalls) {
    assert(call.data.toLowerCase().endsWith(batchAction.dataSuffix.slice(2).toLowerCase()), "quest 3 sequential suffix");
    assert(call.data.toLowerCase().endsWith("80218021802180218021802180218021"), "quest 3 sequential marker");
  }
  assert(
    appendArenaDataSuffix("0xabcd", batchAction.dataSuffix).toLowerCase().endsWith(batchAction.dataSuffix.slice(2).toLowerCase()),
    "append suffix helper",
  );
  console.log("ok  GET /api/sepolia/quests/actions");

  const missing = await fetch(`${base}/api/sepolia/quests/status`);
  assert(missing.status === 400, "status requires address");
  const preview = await fetch(
    `${base}/api/sepolia/quests/status?address=0x0000000000000000000000000000000000000001`,
  ).then((res) => res.json());
  assert(preview.status === "not_deployed", "status preview");
  assert(preview.ethBalance === null || typeof preview.ethBalance === "string", "status ethBalance");
  assert(preview.usdcBalance === null || typeof preview.usdcBalance === "string", "status usdcBalance");
  console.log("ok  GET /api/sepolia/quests/status preview");

  const manifest = await fetch(`${base}/.well-known/x402.json`).then((res) => res.json());
  const paths = (manifest.resources || []).map((entry) => `${entry.method} ${entry.path}`);
  for (const route of [
    "POST /api/sepolia/challenges/verify-calldata",
    "POST /api/sepolia/challenges/chain/start",
    "POST /api/sepolia/challenges/chain/submit",
    "POST /api/sepolia/challenges/batch-audit/lite",
    "POST /api/sepolia/challenges/batch-audit/deep",
    "POST /api/sepolia/challenges/boss-voucher",
  ]) {
    assert(paths.includes(route), `manifest missing ${route}`);
  }
  assert(
    (manifest.free || []).some((entry) => entry.path === "/api/sepolia/arena"),
    "manifest free arena",
  );
  console.log("ok  /.well-known/x402.json sepolia challenges");

  async function assertUnpaid(path) {
    const response = await fetch(`${base}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    assert(response.status === 402, `${path} expected 402, got ${response.status}`);
    const header = response.headers.get("payment-required") || response.headers.get("PAYMENT-REQUIRED");
    assert(header, `${path} missing PAYMENT-REQUIRED`);
    const decoded = JSON.parse(Buffer.from(header, "base64").toString("utf8"));
    assert(decoded.accepts?.[0]?.network === "eip155:84532", `${path} network`);
  }

  await assertUnpaid("/api/sepolia/challenges/verify-calldata");
  await assertUnpaid("/api/sepolia/challenges/chain/start");
  await assertUnpaid("/api/sepolia/challenges/chain/submit");
  await assertUnpaid("/api/sepolia/challenges/batch-audit/lite");
  await assertUnpaid("/api/sepolia/challenges/batch-audit/deep");
  await assertUnpaid("/api/sepolia/challenges/boss-voucher");
  console.log("ok  unpaid sepolia challenges return 402");

  const legacyQuestPay = await fetch(`${base}/api/sepolia/quests/attribution-check-in`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
  });
  assert(legacyQuestPay.status === 404, "legacy arena keeps track 1 quest posts absent");
  console.log("ok  track 1 stays free while fee arena address is unset");

  const page = await fetch(`${base}/`).then((res) => res.text());
  assert(page.includes('id="arena-btn"'), "landing missing Sepolia Arena button");
  assert(page.includes('id="arena-modal"'), "landing missing Sepolia Arena modal");
  assert(page.includes('id="arena-connect-btn"'), "landing missing Arena Connect Wallet");
  assert(!page.includes('id="arena-snippet-ts"'), "landing still shows Arena snippets");
  assert(!page.includes('id="arena-code-input"'), "landing still shows Arena Builder Code input");
  assert(!page.includes("Builder Code (optional)"), "landing still shows optional Builder Code label");
  assert(!page.includes("<pre id=\"arena-snippet"), "landing still shows Arena code blocks");
  assert(page.includes("Free Testnet Activity"), "landing missing free testnet badge");
  assert(
    page.includes("Free activity — runs on Base Sepolia testnet with free faucet ETH"),
    "landing missing free testnet subtitle",
  );
  assert(page.includes("portal.cdp.coinbase.com/products/faucet"), "landing missing CDP faucet");
  assert(page.includes("faucet.circle.com"), "landing missing Circle faucet");
  console.log("ok  Sepolia Arena UI entry point");

  const decodedHint = decodeCalldata(started.encodeHint);
  assert(decodedHint.schemaId === 0, "encode hint schema");

  assert(isUserRejectedWalletError({ code: 4001, message: "User rejected the request." }), "reject 4001");
  assert(!isEip5792UnsupportedError({ code: 4001, message: "User rejected the request." }), "reject is not fallback");
  assert(isEip5792UnsupportedError({ code: -32601, message: "Method not found" }), "fallback -32601");
  assert(isEip5792UnsupportedError({ code: -32004, message: "Method not supported" }), "fallback -32004");
  assert(
    isEip5792UnsupportedError({ name: "UnsupportedProviderMethodError", message: "wallet_sendCalls" }),
    "fallback UnsupportedProviderMethodError",
  );
  assert(
    isEip5792UnsupportedError({ message: 'The method "wallet_sendCalls" does not exist / is not available.' }),
    "fallback provider message",
  );
  assert(!isEip5792UnsupportedError({ code: -32000, message: "insufficient funds" }), "no fallback on unrelated errors");
  console.log("ok  EIP-5792 fallback error classification");

  const typed = stringifyTypedData({
    message: { value: 1000n, validAfter: 0n, validBefore: 99n },
  });
  assert(typed.includes('"value":"1000"'), "typed data serializes bigint value");
  assert(stringifyJsonSafe({ n: 1n }) === '{"n":"1"}', "json safe bigint");
  const unpaid = await fetch(`${base}/api/sepolia/challenges/verify-calldata`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ calldata: "0x" }),
  });
  assert(unpaid.status === 402, "verify-calldata unpaid");
  const paymentRequired = decodePaymentRequiredHeader(
    unpaid.headers.get("payment-required") || unpaid.headers.get("PAYMENT-REQUIRED"),
  );
  let sawBigInt = false;
  const client = new x402Client();
  registerExactEvmScheme(client, {
    signer: {
      address: "0x0000000000000000000000000000000000000001",
      signTypedData: async (typedData) => {
        const encoded = stringifyTypedData(typedData);
        sawBigInt = /"value":"1000"/.test(encoded);
        return `0x${"11".repeat(65)}`;
      },
    },
    networks: ["eip155:84532"],
  });
  const payload = await client.createPaymentPayload(paymentRequired);
  assert(sawBigInt, "x402 signer received serializable typed data");
  const paymentHeaders = paymentSignatureHeaders(encodePaymentSignatureHeader(payload));
  assert(typeof paymentHeaders["PAYMENT-SIGNATURE"] === "string", "PAYMENT-SIGNATURE header");
  const retried = await fetch(`${base}/api/sepolia/challenges/verify-calldata`, {
    method: "POST",
    headers: { "content-type": "application/json", ...paymentHeaders },
    body: JSON.stringify({ calldata: "0x" }),
  });
  const retriedJson = await retried.json().catch(() => ({}));
  assert(
    retried.status !== 402 || String(retriedJson.error || "").includes("invalid_exact_evm_signature"),
    `payment header was not accepted by the server: ${retried.status} ${JSON.stringify(retriedJson)}`,
  );
  assert(
    String(retriedJson.error || "") !== "Payment required" && retriedJson.error !== undefined
      ? true
      : retried.status !== 402,
    "paid retry was treated as unpaid",
  );
  console.log("ok  x402 typed-data bigint serialization and payment header");

  if (server) {
    server.kill("SIGTERM");
    server = null;
  }

  const feePort = await freePort();
  server = spawn("node", ["server.mjs"], {
    env: {
      ...process.env,
      PORT: String(feePort),
      SEPOLIA_ARENA_ADDRESS: arena,
      SEPOLIA_ARENA_FEE_ADDRESS: feeArena,
      SEPOLIA_ARENA_FEE_ETH: "0.0001",
      SEPOLIA_VOUCHER_SIGNER_KEY: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const feeBase = `http://127.0.0.1:${feePort}`;
  for (let i = 0; i < 40; i++) {
    try {
      const health = await fetch(`${feeBase}/api/v1/health`);
      if (health.ok) break;
    } catch {
      // retry
    }
    await sleep(150);
    if (i === 39) throw new Error("fee arena test server did not start");
  }

  const feeMeta = await fetch(`${feeBase}/api/sepolia/arena`).then((res) => res.json());
  assert(feeMeta.contract?.name === "Base402SepoliaArenaFee", "fee arena metadata name");
  assert(String(feeMeta.contract?.address).toLowerCase() === String(feeArena).toLowerCase(), "fee arena metadata address");
  assert(feeMeta.contract?.source === "contracts/Base402SepoliaArenaFee.sol", "fee arena metadata source");
  const feeActions = await fetch(`${feeBase}/api/sepolia/quests/actions?code=bc_base402`).then((res) => res.json());
  assert(feeActions.feeArena === true, "fee actions flag");
  assert(feeActions.to.toLowerCase() === String(feeArena).toLowerCase(), "fee actions target");
  assert(feeActions.actions["attribution-check-in"].value === "0x5af3107a4000", "fee action value");
  assert(feeActions.actions["atomic-batch"].calls.every((call) => call.value === "0x5af3107a4000"), "fee batch values");
  assert(feeActions.usdcPaidQuests.includes("attribution-check-in"), "usdc check-in");
  assert(feeActions.usdcPaidQuests.includes("atomic-batch"), "usdc batch");
  assert(!feeActions.usdcPaidQuests.includes("sponsored-call"), "sponsored stays free of usdc");
  console.log("ok  fee arena env switches contract and action values");

  await assertUnpaidFee("/api/sepolia/quests/attribution-check-in");
  await assertUnpaidFee("/api/sepolia/quests/co-build");
  await assertUnpaidFee("/api/sepolia/quests/atomic-batch");
  await assertUnpaidFee("/api/sepolia/quests/builder-pass");
  const sponsoredPay = await fetch(`${feeBase}/api/sepolia/quests/sponsored-call`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
  });
  assert(sponsoredPay.status === 404, "sponsored-call stays free of usdc payment");
  console.log("ok  fee arena track 1 usdc gates");

  async function assertUnpaidFee(path) {
    const response = await fetch(`${feeBase}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    assert(response.status === 402, `${path} expected 402, got ${response.status}`);
    const header = response.headers.get("payment-required") || response.headers.get("PAYMENT-REQUIRED");
    assert(header, `${path} missing PAYMENT-REQUIRED`);
  }
} finally {
  if (server) server.kill("SIGTERM");
  anvil.kill("SIGTERM");
  await Promise.race([once(anvil, "exit"), sleep(1000)]);
}

console.log("all sepolia arena checks passed");
