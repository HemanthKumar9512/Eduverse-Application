'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BrainCircuit, 
  GraduationCap, 
  BookOpenCheck, 
  Briefcase, 
  Heart, 
  MessageSquare, 
  Microscope, 
  PenTool, 
  Users, 
  Building2, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  TrendingUp, 
  Zap,
  Trophy,
  Activity
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import confetti from 'canvas-confetti';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

export default function OverviewDashboard() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [twin, setTwin] = useState<any>(null);
  const [gamification, setGamification] = useState<any>(null);
  const [feed, setFeed] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [twinData, gData, feedData, boardData] = await Promise.all([
          api.getDigitalTwin(),
          api.getGamification(),
          api.getActivityFeed(),
          api.getLeaderboard(),
        ]);
        setTwin(twinData);
        setGamification(gData);
        setFeed(feedData.feed || []);
        setLeaderboard(boardData.leaderboard || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  const handleQuestComplete = async (questId: number) => {
    try {
      const res = await api.completeQuest(questId);
      toast(res.message || 'Quest complete!');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#a855f7', '#10b981', '#f59e0b'],
      });
      const gData = await api.getGamification();
      setGamification(gData);
      await refreshUser();
    } catch (e: any) {
      toast(e?.response?.data?.detail || 'Quest completion failed.', 'error');
    }
  };

  const radarData = twin?.dna_metrics ? [
    { subject: 'Analytical', A: twin.dna_metrics.analytical },
    { subject: 'Creativity', A: twin.dna_metrics.creativity },
    { subject: 'Collaboration', A: twin.dna_metrics.collaboration },
    { subject: 'Technical', A: twin.dna_metrics.technical },
    { subject: 'Communication', A: twin.dna_metrics.communication },
    { subject: 'Resilience', A: twin.dna_metrics.resilience },
  ] : [];

  const AGENT_CARDS = [
    { title: 'L1: AI Digital Twin', href: '/digital-twin', icon: BrainCircuit, color: 'text-indigo-400', bg: 'bg-indigo-500/10', desc: 'Real-time EduDNA fingerprint & growth index' },
    { title: 'L2: Academic Intelligence', href: '/academic', icon: GraduationCap, color: 'text-emerald-400', bg: 'bg-emerald-500/10', desc: 'Plagiarism detection, grading, quiz & mindmap' },
    { title: 'L3: Learning Intelligence', href: '/learning', icon: BookOpenCheck, color: 'text-blue-400', bg: 'bg-blue-500/10', desc: 'Adaptive learning style pathways & skill tree' },
    { title: 'L4: Career Intelligence', href: '/career', icon: Briefcase, color: 'text-purple-400', bg: 'bg-purple-500/10', desc: 'Resume parser & live global job matcher' },
    { title: 'L5: Wellness Companion', href: '/wellness', icon: Heart, color: 'text-rose-400', bg: 'bg-rose-500/10', desc: 'LLM sentiment analysis & wellness trends' },
    { title: 'L6: Memory AI Tutor', href: '/tutor', icon: MessageSquare, color: 'text-amber-400', bg: 'bg-amber-500/10', desc: 'Streaming RAG tutor with persistent memory' },
    { title: 'L7: Research Intelligence', href: '/research', icon: Microscope, color: 'text-cyan-400', bg: 'bg-cyan-500/10', desc: 'Paper analysis, novelty & research gap finder' },
    { title: 'L8: Communication Coach', href: '/communication', icon: PenTool, color: 'text-teal-400', bg: 'bg-teal-500/10', desc: 'SOP, email & writing professionalizer' },
    { title: 'L9: Team Formation', href: '/collaboration', icon: Users, color: 'text-violet-400', bg: 'bg-violet-500/10', desc: 'Live peer matching across registered students' },
    { title: 'L10: Campus Intelligence', href: '/campus', icon: Building2, color: 'text-pink-400', bg: 'bg-pink-500/10', desc: 'Persistent PDF & circular RAG chatbot' },
  ];

  return (
    <div className="space-y-6">

      {/* Hero Header */}
      <div className="relative overflow-hidden glass-card rounded-3xl p-8 border border-indigo-500/20 bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-background">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
              <Zap className="h-3.5 w-3.5 text-indigo-400 fill-indigo-400" />
              <span>Real-Time Multi-Agent OS Active</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-white tracking-tight">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">{twin?.name || user?.full_name || 'Explorer'}</span>!
            </h1>
            <p className="text-sm text-gray-300 leading-relaxed">
              Your AI Digital Twin is live. Career goal: <span className="text-indigo-300 font-semibold">{twin?.career_goal || 'Exploring AI'}</span>
              {twin?.activity_metrics?.assignments_evaluated > 0 && (
                <> • {twin.activity_metrics.assignments_evaluated} assignments evaluated</>
              )}
            </p>
          </div>

          {/* Growth Index Pill */}
          <div className="glass-card p-5 rounded-2xl border border-indigo-500/30 text-center min-w-[200px] glow-purple">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Growth Index (EduDNA)</p>
            <div className="flex items-center justify-center space-x-2 mt-1">
              <span className="text-4xl font-extrabold text-white">{twin?.growth_index ?? 0.0}</span>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                Live
              </span>
            </div>
            <p className="text-[11px] text-indigo-300 mt-1 font-medium">{twin?.rank_title || 'Novice Learner'}</p>
          </div>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column */}
        <div className="space-y-6 lg:col-span-1">

          {/* Radar Chart */}
          <div className="glass-card rounded-2xl p-5 border border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <BrainCircuit className="h-4 w-4 text-indigo-400" />
                <span>EduDNA Radar Profile</span>
              </h3>
              <span className="text-xs text-indigo-400">Live Metrics</span>
            </div>
            <div className="h-64 w-full">
              {radarData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                    <PolarGrid stroke="#374151" />
                    <PolarAngleAxis dataKey="subject" stroke="#9ca3af" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#4b5563" />
                    <Radar name="DNA" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.45} />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-gray-500">Complete tasks to build your EduDNA profile.</div>
              )}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="glass-card rounded-2xl p-5 border border-gray-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Activity className="h-4 w-4 text-emerald-400" />
                <span>Your Live Activity</span>
              </h3>
            </div>
            <div className="space-y-2">
              {feed.length === 0 && (
                <p className="text-xs text-gray-500">No activity yet — evaluate an assignment, chat with the tutor, or analyze a resume to get started.</p>
              )}
              {feed.slice(0, 6).map((f: any) => (
                <div key={f.id} className="p-2.5 rounded-lg bg-surfaceLight/40 border border-gray-800/60 text-[11px] text-gray-300">
                  <span className="text-emerald-400 font-semibold capitalize mr-1.5">{f.action}</span>
                  {f.description}
                </div>
              ))}
            </div>
          </div>

          {/* Daily Quests Widget */}
          <div className="glass-card rounded-2xl p-5 border border-gray-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>Active Daily AI Quests</span>
              </h3>
              <span className="text-xs text-amber-400">Earn 💎 EduGems</span>
            </div>

            <div className="space-y-3">
              {gamification?.daily_quests?.map((q: any) => (
                <div key={q.id} className="p-3.5 rounded-xl bg-surfaceLight/40 border border-gray-800/80 flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-semibold text-gray-200">{q.title}</h4>
                    <p className="text-[11px] text-gray-400 mt-0.5">{q.description}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">+{q.reward_gems} 💎</span>
                      <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">+{q.reward_xp} XP</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleQuestComplete(q.id)}
                    disabled={q.is_completed}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                      q.is_completed
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    }`}
                  >
                    {q.is_completed ? (
                      <span className="flex items-center space-x-1">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Done</span>
                      </span>
                    ) : (
                      'Complete'
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <Zap className="h-5 w-5 text-indigo-400" />
              <span>10 Real-Time Autonomous AI Agents</span>
            </h2>
            <span className="text-xs text-emerald-400">All Systems Operational</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger">
            {AGENT_CARDS.map((agent) => {
              const Icon = agent.icon;
              return (
                <Link
                  key={agent.href}
                  href={agent.href}
                  className="glass-card glass-card-hover rounded-2xl p-5 border border-gray-800 block space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className={`p-2.5 rounded-xl ${agent.bg} ${agent.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-gray-500 group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{agent.title}</h3>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">{agent.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Leaderboard */}
          {leaderboard.length > 0 && (
            <div className="glass-card rounded-2xl p-5 border border-gray-800 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Trophy className="h-4 w-4 text-amber-400" />
                <span>Global Student Leaderboard</span>
              </h3>
              <div className="space-y-2">
                {leaderboard.slice(0, 5).map((entry: any) => (
                  <div
                    key={entry.rank}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs ${
                      entry.is_current_user
                        ? 'bg-indigo-500/10 border-indigo-500/40'
                        : 'bg-surfaceLight/40 border-gray-800/60'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className={`font-bold w-5 text-center ${entry.rank <= 3 ? 'text-amber-400' : 'text-gray-400'}`}>#{entry.rank}</span>
                      <span className="font-semibold text-gray-200">{entry.name}{entry.is_current_user && <span className="text-indigo-400 ml-1">(you)</span>}</span>
                      <span className="text-gray-500 hidden sm:inline">{entry.department}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-xs">
                      <span className="text-emerald-400 font-bold">Growth {entry.growth_index}</span>
                      <span className="text-purple-400 font-semibold">Lvl {entry.level}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
