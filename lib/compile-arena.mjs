import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import solc from "solc";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ARENA_CONTRACT_PATH = path.join(__dirname, "..", "contracts", "Base402SepoliaArena.sol");
export const ARENA_CONTRACT_NAME = "Base402SepoliaArena";
export const ARENA_FEE_CONTRACT_PATH = path.join(__dirname, "..", "contracts", "Base402SepoliaArenaFee.sol");
export const ARENA_FEE_CONTRACT_NAME = "Base402SepoliaArenaFee";

function compileNamedContract(contractPath, fileName, contractName) {
  const source = fs.readFileSync(contractPath, "utf8");
  const input = {
    language: "Solidity",
    sources: {
      [fileName]: { content: source },
    },
    settings: {
      optimizer: { enabled: true, runs: 200 },
      evmVersion: "cancun",
      outputSelection: {
        "*": {
          "*": ["abi", "evm.bytecode.object", "evm.deployedBytecode.object"],
        },
      },
    },
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input)));
  const errors = (output.errors || []).filter((entry) => entry.severity === "error");
  if (errors.length > 0) {
    const message = errors.map((entry) => entry.formattedMessage || entry.message).join("\n");
    throw new Error(`${contractName} failed to compile:\n${message}`);
  }

  const contract = output.contracts?.[fileName]?.[contractName];
  if (!contract?.evm?.bytecode?.object) {
    throw new Error(`${contractName} compilation produced no bytecode.`);
  }

  return {
    abi: contract.abi,
    bytecode: `0x${contract.evm.bytecode.object}`,
    deployedBytecode: `0x${contract.evm.deployedBytecode.object}`,
    warnings: (output.errors || []).filter((entry) => entry.severity === "warning"),
  };
}

export function compileArenaContract() {
  return compileNamedContract(ARENA_CONTRACT_PATH, "Base402SepoliaArena.sol", ARENA_CONTRACT_NAME);
}

export function compileArenaFeeContract() {
  return compileNamedContract(
    ARENA_FEE_CONTRACT_PATH,
    "Base402SepoliaArenaFee.sol",
    ARENA_FEE_CONTRACT_NAME,
  );
}
