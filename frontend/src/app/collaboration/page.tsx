'use client';

import React, { useState } from 'react';
import { Users, Sparkles, UserCheck, Shield, Rocket } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function CollaborationPage() {
  const { toast } = useToast();
  const [goal, setGoal] = useState('Build Healthcare AI Computer Vision App for Hackathon');
  const [res, setRes] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleMatch = async () => {
    setLoading(true);
    try {
      const data = await api.matchTeammates(['Python', 'NLP', 'Data Structures'], goal);
      setRes(data);
    } catch (e: any) {
      console.error(e);
      toast(e?.response?.data?.detail || 'Team matching failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-4 glass-card p-6 rounded-2xl border border-violet-500/20">
        <div className="p-3.5 rounded-2xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
          <Users className="h-7 w-7" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Layer 9: NLP Collaboration & Team Formation</h1>
          <p className="text-xs text-gray-400 mt-1">Vector similarity matching across student skills, availability, and working styles</p>
        </div>
      </div>

      {/* Input */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-300">Project or Hackathon Objective</label>
          <input
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="w-full bg-background/80 border border-gray-800 rounded-xl p-3.5 text-xs text-white focus:outline-none focus:border-violet-500"
          />
        </div>

        <button
          onClick={handleMatch}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 font-bold text-xs text-white shadow-lg shadow-violet-500/20 transition-all flex items-center justify-center space-x-2"
        >
          <Sparkles className="h-4 w-4" />
          <span>Find Optimal Teammates</span>
        </button>
      </div>

      {/* Results */}
      {res && (
        <div className="space-y-6">
          <div className="flex justify-between items-center glass-card p-4 rounded-xl border border-gray-800">
            <span className="text-xs text-gray-400">Team Harmony & Complementary Synergy Index</span>
            <span className="text-xl font-extrabold text-violet-400">{res.team_harmony_index || '—'}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {res.recommended_teammates?.map((peer: any, i: number) => (
              <div key={i} className="glass-card p-5 rounded-2xl border border-gray-800 space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-300 font-bold text-xs">
                    {peer.name.split(' ').map((n: string) => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{peer.name}</h4>
                    <p className="text-[11px] text-gray-400">{peer.department}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Compatibility:</span>
                  <span className="text-emerald-400 font-bold">{peer.compatibility_score}</span>
                </div>

                <div className="space-y-1">
                  <p className="text-[11px] text-gray-400 font-semibold">Skills:</p>
                  <div className="flex flex-wrap gap-1">
                    {peer.skills?.map((s: string, idx: number) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-surfaceLight text-[10px] text-indigo-300 border border-gray-700">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
