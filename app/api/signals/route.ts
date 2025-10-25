import { NextResponse } from 'next/server';
import { getEngineInstance } from '@/lib/engine/live-engine';
import { getAIAssistant } from '@/lib/ai-assistant/signal-generator';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const type = searchParams.get('type') || 'all';

    const engine = getEngineInstance();
    
    if (!engine.isEngineRunning()) {
      await engine.initialize();
    }

    let signals;
    if (type === 'active') {
      signals = engine.getActiveSignals();
    } else if (type === 'history') {
      signals = engine.getSignalHistory(limit);
    } else {
      signals = [...engine.getActiveSignals(), ...engine.getSignalHistory(limit)];
    }

    const aiAssistant = getAIAssistant();
    const signalsWithAnalysis = signals.map(signal => ({
      ...signal,
      analysis: aiAssistant.analyzeSignal(signal),
    }));

    return NextResponse.json({
      success: true,
      count: signalsWithAnalysis.length,
      signals: signalsWithAnalysis,
    });
  } catch (error) {
    console.error('Error fetching signals:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch signals' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const engine = getEngineInstance();
    
    if (!engine.isEngineRunning()) {
      await engine.initialize();
    }

    const signal = engine.generateSignal();
    
    if (!signal) {
      return NextResponse.json({
        success: false,
        message: 'No signal generated at this time',
      });
    }

    const aiAssistant = getAIAssistant();
    const analysis = aiAssistant.analyzeSignal(signal);

    return NextResponse.json({
      success: true,
      signal: {
        ...signal,
        analysis,
      },
    });
  } catch (error) {
    console.error('Error generating signal:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate signal' },
      { status: 500 }
    );
  }
}
