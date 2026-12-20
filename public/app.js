const $ = (id) => document.getElementById(id);

function setText(id, value) {
  const node = $(id);
  if (node) node.textContent = value;
}

function showError(id, message) {
  const node = $(id);
  if (!node) return;
  if (!message) {
    node.hidden = true;
    node.textContent = "";
    return;
  }
  node.hidden = false;
  node.textContent = message;
}

async function copyFrom(id) {
  const node = $(id);
  if (!node) return;
  await navigator.clipboard.writeText(node.textContent || "");
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const original = button.textContent;
    try {
      await copyFrom(button.getAttribute("data-copy"));
      button.textContent = "Copied";
    } catch {
      button.textContent = "Copy failed";
    }
    setTimeout(() => {
      button.textContent = original;
    }, 1200);
  });
});

function formatGwei(value) {
  if (typeof value !== "number" || Number.isNaN(value)) return "—";
  return `${value.toFixed(value >= 1 ? 2 : 4)} gwei`;
}

async function loadPulse() {
  try {
    const response = await fetch("/api/public/pulse");
    const data = await response.json();
    const sepolia = data.networks?.sepolia;
    const mainnet = data.networks?.mainnet;

    if (sepolia?.ok) {
      setText("block-pill", `Base Sepolia · #${sepolia.latestBlock.toLocaleString()}`);
      setText(
        "stat-sepolia",
        `#${sepolia.latestBlock.toLocaleString()} · ${formatGwei(sepolia.gasPriceGwei)}`,
      );
    } else {
      setText("block-pill", "Base Sepolia · unavailable");
      setText("stat-sepolia", sepolia?.error || "Unavailable");
    }

    if (mainnet?.ok) {
      setText(
        "stat-mainnet",
        `#${mainnet.latestBlock.toLocaleString()} · ${formatGwei(mainnet.gasPriceGwei)}`,
      );
    } else {
      setText("stat-mainnet", mainnet?.error || "Unavailable");
    }
  } catch (error) {
    setText("block-pill", "Base Sepolia · unavailable");
    setText("stat-sepolia", error instanceof Error ? error.message : "Unavailable");
  }
}

let encodeTimer = 0;
function clearEncodeResult() {
  setText("suffix-out", "—");
  setText("byte-length", "—");
  setText("schema-id", "—");
  setText("codes-length", "—");
  setText("viem-snippet", "");
  setText("x402-snippet", "");
}

async function encodeCode() {
  const code = $("code-input").value.trim();
  showError("encode-error", "");
  try {
    const response = await fetch(`/api/public/encode?code=${encodeURIComponent(code)}`);
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.error || "Unable to encode Builder Code");
    }
    setText("suffix-out", data.suffix);
    setText("byte-length", `${data.byteLength} bytes`);
    setText("schema-id", String(data.schemaId));
    setText("codes-length", `${data.codesLength} bytes`);
    setText("marker-out", data.marker);
    setText("viem-snippet", data.snippets.viem);
    setText("x402-snippet", data.snippets.x402);
  } catch (error) {
    clearEncodeResult();
    showError("encode-error", error instanceof Error ? error.message : String(error));
  }
}

$("code-input").addEventListener("input", () => {
  clearTimeout(encodeTimer);
  encodeTimer = setTimeout(encodeCode, 180);
});

function metaItem(label, value) {
  const wrap = document.createElement("div");
  const dt = document.createElement("dt");
  const dd = document.createElement("dd");
  dt.textContent = label;
  dd.textContent = value == null || value === "" ? "—" : String(value);
  wrap.append(dt, dd);
  return wrap;
}

