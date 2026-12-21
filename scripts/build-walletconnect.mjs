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
