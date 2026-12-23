import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KB_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "base-docs-kb.json");
const kb = JSON.parse(readFileSync(KB_PATH, "utf8"));

const SYNONYMS = [
  ["chain id", "chain", "rpc", "metamask", "8453", "84532", "сеть", "чейндж", "подключ", "conectar", "链", "接続"],
  ["deploy", "contract", "foundry", "депло", "контракт", "despleg", "部署", "デプロイ"],
  ["bridge", "bridging", "мост", "puente", "跨链", "ブリッジ"],
  ["x402", "micropay", "микроплат", " micropago"],
  ["builder code", "erc-8021", "erc8021", "билдер", "attribution", "атрибуц"],
  ["gas", "fee", "fees", "комисс", "газ", "tarifa", "手续费", "手数料"],
  ["learn", "tutorial", "обучен"],
  ["wallet", "onchainkit", "smart wallet", "кошел", "billetera"],
  ["base learn", "learn"],
];

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/ё/g, "е");
}

function tokens(text) {
  return normalize(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((part) => part.length >= 2);
}

export function searchBaseDocs(message, lang = "en") {
  const query = normalize(message);
  if (!query) return null;
  let best = null;
  let bestScore = 0;
  for (const entry of kb.entries) {
    let score = 0;
    for (const keyword of entry.keywords) {
      const key = normalize(keyword);
      if (key && query.includes(key)) score += key.length >= 6 ? 4 : 2;
    }
    for (const group of SYNONYMS) {
      const hitQuery = group.some((item) => query.includes(normalize(item)));
      const hitEntry = group.some((item) => entry.keywords.some((keyword) => normalize(keyword).includes(normalize(item))));
      if (hitQuery && hitEntry) score += 3;
    }
    for (const token of tokens(query)) {
      if (entry.keywords.some((keyword) => normalize(keyword).includes(token))) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  if (!best || bestScore < 3) return null;
  const summary = best.summary[lang] || best.summary.en;
  return {
    id: best.id,
    section: best.section,
    url: best.url,
    title: best.section,
    summary,
    score: bestScore,
  };
}

export function docsKnowledgeSize() {
  return kb.entries.length;
}
