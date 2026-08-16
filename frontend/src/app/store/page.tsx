'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingBag, Gem, CheckCircle2, RefreshCw, Tag } from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export default function StorePage() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();

  const [items, setItems] = useState<any[]>([]);
  const [balance, setBalance] = useState(user?.edugems ?? 0);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState<string | null>(null);

  const loadStore = async () => {
    try {
      const data = await api.getStoreItems();
      setItems(data.items || []);
      setBalance(data.balance ?? user?.edugems ?? 0);
    } catch (e: any) {
      toast(e?.response?.data?.detail || 'Failed to load the store.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStore();
  }, []);

  const handleRedeem = async (item: any) => {
    setRedeeming(item.id);
    try {
      const res = await api.redeemStoreItem(item.id);
      setBalance(res.balance);
      await refreshUser();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.7 },
        colors: ['#10b981', '#34d399', '#6366f1', '#f59e0b'],
      });
      toast(res.message || 'Item redeemed!', 'success');
    } catch (e: any) {
      toast(e?.response?.data?.detail || 'Redemption failed.', 'error');
    } finally {
      setRedeeming(null);
    }
  };

  const categories = ['All', ...Array.from(new Set(items.map((i) => i.category)))];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between glass-card p-6 rounded-2xl border border-emerald-500/20">
        <div className="flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">EduGems Redeem Store</h1>
            <p className="text-xs text-gray-400 mt-1">Earn 💎 by completing quests and AI activities, then redeem exclusive rewards</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400 uppercase font-semibold">Your Balance</p>
          <p className="text-3xl font-extrabold text-emerald-400 flex items-center space-x-2">
            <Gem className="h-6 w-6 text-emerald-400" />
            <span>{(balance ?? 0).toLocaleString()}</span>
          </p>
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              if (cat === 'All') {
                loadStore();
              } else {
                loadStore().then(() => setItems((prev) => prev.filter((i) => i.category === cat)));
              }
            }}
            className="px-3 py-1.5 rounded-full bg-surfaceLight/60 border border-gray-700 text-[11px] text-gray-300 hover:border-emerald-500 hover:text-white transition-colors"
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="glass-card p-10 rounded-2xl border border-gray-800 text-center text-xs text-gray-400">
          Loading the store...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 stagger">
          {items.map((item) => {
            const affordable = (balance ?? 0) >= item.cost;
            return (
              <div key={item.id} className="glass-card glass-card-hover rounded-2xl p-5 border border-gray-800 space-y-3 flex flex-col">
                <div className="flex items-start justify-between">
                  <div className="text-4xl">{item.icon}</div>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[10px] font-bold">
                    {item.category}
                  </span>
                </div>

                <div className="space-y-1 flex-1">
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{item.description}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-800">
                  <span className="flex items-center space-x-1 text-sm font-extrabold text-emerald-400">
                    <Gem className="h-4 w-4" />
                    <span>{item.cost.toLocaleString()}</span>
                  </span>
                  <button
                    onClick={() => handleRedeem(item)}
                    disabled={redeeming === item.id || !affordable}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      affordable
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-surfaceLight/40 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {redeeming === item.id ? (
                      <span className="flex items-center space-x-1">
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        <span>Redeeming...</span>
                      </span>
                    ) : affordable ? (
                      <span className="flex items-center space-x-1">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Redeem</span>
                      </span>
                    ) : (
                      <span className="flex items-center space-x-1">
                        <Tag className="h-3.5 w-3.5" />
                        <span>Need {item.cost - (balance ?? 0)} more</span>
                      </span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* How to earn */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
          <Gem className="h-4 w-4 text-emerald-400" />
          <span>How to Earn More EduGems</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-surfaceLight/40 border border-gray-800">
            <p className="font-bold text-white">Complete Daily Quests</p>
            <p className="text-gray-400 mt-0.5">+80 to +200 💎 per quest</p>
          </div>
          <div className="p-3 rounded-xl bg-surfaceLight/40 border border-gray-800">
            <p className="font-bold text-white">Evaluate Assignments</p>
            <p className="text-gray-400 mt-0.5">+50 💎 per AI evaluation</p>
          </div>
          <div className="p-3 rounded-xl bg-surfaceLight/40 border border-gray-800">
            <p className="font-bold text-white">Analyze Resumes</p>
            <p className="text-gray-400 mt-0.5">+150 💎 for career analysis</p>
          </div>
          <div className="p-3 rounded-xl bg-surfaceLight/40 border border-gray-800">
            <p className="font-bold text-white">Chat with the AI Tutor</p>
            <p className="text-gray-400 mt-0.5">+20 💎 per learning session</p>
          </div>
        </div>
      </div>

    </div>
  );
}
