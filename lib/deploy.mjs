import { ADDRESS_PATTERN } from "./config.mjs";

/**
 * Minimal payable contract-creation bytecode.
 *
 * Constructor (runs once at deploy time):
 *   1. CALL PAY_TO with CALLVALUE so msg.value is forwarded immediately.
 *   2. If that CALL fails, REVERT — ETH must never stay trapped here.
 *   3. RETURN a 1-byte runtime of 0x00 (STOP).
 *
 * The deployed contract has:
 *   - no admin / owner functions
 *   - no token approvals
 *   - no way to pull user funds after construction
 *
 * ERC-8021 suffixes are appended AFTER this initcode (after RETURN), so they
 * stay in transaction input for attribution and are never executed.
 */

export const PAYABLE_FORWARD_INITCODE_BYTES = 52;
export const INERT_RUNTIME_HEX = "0x00";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

function normalizePayTo(payTo) {
  const raw = String(payTo || "").trim().toLowerCase();
  if (!ADDRESS_PATTERN.test(raw) || raw === ZERO_ADDRESS) {
    throw new Error("PAY_TO must be a real 20-byte address.");
  }
  return raw;
}

export function buildPayableForwardInitCode(payTo) {
  const address = normalizePayTo(payTo).slice(2);

  // Offsets are absolute positions in this 52-byte initcode.
  // 0x2e is the JUMPDEST that REVERTs if the ETH forward CALL fails.
  const bytes = [
    // CALL stack (bottom → top): gas, addr, value, inOff, inLen, outOff, outLen
    0x60, 0x00, // PUSH1 0x00  retSize
    0x60, 0x00, // PUSH1 0x00  retOffset
    0x60, 0x00, // PUSH1 0x00  argsSize
    0x60, 0x00, // PUSH1 0x00  argsOffset
    0x34, // CALLVALUE         msg.value
    0x73, // PUSH20            PAY_TO
    ...Buffer.from(address, "hex"),
    0x5a, // GAS
    0xf1, // CALL              CALL(gas, PAY_TO, CALLVALUE, 0, 0, 0, 0)
    0x15, // ISZERO            1 when the transfer failed
    0x60, 0x2e, // PUSH1 0x2e  fail JUMPDEST
    0x57, // JUMPI
    // Success path: write runtime STOP (0x00) and return it.
    0x60, 0x00, // PUSH1 0x00  value
    0x60, 0x00, // PUSH1 0x00  memory offset
    0x53, // MSTORE8           memory[0] = 0x00
    0x60, 0x01, // PUSH1 0x01  return size
    0x60, 0x00, // PUSH1 0x00  return offset
    0xf3, // RETURN            runtime bytecode = 0x00
    // Failure path: revert so ETH cannot be trapped in this contract.
    0x5b, // JUMPDEST
    0x60, 0x00, // PUSH1 0x00
    0x60, 0x00, // PUSH1 0x00
    0xfd, // REVERT
  ];

  if (bytes.length !== PAYABLE_FORWARD_INITCODE_BYTES) {
    throw new Error("payableForwardInitCode length mismatch");
  }

  return `0x${Buffer.from(bytes).toString("hex")}`;
}

export function appendErc8021Suffix(initCode, suffix) {
  const code = String(initCode || "").toLowerCase();
  const extra = String(suffix || "").toLowerCase();
  if (!code.startsWith("0x")) {
    throw new Error("initCode must be 0x-prefixed hex");
  }
  if (!extra) return code;
  if (!extra.startsWith("0x")) {
    throw new Error("ERC-8021 suffix must be 0x-prefixed hex");
  }
  return `${code}${extra.slice(2)}`;
}

export function buildPayableForwardDeployData(payTo, suffix) {
  return appendErc8021Suffix(buildPayableForwardInitCode(payTo), suffix);
}

