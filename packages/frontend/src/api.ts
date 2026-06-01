export interface WatchlistSymbol {
  symbol: string;
  price: number;
}

export interface PaperTrade {
  id: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  executedAt: string;
}

export interface PortfolioSummary {
  cash: number;
  totalValue: number;
  dayPnL: number;
  holdings: Array<{
    symbol: string;
    quantity: number;
    avgCost: number;
    mockPrice: number;
    unrealizedPnL: number;
  }>;
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const fetchPortfolio = () => api<PortfolioSummary>('/api/portfolio/summary');
export const fetchWatchlist = () => api<WatchlistSymbol[]>('/api/watchlist');
export const fetchTrades = () => api<PaperTrade[]>('/api/trades');
export const addWatchlistSymbol = (symbol: string) =>
  api<WatchlistSymbol>('/api/watchlist', { method: 'POST', body: JSON.stringify({ symbol }) });
export const removeWatchlistSymbol = (symbol: string) =>
  api<{ ok: boolean }>(`/api/watchlist/${encodeURIComponent(symbol)}`, { method: 'DELETE' });
export const executeTrade = (body: { symbol: string; side: 'BUY' | 'SELL'; quantity: number }) =>
  api<PaperTrade>('/api/trades', { method: 'POST', body: JSON.stringify(body) });
