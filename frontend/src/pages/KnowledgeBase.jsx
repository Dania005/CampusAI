import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Search, 
  FileText, 
  Layers, 
  Calendar, 
  CheckCircle,
  ExternalLink,
  Filter,
  Tag,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { docAPI } from '../services/api';
import { ChunkInspector } from '../components/ChunkInspector';

const CATEGORIES = ["All", "Admissions", "Academics", "Hostel", "Exams", "Scholarships", "General"];

export const KnowledgeBase = ({ onAskQuestion }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [inspectDocId, setInspectDocId] = useState(null);

  useEffect(() => {
    fetchDocs();
  }, [selectedCategory, search]);

  const fetchDocs = async () => {
    try {
      setLoading(true);
      const cat = selectedCategory === "All" ? null : selectedCategory;
      const res = await docAPI.list(cat, search || null);
      setDocuments(res.data);
    } catch (e) {
      console.error("Failed to load documents:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
      {/* Ambient background glow */}
      <div className="ambient-glow-1"></div>
      <div className="ambient-glow-2"></div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
              College Knowledge Hub
            </h1>
            <span className="badge badge-source text-xs">Official Repository</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 mt-2">
            Browse official rules, handbooks, academic calendars, and guidelines indexed into the RAG vector store.
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="glass-panel p-5 mb-8 space-y-4 rounded-3xl border border-white/10 shadow-xl">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search documents by title or topic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 shadow-inner"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40 border border-indigo-400/40'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-transparent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Grid */}
      {loading ? (
        <div className="py-24 text-center text-slate-400">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
          </div>
          <p className="text-xs font-mono text-indigo-400">Loading indexed college documents...</p>
        </div>
      ) : documents.length === 0 ? (
        <div className="glass-panel p-16 text-center text-slate-400 rounded-3xl">
          <BookOpen className="w-14 h-14 mx-auto mb-4 opacity-30 text-indigo-400" />
          <h3 className="text-lg font-bold text-slate-200 font-display">
            No Documents Found
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search query or category filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="glass-panel p-6 rounded-3xl flex flex-col justify-between hover:border-indigo-500/40 hover:shadow-glow-indigo transition-all duration-300 group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3.5">
                  <span className="badge badge-category text-[10px]">
                    {doc.category || "General"}
                  </span>
                  <span className="badge badge-source text-[10px]">
                    {doc.chunk_count} Chunks
                  </span>
                </div>

                <h3 className="font-bold text-white text-base sm:text-lg mb-2 group-hover:text-indigo-300 transition-colors font-display">
                  {doc.title}
                </h3>

                <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mb-4">
                  <FileText className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                  <span className="truncate">{doc.filename}</span>
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-3.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Pages: <strong className="text-slate-200">{doc.page_count}</strong></span>
                  <span>Indexed: <strong className="text-slate-200">{new Date(doc.created_at).toLocaleDateString()}</strong></span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setInspectDocId(doc.id)}
                    className="btn-secondary w-full justify-center py-2 text-xs"
                  >
                    <Layers className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Inspect Chunks</span>
                  </button>

                  <button
                    onClick={() => onAskQuestion && onAskQuestion(`Tell me about ${doc.title}`)}
                    className="btn-primary py-2 px-3.5 text-xs flex-shrink-0"
                    title="Ask AI about this document"
                  >
                    Ask AI
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chunk Inspector Modal */}
      {inspectDocId && (
        <ChunkInspector
          documentId={inspectDocId}
          onClose={() => setInspectDocId(null)}
        />
      )}
    </div>
  );
};
