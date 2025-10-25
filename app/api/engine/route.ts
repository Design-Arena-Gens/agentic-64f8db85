import { NextResponse } from 'next/server';
import { getEngineInstance } from '@/lib/engine/live-engine';

export async function GET() {
  try {
    const engine = getEngineInstance();
    
    return NextResponse.json({
      success: true,
      isRunning: engine.isEngineRunning(),
      stats: engine.getStats(),
    });
  } catch (error) {
    console.error('Error checking engine status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to check engine status' },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const engine = getEngineInstance();
    
    if (!engine.isEngineRunning()) {
      await engine.initialize();
      return NextResponse.json({
        success: true,
        message: 'Engine started successfully',
        stats: engine.getStats(),
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Engine already running',
      stats: engine.getStats(),
    });
  } catch (error) {
    console.error('Error starting engine:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to start engine' },
      { status: 500 }
    );
  }
}
