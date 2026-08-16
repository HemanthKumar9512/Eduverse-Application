'use client';

import React, { useState, useEffect } from 'react';
import { User as UserIcon, GraduationCap, Gem, Trophy, Flame, Target, BookOpenCheck, Save, Award, TrendingUp } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const XP_PER_LEVEL = 500;

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();

  const [twin, setTwin] = useState<any>(null);
  const [gamification, setGamification] = useState<any>(null);

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [year, setYear] = useState(user?.year || 1);
  const [learningStyle, setLearningStyle] = useState(user?.learning_style || 'Hands-on / Visual');
  const [careerGoal, setCareerGoal] = useState(user?.career_goal || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setDepartment(user.department || '');
      setYear(user.year || 1);
      setLearningStyle(user.learning_style || 'Hands-on / Visual');
      setCareerGoal(user.career_goal || '');
    }
    api.getDigitalTwin().then(setTwin).catch(() => {});
    api.getGamification().then(setGamification).catch(() => {});
  }, [user]);

  const xp = user?.xp ?? 0;
  const level = user?.level ?? 1;
  const xpIntoLevel = xp % XP_PER_LEVEL;
  const xpForLevel = XP_PER_LEVEL;
  const levelProgress = Math.min((xpIntoLevel / xpForLevel) * 100, 100);

  const nextRankLevel = level < 10 ? level + 1 : 10;

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.updateProfile({
        full_name: fullName,
        department,
        year: Number(year),
        learning_style: learningStyle,
        career_goal: careerGoal,
      });
      await refreshUser();
      toast('Profile updated successfully!', 'success');
    } catch (e: any) {
      toast(e?.response?.data?.detail || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const dna = twin?.dna_metrics || {};

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center space-x-4 glass-card p-6 rounded-2xl border border-indigo-500/20">
        <div className="p-3.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <UserIcon className="h-7 w-7" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">My Student Profile</h1>
          <p className="text-xs text-gray-400 mt-1">Your personal details, live stats, and growth tracking</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-blue-500/30 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400"><Gem className="h-6 w-6" /></div>
          <div>
            <p className="text-xs text-gray-400">EduGems</p>
            <p className="text-2xl font-extrabold text-blue-300">{(user?.edugems ?? 0).toLocaleString()} 💎</p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-purple-500/30 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400"><Trophy className="h-6 w-6" /></div>
          <div>
            <p className="text-xs text-gray-400">Level & Rank</p>
            <p className="text-lg font-extrabold text-purple-300">Lvl {level}</p>
            <p className="text-[11px] text-gray-400">{user?.rank_title || 'Novice Learner'}</p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-amber-500/30 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400"><Flame className="h-6 w-6 text-amber-500 fill-amber-500" /></div>
          <div>
            <p className="text-xs text-gray-400">Learning Streak</p>
            <p className="text-2xl font-extrabold text-amber-400">{(user?.streak_days ?? 0)} Days</p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-emerald-500/30 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400"><TrendingUp className="h-6 w-6" /></div>
          <div>
            <p className="text-xs text-gray-400">Growth Index</p>
            <p className="text-2xl font-extrabold text-emerald-400">{twin?.growth_index ?? 0}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Personal Details + Edit */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <GraduationCap className="h-4 w-4 text-indigo-400" />
            <span>Personal Details</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-gray-800">
              <span className="text-gray-400">Student ID</span>
              <span className="font-mono text-indigo-300 font-bold">{twin?.student_id ?? '—'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-800">
              <span className="text-gray-400">Email</span>
              <span className="text-gray-200">{user?.email}</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-gray-300">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-background/80 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-gray-300">Department / Major</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-background/80 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-gray-300">Academic Year</label>
                <select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="w-full bg-background/80 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value={1}>Year 1</option>
                  <option value={2}>Year 2</option>
                  <option value={3}>Year 3</option>
                  <option value={4}>Year 4</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-gray-300">Learning Style</label>
              <select
                value={learningStyle}
                onChange={(e) => setLearningStyle(e.target.value)}
                className="w-full bg-background/80 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option>Hands-on / Visual</option>
                <option>Code-First / Sandbox</option>
                <option>Reading & Research Paper</option>
                <option>Socratic Discussion</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-gray-300">Career Goal</label>
              <input
                type="text"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                className="w-full bg-background/80 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </div>

        {/* Level & Growth Tracking */}
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Trophy className="h-4 w-4 text-purple-400" />
              <span>Level Progress</span>
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-gray-300">Level {level}</span>
                <span className="text-indigo-400">{xpIntoLevel} / {xpForLevel} XP</span>
              </div>
              <div className="h-3 w-full bg-surfaceLight rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-400 rounded-full transition-all duration-500"
                  style={{ width: `${levelProgress}%` }}
                />
              </div>
              <p className="text-[11px] text-gray-400">
                {level >= 10 ? 'Maximum level reached — Legendary AI Pioneer!' : `Next rank at Level ${nextRankLevel} — keep earning XP through quests and AI activities.`}
              </p>
            </div>
          </div>

          {/* EduDNA Skills */}
          <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Award className="h-4 w-4 text-emerald-400" />
              <span>Skill Proficiency Vector</span>
            </h3>
            <div className="space-y-3">
              {twin?.skills && Object.keys(twin.skills).length > 0 ? (
                Object.entries(twin.skills).map(([skill, val]: [string, any]) => (
                  <div key={skill} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-200">{skill}</span>
                      <span className="text-indigo-400">{val}%</span>
                    </div>
                    <div className="h-2 w-full bg-surfaceLight rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full" style={{ width: `${val}%` }} />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-500">Complete AI activities to build your skill vector.</p>
              )}
            </div>
          </div>

          {/* Quest Progress */}
          <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Target className="h-4 w-4 text-amber-400" />
              <span>Daily Quest Progress</span>
            </h3>
            {gamification?.daily_quests?.map((q: any) => (
              <div key={q.id} className="flex items-center justify-between p-2.5 rounded-lg bg-surfaceLight/40 border border-gray-800/60 text-xs">
                <span className={`${q.is_completed ? 'text-gray-500 line-through' : 'text-gray-200'}`}>{q.title}</span>
                <span className={`font-bold ${q.is_completed ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {q.is_completed ? '✓ Done' : `+${q.reward_gems} 💎`}
                </span>
              </div>
            ))}
          </div>

          {/* Badges */}
          {gamification?.badges && (
            <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <BookOpenCheck className="h-4 w-4 text-cyan-400" />
                <span>Achievement Badges</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {gamification.badges.map((b: any) => (
                  <div
                    key={b.id}
                    className={`p-3 rounded-xl border text-center ${
                      b.unlocked ? 'bg-amber-500/10 border-amber-500/30' : 'bg-background/40 border-gray-800 opacity-50'
                    }`}
                  >
                    <div className="text-2xl">{b.icon}</div>
                    <p className="text-[10px] font-bold text-gray-200 mt-1">{b.title}</p>
                    <p className="text-[9px] text-gray-400 mt-0.5">{b.unlocked ? 'Unlocked' : 'Locked'}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DNA metrics */}
          {dna && Object.keys(dna).length > 0 && (
            <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-indigo-400" />
                <span>EduDNA Core Metrics</span>
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(dna).map(([k, v]: [string, any]) => (
                  <div key={k} className="p-3 rounded-lg bg-surfaceLight/40 border border-gray-800 text-center">
                    <p className="text-lg font-extrabold text-indigo-300">{v}</p>
                    <p className="text-[10px] text-gray-400 capitalize">{k.replace('_', ' ')}</p>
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
