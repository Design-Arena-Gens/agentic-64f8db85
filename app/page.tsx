'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Activity, DollarSign, Target, Clock, Zap, BarChart3 } from 'lucide-react';

interface Signal {
  id: string;
  asset: string;
  timeframe: number;
  type: 'BUY' | 'SELL';
  strength: number;
  price: number;
  timestamp: string;
  aiConfidence: number;
  patterns: string[];
  analysis?: {
    confidence: number;
    recommendation: string;
    reasoning: string[];
    riskLevel: string;
    targetPrice?: number;
    stopLoss?: number;
  };
}

interface Stats {
  totalSignals: number;
  activeSignals: number;
  winRate: number;
  avgProfit: number;
  uptime: number;
}

interface Sentiment {
  overall: string;
  score: number;
  factors: string[];
}

export default function Home() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [sentiment, setSentiment] = useState<Sentiment | null>(null);
  const [topOpportunities, setTopOpportunities] = useState<Signal[]>([]);
  const [isEngineRunning, setIsEngineRunning] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeEngine();
    const interval = setInterval(() => {
      fetchSignals();
      fetchStats();
      generateNewSignal();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const initializeEngine = async () => {
    try {
      const response = await fetch('/api/engine', { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        setIsEngineRunning(true);
        fetchSignals();
        fetchStats();
      }
    } catch (error) {
      console.error('Failed to initialize engine:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSignals = async () => {
    try {
      const response = await fetch('/api/signals?type=active&limit=20');
      const data = await response.json();
      if (data.success) {
        setSignals(data.signals);
      }
    } catch (error) {
      console.error('Failed to fetch signals:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats');
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
        setSentiment(data.sentiment);
        setTopOpportunities(data.topOpportunities || []);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const generateNewSignal = async () => {
    try {
      await fetch('/api/signals', { method: 'POST' });
    } catch (error) {
      console.error('Failed to generate signal:', error);
    }
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs}s`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-white text-xl">Initializing QX-Server-Engine...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                QX-Server-Engine
              </h1>
              <p className="text-gray-400">AI Trading Signal Engine - Live Trading Signals for 100+ Assets</p>
            </div>
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${isEngineRunning ? 'bg-green-500/20 border border-green-500' : 'bg-red-500/20 border border-red-500'}`}>
                <div className={`w-3 h-3 rounded-full ${isEngineRunning ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-sm font-semibold">{isEngineRunning ? 'LIVE' : 'OFFLINE'}</span>
              </div>
            </div>
          </div>
        </header>

        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-2">
                <Activity className="text-purple-400" size={24} />
                <span className="text-2xl font-bold">{stats.totalSignals}</span>
              </div>
              <p className="text-gray-400 text-sm">Total Signals</p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-2">
                <Zap className="text-yellow-400" size={24} />
                <span className="text-2xl font-bold">{stats.activeSignals}</span>
              </div>
              <p className="text-gray-400 text-sm">Active Signals</p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-2">
                <Target className="text-green-400" size={24} />
                <span className="text-2xl font-bold">{stats.winRate.toFixed(1)}%</span>
              </div>
              <p className="text-gray-400 text-sm">Win Rate</p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="text-blue-400" size={24} />
                <span className="text-2xl font-bold">{stats.avgProfit.toFixed(2)}%</span>
              </div>
              <p className="text-gray-400 text-sm">Avg Profit</p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-2">
                <Clock className="text-pink-400" size={24} />
                <span className="text-lg font-bold">{formatUptime(stats.uptime)}</span>
              </div>
              <p className="text-gray-400 text-sm">Uptime</p>
            </div>
          </div>
        )}

        {sentiment && (
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-8">
            <div className="flex items-center gap-3 mb-4">
              <BarChart3 className="text-purple-400" size={24} />
              <h2 className="text-2xl font-bold">Market Sentiment</h2>
            </div>
            <div className="flex items-center gap-6 mb-4">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg font-semibold">{sentiment.overall}</span>
                  <span className="text-2xl font-bold">{sentiment.score}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full ${sentiment.overall === 'BULLISH' ? 'bg-green-500' : sentiment.overall === 'BEARISH' ? 'bg-red-500' : 'bg-yellow-500'}`}
                    style={{ width: `${sentiment.score}%` }}
                  ></div>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              {sentiment.factors.map((factor, index) => (
                <div key={index} className="text-sm text-gray-300 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-400"></div>
                  {factor}
                </div>
              ))}
            </div>
          </div>
        )}

        {topOpportunities.length > 0 && (
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="text-yellow-400" size={24} />
              Top Opportunities
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {topOpportunities.slice(0, 6).map((signal) => (
                <div key={signal.id} className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-lg">{signal.asset}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${signal.type === 'BUY' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {signal.type}
                    </span>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Strength:</span>
                      <span className="font-semibold">{signal.strength}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">AI Confidence:</span>
                      <span className="font-semibold">{signal.aiConfidence}%</span>
                    </div>
                    {signal.analysis && (
                      <div className="flex justify-between">
                        <span className="text-gray-400">Risk:</span>
                        <span className={`font-semibold ${signal.analysis.riskLevel === 'LOW' ? 'text-green-400' : signal.analysis.riskLevel === 'MEDIUM' ? 'text-yellow-400' : 'text-red-400'}`}>
                          {signal.analysis.riskLevel}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Activity className="text-purple-400" size={24} />
            Active Signals
            <span className="text-sm font-normal text-gray-400 ml-2">({signals.length} signals)</span>
          </h2>
          
          {signals.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Activity className="mx-auto mb-4 opacity-50" size={48} />
              <p>Waiting for signals... Engine is analyzing markets</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {signals.map((signal) => (
                <div key={signal.id} className="bg-white/5 rounded-lg p-4 border border-white/10 hover:bg-white/10 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {signal.type === 'BUY' ? (
                        <TrendingUp className="text-green-400" size={24} />
                      ) : (
                        <TrendingDown className="text-red-400" size={24} />
                      )}
                      <div>
                        <h3 className="font-bold text-lg">{signal.asset}</h3>
                        <p className="text-sm text-gray-400">{signal.timeframe}s timeframe</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${signal.type === 'BUY' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {signal.type}
                      </span>
                      <p className="text-sm text-gray-400 mt-1">${signal.price.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Strength</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-700 rounded-full h-2">
                          <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${signal.strength}%` }}></div>
                        </div>
                        <span className="text-sm font-semibold">{signal.strength}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">AI Confidence</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-700 rounded-full h-2">
                          <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${signal.aiConfidence}%` }}></div>
                        </div>
                        <span className="text-sm font-semibold">{signal.aiConfidence}%</span>
                      </div>
                    </div>
                    {signal.analysis && (
                      <>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Risk Level</p>
                          <span className={`text-sm font-semibold ${signal.analysis.riskLevel === 'LOW' ? 'text-green-400' : signal.analysis.riskLevel === 'MEDIUM' ? 'text-yellow-400' : 'text-red-400'}`}>
                            {signal.analysis.riskLevel}
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Recommendation</p>
                          <span className="text-sm font-semibold">{signal.analysis.recommendation}</span>
                        </div>
                      </>
                    )}
                  </div>

                  {signal.patterns.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs text-gray-400 mb-2">Detected Patterns</p>
                      <div className="flex flex-wrap gap-2">
                        {signal.patterns.map((pattern, index) => (
                          <span key={index} className="px-2 py-1 bg-purple-500/20 text-purple-300 rounded text-xs">
                            {pattern}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {signal.analysis && signal.analysis.reasoning && (
                    <div>
                      <p className="text-xs text-gray-400 mb-2">AI Analysis</p>
                      <div className="space-y-1">
                        {signal.analysis.reasoning.slice(0, 3).map((reason, index) => (
                          <div key={index} className="text-xs text-gray-300 flex items-start gap-2">
                            <div className="w-1 h-1 rounded-full bg-purple-400 mt-1.5"></div>
                            <span>{reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {signal.analysis && (signal.analysis.targetPrice || signal.analysis.stopLoss) && (
                    <div className="mt-3 pt-3 border-t border-white/10 flex gap-4 text-sm">
                      {signal.analysis.targetPrice && (
                        <div>
                          <span className="text-gray-400">Target: </span>
                          <span className="font-semibold text-green-400">${signal.analysis.targetPrice.toFixed(2)}</span>
                        </div>
                      )}
                      {signal.analysis.stopLoss && (
                        <div>
                          <span className="text-gray-400">Stop Loss: </span>
                          <span className="font-semibold text-red-400">${signal.analysis.stopLoss.toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <footer className="mt-8 text-center text-gray-400 text-sm">
          <p>QX-Server-Engine v2.5 - AI-Powered Trading Signal Engine</p>
          <p className="mt-1">Monitoring 100+ assets across 8 timeframes (5s to 5min)</p>
        </footer>
      </div>
    </div>
  );
}
