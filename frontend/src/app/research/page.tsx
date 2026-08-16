'use client';

import React, { useState } from 'react';
import { Microscope, FileText, Sparkles, Lightbulb, Compass, Award } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function ResearchPage() {
  const { toast } = useToast();
  const [title, setTitle] = useState('Autonomous Multi-Agent Learning Systems');
  const [text, setText] = useState('');
  const [res, setRes] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!title.trim() || !text.trim()) {
      toast('Please provide both a paper title and text.', 'error');
      return;
    }
    setLoading(true);
    try {
      const data = await api.analyzePaper(title, text);
      setRes(data);
    } catch (e: any) {
      console.error(e);
      toast(e?.response?.data?.detail || 'Paper analysis failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-4 glass-card p-6 rounded-2xl border border-cyan-500/20">
        <div className="p-3.5 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
          <Microscope className="h-7 w-7" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Layer 7: NLP Research Intelligence</h1>
          <p className="text-xs text-gray-400 mt-1">Paper summarization, research gap identification, novelty rating & venue predictor</p>
        </div>
      </div>

      {/* Input */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-300">Paper Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-background/80 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-300">Paper Abstract or Text</label>
          <textarea
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste paper abstract, introduction, or methodology section..."
            className="w-full bg-background/80 border border-gray-800 rounded-xl p-3.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 font-bold text-xs text-white shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center space-x-2"
        >
          <Sparkles className="h-4 w-4" />
          <span>Analyze Research Paper</span>
        </button>
      </div>

      {/* Results */}
      {res && (
        <div className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card p-4 rounded-xl border border-gray-800 text-center">
              <p className="text-xs text-gray-400">Novelty Score</p>
              <p className="text-3xl font-extrabold text-cyan-400 mt-1">{res.novelty_score}/10</p>
              <span className="text-[10px] text-gray-400">Algorithmic Innovation</span>
            </div>

            <div className="glass-card p-4 rounded-xl border border-gray-800 text-center md:col-span-2">
              <p className="text-xs text-gray-400">Publication Potential & Target Venues</p>
              <p className="text-sm font-bold text-emerald-400 mt-2">{res.publication_potential}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card p-5 rounded-2xl border border-gray-800 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Lightbulb className="h-4 w-4 text-amber-400" />
                <span>Identified Research Gaps</span>
              </h3>
              <ul className="space-y-2 text-xs text-gray-300">
                {res.identified_gaps?.map((gap: string, i: number) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{gap}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-gray-800 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Compass className="h-4 w-4 text-cyan-400" />
                <span>Suggested Future Directions</span>
              </h3>
              <ul className="space-y-2 text-xs text-gray-300">
                {res.suggested_future_work?.map((fw: string, i: number) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="text-cyan-400 font-bold">•</span>
                    <span>{fw}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
