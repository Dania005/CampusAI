import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  GraduationCap, 
  MessageSquare, 
  BookOpen, 
  ShieldCheck, 
  LogOut, 
  User, 
  Sparkles,
  Zap
} from 'lucide-react';

export const Navbar = ({ activeTab, setActiveTab }) => {
  const { user, isAdmin, logout } = useAuth();

  return (
    <nav className="glass-nav sticky top-0 z-40 px-4 sm:px-8 py-3.5 flex items-center justify-between transition-all">
      {/* Brand Logo */}
      <div 
        onClick={() => setActiveTab('chat')} 
        className="flex items-center gap-3 cursor-pointer group select-none"
      >
        <div className="relative">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-105 group-hover:shadow-indigo-500/50 transition-all duration-300">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#070a12] rounded-full"></span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-black text-xl tracking-tight text-white font-display">
              Campus<span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">AI</span>
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              RAG Engine
            </span>
          </div>
          <p className="text-[11px] text-slate-400 hidden sm:block font-medium">
            Official College Knowledge Assistant
          </p>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-2xl border border-white/10 shadow-inner">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
            activeTab === 'chat'
              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/40 border border-indigo-400/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Assistant</span>
        </button>

        <button
          onClick={() => setActiveTab('knowledge')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
            activeTab === 'knowledge'
              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/40 border border-indigo-400/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span className="hidden sm:inline">Knowledge Hub</span>
          <span className="sm:hidden">Docs</span>
        </button>

        {isAdmin && (
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
              activeTab === 'admin'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/40 border border-purple-400/30'
                : 'text-slate-400 hover:text-purple-300 hover:bg-purple-500/10'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            <span className="hidden sm:inline">Admin Portal</span>
            <span className="sm:hidden">Admin</span>
          </button>
        )}
      </div>

      {/* User Info & Actions */}
      <div className="flex items-center gap-3">
        {user ? (
          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col text-right">
              <span className="text-xs font-bold text-slate-200">{user.name}</span>
              <span className={`text-[10px] font-mono font-semibold uppercase tracking-wider ${
                user.role === 'ADMIN' ? 'text-purple-400' : 'text-cyan-400'
              }`}>
                {user.role === 'ADMIN' ? 'Administrator' : 'Student'}
              </span>
            </div>
            
            <button
              onClick={logout}
              title="Sign Out"
              className="p-2.5 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-white/10 hover:border-rose-500/30 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setActiveTab('login')}
            className="btn-primary py-2 px-4 text-xs sm:text-sm"
          >
            <User className="w-4 h-4" />
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
};
