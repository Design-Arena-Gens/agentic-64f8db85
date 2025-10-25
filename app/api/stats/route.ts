import { NextResponse } from 'next/server';
import { getEngineInstance } from '@/lib/engine/live-engine';
import { getAIAssistant } from '@/lib/ai-assistant/signal-generator';

export async function GET() {
  try {
    const engine = getEngineInstance();
    
    if (!engine.isEngineRunning()) {
      await engine.initialize();
    }

    const stats = engine.getStats();
    const recentSignals = engine.getSignalHistory(20);
    const aiAssistant = getAIAssistant();
    const sentiment = aiAssistant.analyzeMarketSentiment(recentSignals);
    const topOpportunities = aiAssistant.getTopOpportunities(engine.getActiveSignals(), 5);

    return NextResponse.json({
      success: true,
      stats,
      sentiment,
      topOpportunities: topOpportunities.map(signal => ({
        ...signal,
        analysis: aiAssistant.analyzeSignal(signal),
      })),
      assetsCount: engine.getAssets().size,
      timeframes: [5, 10, 15, 30, 60, 120, 180, 300],
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
