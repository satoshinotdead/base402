const $ = (id) => document.getElementById(id);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

function formatTime(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function networkName(key) {
  return key === "mainnet" ? "Base Mainnet" : "Base Sepolia";
}

function resultLabel(status) {
  if (status === "success") return "Success";
  if (status === "reverted") return "Reverted";
  if (status === "pending") return "Pending";
  return status || "—";
}

let selectedNetwork = "sepolia";
let encodedSuffix = "";
let encodeTimer = 0;

function setMode(mode) {
  const verify = mode === "verify";
  $("tab-verify").classList.toggle("is-active", verify);
  $("tab-tag").classList.toggle("is-active", !verify);
  $("tab-verify").setAttribute("aria-selected", String(verify));
  $("tab-tag").setAttribute("aria-selected", String(!verify));
  $("panel-verify").classList.toggle("is-active", verify);
  $("panel-tag").classList.toggle("is-active", !verify);
  $("panel-verify").hidden = !verify;
  $("panel-tag").hidden = verify;
  document.querySelector(".tabs").dataset.mode = verify ? "verify" : "tag";
}

$("tab-verify").addEventListener("click", () => setMode("verify"));
$("tab-tag").addEventListener("click", () => setMode("tag"));

document.querySelectorAll(".net").forEach((button) => {
  button.addEventListener("click", () => {
    selectedNetwork = button.dataset.network;
    document.querySelectorAll(".net").forEach((node) => {
      node.classList.toggle("is-active", node === button);
    });
  });
});

async function loadPulse() {
  try {
    const response = await fetch("/api/public/pulse");
    const data = await response.json();
    const sepolia = data.networks?.sepolia;
    const mainnet = data.networks?.mainnet;
    const live = Boolean(sepolia?.ok || mainnet?.ok);
    $("live-pill").classList.toggle("is-down", !live);

    if (live) {
      const block = sepolia?.ok ? sepolia.latestBlock : mainnet.latestBlock;
      const label = `Base · #${Number(block).toLocaleString()}`;
      setText("live-label", label);
      setText("foot-status", label);
    } else {
      setText("live-label", "Base · offline");
      setText("foot-status", "Base · offline");
    }
  } catch {
    $("live-pill").classList.add("is-down");
    setText("live-label", "Base · offline");
    setText("foot-status", "Base · offline");
  }
}

$("verify-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  showError("verify-error", "");
  $("verify-card").hidden = true;

  const tx = $("tx-input").value.trim();
  const button = $("verify-btn");
  button.disabled = true;
  button.textContent = "Checking…";

  try {
    const response = await fetch(
      `/api/public/inspect?tx=${encodeURIComponent(tx)}&network=${encodeURIComponent(selectedNetwork)}`,
    );
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.error || "Could not verify that transaction.");
    }

    const attributed = Boolean(data.grantAttribution?.ready);
    const card = $("verify-card");
    card.classList.toggle("is-pass", attributed);
    card.classList.toggle("is-fail", !attributed);
    setText("card-kicker", attributed ? "Pass" : "Fail");
    setText("card-title", attributed ? "Tagged" : "Not tagged");
    setText("card-network", networkName(data.network));
    setText("card-result", resultLabel(data.status));
    setText("card-time", formatTime(data.timestamp));
    $("card-link").href = data.basescanUrl || "#";
    card.hidden = false;
  } catch (error) {
    showError("verify-error", error instanceof Error ? error.message : String(error));
  } finally {
    button.disabled = false;
    button.textContent = "Verify";
  }
});

async function encodeCurrentCode() {
  const code = $("code-input").value.trim();
  encodedSuffix = "";
  $("copy-btn").disabled = true;
  $("mask-pill").hidden = true;
  showError("tag-error", "");

  if (!code) return;

  try {
    const response = await fetch(`/api/public/encode?code=${encodeURIComponent(code)}`);
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.error || "That Builder Code is not valid.");
    }
    encodedSuffix = data.suffix;
    $("copy-btn").disabled = false;
    $("mask-pill").hidden = false;
  } catch (error) {
    showError("tag-error", error instanceof Error ? error.message : String(error));
  }
}

$("code-input").addEventListener("input", () => {
  clearTimeout(encodeTimer);
  encodeTimer = setTimeout(encodeCurrentCode, 180);
});

$("tag-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!encodedSuffix) {
    await encodeCurrentCode();
  }
  if (!encodedSuffix) return;

  const button = $("copy-btn");
  try {
    await navigator.clipboard.writeText(encodedSuffix);
    button.classList.add("is-copied");
    button.textContent = "Copied";
  } catch {
    button.textContent = "Copy failed";
  }
  setTimeout(() => {
    button.classList.remove("is-copied");
    button.textContent = "Copy ERC-8021 Suffix";
  }, 1200);
});

function startGrid() {
  const canvas = $("fx");
  if (!canvas || reduceMotion) {
    if (canvas) canvas.hidden = true;
    return;
  }

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let frame = 0;

  function resize() {
    width = canvas.width = window.innerWidth * devicePixelRatio;
    height = canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
  }

  function draw() {
    frame += 1;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.scale(devicePixelRatio, devicePixelRatio);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const step = 42;
    const drift = (frame * 0.15) % step;

    ctx.strokeStyle = "rgba(43, 127, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let x = -step + drift; x < w + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = -step + drift * 0.6; y < h + step; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const scanY = ((frame * 0.7) % (h + 80)) - 40;
    const gradient = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
    gradient.addColorStop(0, "rgba(61, 255, 243, 0)");
    gradient.addColorStop(0.5, "rgba(61, 255, 243, 0.08)");
    gradient.addColorStop(1, "rgba(61, 255, 243, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, scanY - 30, w, 60);
    ctx.restore();
    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(draw);
}

startGrid();
loadPulse();
setInterval(loadPulse, 12000);