$("inspect-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  showError("inspect-error", "");
  $("inspect-result").hidden = true;

  const tx = $("tx-input").value.trim();
  const network = document.querySelector('input[name="network"]:checked')?.value || "sepolia";

  try {
    const response = await fetch(
      `/api/public/inspect?tx=${encodeURIComponent(tx)}&network=${encodeURIComponent(network)}`,
    );
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.error || "Inspection failed");
    }

    const meta = $("inspect-meta");
    meta.replaceChildren(
      metaItem("Marker present", data.erc8021.markerPresent ? "yes" : "no"),
      metaItem(
        "Observed marker",
        data.erc8021.markerPresent ? data.erc8021.marker : "not present",
      ),
      metaItem("Schema ID", data.erc8021.schemaId),
      metaItem("Codes length", data.erc8021.codesLength),
      metaItem("Builder Code(s)", (data.erc8021.decodedCodes || []).join(", ") || "none"),
      metaItem("Calldata bytes", data.calldataBytes),
      metaItem("Tx status", data.status),
      metaItem("Block", data.blockNumber),
      metaItem("Gas used", data.gasUsed),
      metaItem("Suffix", data.erc8021.suffix || "none"),
    );

    const link = $("basescan-link");
    link.href = data.basescanUrl;
    $("inspect-result").hidden = false;
  } catch (error) {
    showError("inspect-error", error instanceof Error ? error.message : String(error));
  }
});

function decodePaymentRequired(headerValue) {
  if (!headerValue) return null;
  try {
    const json = atob(headerValue);
    return JSON.parse(json);
  } catch {
    try {
      return JSON.parse(headerValue);
    } catch {
      return { raw: headerValue };
    }
  }
}

function currentOrigin() {
  return window.location.origin;
}

function updateClientSnippets(path) {
  const origin = currentOrigin();
  setText(
    "curl-snippet",
    `curl -i '${origin}${path}'`,
  );
  setText(
    "fetch-snippet",
    `import { wrapFetchWithPayment, x402Client } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const signer = privateKeyToAccount(process.env.EVM_PRIVATE_KEY);
const client = new x402Client();
client.register("eip155:*", new ExactEvmScheme(signer));

const fetchWithPayment = wrapFetchWithPayment(fetch, client);
const response = await fetchWithPayment("${origin}${path}");
console.log(response.status, await response.json());`,
  );
}

async function callPaid(path) {
  updateClientSnippets(path);
  $("pay-summary").hidden = true;
  setText("payment-json", "Requesting…");

  const response = await fetch(path);
  const header =
    response.headers.get("PAYMENT-REQUIRED") ||
    response.headers.get("payment-required");
  const decoded = decodePaymentRequired(header);
  const body = await response.text();

  setText("pay-status", `${response.status} ${response.statusText}`.trim());
  const accepts = decoded?.accepts?.[0] || {};
  setText("pay-network", accepts.network || "—");
  setText("pay-asset", accepts.asset || "—");
  const atomic = accepts.amount || accepts.maxAmountRequired;
  setText("pay-amount", atomic ? `${atomic} · $0.001 USDC` : "—");
  setText("pay-to", accepts.payTo || "—");
  $("pay-summary").hidden = false;

  const payload = {
    httpStatus: response.status,
    paymentRequired: decoded,
    body: tryParse(body),
  };
  setText("payment-json", JSON.stringify(payload, null, 2));
}

function tryParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

$("call-pulse").addEventListener("click", () => {
  callPaid("/api/v1/base-pulse").catch((error) => {
    setText("payment-json", error instanceof Error ? error.message : String(error));
  });
});

$("call-audit").addEventListener("click", () => {
  const tx = $("tx-input").value.trim();
  const network = document.querySelector('input[name="network"]:checked')?.value || "sepolia";
  const query = tx
    ? `?tx=${encodeURIComponent(tx)}&network=${encodeURIComponent(network)}`
    : "?network=sepolia";
  callPaid(`/api/v1/erc8021/audit${query}`).catch((error) => {
    setText("payment-json", error instanceof Error ? error.message : String(error));
  });
});

updateClientSnippets("/api/v1/base-pulse");
encodeCode();
loadPulse();
setInterval(loadPulse, 12000);
