import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  addWatchlistSymbol,
  executeTrade,
  fetchPortfolio,
  fetchTrades,
  fetchWatchlist,
  PaperTrade,
  PortfolioSummary,
  removeWatchlistSymbol,
  WatchlistSymbol,
} from './api';

export function App() {
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [watchlist, setWatchlist] = useState<WatchlistSymbol[]>([]);
  const [trades, setTrades] = useState<PaperTrade[]>([]);
  const [symbolInput, setSymbolInput] = useState('');
  const [tradeSymbol, setTradeSymbol] = useState('AAPL');
  const [tradeQty, setTradeQty] = useState(1);
  const [tradeSide, setTradeSide] = useState<'BUY' | 'SELL'>('BUY');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const [p, w, t] = await Promise.all([fetchPortfolio(), fetchWatchlist(), fetchTrades()]);
    setPortfolio(p);
    setWatchlist(w);
    setTrades(t);
    if (w.length && !w.some((s) => s.symbol === tradeSymbol)) {
      setTradeSymbol(w[0].symbol);
    }
  }, [tradeSymbol]);

  useEffect(() => {
    void refresh()
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, [refresh]);

  async function handleAddSymbol(event: FormEvent) {
    event.preventDefault();
    try {
      setError(null);
      await addWatchlistSymbol(symbolInput);
      setSymbolInput('');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add symbol');
    }
  }

  async function handleRemove(symbol: string) {
    try {
      setError(null);
      await removeWatchlistSymbol(symbol);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove symbol');
    }
  }

  async function handleTrade(event: FormEvent) {
    event.preventDefault();
    try {
      setError(null);
      await executeTrade({ symbol: tradeSymbol, side: tradeSide, quantity: tradeQty });
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Trade failed');
    }
  }

  const fmt = (n: number) =>
    n.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });

  return (
    <main className="app">
      <header className="app__header">
        <h1>TradeDesk</h1>
        <p className="app__subtitle">Paper trading · watchlists · portfolio P&amp;L</p>
      </header>

      {loading ? (
        <p className="app__muted">Loading dashboard…</p>
      ) : portfolio ? (
        <section className="cards">
          <article className="card">
            <h2>Cash</h2>
            <p className="card__value">{fmt(portfolio.cash)}</p>
          </article>
          <article className="card">
            <h2>Total value</h2>
            <p className="card__value">{fmt(portfolio.totalValue)}</p>
          </article>
          <article className="card">
            <h2>Day P&amp;L</h2>
            <p className={`card__value ${portfolio.dayPnL >= 0 ? 'pos' : 'neg'}`}>
              {fmt(portfolio.dayPnL)}
            </p>
          </article>
        </section>
      ) : null}

      <section className="panel">
        <h2>Watchlist</h2>
        <form className="inline-form" onSubmit={handleAddSymbol}>
          <input
            value={symbolInput}
            onChange={(e) => setSymbolInput(e.target.value.toUpperCase())}
            placeholder="Add symbol (e.g. GOOGL)"
            maxLength={5}
          />
          <button type="submit">Add</button>
        </form>
        {watchlist.length === 0 ? (
          <p className="app__muted">No symbols yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Last (mock)</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {watchlist.map((row) => (
                <tr key={row.symbol}>
                  <td>{row.symbol}</td>
                  <td>{fmt(row.price)}</td>
                  <td>
                    <button type="button" onClick={() => handleRemove(row.symbol)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="panel">
        <h2>Paper trade</h2>
        <form className="trade-form" onSubmit={handleTrade}>
          <select value={tradeSymbol} onChange={(e) => setTradeSymbol(e.target.value)}>
            {watchlist.map((s) => (
              <option key={s.symbol} value={s.symbol}>
                {s.symbol}
              </option>
            ))}
          </select>
          <select value={tradeSide} onChange={(e) => setTradeSide(e.target.value as 'BUY' | 'SELL')}>
            <option value="BUY">Buy</option>
            <option value="SELL">Sell</option>
          </select>
          <input
            type="number"
            min={1}
            value={tradeQty}
            onChange={(e) => setTradeQty(Number(e.target.value))}
          />
          <button type="submit">Submit</button>
        </form>
      </section>

      <section className="panel">
        <h2>Recent trades</h2>
        {trades.length === 0 ? (
          <p className="app__muted">No trades yet.</p>
        ) : (
          <ul className="trade-list">
            {trades.slice(0, 8).map((t) => (
              <li key={t.id}>
                {t.side} {t.quantity} {t.symbol} @ {fmt(t.price)}
              </li>
            ))}
          </ul>
        )}
      </section>

      {error && <p className="app__error">{error}</p>}

      <footer className="app__footer">
        TradeDesk PaaS · single-port Nest on <code>:3000</code>
      </footer>
    </main>
  );
}
