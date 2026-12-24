import { compileArenaContract, compileArenaFeeContract } from "../lib/compile-arena.mjs";

function report(label, compiled) {
  console.log(`compiled ${label}: ${compiled.abi.length} ABI entries`);
  console.log(`bytecode bytes ${(compiled.bytecode.length - 2) / 2}`);
  if (compiled.warnings.length > 0) {
    for (const warning of compiled.warnings) {
      console.log(warning.formattedMessage || warning.message);
    }
  }
}

report("Base402SepoliaArena", compileArenaContract());
report("Base402SepoliaArenaFee", compileArenaFeeContract());
