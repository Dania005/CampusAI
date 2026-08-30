import React, { useState, useEffect } from 'react';
import { X, Layers, FileText, Hash, Bookmark } from 'lucide-react';
import { docAPI } from '../services/api';

export const ChunkInspector = ({ documentId, onClose }) => {
  const [docDetail, setDocDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchChunk, setSearchChunk] = useState('');

  useEffect(() => {
    if (!documentId) return;
    const fetchDoc = async () => {
      try {
        setLoading(true);
        const res = await docAPI.get(documentId);
        setDocDetail(res.data);
      } catch (err) {
        console.error("Failed to load chunks:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoc();
  }, [documentId]);

  const filteredChunks = docDetail?.chunks?.filter(c => 
    c.content.toLowerCase().includes(searchChunk.toLowerCase())
  ) || [];

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-4xl max-h-[85vh] flex flex-col border border-indigo-500/30 shadow-2xl animate-fade-in overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-white/10 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
              <Layers className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-['Outfit'] flex items-center gap-2">
                {docDetail?.title || "Document Chunks Inspector"}
                <span className="badge badge-category text-[10px]">
                  {docDetail?.category || "General"}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                {docDetail?.chunk_count || 0} Vector Chunks • {docDetail?.page_count || 1} Pages • {docDetail?.filename}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="p-4 border-b border-white/5 bg-slate-950/40">
          <input
            type="text"
            placeholder="Filter chunk text..."
            value={searchChunk}
            onChange={(e) => setSearchChunk(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Chunks List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {loading ? (
            <div className="py-16 text-center text-slate-400">
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
              <p className="text-xs">Loading chunk embeddings...</p>
            </div>
          ) : filteredChunks.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              No matching chunks found.
            </div>
          ) : (
            filteredChunks.map((chunk, idx) => (
              <div
                key={chunk.id}
                className="bg-slate-900/80 border border-white/10 rounded-xl p-4 text-xs font-mono transition-all hover:border-indigo-500/40"
              >
                <div className="flex items-center justify-between mb-2 text-slate-400 pb-2 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="badge badge-source text-[10px]">
                      Page {chunk.page_number}
                    </span>
                    <span className="text-slate-400 flex items-center gap-1">
                      <Hash className="w-3 h-3 text-indigo-400" />
                      Chunk #{chunk.chunk_index}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    ID: {chunk.id.slice(0, 8)}...
                  </span>
                </div>
                <p className="text-slate-200 font-sans leading-relaxed whitespace-pre-wrap">
                  {chunk.content}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-slate-900/60 flex items-center justify-between text-xs text-slate-400">
          <span>Vector embedding database: Active & Synchronized</span>
          <button onClick={onClose} className="btn-secondary py-1.5 px-4 text-xs">
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
