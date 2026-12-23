import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const root = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(root, "..");
const outfile = path.join(projectRoot, "public", "vendor", "walletconnect.js");

await mkdir(path.dirname(outfile), { recursive: true });

const result = await esbuild.build({
  absWorkingDir: projectRoot,
  entryPoints: [path.join(root, "walletconnect-entry.mjs")],
  outfile,
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["es2020"],
  minify: true,
  sourcemap: false,
  legalComments: "none",
  logLevel: "info",
  define: {
    "process.env.NODE_ENV": '"production"',
    global: "globalThis",
  },
  banner: {
    js: "var process=globalThis.process||{env:{NODE_ENV:'production'}};globalThis.process=process;",
  },
  inject: [],
  mainFields: ["browser", "module", "main"],
  conditions: ["browser", "import", "module", "default"],
});

if (result.errors.length) {
  process.exit(1);
}

console.log(`[base402] bundled WalletConnect client -> ${path.relative(projectRoot, outfile)}`);

const x402Out = path.join(projectRoot, "public", "vendor", "x402-arena.js");
const x402Result = await esbuild.build({
  absWorkingDir: projectRoot,
  entryPoints: [path.join(root, "x402-arena-entry.mjs")],
  outfile: x402Out,
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["es2020"],
  minify: true,
  sourcemap: false,
  legalComments: "none",
  logLevel: "info",
  define: {
    "process.env.NODE_ENV": '"production"',
    global: "globalThis",
  },
  banner: {
    js: "var process=globalThis.process||{env:{NODE_ENV:'production'}};globalThis.process=process;",
  },
  mainFields: ["browser", "module", "main"],
  conditions: ["browser", "import", "module", "default"],
});

if (x402Result.errors.length) {
  process.exit(1);
}

console.log(`[base402] bundled x402 arena client -> ${path.relative(projectRoot, x402Out)}`);

const baseAccountOut = path.join(projectRoot, "public", "vendor", "base-account.js");
const baseAccountResult = await esbuild.build({
  absWorkingDir: projectRoot,
  entryPoints: [path.join(root, "base-account-entry.mjs")],
  outfile: baseAccountOut,
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["es2020"],
  minify: true,
  sourcemap: false,
  legalComments: "none",
  logLevel: "info",
  define: {
    "process.env.NODE_ENV": '"production"',
    global: "globalThis",
  },
  banner: {
    js: "var process=globalThis.process||{env:{NODE_ENV:'production'}};globalThis.process=process;",
  },
  mainFields: ["browser", "module", "main"],
  conditions: ["browser", "import", "module", "default"],
});

if (baseAccountResult.errors.length) {
  process.exit(1);
}

console.log(`[base402] bundled Base Account client -> ${path.relative(projectRoot, baseAccountOut)}`);
