'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Cpu, Mail, Lock, ArrowRight, Sparkles, ShieldCheck, Zap, BrainCircuit, Bot, Gauge, Network } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const fillTestCredentials = () => {
    setEmail('alex.johnson@eduverse.edu');
    setPassword('password123');
  };

  const FEATURES = [
    { icon: BrainCircuit, label: '10 Autonomous AI Agents', color: 'text-indigo-400' },
    { icon: Zap, label: 'Real-Time Streaming Tutor', color: 'text-amber-400' },
    { icon: Gauge, label: 'EduDNA Growth Tracking', color: 'text-emerald-400' },
    { icon: Network, label: 'Persistent RAG Memory', color: 'text-pink-400' },
  ];

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 relative">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden border border-indigo-500/25 shadow-2xl shadow-indigo-500/10 glass-card">

        {/* Branding Panel */}
        <div className="relative hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-indigo-950/80 via-purple-950/60 to-background border-r border-gray-800/60">
          <div className="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-indigo-600/20 blur-3xl" />
          <div className="absolute bottom-10 right-0 h-52 w-52 rounded-full bg-emerald-500/10 blur-3xl" />

          <div className="relative space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-emerald-400 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <div className="h-full w-full bg-background rounded-[14px] flex items-center justify-center">
                <Cpu className="h-6 w-6 text-indigo-400 animate-pulse" />
              </div>
            </div>
            <h2 className="font-display text-3xl font-bold text-white leading-tight">
              EduVerse <span className="text-gradient">AI</span>
            </h2>
            <p className="text-xs text-gray-400 leading-relaxed">
              The World's First Real-Time NLP-Powered Student Growth Operating System.
            </p>
          </div>

          <div className="relative space-y-4">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.label} className="flex items-center space-x-3 text-xs">
                  <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                    <Icon className={`h-4 w-4 ${f.color}`} />
                  </div>
                  <span className="text-gray-300 font-medium">{f.label}</span>
                </div>
              );
            })}
            <div className="flex items-center space-x-2 pt-2 text-[11px] text-gray-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Enterprise-grade JWT authentication & bcrypt encryption</span>
            </div>
          </div>
        </div>

        {/* Form Panel */}
        <div className="p-8 lg:p-10 space-y-6">
          <div className="space-y-1 lg:hidden text-center">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-emerald-400 p-0.5 mx-auto flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <div className="h-full w-full bg-background rounded-[13px] flex items-center justify-center">
                <Cpu className="h-5 w-5 text-indigo-400 animate-pulse" />
              </div>
            </div>
            <h1 className="text-2xl font-extrabold text-white">EduVerse <span className="text-emerald-400">AI</span></h1>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white">Welcome back</h1>
            <p className="text-xs text-gray-400">Sign in to access your Student Digital Twin &amp; Real-Time AI Agents</p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">University Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex.johnson@eduverse.edu"
                  className="w-full bg-background/80 border border-gray-800 rounded-xl px-3.5 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 pl-10 transition-colors"
                />
                <Mail className="h-4 w-4 text-gray-500 absolute left-3 top-3.5" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-background/80 border border-gray-800 rounded-xl px-3.5 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 pl-10 transition-colors"
                />
                <Lock className="h-4 w-4 text-gray-500 absolute left-3 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-500 hover:from-indigo-500 hover:to-emerald-400 text-white text-xs font-extrabold shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center space-x-2 hover:shadow-indigo-500/40"
            >
              {loading ? (
                <span className="flex items-center space-x-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating JWT Token...</span>
                </span>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-3 border-t border-gray-800 space-y-3 text-center">
            <button
              onClick={fillTestCredentials}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center justify-center space-x-1 mx-auto"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Fill Demo Credentials (Alex Johnson)</span>
            </button>

            <p className="text-xs text-gray-400">
              Don't have an account yet?{' '}
              <Link href="/signup" className="text-emerald-400 font-bold hover:underline">
                Create New Account
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
