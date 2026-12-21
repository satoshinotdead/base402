const COINBASE_ETH_USD_SPOT = "https://api.coinbase.com/v2/prices/ETH-USD/spot";
const CACHE_TTL_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 3000;

let cachedPrice = null;
let cachedAt = 0;
let inflight = null;

function parseSpotPrice(payload) {
  const amount = Number(payload?.data?.amount);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return amount;
}

async function fetchEthUsdSpot() {
  const response = await fetch(COINBASE_ETH_USD_SPOT, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Coinbase spot HTTP ${response.status}`);
  }
  const json = await response.json();
  const price = parseSpotPrice(json);
  if (price == null) {
    throw new Error("Coinbase spot response missing a positive ETH-USD amount");
  }
  return price;
}

export async function getEthUsdPrice() {
  const now = Date.now();
  if (cachedPrice != null && now - cachedAt < CACHE_TTL_MS) {
    return cachedPrice;
  }

  if (!inflight) {
    inflight = fetchEthUsdSpot()
      .then((price) => {
        cachedPrice = price;
        cachedAt = Date.now();
        return price;
      })
      .catch(() => {
        cachedPrice = null;
        cachedAt = 0;
        return null;
      })
      .finally(() => {
        inflight = null;
      });
  }

  return inflight;
}

export function resetEthUsdPriceCache() {
  cachedPrice = null;
  cachedAt = 0;
  inflight = null;
}
