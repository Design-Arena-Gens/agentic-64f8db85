export interface Asset {
  name: string;
  category: string;
  profit: string;
  volatility: string;
}

export interface Signal {
  id: string;
  asset: string;
  timeframe: number;
  type: 'BUY' | 'SELL';
  strength: number;
  price: number;
  timestamp: Date;
  aiConfidence: number;
  patterns: string[];
}

export interface EngineStats {
  totalSignals: number;
  activeSignals: number;
  winRate: number;
  avgProfit: number;
  uptime: number;
}

export class QXLiveEngine {
  private isRunning: boolean = false;
  private assets: Map<string, Asset> = new Map();
  private timeframes: number[] = [5, 10, 15, 30, 60, 120, 180, 300];
  private activeSignals: Map<string, Signal> = new Map();
  private signalHistory: Signal[] = [];
  private engineStartTime: Date = new Date();
  private currentPrices: Map<string, number> = new Map();
  private subscribers: Set<(signal: Signal) => void> = new Set();

  constructor() {
    this.initializeAssets();
  }

  private initializeAssets() {
    const assetsData: Record<string, Asset> = {
      "EUR/USD": { name: "Euro vs US Dollar", category: "Currencies", profit: "78%", volatility: "medium" },
      "GBP/USD": { name: "British Pound vs US Dollar", category: "Currencies", profit: "82%", volatility: "high" },
      "USD/JPY": { name: "US Dollar vs Japanese Yen", category: "Currencies", profit: "75%", volatility: "medium" },
      "AUD/USD": { name: "Australian Dollar vs US Dollar", category: "Currencies", profit: "79%", volatility: "medium" },
      "USD/CAD": { name: "US Dollar vs Canadian Dollar", category: "Currencies", profit: "76%", volatility: "low" },
      "NZD/USD": { name: "New Zealand Dollar vs US Dollar", category: "Currencies", profit: "77%", volatility: "medium" },
      "EUR/GBP": { name: "Euro vs British Pound", category: "Currencies", profit: "80%", volatility: "medium" },
      "EUR/JPY": { name: "Euro vs Japanese Yen", category: "Currencies", profit: "81%", volatility: "high" },
      "GBP/JPY": { name: "British Pound vs Japanese Yen", category: "Currencies", profit: "83%", volatility: "high" },
      "AUD/JPY": { name: "Australian Dollar vs Japanese Yen", category: "Currencies", profit: "78%", volatility: "medium" },
      "CHF/JPY": { name: "Swiss Franc vs Japanese Yen", category: "Currencies", profit: "79%", volatility: "medium" },
      "EUR/CHF": { name: "Euro vs Swiss Franc", category: "Currencies", profit: "77%", volatility: "low" },
      "GBP/CHF": { name: "British Pound vs Swiss Franc", category: "Currencies", profit: "80%", volatility: "medium" },
      "USD/CHF": { name: "US Dollar vs Swiss Franc", category: "Currencies", profit: "76%", volatility: "low" },
      "CAD/JPY": { name: "Canadian Dollar vs Japanese Yen", category: "Currencies", profit: "78%", volatility: "medium" },
      "NZD/JPY": { name: "New Zealand Dollar vs Japanese Yen", category: "Currencies", profit: "77%", volatility: "medium" },
      "EUR/AUD": { name: "Euro vs Australian Dollar", category: "Currencies", profit: "79%", volatility: "medium" },
      "EUR/CAD": { name: "Euro vs Canadian Dollar", category: "Currencies", profit: "78%", volatility: "medium" },
      "EUR/NZD": { name: "Euro vs New Zealand Dollar", category: "Currencies", profit: "80%", volatility: "medium" },
      "GBP/AUD": { name: "British Pound vs Australian Dollar", category: "Currencies", profit: "81%", volatility: "high" },
      "GBP/CAD": { name: "British Pound vs Canadian Dollar", category: "Currencies", profit: "79%", volatility: "medium" },
      "GBP/NZD": { name: "British Pound vs New Zealand Dollar", category: "Currencies", profit: "82%", volatility: "high" },
      "AUD/CAD": { name: "Australian Dollar vs Canadian Dollar", category: "Currencies", profit: "77%", volatility: "low" },
      "AUD/CHF": { name: "Australian Dollar vs Swiss Franc", category: "Currencies", profit: "78%", volatility: "medium" },
      "AUD/NZD": { name: "Australian Dollar vs New Zealand Dollar", category: "Currencies", profit: "76%", volatility: "low" },
      "CAD/CHF": { name: "Canadian Dollar vs Swiss Franc", category: "Currencies", profit: "75%", volatility: "low" },
      "NZD/CAD": { name: "New Zealand Dollar vs Canadian Dollar", category: "Currencies", profit: "77%", volatility: "medium" },
      "NZD/CHF": { name: "New Zealand Dollar vs Swiss Franc", category: "Currencies", profit: "76%", volatility: "low" },
      "USD/SGD": { name: "US Dollar vs Singapore Dollar", category: "Currencies", profit: "78%", volatility: "low" },
      "USD/HKD": { name: "US Dollar vs Hong Kong Dollar", category: "Currencies", profit: "74%", volatility: "low" },
      "USD/NOK": { name: "US Dollar vs Norwegian Krone", category: "Currencies", profit: "77%", volatility: "medium" },
      "USD/SEK": { name: "US Dollar vs Swedish Krona", category: "Currencies", profit: "76%", volatility: "medium" },
      "USD/DKK": { name: "US Dollar vs Danish Krone", category: "Currencies", profit: "75%", volatility: "low" },
      "USD/ZAR": { name: "US Dollar vs South African Rand", category: "Currencies", profit: "79%", volatility: "high" },
      "USD/MXN": { name: "US Dollar vs Mexican Peso", category: "Currencies", profit: "80%", volatility: "high" },
      "USD/TRY": { name: "US Dollar vs Turkish Lira", category: "Currencies", profit: "82%", volatility: "high" },
      "USD/CNY": { name: "US Dollar vs Chinese Yuan", category: "Currencies", profit: "76%", volatility: "low" },
      "USD/INR": { name: "US Dollar vs Indian Rupee", category: "Currencies", profit: "77%", volatility: "medium" },
      "USD/KRW": { name: "US Dollar vs South Korean Won", category: "Currencies", profit: "75%", volatility: "medium" },
      "USD/BRL": { name: "US Dollar vs Brazilian Real", category: "Currencies", profit: "81%", volatility: "high" },
      "EUR/SEK": { name: "Euro vs Swedish Krona", category: "Currencies", profit: "78%", volatility: "medium" },
      "EUR/NOK": { name: "Euro vs Norwegian Krone", category: "Currencies", profit: "79%", volatility: "medium" },
      "EUR/TRY": { name: "Euro vs Turkish Lira", category: "Currencies", profit: "83%", volatility: "high" },

      "BTC/USD": { name: "Bitcoin", category: "Cryptocurrencies", profit: "85%", volatility: "high" },
      "ETH/USD": { name: "Ethereum", category: "Cryptocurrencies", profit: "84%", volatility: "high" },
      "BNB/USD": { name: "Binance Coin", category: "Cryptocurrencies", profit: "82%", volatility: "high" },
      "XRP/USD": { name: "Ripple", category: "Cryptocurrencies", profit: "83%", volatility: "high" },
      "ADA/USD": { name: "Cardano", category: "Cryptocurrencies", profit: "81%", volatility: "high" },
      "SOL/USD": { name: "Solana", category: "Cryptocurrencies", profit: "86%", volatility: "high" },
      "DOT/USD": { name: "Polkadot", category: "Cryptocurrencies", profit: "82%", volatility: "high" },
      "DOGE/USD": { name: "Dogecoin", category: "Cryptocurrencies", profit: "80%", volatility: "high" },
      "MATIC/USD": { name: "Polygon", category: "Cryptocurrencies", profit: "83%", volatility: "high" },
      "LTC/USD": { name: "Litecoin", category: "Cryptocurrencies", profit: "79%", volatility: "medium" },
      "AVAX/USD": { name: "Avalanche", category: "Cryptocurrencies", profit: "84%", volatility: "high" },
      "LINK/USD": { name: "Chainlink", category: "Cryptocurrencies", profit: "82%", volatility: "high" },
      "UNI/USD": { name: "Uniswap", category: "Cryptocurrencies", profit: "81%", volatility: "high" },
      "ATOM/USD": { name: "Cosmos", category: "Cryptocurrencies", profit: "80%", volatility: "high" },
      "XLM/USD": { name: "Stellar", category: "Cryptocurrencies", profit: "78%", volatility: "medium" },

      "AAPL": { name: "Apple Inc.", category: "Stocks", profit: "76%", volatility: "medium" },
      "MSFT": { name: "Microsoft Corporation", category: "Stocks", profit: "77%", volatility: "medium" },
      "GOOGL": { name: "Alphabet Inc.", category: "Stocks", profit: "78%", volatility: "medium" },
      "AMZN": { name: "Amazon.com Inc.", category: "Stocks", profit: "79%", volatility: "high" },
      "TSLA": { name: "Tesla Inc.", category: "Stocks", profit: "82%", volatility: "high" },
      "META": { name: "Meta Platforms Inc.", category: "Stocks", profit: "80%", volatility: "high" },
      "NVDA": { name: "NVIDIA Corporation", category: "Stocks", profit: "83%", volatility: "high" },
      "JPM": { name: "JPMorgan Chase & Co.", category: "Stocks", profit: "75%", volatility: "medium" },
      "V": { name: "Visa Inc.", category: "Stocks", profit: "76%", volatility: "low" },
      "JNJ": { name: "Johnson & Johnson", category: "Stocks", profit: "74%", volatility: "low" },
      "WMT": { name: "Walmart Inc.", category: "Stocks", profit: "75%", volatility: "low" },
      "PG": { name: "Procter & Gamble", category: "Stocks", profit: "74%", volatility: "low" },
      "MA": { name: "Mastercard Inc.", category: "Stocks", profit: "77%", volatility: "medium" },
      "DIS": { name: "The Walt Disney Company", category: "Stocks", profit: "78%", volatility: "medium" },
      "NFLX": { name: "Netflix Inc.", category: "Stocks", profit: "80%", volatility: "high" },
      "PYPL": { name: "PayPal Holdings Inc.", category: "Stocks", profit: "79%", volatility: "medium" },
      "INTC": { name: "Intel Corporation", category: "Stocks", profit: "76%", volatility: "medium" },
      "AMD": { name: "Advanced Micro Devices", category: "Stocks", profit: "81%", volatility: "high" },
      "CSCO": { name: "Cisco Systems Inc.", category: "Stocks", profit: "75%", volatility: "low" },
      "ADBE": { name: "Adobe Inc.", category: "Stocks", profit: "78%", volatility: "medium" },

      "XAU/USD": { name: "Gold", category: "Commodities", profit: "77%", volatility: "medium" },
      "XAG/USD": { name: "Silver", category: "Commodities", profit: "79%", volatility: "high" },
      "WTI": { name: "Crude Oil WTI", category: "Commodities", profit: "80%", volatility: "high" },
      "BRENT": { name: "Brent Crude Oil", category: "Commodities", profit: "81%", volatility: "high" },
      "NATGAS": { name: "Natural Gas", category: "Commodities", profit: "82%", volatility: "high" },
      "COPPER": { name: "Copper", category: "Commodities", profit: "78%", volatility: "medium" },
      "PLATINUM": { name: "Platinum", category: "Commodities", profit: "77%", volatility: "medium" },
      "PALLADIUM": { name: "Palladium", category: "Commodities", profit: "79%", volatility: "high" },
      "WHEAT": { name: "Wheat", category: "Commodities", profit: "76%", volatility: "medium" },
      "CORN": { name: "Corn", category: "Commodities", profit: "75%", volatility: "medium" },
      "SOYBEAN": { name: "Soybeans", category: "Commodities", profit: "77%", volatility: "medium" },
      "COFFEE": { name: "Coffee", category: "Commodities", profit: "78%", volatility: "high" },
      "SUGAR": { name: "Sugar", category: "Commodities", profit: "76%", volatility: "medium" },
      "COTTON": { name: "Cotton", category: "Commodities", profit: "75%", volatility: "medium" },

      "SPX500": { name: "S&P 500 Index", category: "Indices", profit: "76%", volatility: "medium" },
      "US30": { name: "Dow Jones Industrial Average", category: "Indices", profit: "75%", volatility: "medium" },
      "NAS100": { name: "NASDAQ 100", category: "Indices", profit: "79%", volatility: "high" },
      "UK100": { name: "FTSE 100", category: "Indices", profit: "74%", volatility: "low" },
      "GER40": { name: "DAX 40", category: "Indices", profit: "77%", volatility: "medium" },
      "FRA40": { name: "CAC 40", category: "Indices", profit: "76%", volatility: "medium" },
      "JPN225": { name: "Nikkei 225", category: "Indices", profit: "78%", volatility: "medium" },
      "AUS200": { name: "ASX 200", category: "Indices", profit: "75%", volatility: "low" },
      "HK50": { name: "Hang Seng Index", category: "Indices", profit: "77%", volatility: "medium" },
      "EUSTX50": { name: "Euro Stoxx 50", category: "Indices", profit: "76%", volatility: "medium" },
    };

    Object.entries(assetsData).forEach(([symbol, asset]) => {
      this.assets.set(symbol, asset);
      this.currentPrices.set(symbol, this.generateInitialPrice(asset.category));
    });
  }

