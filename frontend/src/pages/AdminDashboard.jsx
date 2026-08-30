import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  UploadCloud, 
  FileText, 
  Layers, 
  Users, 
  MessageSquare, 
  Trash2, 
  RefreshCw, 
  Plus, 
  Sparkles, 
  Database,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { adminAPI, docAPI } from '../services/api';
import { StatsCard } from '../components/StatsCard';
import { UploadModal } from '../components/UploadModal';
import { ChunkInspector } from '../components/ChunkInspector';

export const AdminDashboard = () => {
  const [statsData, setStatsData] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [inspectDocId, setInspectDocId] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsRes, docsRes] = await Promise.all([
        adminAPI.getStats(),
        docAPI.list()
      ]);
      setStatsData(statsRes.data);
      setDocuments(docsRes.data);
    } catch (err) {
      console.error("Failed to load admin stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleDelete = async (docId, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"? This will remove all its chunks and vector embeddings.`)) {
      return;
    }
    try {
      await docAPI.delete(docId);
      showToast(`Document "${title}" deleted successfully.`);
      loadData();
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete document.");
    }
  };

  const handleSeed = async () => {
    try {
      setSeeding(true);
      const res = await adminAPI.seedSampleDocs();
      showToast(res.data.message || "Sample college knowledge base seeded successfully!");
      loadData();
    } catch (err) {
      console.error("Seed error:", err);
      alert("Failed to seed sample documents.");
    } finally {
      setSeeding(false);
    }
  };

  const stats = statsData?.stats;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 glass-panel p-4 border border-emerald-500/40 bg-slate-900/95 text-emerald-300 text-xs font-semibold flex items-center gap-2.5 shadow-2xl animate-fade-in rounded-2xl">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400 shadow-lg shadow-purple-600/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
              Administrator Control Center
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 mt-2">
            Manage knowledge base documents, vector chunks, system analytics, and AI pipelines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="btn-secondary text-xs py-2.5 px-4 border-purple-500/30 text-purple-300 hover:bg-purple-950/40 cursor-pointer"
            title="Seed sample college documents into knowledge base"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>{seeding ? 'Seeding...' : 'Seed Sample Guidelines'}</span>
          </button>

          <button
            onClick={() => setIsUploadOpen(true)}
            className="btn-primary text-xs py-2.5 px-4 shadow-purple-600/30 bg-gradient-to-r from-purple-600 to-indigo-600 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Document</span>
          </button>

          <button
            onClick={loadData}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Refresh statistics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Analytics Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard
          title="Indexed Documents"
          value={stats?.total_documents ?? 0}
          icon={FileText}
          description="Official College Notices & Handbooks"
          gradient="from-indigo-500/20 to-blue-500/20"
          color="text-indigo-400"
        />

        <StatsCard
          title="Vector Chunks"
          value={stats?.total_chunks ?? 0}
          icon={Layers}
          description="Indexed in ChromaDB Knowledge Base"
          gradient="from-purple-500/20 to-pink-500/20"
          color="text-purple-400"
        />

        <StatsCard
          title="Student Queries"
          value={stats?.total_messages ?? 0}
          icon={MessageSquare}
          description={`${stats?.total_conversations ?? 0} Active Conversations`}
          gradient="from-emerald-500/20 to-teal-500/20"
          color="text-emerald-400"
        />

        <StatsCard
          title="Registered Users"
          value={stats?.total_users ?? 0}
          icon={Users}
          description={`${stats?.total_students ?? 0} Students, ${(stats?.total_users ?? 0) - (stats?.total_students ?? 0)} Admins`}
          gradient="from-cyan-500/20 to-blue-500/20"
          color="text-cyan-400"
        />
      </div>

      {/* System Status Banner */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs border-indigo-500/20 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-300 font-medium">
            Vector Store Status: <strong className="text-emerald-400 font-mono">{stats?.vector_store_status || "Active & Healthy"}</strong>
          </span>
        </div>
        <div className="text-slate-400">
          AI Engine Provider: <strong className="text-indigo-300 uppercase font-mono">{stats?.ai_provider || "mock/local"}</strong>
        </div>
      </div>

      {/* Documents Management Table */}
      <div className="glass-panel rounded-3xl overflow-hidden border-white/10 shadow-2xl">
        <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-white font-display text-base sm:text-lg">
              Official Document Knowledge Base
            </h3>
          </div>
          <span className="badge badge-category text-xs">
            {documents.length} Total Documents
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-400 text-xs">
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
            </div>
            <span>Loading documents...</span>
          </div>
        ) : documents.length === 0 ? (
          <div className="p-16 text-center text-slate-400 space-y-4">
            <FileText className="w-14 h-14 mx-auto text-slate-600" />
            <p className="text-base font-bold text-slate-200 font-display">No documents in knowledge base</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Upload college guideline PDFs or click "Seed Sample Guidelines" to get started instantly.
            </p>
            <button
              onClick={handleSeed}
              className="btn-primary py-2.5 px-5 text-xs cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Seed Sample Guidelines
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-display border-b border-white/5 text-[11px]">
                <tr>
                  <th className="py-4 px-6">Document Title</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Pages</th>
                  <th className="py-4 px-6">Vector Chunks</th>
                  <th className="py-4 px-6">Date Uploaded</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-white font-display text-sm">{doc.title}</div>
                      <div className="text-[11px] text-slate-400 font-mono truncate max-w-xs">{doc.filename}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="badge badge-category text-[10px]">{doc.category || "General"}</span>
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-300">{doc.page_count}</td>
                    <td className="py-4 px-6">
                      <span className="font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">{doc.chunk_count}</span>
                    </td>
                    <td className="py-4 px-6 text-slate-400 text-[11px]">
                      {new Date(doc.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setInspectDocId(doc.id)}
                          className="btn-secondary py-1.5 px-3 text-xs"
                          title="Inspect vector chunks"
                        >
                          <Layers className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Inspect</span>
                        </button>

                        <button
                          onClick={() => handleDelete(doc.id, doc.title)}
                          className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 hover:border-rose-500/40 transition-colors cursor-pointer"
                          title="Delete document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={() => {
          setIsUploadOpen(false);
          loadData();
          showToast("Document uploaded and indexed successfully!");
        }}
      />

      {/* Chunk Inspector */}
      {inspectDocId && (
        <ChunkInspector
          documentId={inspectDocId}
          onClose={() => setInspectDocId(null)}
        />
      )}
    </div>
  );
};
