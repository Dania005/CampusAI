import React, { useState } from 'react';
import { 
  X, 
  UploadCloud, 
  FileCheck, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { docAPI } from '../services/api';

const CATEGORIES = ["Admissions", "Academics", "Hostel", "Exams", "Scholarships", "Placements", "General"];

export const UploadModal = ({ isOpen, onClose, onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [loading, setLoading] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [error, setError] = useState('');
  const [successInfo, setSuccessInfo] = useState(null);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      if (!title) {
        setTitle(selected.name.replace(/\.[^/.]+$/, "").replace(/_/g, " "));
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      setFile(selected);
      if (!title) {
        setTitle(selected.name.replace(/\.[^/.]+$/, "").replace(/_/g, " "));
      }
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a valid PDF, TXT, or MD document.");
      return;
    }

    setLoading(true);
    setError('');
    setProcessingStep(1); // Uploading & Extracting Text

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('category', category);

    try {
      setProcessingStep(2); // Chunking & Generating Embeddings
      const res = await docAPI.upload(formData);
      setProcessingStep(3); // Vector Store Synchronization
      setSuccessInfo(res.data);
      if (onUploadSuccess) {
        onUploadSuccess(res.data);
      }
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.response?.data?.detail || "Failed to process and index document.");
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setFile(null);
    setTitle('');
    setCategory('General');
    setError('');
    setSuccessInfo(null);
    setProcessingStep(0);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-lg border border-indigo-500/30 shadow-2xl animate-fade-in overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center">
              <UploadCloud className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold text-white font-['Outfit'] text-base">
                Upload College Document
              </h3>
              <p className="text-xs text-slate-400">
                Index PDF or text into the RAG knowledge base
              </p>
            </div>
          </div>
          <button
            onClick={resetAndClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {successInfo ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-bold text-lg text-white font-['Outfit']">
                  Processing Complete!
                </h4>
                <p className="text-xs text-slate-300 mt-1 max-w-xs mx-auto">
                  {successInfo.message}
                </p>
              </div>
              <div className="p-3 bg-slate-900/80 rounded-xl border border-white/10 text-xs text-left space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Document Title:</span>
                  <span className="font-medium text-slate-200">{successInfo.document.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Category:</span>
                  <span className="text-indigo-300">{successInfo.document.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Indexed Chunks:</span>
                  <span className="text-emerald-400 font-mono font-semibold">{successInfo.chunks_created}</span>
                </div>
              </div>
              <button
                onClick={resetAndClose}
                className="btn-primary w-full justify-center text-sm mt-4"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleUpload} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Drag and Drop Zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                  file
                    ? 'border-emerald-500/50 bg-emerald-500/5'
                    : 'border-white/15 hover:border-indigo-500/50 hover:bg-slate-900/50'
                }`}
                onClick={() => document.getElementById('file-upload-input').click()}
              >
                <input
                  id="file-upload-input"
                  type="file"
                  accept=".pdf,.txt,.md"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {file ? (
                  <div className="flex flex-col items-center">
                    <FileCheck className="w-10 h-10 text-emerald-400 mb-2" />
                    <p className="font-medium text-sm text-slate-200 font-['Outfit']">{file.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {(file.size / 1024).toFixed(1)} KB • Click or drop to change
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <UploadCloud className="w-10 h-10 text-indigo-400 mb-2" />
                    <p className="font-medium text-sm text-slate-200">
                      Drag & Drop or <span className="text-indigo-400 underline">Browse File</span>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Supports PDF documents, TXT, and Markdown files
                    </p>
                  </div>
                )}
              </div>

              {/* Document Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1 font-['Outfit']">
                  Document Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Admission Guidelines 2026"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1 font-['Outfit']">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Live Processing Pipeline Steps Tracker */}
              {loading && (
                <div className="p-3 bg-slate-900/90 rounded-xl border border-indigo-500/30 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-indigo-300 font-semibold">
                    <span className="typing-dot"></span>
                    <span>Processing Document in RAG Pipeline...</span>
                  </div>
                  <div className="space-y-1 text-[11px] text-slate-400">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${processingStep >= 1 ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                      <span>1. Extracting text & page markers</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${processingStep >= 2 ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                      <span>2. Splitting into recursive chunks & overlap</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${processingStep >= 3 ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                      <span>3. Generating vector embeddings & storing in ChromaDB</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetAndClose}
                  disabled={loading}
                  className="btn-secondary py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !file}
                  className="btn-primary py-2 text-xs"
                >
                  {loading ? 'Processing...' : 'Upload & Process'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