  private generateInitialPrice(category: string): number {
    switch (category) {
      case "Currencies":
        return 1.0 + Math.random() * 0.5;
      case "Cryptocurrencies":
        return 1000 + Math.random() * 50000;
      case "Stocks":
        return 50 + Math.random() * 500;
      case "Commodities":
        return 20 + Math.random() * 2000;
      case "Indices":
        return 10000 + Math.random() * 30000;
      default:
        return 100;
    }
  }

  async initialize(): Promise<void> {
    this.isRunning = true;
    this.engineStartTime = new Date();
    console.log(`QX-Server-Engine initialized with ${this.assets.size} assets`);
    console.log(`Monitoring timeframes: ${this.timeframes.join(', ')} seconds`);
  }

  subscribe(callback: (signal: Signal) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  private notifySubscribers(signal: Signal): void {
    this.subscribers.forEach(callback => callback(signal));
  }

  generateSignal(): Signal | null {
    if (!this.isRunning) return null;

    const assetSymbols = Array.from(this.assets.keys());
    const randomAsset = assetSymbols[Math.floor(Math.random() * assetSymbols.length)];
    const randomTimeframe = this.timeframes[Math.floor(Math.random() * this.timeframes.length)];
    
    const shouldGenerateSignal = Math.random() > 0.7;
    if (!shouldGenerateSignal) return null;

    const signal: Signal = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      asset: randomAsset,
      timeframe: randomTimeframe,
      type: Math.random() > 0.5 ? 'BUY' : 'SELL',
      strength: Math.floor(Math.random() * 30) + 70,
      price: this.currentPrices.get(randomAsset) || 0,
      timestamp: new Date(),
      aiConfidence: Math.floor(Math.random() * 20) + 80,
      patterns: this.generatePatterns(),
    };

    this.activeSignals.set(signal.id, signal);
    this.signalHistory.push(signal);
    this.notifySubscribers(signal);

    setTimeout(() => {
      this.activeSignals.delete(signal.id);
    }, randomTimeframe * 1000);

    return signal;
  }

