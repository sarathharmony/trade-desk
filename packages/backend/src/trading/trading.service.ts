import { BadRequestException, Injectable } from '@nestjs/common';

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

const MOCK_PRICES: Record<string, number> = {
  AAPL: 190.12,
  MSFT: 420.55,
  TSLA: 248.3,
  GOOGL: 175.4,
  AMZN: 185.6,
};

@Injectable()
export class TradingService {
  private cash = 100_000;
  private watchlist: WatchlistSymbol[] = [
    { symbol: 'AAPL', price: MOCK_PRICES.AAPL },
    { symbol: 'MSFT', price: MOCK_PRICES.MSFT },
    { symbol: 'TSLA', price: MOCK_PRICES.TSLA },
  ];
  private trades: PaperTrade[] = [];
  private positions = new Map<string, { quantity: number; avgCost: number }>();

  getWatchlist(): WatchlistSymbol[] {
    return this.watchlist.map((s) => ({
      symbol: s.symbol,
      price: MOCK_PRICES[s.symbol] ?? s.price,
    }));
  }

  addSymbol(symbol: string): WatchlistSymbol {
    const upper = symbol.trim().toUpperCase();
    if (!/^[A-Z]{1,5}$/.test(upper)) {
      throw new BadRequestException('symbol must be 1-5 letters');
    }
    if (this.watchlist.some((s) => s.symbol === upper)) {
      throw new BadRequestException(`${upper} already on watchlist`);
    }
    const price = MOCK_PRICES[upper] ?? 100;
    const row = { symbol: upper, price };
    this.watchlist.push(row);
    return row;
  }

  removeSymbol(symbol: string): void {
    const upper = symbol.trim().toUpperCase();
    const before = this.watchlist.length;
    this.watchlist = this.watchlist.filter((s) => s.symbol !== upper);
    if (this.watchlist.length === before) {
      throw new BadRequestException(`${upper} not on watchlist`);
    }
  }

  getTrades(): PaperTrade[] {
    return [...this.trades].sort(
      (a, b) => new Date(b.executedAt).getTime() - new Date(a.executedAt).getTime(),
    );
  }

  executeTrade(body: { symbol: string; side: 'BUY' | 'SELL'; quantity: number }): PaperTrade {
    const symbol = body.symbol.trim().toUpperCase();
    const quantity = Math.floor(body.quantity);
    if (quantity <= 0) throw new BadRequestException('quantity must be positive');
    const price = MOCK_PRICES[symbol] ?? 100;
    const pos = this.positions.get(symbol) ?? { quantity: 0, avgCost: 0 };

    if (body.side === 'BUY') {
      const cost = price * quantity;
      if (cost > this.cash) throw new BadRequestException('insufficient cash');
      this.cash -= cost;
      const totalQty = pos.quantity + quantity;
      pos.avgCost =
        totalQty === 0 ? 0 : (pos.avgCost * pos.quantity + cost) / totalQty;
      pos.quantity = totalQty;
    } else {
      if (quantity > pos.quantity) {
        throw new BadRequestException('insufficient shares');
      }
      this.cash += price * quantity;
      pos.quantity -= quantity;
      if (pos.quantity === 0) pos.avgCost = 0;
    }

    this.positions.set(symbol, pos);
    const trade: PaperTrade = {
      id: `t-${Date.now()}`,
      symbol,
      side: body.side,
      quantity,
      price,
      executedAt: new Date().toISOString(),
    };
    this.trades.unshift(trade);
    return trade;
  }

  getPortfolio(): PortfolioSummary {
    let holdingsValue = 0;
    let unrealizedTotal = 0;
    const holdings = [...this.positions.entries()]
      .filter(([, p]) => p.quantity > 0)
      .map(([symbol, p]) => {
        const mockPrice = MOCK_PRICES[symbol] ?? 100;
        const marketValue = mockPrice * p.quantity;
        const costBasis = p.avgCost * p.quantity;
        const unrealizedPnL = marketValue - costBasis;
        holdingsValue += marketValue;
        unrealizedTotal += unrealizedPnL;
        return {
          symbol,
          quantity: p.quantity,
          avgCost: p.avgCost,
          mockPrice,
          unrealizedPnL,
        };
      });

    return {
      cash: this.cash,
      totalValue: this.cash + holdingsValue,
      dayPnL: unrealizedTotal * 0.01,
      holdings,
    };
  }
}
