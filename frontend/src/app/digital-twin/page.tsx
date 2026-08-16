'use client';

import React, { useState, useEffect } from 'react';
import { BrainCircuit, Sparkles, TrendingUp, Award, Clock, Cpu, Share2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function DigitalTwinPage() {
  const { toast } = useToast();
  const [twin, setTwin] = useState<any>(null);
  const [kg, setKg] = useState<any>(null);

  useEffect(() => {
    api.getDigitalTwin().then(setTwin).catch(() => toast('Failed to load your Digital Twin.', 'error'));
    api.getKnowledgeGraph().then(setKg).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between glass-card p-6 rounded-2xl border border-indigo-500/20">
        <div className="flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <BrainCircuit className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Layer 1: AI Student Digital Twin</h1>
            <p className="text-xs text-gray-400 mt-1">Continuous semantic profile, EduDNA vector fingerprint & growth timeline</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs text-gray-400 uppercase font-semibold">Growth Index</span>
          <p className="text-3xl font-extrabold text-indigo-400">{twin?.growth_index ?? '—'}</p>
        </div>
      </div>

      {/* Grid: Profile info + Skills */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Student Info & DNA */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center space-x-2">
            <Cpu className="h-5 w-5 text-indigo-400" />
            <span>EduDNA Core Identity</span>
          </h2>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-2 border-b border-gray-800">
              <span className="text-gray-400">Student ID:</span>
              <span className="font-mono text-indigo-300 font-bold">{twin?.student_id ?? '—'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-800">
              <span className="text-gray-400">Name:</span>
              <span className="text-white font-semibold">{twin?.name ?? '—'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-800">
              <span className="text-gray-400">Learning Style:</span>
              <span className="text-emerald-400 font-semibold">{twin?.learning_style ?? '—'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-800">
              <span className="text-gray-400">Rank Title:</span>
              <span className="text-purple-400 font-semibold">{twin?.rank_title ?? '—'}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Skill Proficiency */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center space-x-2">
            <Award className="h-5 w-5 text-emerald-400" />
            <span>Verified Technical Skill Vector</span>
          </h2>

          <div className="space-y-3">
            {twin?.skills && Object.entries(twin.skills).map(([skill, val]: [string, any]) => (
              <div key={skill} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-gray-200">{skill}</span>
                  <span className="text-indigo-400">{val}%</span>
                </div>
                <div className="h-2 w-full bg-surfaceLight rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* AI Skill Evolution Timeline */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center space-x-2">
          <Clock className="h-5 w-5 text-amber-400" />
          <span>AI Skill Evolution Timeline & Career Projection</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {twin?.evolution_timeline?.map((item: any, idx: number) => (
            <div key={idx} className="p-4 rounded-xl bg-surfaceLight/40 border border-gray-800 space-y-2">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-indigo-400 uppercase tracking-wider">{item.timeline}</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Readiness {item.readiness}</span>
              </div>
              <h3 className="text-sm font-bold text-white">{item.expected_skill}</h3>
              <p className="text-xs text-gray-400">Targeted growth node based on current assignment velocity and learning style.</p>
            </div>
          ))}
        </div>
      </div>

      {/* Knowledge Graph */}
      {kg && (
        <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Share2 className="h-4 w-4 text-emerald-400" />
            <span>AI Knowledge Graph</span>
          </h3>
          {kg.nodes && kg.nodes.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {kg.nodes.map((n: any, i: number) => (
                <div key={i} className="flex items-center space-x-1">
                  <span className="px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-xs font-semibold text-indigo-200">
                    {n.label || n.id || String(n)}
                  </span>
                  {i < kg.nodes.length - 1 && <span className="text-gray-600">→</span>}
                </div>
              ))}
            </div>
          )}
          {kg.edges && kg.edges.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-gray-800">
              {kg.edges.map((r: any, i: number) => (
                <div key={i} className="p-3 rounded-lg bg-surfaceLight/30 border border-gray-800 text-xs text-gray-300">
                  <span className="font-semibold text-white">{r.source}</span>
                  <span className="text-gray-500"> —{r.relation}→ </span>
                  <span className="font-semibold text-indigo-300">{r.target}</span>
                </div>
              ))}
            </div>
          )}
          {(!kg.nodes || kg.nodes.length === 0) && (!kg.edges || kg.edges.length === 0) && (
            <p className="text-xs text-gray-500">Complete more activities to expand your knowledge graph.</p>
          )}
        </div>
      )}

    </div>
  );
}
