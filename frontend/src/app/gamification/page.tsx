'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Gem, Trophy, Flame, CheckCircle2, Lock, GitBranch } from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export default function GamificationPage() {
  const { toast } = useToast();
  const { refreshUser } = useAuth();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.getGamification().then(setData).catch((e) => {
      console.error(e);
      toast('Failed to load gamification data.', 'error');
    });
  }, []);

  const handleQuestComplete = async (questId: number) => {
    try {
      const res = await api.completeQuest(questId);
      toast(res.message || 'Quest complete!');
      confetti({
        particleCount: 120,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#a855f7', '#10b981', '#f59e0b'],
      });
      const updated = await api.getGamification();
      setData(updated);
      await refreshUser();
    } catch (e: any) {
      toast(e?.response?.data?.detail || 'Quest completion failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-4 glass-card p-6 rounded-2xl border border-amber-500/20">
        <div className="p-3.5 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Sparkles className="h-7 w-7" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Gamification Hub: EduGems 💎, Quests & Skill Tree</h1>
          <p className="text-xs text-gray-400 mt-1">Unlock rare badges, complete daily AI quests, and level up your interactive Skill Tree</p>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-blue-500/30 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
            <Gem className="h-6 w-6 animate-bounce" />
          </div>
          <div>
            <p className="text-xs text-gray-400">EduGems Balance</p>
            <p className="text-2xl font-extrabold text-blue-300">{data?.edugems !== undefined ? data.edugems : 0} 💎</p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-purple-500/30 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Level & Rank</p>
            <p className="text-xl font-extrabold text-purple-300">Level {data?.level || 1} ({data?.rank_title || 'Novice Learner'})</p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-amber-500/30 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
            <Flame className="h-6 w-6 text-amber-500 fill-amber-500" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Learning Streak</p>
            <p className="text-2xl font-extrabold text-amber-400">{data?.streak_days || 0} Days</p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-emerald-500/30 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <GitBranch className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Skill Tree Nodes</p>
            <p className="text-2xl font-extrabold text-emerald-400">{data?.unlocked_nodes ?? 0} / {data?.total_nodes ?? 0} Unlocked</p>
          </div>
        </div>
      </div>

      {/* Interactive Skill Tree & Badges Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Interactive Skill Tree */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <GitBranch className="h-4 w-4 text-emerald-400" />
            <span>Interactive AI Skill Tree Nodes</span>
          </h3>

          <div className="space-y-3">
            {data?.skill_tree?.map((node: any) => (
              <div 
                key={node.id}
                className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                  node.unlocked 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-white' 
                    : 'bg-background/40 border-gray-800 text-gray-500 opacity-60'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${node.unlocked ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-800 text-gray-600'}`}>
                    {node.unlocked ? <CheckCircle2 className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold">{node.name}</h4>
                    <p className="text-[10px] text-gray-400">Mastery Level {node.level} • {node.unlocked ? 'Verified Node' : 'Unlock with XP & activity'}</p>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${node.unlocked ? 'bg-emerald-500/20 text-emerald-300' : 'bg-gray-800 text-gray-500'}`}>
                  {node.unlocked ? 'UNLOCKED' : 'LOCKED'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Badges Collection */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Trophy className="h-4 w-4 text-amber-400" />
            <span>Unlocked Achievement Badges</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data?.badges?.map((b: any) => (
              <div 
                key={b.id}
                className={`p-4 rounded-xl border flex items-start space-x-3 ${
                  b.unlocked 
                    ? 'bg-amber-500/10 border-amber-500/30 text-white' 
                    : 'bg-background/40 border-gray-800 text-gray-500 opacity-50'
                }`}
              >
                <div className="text-2xl">{b.icon}</div>
                <div>
                  <h4 className="text-xs font-bold">{b.title}</h4>
                  <p className="text-[10px] text-gray-400 mt-0.5">{b.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
