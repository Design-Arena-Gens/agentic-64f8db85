import { NextResponse } from 'next/server';
import { getEngineInstance } from '@/lib/engine/live-engine';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    const engine = getEngineInstance();
    
    if (!engine.isEngineRunning()) {
      await engine.initialize();
    }

    const allAssets = Array.from(engine.getAssets().entries());
    const prices = engine.getCurrentPrices();

    let filteredAssets = allAssets;
    if (category && category !== 'all') {
      filteredAssets = allAssets.filter(([_, asset]) => 
        asset.category.toLowerCase() === category.toLowerCase()
      );
    }

    const assetsWithPrices = filteredAssets.map(([symbol, asset]) => ({
      symbol,
      ...asset,
      currentPrice: prices.get(symbol) || 0,
    }));

    const categories = Array.from(new Set(allAssets.map(([_, asset]) => asset.category)));

    return NextResponse.json({
      success: true,
      count: assetsWithPrices.length,
      assets: assetsWithPrices,
      categories,
    });
  } catch (error) {
    console.error('Error fetching assets:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch assets' },
      { status: 500 }
    );
  }
}