const OPCODES = {
  0x00: "STOP",
  0x15: "ISZERO",
  0x34: "CALLVALUE",
  0x53: "MSTORE8",
  0x57: "JUMPI",
  0x5a: "GAS",
  0x5b: "JUMPDEST",
  0x60: "PUSH1",
  0x73: "PUSH20",
  0xf1: "CALL",
  0xf3: "RETURN",
  0xfd: "REVERT",
};

export function disassembleInitCode(initCode) {
  const hex = String(initCode || "").toLowerCase().replace(/^0x/, "");
  if (hex.length % 2 !== 0) {
    throw new Error("initCode hex length must be even");
  }
  const bytes = Buffer.from(hex, "hex");
  const ops = [];
  for (let i = 0; i < bytes.length; ) {
    const opcode = bytes[i];
    const name = OPCODES[opcode] || `UNKNOWN_0x${opcode.toString(16)}`;
    if (opcode === 0x60) {
      ops.push({ offset: i, name, push: bytes[i + 1] });
      i += 2;
      continue;
    }
    if (opcode === 0x73) {
      ops.push({
        offset: i,
        name,
        push: `0x${bytes.subarray(i + 1, i + 21).toString("hex")}`,
      });
      i += 21;
      continue;
    }
    ops.push({ offset: i, name });
    i += 1;
  }
  return ops;
}

function asUint(value) {
  return BigInt(value);
}

export function simulatePayableForwardInit(initCode, { value = 0n, callSucceeds = true } = {}) {
  const hex = String(initCode || "").toLowerCase().replace(/^0x/, "");
  const bytes = Buffer.from(hex, "hex");
  const stack = [];
  const memory = new Uint8Array(32);
  let pc = 0;
  const callValue = asUint(value);

  const pop = () => {
    if (stack.length === 0) throw new Error("stack underflow");
    return stack.pop();
  };

  while (pc < bytes.length) {
    const opcode = bytes[pc];
    if (opcode === 0x60) {
      stack.push(BigInt(bytes[pc + 1]));
      pc += 2;
      continue;
    }
    if (opcode === 0x73) {
      stack.push(BigInt(`0x${bytes.subarray(pc + 1, pc + 21).toString("hex")}`));
      pc += 21;
      continue;
    }
    if (opcode === 0x34) {
      stack.push(callValue);
      pc += 1;
      continue;
    }
    if (opcode === 0x5a) {
      stack.push(1_000_000n);
      pc += 1;
      continue;
    }
    if (opcode === 0xf1) {
      pop(); // gas
      pop(); // addr
      pop(); // value
      pop(); // argsOffset
      pop(); // argsLength
      pop(); // retOffset
      pop(); // retLength
      stack.push(callSucceeds ? 1n : 0n);
      pc += 1;
      continue;
    }
    if (opcode === 0x15) {
      stack.push(pop() === 0n ? 1n : 0n);
      pc += 1;
      continue;
    }
    if (opcode === 0x57) {
      const dest = Number(pop());
      const cond = pop();
      pc = cond !== 0n ? dest : pc + 1;
      continue;
    }
    if (opcode === 0x5b) {
      pc += 1;
      continue;
    }
    if (opcode === 0x53) {
      const offset = Number(pop());
      const valueByte = Number(pop() & 0xffn);
      memory[offset] = valueByte;
      pc += 1;
      continue;
    }
    if (opcode === 0xf3) {
      const offset = Number(pop());
      const size = Number(pop());
      return {
        ok: true,
        reverted: false,
        runtime: `0x${Buffer.from(memory.subarray(offset, offset + size)).toString("hex")}`,
      };
    }
    if (opcode === 0xfd) {
      return { ok: false, reverted: true, runtime: "0x" };
    }
    if (opcode === 0x00) {
      return { ok: true, reverted: false, runtime: "0x" };
    }
    throw new Error(`unsupported opcode 0x${opcode.toString(16)} at ${pc}`);
  }

  throw new Error("initcode ended without RETURN or REVERT");
}
