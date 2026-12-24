const CATALOG_URL = "https://api.coinbase.com/v1/tokenized-stocks?page_size=100&include_zero_supply=false";
const CACHE_TTL_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;

let cache = { at: 0, payload: null };

function tickerOf(entry) {
  const raw = String(entry?.ticker || entry?.symbol || entry?.token_symbol || "").trim();
  return raw ? raw.slice(0, 16) : "";
}

export function summarizeEquitiesCatalog(json) {
  const list = Array.isArray(json)
    ? json
    : Array.isArray(json?.tokens)
      ? json.tokens
      : Array.isArray(json?.tokenized_stocks)
        ? json.tokenized_stocks
        : Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.results)
            ? json.results
            : [];
  const tickers = [];
  for (const entry of list) {
    const ticker = tickerOf(entry);
    if (ticker && !tickers.includes(ticker)) tickers.push(ticker);
    if (tickers.length >= 8) break;
  }
  return {
    ok: true,
    source: "coinbase-tokenized-stocks",
    count: list.length,
    tickers,
    live: list.length > 0,
  };
}

export async function equitiesCatalogPayload() {
  if (cache.payload && Date.now() - cache.at < CACHE_TTL_MS) {
    return { ...cache.payload, cached: true };
  }

  try {
    const tokens = [];
    let pageToken = "";
    for (let page = 0; page < 5; page += 1) {
      const url = pageToken
        ? `${CATALOG_URL}&page_token=${encodeURIComponent(pageToken)}`
        : CATALOG_URL;
      const response = await fetch(url, {
        headers: { accept: "application/json", "user-agent": "base402-equities" },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (!response.ok) {
        throw new Error(`catalog HTTP ${response.status}`);
      }
      const json = await response.json();
      const pageTokens = Array.isArray(json?.tokens) ? json.tokens : [];
      tokens.push(...pageTokens);
      pageToken = String(json?.next_page_token || "").trim();
      if (!pageToken) break;
    }
    const payload = {
      ...summarizeEquitiesCatalog({ tokens }),
      cached: false,
      docs: "https://docs.base.org/sdks/tokenized-stocks/overview",
    };
    cache = { at: Date.now(), payload };
    return payload;
  } catch (error) {
    if (cache.payload) {
      return { ...cache.payload, cached: true, stale: true };
    }
    return {
      ok: true,
      source: "coinbase-tokenized-stocks",
      count: 0,
      tickers: [],
      live: false,
      cached: false,
      docs: "https://docs.base.org/sdks/tokenized-stocks/overview",
      error: error instanceof Error ? error.message : "catalog unavailable",
    };
  }
}

export function resetEquitiesCache() {
  cache = { at: 0, payload: null };
}
