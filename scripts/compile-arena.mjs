import { compileArenaContract } from "../lib/compile-arena.mjs";

const compiled = compileArenaContract();
console.log(`compiled ${compiled.abi.length} ABI entries`);
console.log(`bytecode bytes ${(compiled.bytecode.length - 2) / 2}`);
if (compiled.warnings.length > 0) {
  for (const warning of compiled.warnings) {
    console.log(warning.formattedMessage || warning.message);
  }
}
