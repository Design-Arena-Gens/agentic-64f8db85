import { Signal } from '../engine/live-engine';

export interface AIAnalysis {
  confidence: number;
  recommendation: 'STRONG_BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG_SELL';
  reasoning: string[];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  targetPrice?: number;
  stopLoss?: number;
}

export interface MarketSentiment {
  overall: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  score: number;
  factors: string[];
}

export class AIAssistant {
  private modelVersion: string = 'QX-AI-v2.5';
  private analysisHistory: Map<string, AIAnalysis[]> = new Map();

  constructor() {
    console.log(`AI Assistant initialized with model: ${this.modelVersion}`);
  }

  analyzeSignal(signal: Signal): AIAnalysis {
    const patterns = signal.patterns;
    const confidence = this.calculateConfidence(signal);
    const recommendation = this.generateRecommendation(signal, confidence);
    const reasoning = this.generateReasoning(signal, patterns);
    const riskLevel = this.assessRisk(signal);

    const analysis: AIAnalysis = {
      confidence,
      recommendation,
      reasoning,
      riskLevel,
      targetPrice: this.calculateTargetPrice(signal),
      stopLoss: this.calculateStopLoss(signal),
    };

    const assetHistory = this.analysisHistory.get(signal.asset) || [];
    assetHistory.push(analysis);
    this.analysisHistory.set(signal.asset, assetHistory.slice(-20));

    return analysis;
  }

  private calculateConfidence(signal: Signal): number {
    let baseConfidence = signal.aiConfidence;
    
    if (signal.strength > 85) baseConfidence += 5;
    if (signal.patterns.length >= 3) baseConfidence += 3;
    
    const history = this.analysisHistory.get(signal.asset) || [];
    if (history.length > 5) {
      const recentSuccessRate = history.slice(-5).filter(a => a.confidence > 80).length / 5;
      baseConfidence += recentSuccessRate * 5;
    }

    return Math.min(99, Math.max(70, baseConfidence));
  }

  private generateRecommendation(signal: Signal, confidence: number): AIAnalysis['recommendation'] {
    if (signal.type === 'BUY') {
      if (confidence >= 90 && signal.strength >= 85) return 'STRONG_BUY';
      if (confidence >= 80) return 'BUY';
      return 'HOLD';
    } else {
      if (confidence >= 90 && signal.strength >= 85) return 'STRONG_SELL';
      if (confidence >= 80) return 'SELL';
      return 'HOLD';
    }
  }

  private generateReasoning(signal: Signal, patterns: string[]): string[] {
    const reasoning: string[] = [];

    reasoning.push(`${signal.type} signal detected with ${signal.strength}% strength`);
    
    if (patterns.length > 0) {
      reasoning.push(`Technical patterns identified: ${patterns.join(', ')}`);
    }

    reasoning.push(`AI confidence level: ${signal.aiConfidence}%`);

    if (signal.strength > 85) {
      reasoning.push('Strong momentum indicators detected');
    }

    if (signal.timeframe <= 30) {
      reasoning.push('Short-term scalping opportunity');
    } else if (signal.timeframe <= 120) {
      reasoning.push('Medium-term swing trade setup');
    } else {
      reasoning.push('Long-term position trade potential');
    }

    const history = this.analysisHistory.get(signal.asset) || [];
    if (history.length >= 3) {
      const recentConfidence = history.slice(-3).reduce((sum, a) => sum + a.confidence, 0) / 3;
      if (recentConfidence > 85) {
        reasoning.push('Asset showing consistent high-confidence signals');
      }
    }

    return reasoning;
  }

  private assessRisk(signal: Signal): AIAnalysis['riskLevel'] {
    if (signal.strength >= 85 && signal.aiConfidence >= 85) return 'LOW';
    if (signal.strength >= 75 && signal.aiConfidence >= 75) return 'MEDIUM';
    return 'HIGH';
  }

  private calculateTargetPrice(signal: Signal): number {
    const multiplier = signal.type === 'BUY' ? 1.02 : 0.98;
    const volatilityFactor = signal.strength / 100;
    return signal.price * (multiplier + (volatilityFactor - 0.5) * 0.01);
  }

  private calculateStopLoss(signal: Signal): number {
    const multiplier = signal.type === 'BUY' ? 0.99 : 1.01;
    return signal.price * multiplier;
  }

  analyzeMarketSentiment(recentSignals: Signal[]): MarketSentiment {
    if (recentSignals.length === 0) {
      return {
        overall: 'NEUTRAL',
        score: 50,
        factors: ['Insufficient data for analysis'],
      };
    }

    const buySignals = recentSignals.filter(s => s.type === 'BUY').length;
    const sellSignals = recentSignals.filter(s => s.type === 'SELL').length;
    const totalSignals = recentSignals.length;

    const buyRatio = buySignals / totalSignals;
    const avgStrength = recentSignals.reduce((sum, s) => sum + s.strength, 0) / totalSignals;
    const avgConfidence = recentSignals.reduce((sum, s) => sum + s.aiConfidence, 0) / totalSignals;

    let score = buyRatio * 100;
    let overall: MarketSentiment['overall'];

    if (score >= 60) {
      overall = 'BULLISH';
    } else if (score <= 40) {
      overall = 'BEARISH';
    } else {
      overall = 'NEUTRAL';
    }

    const factors: string[] = [];
    factors.push(`${buySignals} buy signals vs ${sellSignals} sell signals`);
    factors.push(`Average signal strength: ${avgStrength.toFixed(1)}%`);
    factors.push(`Average AI confidence: ${avgConfidence.toFixed(1)}%`);

    if (avgStrength > 80) {
      factors.push('Strong momentum across markets');
    }

    if (avgConfidence > 85) {
      factors.push('High AI confidence in current signals');
    }

    return {
      overall,
      score: Math.round(score),
      factors,
    };
  }

  getTopOpportunities(signals: Signal[], limit: number = 5): Signal[] {
    return signals
      .sort((a, b) => {
        const scoreA = a.strength * 0.6 + a.aiConfidence * 0.4;
        const scoreB = b.strength * 0.6 + b.aiConfidence * 0.4;
        return scoreB - scoreA;
      })
      .slice(0, limit);
  }

  predictNextSignal(asset: string): { probability: number; expectedType: 'BUY' | 'SELL' } {
    const history = this.analysisHistory.get(asset) || [];
    
    if (history.length < 3) {
      return {
        probability: 50,
        expectedType: Math.random() > 0.5 ? 'BUY' : 'SELL',
      };
    }

    const recentBuys = history.slice(-5).filter(a => 
      a.recommendation === 'BUY' || a.recommendation === 'STRONG_BUY'
    ).length;

    const probability = 60 + Math.random() * 20;
    const expectedType = recentBuys > 2 ? 'BUY' : 'SELL';

    return { probability, expectedType };
  }
}

let aiAssistantInstance: AIAssistant | null = null;

export function getAIAssistant(): AIAssistant {
  if (!aiAssistantInstance) {
    aiAssistantInstance = new AIAssistant();
  }
  return aiAssistantInstance;
}
