'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  BrainCircuit, 
  GraduationCap, 
  BookOpenCheck, 
  Briefcase, 
  Heart, 
  MessageSquare, 
  Microscope, 
  PenTool, 
  Users, 
  Building2, 
  Sparkles,
  ShoppingBag,
  UserCircle2
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Overview Dashboard', icon: LayoutDashboard },
  { href: '/digital-twin', label: 'L1: AI Digital Twin', icon: BrainCircuit },
  { href: '/academic', label: 'L2: Academic Intelligence', icon: GraduationCap },
  { href: '/learning', label: 'L3: Learning Intelligence', icon: BookOpenCheck },
  { href: '/career', label: 'L4: Career Intelligence', icon: Briefcase },
  { href: '/wellness', label: 'L5: Wellness Companion', icon: Heart },
  { href: '/tutor', label: 'L6: Memory AI Tutor', icon: MessageSquare },
  { href: '/research', label: 'L7: Research Intelligence', icon: Microscope },
  { href: '/communication', label: 'L8: Communication Coach', icon: PenTool },
  { href: '/collaboration', label: 'L9: Team Formation', icon: Users },
  { href: '/campus', label: 'L10: Campus Intelligence', icon: Building2 },
  { href: '/gamification', label: 'Quests & Skill Tree', icon: Sparkles },
  { href: '/store', label: 'Redeem Store', icon: ShoppingBag },
  { href: '/profile', label: 'My Profile', icon: UserCircle2 },
];

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <aside className="w-64 glass-card border-r border-gray-800/60 bg-background/50 flex flex-col justify-between p-4 min-h-[calc(100vh-65px)]">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
          AI Architecture Layers
        </div>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-md shadow-indigo-500/10 font-semibold'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-surfaceLight/40'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-indigo-400' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-gray-800/80">
        <div className="p-3 rounded-xl bg-gradient-to-r from-indigo-900/30 to-purple-900/30 border border-indigo-500/20">
          <div className="flex items-center space-x-2 text-indigo-300 font-semibold text-xs mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>EduGems Rewards</span>
          </div>
          <p className="text-[11px] text-gray-400 leading-tight">
            Complete daily quests across NLP layers to earn 💎 EduGems and level up.
          </p>
        </div>
      </div>
    </aside>
  );
};
