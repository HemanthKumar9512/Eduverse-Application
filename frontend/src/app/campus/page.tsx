'use client';

import React, { useState } from 'react';
import { Building2, Search, Sparkles, FileText, CheckCircle, Upload } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function CampusPage() {
  const { toast } = useToast();
  const [query, setQuery] = useState('When is the last date for semester registration and hackathon submission?');
  const [res, setRes] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Document Ingestion State
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('Academic Circular');
  const [docContent, setDocContent] = useState('');
  const [uploading, setUploading] = useState(false);

  // PDF Upload State
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfTitle, setPdfTitle] = useState('');
  const [pdfUploading, setPdfUploading] = useState(false);

  const handleQuery = async () => {
    if (!query.trim()) {
      toast('Please enter a question for the campus AI.', 'error');
      return;
    }
    setLoading(true);
    try {
      const data = await api.queryCampus(query);
      setRes(data);
    } catch (e: any) {
      console.error(e);
      toast(e?.response?.data?.detail || 'Campus query failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleIngestDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docContent.trim()) {
      toast('Please fill in both title and document text content.', 'error');
      return;
    }
    setUploading(true);
    try {
      const res = await api.uploadCampusDocument(docTitle, docCategory, docContent);
      toast(res.message || 'Document indexed into the RAG vector store!', 'success');
      setDocTitle('');
      setDocContent('');
    } catch (err: any) {
      toast(err?.response?.data?.detail || 'Failed to index document.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handlePdfUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile) {
      toast('Please select a PDF file to upload.', 'error');
      return;
    }
    if (!pdfTitle.trim()) {
      toast('Please provide a title for the PDF document.', 'error');
      return;
    }
    setPdfUploading(true);
    try {
      const res = await api.uploadCampusPDF(pdfFile, pdfTitle.trim(), docCategory);
      toast(res.message || 'PDF parsed and indexed into the RAG vector store!', 'success');
      setPdfFile(null);
      setPdfTitle('');
    } catch (err: any) {
      toast(err?.response?.data?.detail || 'PDF upload failed. Please try again.', 'error');
    } finally {
      setPdfUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-4 glass-card p-6 rounded-2xl border border-pink-500/20">
        <div className="p-3.5 rounded-2xl bg-pink-500/10 text-pink-400 border border-pink-500/20">
          <Building2 className="h-7 w-7" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Layer 10: NLP Campus Intelligence RAG Engine</h1>
          <p className="text-xs text-gray-400 mt-1">Retrieval-Augmented Generation (RAG) over real user-uploaded circulars, syllabi & campus documents</p>
        </div>
      </div>

      {/* RAG Query Bar */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
        <h3 className="text-xs font-bold text-gray-300 flex items-center space-x-2">
          <Search className="h-4 w-4 text-pink-400" />
          <span>Ask University Knowledge AI</span>
        </h3>
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask campus AI: e.g. When is the exam registration deadline or placement drive schedule?"
            onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
            className="w-full bg-background/80 border border-gray-800 rounded-xl px-4 py-3.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 pr-12"
          />
          <button
            onClick={handleQuery}
            disabled={loading}
            className="absolute right-2 top-2 p-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Query Result View */}
      {res && (
        <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-pink-400" />
              <span>Grounded RAG Answer</span>
            </h3>
            <span className="text-xs text-gray-400">{res.verification}</span>
          </div>

          <div className="p-4 rounded-xl bg-surfaceLight/50 border border-gray-800 text-xs text-gray-200 leading-relaxed whitespace-pre-wrap">
            {res.answer}
          </div>

          {res.sources && (
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-300">Retrieved Context Sources:</p>
              <div className="flex flex-wrap gap-2">
                {res.sources.map((src: string, i: number) => (
                  <span key={i} className="px-2.5 py-1 rounded bg-pink-500/10 text-pink-300 border border-pink-500/20 text-xs font-medium">
                    {src}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Live Campus Document Ingestion Section */}
      <div className="glass-card p-6 rounded-2xl border border-pink-500/20 space-y-4">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Upload className="h-4 w-4 text-pink-400" />
            <span>Upload & Vectorize Real Campus Document</span>
          </h3>
          <span className="text-xs text-emerald-400 font-semibold">Real-Time Ingestion</span>
        </div>

        {/* PDF Upload */}
        <form onSubmit={handlePdfUpload} className="space-y-4 text-xs p-4 rounded-xl bg-surfaceLight/30 border border-pink-500/20">
          <p className="text-[11px] font-bold text-pink-300 uppercase tracking-wider">Option A: Upload PDF Document</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Document Title</label>
              <input
                type="text"
                value={pdfTitle}
                onChange={(e) => setPdfTitle(e.target.value)}
                placeholder="e.g. Academic Calendar 2026"
                className="w-full bg-background/80 border border-gray-800 rounded-xl p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-pink-500"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Choose PDF File</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                className="w-full bg-background/80 border border-gray-800 rounded-xl p-2.5 text-xs text-gray-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-pink-600 file:text-white file:text-xs file:font-bold"
              />
            </div>
          </div>
          {pdfFile && (
            <p className="text-[11px] text-gray-400 flex items-center space-x-1">
              <FileText className="h-3.5 w-3.5 text-pink-400" />
              <span>{pdfFile.name} ({(pdfFile.size / 1024).toFixed(0)} KB) — text will be extracted and embedded</span>
            </p>
          )}
          <button
            type="submit"
            disabled={pdfUploading}
            className="w-full py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 font-bold text-xs text-white transition-all disabled:opacity-50"
          >
            {pdfUploading ? 'Parsing PDF & Embedding into RAG Store...' : 'Parse PDF & Index into RAG Database'}
          </button>
        </form>

        <div className="flex items-center justify-center">
          <div className="h-px w-full bg-gray-800" />
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-3">Or paste text below</span>
          <div className="h-px w-full bg-gray-800" />
        </div>

        <form onSubmit={handleIngestDocument} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Document Title</label>
              <input
                type="text"
                required
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g. End Semester Exam Timetable 2026"
                className="w-full bg-background/80 border border-gray-800 rounded-xl p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-pink-500"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Category</label>
              <select
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value)}
                className="w-full bg-background/80 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500"
              >
                <option>Academic Circular</option>
                <option>Exam Notice</option>
                <option>Hackathon Announcement</option>
                <option>Placement Notice</option>
                <option>Syllabus & Lecture Notes</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Document Content / Text</label>
            <textarea
              rows={4}
              required
              value={docContent}
              onChange={(e) => setDocContent(e.target.value)}
              placeholder="Paste official circular text, lecture notes, or syllabus content to vectorize into campus RAG memory..."
              className="w-full bg-background/80 border border-gray-800 rounded-xl p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-pink-500"
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 font-bold text-xs text-white shadow-lg shadow-pink-500/20 transition-all flex items-center justify-center space-x-2"
          >
            {uploading ? (
              <span>Chunking & Embedding into RAG Store...</span>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Index Document into Campus RAG Database</span>
              </>
            )}
          </button>
        </form>
      </div>

    </div>
  );
}
