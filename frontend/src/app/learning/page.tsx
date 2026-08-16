'use client';

import React, { useState } from 'react';
import { BookOpenCheck, Play, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function LearningPage() {
  const { toast } = useToast();
  const [style, setStyle] = useState('Hands-on / Visual');
  const [skill, setSkill] = useState('Deep Learning & Transformers');
  const [pathway, setPathway] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleGeneratePathway = async () => {
    setLoading(true);
    try {
      const data = await api.getLearningPathway(style, skill);
      setPathway(data);
    } catch (e: any) {
      console.error(e);
      toast(e?.response?.data?.detail || 'Pathway generation failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-4 glass-card p-6 rounded-2xl border border-blue-500/20">
        <div className="p-3.5 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
          <BookOpenCheck className="h-7 w-7" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Layer 3: NLP Learning Intelligence</h1>
          <p className="text-xs text-gray-400 mt-1">Adapts teaching format dynamically based on cognitive learning style</p>
        </div>
      </div>

      {/* Selector */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-300">Detected Learning Style</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full bg-background/80 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option>Hands-on / Visual</option>
              <option>Code-First / Sandbox</option>
              <option>Reading & Research Paper</option>
              <option>Socratic Discussion</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-300">Target Skill Branch</label>
            <input
              type="text"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              className="w-full bg-background/80 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <button
          onClick={handleGeneratePathway}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 font-bold text-xs text-white shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center space-x-2"
        >
          <Sparkles className="h-4 w-4" />
          <span>Generate Adaptive Learning Pathway</span>
        </button>
      </div>

      {/* Pathway Display */}
      {pathway && (
        <div className="space-y-6">
          <div className="glass-card p-5 rounded-2xl border border-gray-800 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white">Recommended Format</h3>
              <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 text-xs font-semibold">
                {pathway.recommended_format}
              </span>
            </div>

            <div className="space-y-3">
              {pathway.modules?.map((mod: any, i: number) => (
                <div key={i} className="p-4 rounded-xl bg-surfaceLight/40 border border-gray-800 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                      {mod.status === 'Ready' ? <Play className="h-4 w-4 fill-blue-400" /> : <Lock className="h-4 w-4 text-gray-500" />}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{mod.title}</h4>
                      <p className="text-[11px] text-gray-400">{mod.type} • {mod.duration}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded font-bold ${mod.status === 'Ready' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-800 text-gray-400'}`}>
                    {mod.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