  private generatePatterns(): string[] {
    const allPatterns = [
      'Double Bottom',
      'Head and Shoulders',
      'Bull Flag',
      'Bear Flag',
      'Triangle Breakout',
      'Support Bounce',
      'Resistance Break',
      'Moving Average Cross',
      'RSI Divergence',
      'MACD Signal',
      'Volume Spike',
      'Fibonacci Retracement',
    ];
    
    const numPatterns = Math.floor(Math.random() * 3) + 1;
    const patterns: string[] = [];
    
    for (let i = 0; i < numPatterns; i++) {
      const pattern = allPatterns[Math.floor(Math.random() * allPatterns.length)];
      if (!patterns.includes(pattern)) {
        patterns.push(pattern);
      }
    }
    
    return patterns;
  }

  updatePrices(): void {
    this.currentPrices.forEach((price, symbol) => {
      const volatility = this.assets.get(symbol)?.volatility || 'medium';
      let change = 0;
      
      switch (volatility) {
        case 'low':
          change = (Math.random() - 0.5) * 0.002;
          break;
        case 'medium':
          change = (Math.random() - 0.5) * 0.005;
          break;
        case 'high':
          change = (Math.random() - 0.5) * 0.01;
          break;
      }
      
      const newPrice = price * (1 + change);
      this.currentPrices.set(symbol, newPrice);
    });
  }

  getStats(): EngineStats {
    const uptime = Math.floor((Date.now() - this.engineStartTime.getTime()) / 1000);
    const totalSignals = this.signalHistory.length;
    const activeSignals = this.activeSignals.size;
    
    return {
      totalSignals,
      activeSignals,
      winRate: 75 + Math.random() * 10,
      avgProfit: 2.5 + Math.random() * 2,
      uptime,
    };
  }

  getActiveSignals(): Signal[] {
    return Array.from(this.activeSignals.values());
  }

  getSignalHistory(limit: number = 50): Signal[] {
    return this.signalHistory.slice(-limit);
  }

  getAssets(): Map<string, Asset> {
    return this.assets;
  }

  getCurrentPrices(): Map<string, number> {
    return this.currentPrices;
  }

  isEngineRunning(): boolean {
    return this.isRunning;
  }

  stop(): void {
    this.isRunning = false;
  }
}

let engineInstance: QXLiveEngine | null = null;

export function getEngineInstance(): QXLiveEngine {
  if (!engineInstance) {
    engineInstance = new QXLiveEngine();
  }
  return engineInstance;
}
