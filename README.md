# TradeDesk

Paper trading PaaS for ACE marketplace — watchlists, paper buy/sell, portfolio P&amp;L with mock prices.

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/portfolio/summary` | Cash, holdings, total value, day P&amp;L |
| GET | `/api/watchlist` | Watchlist symbols with mock prices |
| POST | `/api/watchlist` | `{ "symbol": "GOOGL" }` |
| DELETE | `/api/watchlist/:symbol` | Remove symbol |
| GET | `/api/trades` | Trade history |
| POST | `/api/trades` | `{ "symbol", "side": "BUY"|"SELL", "quantity" }` |

## Local dev

```bash
pnpm install
pnpm dev
```

Open http://localhost:5173 (Vite) or build + `pnpm start` for single-port `:3000`.

## Publish

Published as **Starter** (`trade-desk`) and **PaaS** (`trade-desk-paas`) on acetoprod.com.
