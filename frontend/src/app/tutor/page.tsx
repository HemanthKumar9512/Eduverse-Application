'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Bot, User, Sparkles, Zap } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function TutorPage() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const query = (text ?? input).trim();
    if (!query || streaming) return;
    setInput('');
    setMessages((prev) => [
      ...prev,
      { role: 'user', content: query },
      { role: 'assistant', content: '', streaming: true, followups: null },
    ]);
    setStreaming(true);

    try {
      await api.streamTutor(query, {
        onToken: (tok) => {
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (last?.role === 'assistant') {
              last.content += tok;
            }
            return next;
          });
        },
        onDone: (meta) => {
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (last?.role === 'assistant') {
              last.streaming = false;
              last.followups = meta?.followups || null;
            }
            return next;
          });
        },
        onError: (err) => {
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (last?.role === 'assistant') {
              last.streaming = false;
              last.content = last.content || 'Sorry, I ran into a connection issue. Please try again.';
            }
            return next;
          });
          toast(err?.message || 'Tutor connection failed', 'error');
        },
      });
    } catch (e: any) {
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last?.role === 'assistant') {
          last.streaming = false;
          last.content = 'Sorry, I ran into a connection issue. Please try again.';
        }
        return next;
      });
      toast(e?.message || 'Tutor connection failed', 'error');
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between glass-card p-6 rounded-2xl border border-amber-500/20">
        <div className="flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <MessageSquare className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Layer 6: Memory AI Tutor</h1>
            <p className="text-xs text-gray-400 mt-1">Real-time streaming answers with persistent conversation memory</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
          <Zap className="h-3.5 w-3.5" />
          <span>{streaming ? 'Streaming…' : 'Live Engine Ready'}</span>
        </div>
      </div>

      {/* Chat Area */}
      <div className="glass-card rounded-2xl border border-gray-800 flex flex-col h-[540px]">

        {/* Messages */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                <Bot className="h-8 w-8 text-amber-400" />
              </div>
              <p className="text-sm text-gray-300 max-w-md">
                Hi! I'm your personal AI tutor with memory. Ask me anything about your courses,
                projects, or study topics.
              </p>
              <div className="flex flex-wrap gap-2 justify-center pt-2">
                {['Explain backpropagation in simple terms', 'What is the difference between RAG and fine-tuning?', 'Help me plan a study schedule for finals'].map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSend(s)}
                    className="px-3 py-1.5 rounded-full bg-surfaceLight/60 border border-gray-700 text-[11px] text-indigo-300 hover:border-indigo-500 hover:text-white transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex items-start space-x-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="h-8 w-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4 text-amber-400" />
                </div>
              )}

              <div className={`p-4 rounded-2xl max-w-xl text-xs leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-surfaceLight/60 text-gray-200 border border-gray-800 rounded-tl-none'
              }`}>
                {msg.content}

                {msg.streaming && (
                  <span className="inline-flex items-center space-x-1 ml-1">
                    <span className="typing-dot w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span className="typing-dot w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span className="typing-dot w-1.5 h-1.5 rounded-full bg-amber-400" />
                  </span>
                )}

                {msg.followups && msg.followups.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-700/50 space-y-1">
                    <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center space-x-1">
                      <Sparkles className="h-3 w-3" />
                      <span>Suggested Follow-ups:</span>
                    </p>
                    {msg.followups.map((f: string, fIdx: number) => (
                      <button
                        key={fIdx}
                        onClick={() => handleSend(f)}
                        className="block text-left text-[11px] text-indigo-300 hover:underline py-0.5"
                      >
                        • {f}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="h-8 w-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
                  <User className="h-4 w-4 text-indigo-300" />
                </div>
              )}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-gray-800 bg-background/50 flex space-x-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI Memory Tutor anything..."
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={streaming}
            className="flex-1 bg-surfaceLight/50 border border-gray-700 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
          />
          <button
            onClick={() => handleSend()}
            disabled={streaming || !input.trim()}
            className="px-5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-bold transition-all flex items-center space-x-1 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>

      </div>

    </div>
  );
}
