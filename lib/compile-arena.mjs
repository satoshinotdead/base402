import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import solc from "solc";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ARENA_CONTRACT_PATH = path.join(__dirname, "..", "contracts", "Base402SepoliaArena.sol");
export const ARENA_CONTRACT_NAME = "Base402SepoliaArena";

export function compileArenaContract() {
  const source = fs.readFileSync(ARENA_CONTRACT_PATH, "utf8");
  const input = {
    language: "Solidity",
    sources: {
      "Base402SepoliaArena.sol": { content: source },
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
    throw new Error(`Arena contract failed to compile:\n${message}`);
  }

  const contract = output.contracts?.["Base402SepoliaArena.sol"]?.[ARENA_CONTRACT_NAME];
  if (!contract?.evm?.bytecode?.object) {
    throw new Error("Arena contract compilation produced no bytecode.");
  }

  return {
    abi: contract.abi,
    bytecode: `0x${contract.evm.bytecode.object}`,
    deployedBytecode: `0x${contract.evm.deployedBytecode.object}`,
    warnings: (output.errors || []).filter((entry) => entry.severity === "warning"),
  };
}
