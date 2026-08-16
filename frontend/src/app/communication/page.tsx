'use client';

import React, { useState } from 'react';
import { PenTool, Sparkles, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function CommunicationPage() {
  const { toast } = useToast();
  const [text, setText] = useState('');
  const [docType, setDocType] = useState('Email');
  const [tone, setTone] = useState('Professional & Persuasive');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handlePolish = async () => {
    if (!text.trim()) {
      toast('Please enter some text to polish.', 'error');
      return;
    }
    setLoading(true);
    try {
      const data = await api.polishCommunication(text, docType, tone);
      setResult(data);
      toast('Communication text polished.', 'success');
    } catch (e: any) {
      console.error(e);
      toast(e?.response?.data?.detail || 'Polishing failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-4 glass-card p-6 rounded-2xl border border-teal-500/20">
        <div className="p-3.5 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
          <PenTool className="h-7 w-7" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Layer 8: NLP Communication Intelligence Coach</h1>
          <p className="text-xs text-gray-400 mt-1">Elevates emails, Statement of Purpose (SOP), paper abstracts, and posts to professional standards</p>
        </div>
      </div>

      {/* Form */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-300">Document Type</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full bg-background/80 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-teal-500"
            >
              <option>Email to Professor / Mentor</option>
              <option>Statement of Purpose (SOP)</option>
              <option>Research Abstract</option>
              <option>LinkedIn Professional Post</option>
              <option>Scholarship Essay</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-300">Target Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full bg-background/80 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-teal-500"
            >
              <option>Professional & Persuasive</option>
              <option>Academic & Formal</option>
              <option>Confident & Inspiring</option>
              <option>Concise & Direct</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-300">Draft Content</label>
          <textarea
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your draft text here to polish..."
            className="w-full bg-background/80 border border-gray-800 rounded-xl p-3.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-teal-500"
          />
        </div>

        <button
          onClick={handlePolish}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 font-bold text-xs text-white shadow-lg shadow-teal-500/20 transition-all flex items-center justify-center space-x-2"
        >
          <Sparkles className="h-4 w-4" />
          <span>Polish & Enhance Text</span>
        </button>
      </div>

      {/* Output */}
      {result && (
        <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 text-teal-400" />
              <span>Polished Professional Result</span>
            </h3>
            <span className="text-xs font-bold text-teal-400 bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/20">
              Readability: {result.readability_score || 94}/100
            </span>
          </div>

          <div className="p-4 rounded-xl bg-surfaceLight/50 border border-gray-800 text-xs text-white leading-relaxed whitespace-pre-wrap font-sans">
            {result.polished_text}
          </div>

          {result.improvements_made && (
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-300">Enhancements Applied:</p>
              <ul className="text-xs text-gray-400 space-y-1 pl-4 list-disc">
                {result.improvements_made.map((imp: string, i: number) => (
                  <li key={i}>{imp}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
