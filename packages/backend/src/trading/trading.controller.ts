import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { TradingService } from './trading.service';

@Controller('api')
export class TradingController {
  constructor(private readonly trading: TradingService) {}

  @Get('watchlist')
  getWatchlist() {
    return this.trading.getWatchlist();
  }

  @Post('watchlist')
  addSymbol(@Body() body: { symbol: string }) {
    return this.trading.addSymbol(body.symbol ?? '');
  }

  @Delete('watchlist/:symbol')
  removeSymbol(@Param('symbol') symbol: string) {
    this.trading.removeSymbol(symbol);
    return { ok: true };
  }

  @Get('trades')
  getTrades() {
    return this.trading.getTrades();
  }

  @Post('trades')
  executeTrade(@Body() body: { symbol: string; side: 'BUY' | 'SELL'; quantity: number }) {
    return this.trading.executeTrade(body);
  }

  @Get('portfolio/summary')
  getPortfolio() {
    return this.trading.getPortfolio();
  }
}
