'use client';

import React, { useState } from 'react';
import { GraduationCap, FileText, CheckCircle, AlertTriangle, Network, HelpCircle, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function AcademicPage() {
  const { toast } = useToast();
  const [text, setText] = useState('');
  const [subject, setSubject] = useState('Computer Science');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleEvaluate = async () => {
    if (!text.trim()) {
      toast('Please enter assignment text for evaluation.', 'error');
      return;
    }
    setLoading(true);
    try {
      const data = await api.evaluateAssignment(text, subject);
      setResult(data);
      toast('Assignment evaluated by the NLP engine.', 'success');
    } catch (e: any) {
      console.error(e);
      toast(e?.response?.data?.detail || 'Evaluation failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-4 glass-card p-6 rounded-2xl border border-emerald-500/20">
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <GraduationCap className="h-7 w-7" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Layer 2: NLP Academic Intelligence</h1>
          <p className="text-xs text-gray-400 mt-1">Real-time assignment grading, vector plagiarism check, auto-mindmap & interactive quiz generation</p>
        </div>
      </div>

      {/* Input Section */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 space-y-2">
            <label className="text-xs font-semibold text-gray-300">Assignment Content (Paste or Upload Text)</label>
            <textarea
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your assignment submission, lab code, or essay content here..."
              className="w-full bg-background/80 border border-gray-800 rounded-xl p-3.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="w-full md:w-64 space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-300">Subject Area</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-background/80 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option>Computer Science</option>
                <option>Artificial Intelligence</option>
                <option>Data Structures</option>
                <option>Software Engineering</option>
              </select>
            </div>

            <button
              onClick={handleEvaluate}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 font-bold text-xs text-white shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2"
            >
              {loading ? (
                <span>Running Vector NLP Analysis...</span>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Evaluate Assignment</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Results View */}
      {result && (
        <div className="space-y-6">
          
          {/* Top Score Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="glass-card p-4 rounded-xl border border-gray-800 text-center">
              <p className="text-xs text-gray-400">Plagiarism Score</p>
              <p className={`text-2xl font-extrabold mt-1 ${result.plagiarism_percent > 20 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {result.plagiarism_percent}%
              </p>
              <span className="text-[10px] text-gray-400">Vector Cosine Similarity</span>
            </div>

            <div className="glass-card p-4 rounded-xl border border-gray-800 text-center">
              <p className="text-xs text-gray-400">Overall Quality</p>
              <p className="text-2xl font-extrabold text-indigo-400 mt-1">{result.quality_score}/100</p>
              <span className="text-[10px] text-gray-400">Structure & Depth</span>
            </div>

            <div className="glass-card p-4 rounded-xl border border-gray-800 text-center">
              <p className="text-xs text-gray-400">Grammar & Syntax</p>
              <p className="text-2xl font-extrabold text-blue-400 mt-1">{result.grammar_score}/100</p>
              <span className="text-[10px] text-gray-400">Professional Tone</span>
            </div>

            <div className="glass-card p-4 rounded-xl border border-gray-800 text-center">
              <p className="text-xs text-gray-400">Technical Rigor</p>
              <p className="text-2xl font-extrabold text-purple-400 mt-1">{result.technical_depth}/100</p>
              <span className="text-[10px] text-gray-400">Domain Accuracy</span>
            </div>
          </div>

          {/* Feedback & Strengths */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card p-5 rounded-2xl border border-gray-800 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-emerald-400" />
                <span>Key Strengths Identified</span>
              </h3>
              <ul className="space-y-2 text-xs text-gray-300">
                {result.strengths?.map((s: string, idx: number) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-gray-800 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                <span>Areas for Improvement</span>
              </h3>
              <ul className="space-y-2 text-xs text-gray-300">
                {result.improvements?.map((imp: string, idx: number) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Auto-Generated Mind Map */}
          {result.mindmap && (
            <div className="glass-card p-5 rounded-2xl border border-gray-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Network className="h-4 w-4 text-indigo-400" />
                <span>Auto-Generated Mind Map Structure</span>
              </h3>

              <div className="p-4 rounded-xl bg-surfaceLight/30 border border-gray-800 space-y-3">
                <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  Root Topic: {result.mindmap.topic}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {result.mindmap.branches?.map((b: any, i: number) => (
                    <div key={i} className="p-3 rounded-lg bg-background/80 border border-gray-800 space-y-1">
                      <p className="text-xs font-bold text-white">{b.name}</p>
                      <ul className="text-[11px] text-gray-400 space-y-0.5 pl-2 border-l border-indigo-500/30">
                        {b.children?.map((child: string, j: number) => (
                          <li key={j}>{child}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Generated Quiz */}
          {result.quiz && (
            <div className="glass-card p-5 rounded-2xl border border-gray-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <HelpCircle className="h-4 w-4 text-purple-400" />
                <span>Interactive Knowledge Check Quiz</span>
              </h3>

              <div className="space-y-4">
                {result.quiz.map((q: any, i: number) => (
                  <div key={i} className="p-4 rounded-xl bg-surfaceLight/30 border border-gray-800 space-y-2">
                    <p className="text-xs font-bold text-gray-200">{i + 1}. {q.question}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      {q.options?.map((opt: string, optIdx: number) => (
                        <div 
                          key={optIdx} 
                          className={`p-2 rounded-lg border text-xs ${
                            optIdx === q.correct 
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-semibold' 
                              : 'bg-background/60 border-gray-800 text-gray-400'
                          }`}
                        >
                          {opt}
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] text-gray-400 italic mt-1">Explanation: {q.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
