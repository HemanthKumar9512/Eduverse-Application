'use client';

import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, Sparkles, X, Bot, Send } from 'lucide-react';
import { api } from '@/lib/api';

export const VoiceAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('Hi! I am your EduVerse Voice Assistant. Ask me anything about your courses, research, or career goals.');
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = true;
        rec.lang = 'en-US';

        rec.onresult = (event: any) => {
          const text = Array.from(event.results)
            .map((result: any) => result[0].transcript)
            .join('');
          setTranscript(text);
        };

        rec.onend = () => {
          setIsListening(false);
        };

        setRecognition(rec);
      }
    }
  }, []);

  const toggleListening = () => {
    if (!recognition) {
      setResponse('Speech recognition is not supported in this browser environment. You can type your query directly.');
      return;
    }
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      recognition.start();
      setIsListening(true);
    }
  };

  const handleSend = async (queryText: string) => {
    if (!queryText || !queryText.trim()) return;
    const textToSend = queryText;
    setTranscript('');
    setResponse('Processing with EduVerse AI Agent...');

    try {
      const res = await api.tutorChat(textToSend);
      const answer = res.answer || 'Query processed successfully.';
      setResponse(answer);
      speakText(answer);
    } catch (e: any) {
      setResponse(e?.response?.data?.detail || 'I could not connect to the AI agent right now. Please try again in a moment.');
    }
  };

  const speakText = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.slice(0, 300));
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-500 p-0.5 shadow-xl shadow-indigo-500/30 hover:scale-105 transition-transform flex items-center justify-center glow-purple"
        >
          <div className="h-full w-full bg-background rounded-full flex items-center justify-center">
            <Bot className="h-7 w-7 text-indigo-400 animate-pulse" />
          </div>
        </button>
      ) : (
        <div className="w-96 glass-card rounded-2xl border border-indigo-500/30 p-5 shadow-2xl bg-background/95 backdrop-blur-xl">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
            <div className="flex items-center space-x-2.5">
              <div className="h-8 w-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Voice & RAG Assistant</h3>
                <p className="text-[10px] text-emerald-400">Layer 11: Real-Time Audio Agent</p>
              </div>
            </div>
            <button
              onClick={() => {
                if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
                setIsOpen(false);
              }}
              className="text-gray-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Response Box */}
          <div className="p-3.5 rounded-xl bg-surfaceLight/50 border border-gray-800 text-xs text-gray-200 min-h-[90px] max-h-48 overflow-y-auto mb-4 leading-relaxed">
            {response}
          </div>

          {/* Transcript input */}
          <div className="relative mb-3">
            <input
              type="text"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={isListening ? 'Listening...' : 'Type or speak query...'}
              onKeyDown={(e) => e.key === 'Enter' && handleSend(transcript)}
              className="w-full bg-background/80 border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 pr-10"
            />
            <button
              onClick={() => handleSend(transcript)}
              className="absolute right-2 top-2 p-1.5 text-indigo-400 hover:text-white"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>

          {/* Voice Controls */}
          <div className="flex items-center justify-between pt-1">
            <button
              onClick={toggleListening}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                isListening
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                  : 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/30'
              }`}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span>{isListening ? 'Stop Listening' : 'Speak Query'}</span>
            </button>

            {isSpeaking && (
              <div className="flex items-center space-x-1 text-xs text-emerald-400 font-medium">
                <Volume2 className="h-4 w-4 animate-bounce" />
                <span>Speaking...</span>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
};
