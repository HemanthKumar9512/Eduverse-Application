'use client';

import React, { useState, useEffect } from 'react';
import { Heart, Smile, Frown, Sparkles, ShieldCheck, RefreshCw, TrendingUp } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function WellnessPage() {
  const { toast } = useToast();
  const [msg, setMsg] = useState('');
  const [res, setRes] = useState<any>(null);
  const [trend, setTrend] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getWellnessTrend()
      .then((data) => setTrend(data.trend || []))
      .catch(() => {});
  }, []);

  const handleCheckin = async () => {
    if (!msg.trim()) {
      toast('Please describe how you are feeling first.', 'error');
      return;
    }
    setLoading(true);
    try {
      const data = await api.wellnessCheckin(msg);
      setRes(data);
      const trendData = await api.getWellnessTrend();
      setTrend(trendData.trend || []);
      toast('Wellness check-in recorded.', 'success');
    } catch (e: any) {
      console.error(e);
      toast(e?.response?.data?.detail || 'Wellness analysis failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-4 glass-card p-6 rounded-2xl border border-rose-500/20">
        <div className="p-3.5 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
          <Heart className="h-7 w-7" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Layer 5: NLP Emotional Wellness Companion</h1>
          <p className="text-xs text-gray-400 mt-1">Sentiment & cognitive load monitor providing supportive coaching without medical diagnosis</p>
        </div>
      </div>

      {/* Checkin Form */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-300">How are you feeling about your studies today?</label>
          <textarea
            rows={4}
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            placeholder="e.g. I feel a bit overwhelmed with the upcoming lab exam, but I built a great prototype yesterday..."
            className="w-full bg-background/80 border border-gray-800 rounded-xl p-3.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-rose-500"
          />
        </div>

        <button
          onClick={handleCheckin}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 font-bold text-xs text-white shadow-lg shadow-rose-500/20 transition-all flex items-center justify-center space-x-2"
        >
          {loading ? (
            <span>Analyzing Sentiment & Tone...</span>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Submit Wellness Check-In</span>
            </>
          )}
        </button>
      </div>

      {/* Result Display */}
      {res && (
        <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4 text-rose-400" />
              <span>AI Emotional Analysis</span>
            </h3>
            <span className="px-3 py-1 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/30 text-xs font-bold">
              Wellness Index: {res.wellness_score}/100
            </span>
          </div>

          <div className="p-4 rounded-xl bg-surfaceLight/40 border border-gray-800 space-y-2 text-xs">
            <p className="text-gray-400 font-medium">Detected Pattern: <span className="text-white font-bold">{res.detected_state}</span></p>
            <p className="text-gray-200 leading-relaxed italic">{res.agent_response}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 space-y-1">
              <p className="font-bold text-indigo-300">Productivity Tip</p>
              <p className="text-gray-300">{res.productivity_tip}</p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
              <p className="font-bold text-emerald-300">Motivational Coaching</p>
              <p className="text-gray-300">{res.coaching_note}</p>
            </div>
          </div>
        </div>
      )}

      {/* Wellness Trend Chart */}
      {trend.length > 0 && (
        <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-rose-400" />
              <span>Your Wellness Index Trend</span>
            </h3>
            <span className="text-xs text-gray-400">Recent check-ins</span>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#6b7280" tick={{ fill: '#6b7280', fontSize: 10 }} />
                <YAxis domain={[0, 100]} stroke="#6b7280" tick={{ fill: '#6b7280', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ background: '#0d1320', border: '1px solid #374151', borderRadius: 8, fontSize: 11 }}
                  labelStyle={{ color: '#e5e7eb' }}
                />
                <Line type="monotone" dataKey="wellness_score" stroke="#fb7185" strokeWidth={2} dot={{ r: 3, fill: '#fb7185' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

    </div>
  );
}
