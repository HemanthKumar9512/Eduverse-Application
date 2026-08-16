'use client';

import React, { useState } from 'react';
import { Briefcase, FileUp, Sparkles, Building, DollarSign, MapPin, AlertCircle, Globe } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function CareerPage() {
  const { toast } = useToast();
  const [resumeText, setResumeText] = useState('');
  const [location, setLocation] = useState('London, UK');
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!resumeText.trim()) {
      toast('Please paste your resume or CV text first.', 'error');
      return;
    }
    setLoading(true);
    try {
      const data = await api.analyzeResume(resumeText, location);
      setAnalysis(data);
    } catch (e: any) {
      console.error(e);
      toast(e?.response?.data?.detail || 'Resume analysis failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-4 glass-card p-6 rounded-2xl border border-purple-500/20">
        <div className="p-3.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
          <Briefcase className="h-7 w-7" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Layer 4: NLP Career Intelligence (Global Live Jobs)</h1>
          <p className="text-xs text-gray-400 mt-1">Parses resume CVs and matches active live job vacancies in London, UK, USA, EU, Asia, and Remote</p>
        </div>
      </div>

      {/* Inputs */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-300 flex items-center space-x-1.5">
              <MapPin className="h-3.5 w-3.5 text-purple-400" />
              <span>Target Job Location / City</span>
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-background/80 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500 font-semibold"
            >
              <option value="London, UK">London, United Kingdom (UK)</option>
              <option value="New York, USA">New York, USA</option>
              <option value="San Francisco, USA">San Francisco, USA</option>
              <option value="Berlin, Germany">Berlin, Germany (EU)</option>
              <option value="Bangalore, India">Bangalore, India</option>
              <option value="Global Remote">Global Remote / Anywhere</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-300 flex items-center space-x-1.5">
              <Globe className="h-3.5 w-3.5 text-emerald-400" />
              <span>Live Job Search Scope</span>
            </label>
            <div className="p-2.5 rounded-xl bg-surfaceLight/40 border border-gray-800 text-xs text-emerald-400 font-medium flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Fetching Real Live APIs for {location}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-300">Paste Resume Text or CV Details</label>
          <textarea
            rows={5}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your CV text, technical skills, certifications, and work experience..."
            className="w-full bg-background/80 border border-gray-800 rounded-xl p-3.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-500 hover:from-purple-500 hover:to-emerald-400 font-bold text-xs text-white shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center space-x-2"
        >
          {loading ? (
            <span>Fetching Live Real-World Vacancies in {location}...</span>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Search Live Global Jobs & Analyze CV</span>
            </>
          )}
        </button>
      </div>

      {/* Results */}
      {analysis && (
        <div className="space-y-6">
          
          {/* Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card p-4 rounded-xl border border-gray-800 text-center">
              <p className="text-xs text-gray-400">Target Market</p>
              <p className="text-lg font-extrabold text-purple-300 mt-1">{analysis.location_searched || location}</p>
              <span className="text-[10px] text-gray-400">Live Location Index</span>
            </div>

            <div className="glass-card p-4 rounded-xl border border-gray-800 text-center">
              <p className="text-xs text-gray-400">Placement Readiness</p>
              <p className="text-3xl font-extrabold text-emerald-400 mt-1">{analysis.overall_placement_readiness}</p>
              <span className="text-[10px] text-gray-400">Skill Vector Verified</span>
            </div>

            <div className="glass-card p-4 rounded-xl border border-gray-800 text-center">
              <p className="text-xs text-gray-400">Extracted Skills Vector</p>
              <div className="flex flex-wrap gap-1 mt-2 justify-center">
                {analysis.extracted_skills?.map((s: string, i: number) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20 text-[11px] font-semibold">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Job Matches */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Building className="h-5 w-5 text-indigo-400" />
                <span>Live Active Job Vacancies in {analysis.location_searched || location}</span>
              </h3>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                Real-Time API Results
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analysis.matched_jobs?.map((job: any, i: number) => (
                <div key={i} className="glass-card p-5 rounded-2xl border border-gray-800 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-white">{job.title}</h4>
                      <p className="text-xs text-gray-400">{job.company}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                      {job.match_percentage}% Match
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-300">
                    <span className="flex items-center space-x-1">
                      <MapPin className="h-3.5 w-3.5 text-purple-400" />
                      <span>{job.location || location}</span>
                    </span>
                    <span className="flex items-center space-x-1 text-emerald-400 font-bold">
                      <DollarSign className="h-3.5 w-3.5" />
                      <span>{job.salary_range}</span>
                    </span>
                  </div>

                  {job.missing_skills && job.missing_skills.length > 0 && (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 space-y-1">
                      <p className="font-semibold flex items-center space-x-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        <span>Recommended Missing Skills to Unlock:</span>
                      </p>
                      <p className="text-[11px] text-amber-200">{job.missing_skills.join(', ')}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
