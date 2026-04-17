import { format } from 'date-fns';

export interface MarketData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  trend: 'Bullish' | 'Bearish' | 'Neutral';
  timestamp: string;
  history: { time: string; price: number }[];
}

export const SUPPORTED_SYMBOLS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD', 'USD/CAD'];

// A simple simulator that behaves like a real market
export class MarketSimulator {
  private basePrices: Record<string, number> = {
    'EUR/USD': 1.0850,
    'GBP/USD': 1.2640,
    'USD/JPY': 149.50,
    'AUD/USD': 0.6520,
    'USD/CAD': 1.3510,
  };

  private currentPrices: Record<string, number> = { ...this.basePrices };
  private history: Record<string, { time: string; price: number }[]> = {};

  constructor() {
    SUPPORTED_SYMBOLS.forEach(symbol => {
      this.history[symbol] = Array.from({ length: 20 }, (_, i) => ({
        time: format(new Date(Date.now() - (20 - i) * 60000), 'HH:mm'),
        price: this.basePrices[symbol] + (Math.random() - 0.5) * 0.005,
      }));
    });
  }

  public tick() {
    SUPPORTED_SYMBOLS.forEach(symbol => {
      const volatility = symbol.includes('JPY') ? 0.05 : 0.0001;
      const change = (Math.random() - 0.5) * volatility;
      this.currentPrices[symbol] += change;
      
      this.history[symbol].push({
        time: format(new Date(), 'HH:mm'),
        price: this.currentPrices[symbol],
      });
      if (this.history[symbol].length > 30) this.history[symbol].shift();
    });
  }

  public getData(symbol: string): MarketData {
    const prices = this.history[symbol];
    const latest = prices[prices.length - 1].price;
    const previous = prices[0].price;
    const change = latest - previous;
    const changePercent = (change / previous) * 100;
    
    let trend: 'Bullish' | 'Bearish' | 'Neutral' = 'Neutral';
    if (changePercent > 0.05) trend = 'Bullish';
    if (changePercent < -0.05) trend = 'Bearish';

    return {
      symbol,
      price: latest,
      change,
      changePercent,
      trend,
      timestamp: format(new Date(), 'HH:mm:ss'),
      history: prices,
    };
  }
}

export const market = new MarketSimulator();
setInterval(() => market.tick(), 2000);
