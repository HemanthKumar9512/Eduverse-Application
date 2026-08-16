'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Cpu, Mail, Lock, User, GraduationCap, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('Computer Science & AI');
  const [year, setYear] = useState(3);
  const [learningStyle, setLearningStyle] = useState('Hands-on / Visual');
  const [careerGoal, setCareerGoal] = useState('AI Research Scientist & ML Engineer');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        email,
        password,
        full_name: fullName,
        department,
        year: Number(year),
        learning_style: learningStyle,
        career_goal: careerGoal
      });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed. Email may already be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-lg glass-card rounded-3xl p-8 border border-emerald-500/30 shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-emerald-500 via-indigo-600 to-purple-600 p-0.5 mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <div className="h-full w-full bg-background rounded-[14px] flex items-center justify-center">
              <GraduationCap className="h-6 w-6 text-emerald-400" />
            </div>
          </div>
          <h1 className="text-2xl font-extrabold text-white">Join EduVerse <span className="text-emerald-400">AI</span> Platform</h1>
          <p className="text-xs text-gray-400">Create your real-time student account & launch your AI Digital Twin</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Marcus Chen"
                  className="w-full bg-background/80 border border-gray-800 rounded-xl px-3.5 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 pl-10"
                />
                <User className="h-4 w-4 text-gray-500 absolute left-3 top-3.5" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-300">University Email</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="marcus@eduverse.edu"
                  className="w-full bg-background/80 border border-gray-800 rounded-xl px-3.5 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 pl-10"
                />
                <Mail className="h-4 w-4 text-gray-500 absolute left-3 top-3.5" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-background/80 border border-gray-800 rounded-xl px-3.5 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 pl-10"
                />
                <Lock className="h-4 w-4 text-gray-500 absolute left-3 top-3.5" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Department / Major</label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Computer Science & AI"
                className="w-full bg-background/80 border border-gray-800 rounded-xl px-3.5 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Cognitive Learning Style</label>
              <select
                value={learningStyle}
                onChange={(e) => setLearningStyle(e.target.value)}
                className="w-full bg-background/80 border border-gray-800 rounded-xl px-3.5 py-3 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option>Hands-on / Visual</option>
                <option>Code-First / Sandbox</option>
                <option>Reading & Research Paper</option>
                <option>Socratic Discussion</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Academic Year</label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full bg-background/80 border border-gray-800 rounded-xl px-3.5 py-3 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value={1}>Year 1 (Freshman)</option>
                <option value={2}>Year 2 (Sophomore)</option>
                <option value={3}>Year 3 (Junior)</option>
                <option value={4}>Year 4 (Senior)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Primary Career Goal / Target Role</label>
            <input
              type="text"
              required
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              placeholder="e.g. Autonomous AI Engineer & Startup Founder"
              className="w-full bg-background/80 border border-gray-800 rounded-xl px-3.5 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white text-xs font-extrabold shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center space-x-2 mt-2"
          >
            {loading ? (
              <span>Creating Student Digital Twin...</span>
            ) : (
              <>
                <span>Complete Registration & Launch Platform</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 text-center text-xs text-gray-400">
          Already registered?{' '}
          <Link href="/login" className="text-indigo-400 font-bold hover:underline">
            Sign In Here
          </Link>
        </div>

      </div>
    </div>
  );
}
