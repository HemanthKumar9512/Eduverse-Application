'use client';

import React from 'react';
import Link from 'next/link';
import { Gem, Flame, Trophy, Cpu, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export const Navbar = () => {
  const { user, logout } = useAuth();

  const initials = user?.full_name
    ? user.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'EV';

  return (
    <header className="sticky top-0 z-40 w-full glass-card border-b border-gray-800/60 bg-background/80 backdrop-blur-md px-6 py-3.5">
      <div className="flex items-center justify-between">

        {/* Brand Header */}
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-emerald-400 p-0.5 shadow-lg shadow-indigo-500/20 flex items-center justify-center group-hover:scale-105 transition-transform">
            <div className="h-full w-full bg-background/90 rounded-[10px] flex items-center justify-center">
              <Cpu className="h-5 w-5 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-indigo-400">
                EduVerse <span className="text-emerald-400 font-extrabold">AI</span>
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-ping" />
                Real-Time Engine
              </span>
            </div>
            <p className="text-xs text-gray-400">Multi-Agent Student Operating System</p>
          </div>
        </Link>

        {/* Live Currency & Stats Bar */}
        {user && (
          <div className="hidden md:flex items-center space-x-5">
            <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 shadow-sm">
              <Gem className="h-4 w-4 text-blue-400" />
              <div className="text-xs">
                <span className="font-bold text-sm text-blue-200">{(user.edugems ?? 0).toLocaleString()}</span>
                <span className="ml-1 text-[10px] uppercase font-bold text-blue-400">EduGems</span>
              </div>
            </div>

            <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300">
              <Trophy className="h-4 w-4 text-purple-400" />
              <div className="text-xs">
                <span className="font-bold text-sm text-purple-200">Lvl {user.level ?? 1}</span>
                <span className="ml-1.5 text-[11px] text-purple-400">{(user.xp ?? 0).toLocaleString()} XP</span>
              </div>
            </div>

            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Flame className="h-4 w-4 text-amber-500 fill-amber-500" />
              <span className="font-bold text-sm">{user.streak_days ?? 0}d Streak</span>
            </div>
          </div>
        )}

        {/* User Profile & Auth Controls */}
        <div className="flex items-center space-x-3">
          {user ? (
            <>
              <div className="flex items-center space-x-2.5 pl-3 border-l border-gray-800">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-emerald-500 flex items-center justify-center font-bold text-white text-xs shadow-md">
                  {initials}
                </div>
                <div className="hidden lg:block text-left">
                  <p className="text-xs font-bold text-gray-200 leading-tight">{user.full_name}</p>
                  <p className="text-[10px] text-indigo-400 leading-tight font-medium">{user.rank_title || user.department}</p>
                </div>
              </div>

              <button
                onClick={logout}
                title="Sign Out"
                className="p-2 rounded-xl bg-surfaceLight/50 text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 border border-gray-800 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <Link href="/login" className="px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white">
                Sign In
              </Link>
              <Link href="/signup" className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
                Sign Up
              </Link>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
