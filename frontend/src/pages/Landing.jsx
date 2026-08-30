import React from 'react';
import { 
  GraduationCap, 
  Sparkles, 
  ShieldCheck, 
  BookOpen, 
  ArrowRight, 
  CheckCircle, 
  Database, 
  FileText, 
  Search, 
  Layers,
  Zap,
  Users,
  Compass,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Landing = ({ onGetStarted, onSwitchToAuth }) => {
  const { quickLoginAs } = useAuth();

  const handleDemoStudent = async () => {
    try {
      await quickLoginAs('STUDENT');
      onGetStarted();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDemoAdmin = async () => {
    try {
      await quickLoginAs('ADMIN');
      onGetStarted();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-[calc(100vh-70px)] flex flex-col justify-between relative overflow-hidden bg-[#070a12]">
      {/* Ambient background glows */}
      <div className="ambient-glow-1"></div>
      <div className="ambient-glow-2"></div>
      <div className="ambient-glow-3"></div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 relative z-10">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-indigo-500/30 text-indigo-300 text-xs font-bold uppercase tracking-wider shadow-lg shadow-indigo-500/10">
            <Sparkles className="w-4 h-4 text-indigo-400 animate-spin-slow" />
            <span>AI-Powered Official College Intelligence</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.1] font-display">
            Instant Answers From Official{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">
              College Records
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-sans leading-relaxed">
            Stop searching through dense PDFs, circulars, and notices. Ask in natural language and receive grounded answers with <strong className="text-white font-semibold">exact page citations</strong> and zero hallucinations.
          </p>

          {/* Quick Access CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onSwitchToAuth('login')}
              className="btn-primary py-3.5 px-8 text-sm sm:text-base cursor-pointer"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={handleDemoStudent}
              className="btn-secondary py-3.5 px-6 text-sm sm:text-base border-cyan-500/30 hover:border-cyan-500/60 text-cyan-300 bg-cyan-950/30 hover:bg-cyan-950/50 shadow-lg shadow-cyan-950/30 cursor-pointer"
            >
              <GraduationCap className="w-5 h-5 text-cyan-400" />
              <span>1-Click Demo Student</span>
            </button>

            <button
              onClick={handleDemoAdmin}
              className="btn-secondary py-3.5 px-6 text-sm sm:text-base border-purple-500/30 hover:border-purple-500/60 text-purple-300 bg-purple-950/30 hover:bg-purple-950/50 shadow-lg shadow-purple-950/30 cursor-pointer"
            >
              <ShieldCheck className="w-5 h-5 text-purple-400" />
              <span>1-Click Demo Admin</span>
            </button>
          </div>
        </div>

        {/* Live Interactive Sample Preview Card */}
        <div className="mt-14 max-w-3xl mx-auto glass-panel p-6 rounded-3xl border border-white/10 shadow-2xl relative">
          <div className="flex items-center justify-between pb-4 border-b border-white/10 text-xs">
            <div className="flex items-center gap-2 text-slate-300 font-semibold font-display">
              <Compass className="w-4 h-4 text-indigo-400" />
              <span>Example RAG Grounded Query</span>
            </div>
            <span className="badge badge-source text-[10px]">Verified Source</span>
          </div>

          <div className="mt-4 space-y-3">
            <div className="p-3.5 rounded-2xl bg-indigo-600/15 border border-indigo-500/30 text-xs text-indigo-200">
              <span className="font-semibold text-slate-400 block mb-1">Student Question:</span>
              "What are the eligibility criteria and minimum aggregate marks for B.Tech CSE?"
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 text-xs text-slate-200 leading-relaxed space-y-2">
              <span className="font-semibold text-emerald-400 text-[11px] block">CampusAI Assistant:</span>
              <p>
                Candidates applying for B.Tech in Computer Science & Engineering (CSE) must have completed 10+2 / Higher Secondary Examination with a minimum of <strong className="text-white">60% aggregate marks</strong> in Physics, Chemistry, and Mathematics (PCM). A relaxation of 5% is granted to SC/ST/OBC applicants.
              </p>
              <div className="pt-2 flex items-center gap-2">
                <span className="badge badge-source text-[10px] py-1">
                  📄 Admission Guidelines 2026 (Page 1)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          <div className="glass-panel p-6 rounded-2xl border-white/10 hover:border-indigo-500/40 transition-all hover:scale-[1.02] shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600/20 to-blue-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 mb-4 shadow-md">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white font-display mb-2">
              Semantic RAG Retrieval
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Chunks official PDFs, stores them in ChromaDB vector embeddings, and performs top-K cosine similarity search for precise semantic matching.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border-white/10 hover:border-emerald-500/40 transition-all hover:scale-[1.02] shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600/20 to-teal-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-4 shadow-md">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white font-display mb-2">
              Verifiable Source Cards
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Every answer displays official source badges with exact document titles, page numbers, and direct context quotes for complete transparency.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border-white/10 hover:border-purple-500/40 transition-all hover:scale-[1.02] shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600/20 to-pink-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400 mb-4 shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white font-display mb-2">
              Zero Hallucinations
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Strict guardrails ensure the assistant never invents deadlines or fees. If information isn't in official records, students are politely guided to the administration.
            </p>
          </div>
        </div>

        {/* Live Stats Ribbon */}
        <div className="mt-16 glass-panel p-6 rounded-2xl border-white/10 flex flex-wrap items-center justify-around gap-6 text-center">
          <div>
            <div className="text-2xl sm:text-3xl font-black text-white font-display">5+</div>
            <div className="text-xs text-slate-400 mt-0.5">Official Guideline Books</div>
          </div>
          <div className="hidden sm:block w-px h-10 bg-white/10"></div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-indigo-400 font-display">100%</div>
            <div className="text-xs text-slate-400 mt-0.5">RAG Grounded Citations</div>
          </div>
          <div className="hidden sm:block w-px h-10 bg-white/10"></div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-display">&lt; 1s</div>
            <div className="text-xs text-slate-400 mt-0.5">Vector Search Response</div>
          </div>
          <div className="hidden sm:block w-px h-10 bg-white/10"></div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-purple-400 font-display">ChromaDB</div>
            <div className="text-xs text-slate-400 mt-0.5">Persistent Vector Store</div>
          </div>
        </div>
      </div>
    </div>
  );
};
