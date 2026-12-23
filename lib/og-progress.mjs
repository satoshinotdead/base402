import { progressPayload } from "./leaderboard.mjs";

function escapeXml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderProgressSvg(progress) {
  const name = escapeXml(progress?.display || "Base402");
  const arena = `${Number(progress?.arena?.completed) || 0} / ${Number(progress?.arena?.total) || 5}`;
  const quests = `${Number(progress?.quests?.completed) || 0} / ${Number(progress?.quests?.total) || 0}`;
  const pass = progress?.arena?.builderPass ? "Builder Pass" : "Arena in progress";
  const boss = progress?.arena?.bossBadge ? "Boss badge" : "Keep building";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="Base402 progress">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#eef0f4"/>
      <stop offset="100%" stop-color="#dbe7ff"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="48" y="48" width="1104" height="534" rx="36" fill="rgba(255,255,255,0.72)" stroke="rgba(0,82,255,0.18)"/>
  <rect x="88" y="92" width="56" height="56" rx="14" fill="none" stroke="#0052FF" stroke-width="6"/>
  <text x="164" y="130" fill="#0b1220" font-size="36" font-family="Inter, Segoe UI, sans-serif" font-weight="700">Base402</text>
  <text x="88" y="230" fill="#475569" font-size="24" font-family="Inter, Segoe UI, sans-serif">Progress</text>
  <text x="88" y="300" fill="#0b1220" font-size="64" font-family="Inter, Segoe UI, sans-serif" font-weight="700">${name}</text>
  <text x="88" y="390" fill="#0b1220" font-size="32" font-family="Inter, Segoe UI, sans-serif">Arena ${escapeXml(arena)}</text>
  <text x="88" y="444" fill="#0b1220" font-size="32" font-family="Inter, Segoe UI, sans-serif">Quests ${escapeXml(quests)}</text>
  <text x="88" y="520" fill="#0052FF" font-size="24" font-family="Inter, Segoe UI, sans-serif">${escapeXml(pass)} · ${escapeXml(boss)}</text>
</svg>`;
}

export async function ogProgressSvg(address) {
  const progress = await progressPayload(address);
  return {
    progress,
    svg: renderProgressSvg(progress),
  };
}

export function shareProgressHtml({ origin, address, progress }) {
  const image = `${origin}/api/og/progress?address=${encodeURIComponent(address)}`;
  const title = `Base402 progress · ${progress.display}`;
  const description = `Arena ${progress.arena.completed}/${progress.arena.total} · Quests ${progress.quests.completed}/${progress.quests.total}`;
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${escapeXml(title)}</title>
    <meta name="description" content="${escapeXml(description)}" />
    <meta property="og:title" content="${escapeXml(title)}" />
    <meta property="og:description" content="${escapeXml(description)}" />
    <meta property="og:image" content="${escapeXml(image)}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeXml(title)}" />
    <meta name="twitter:description" content="${escapeXml(description)}" />
    <meta name="twitter:image" content="${escapeXml(image)}" />
    <meta http-equiv="refresh" content="0;url=/" />
  </head>
  <body>
    <p>${escapeXml(description)}</p>
  </body>
</html>`;
}
