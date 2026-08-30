import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Landing } from './pages/Landing';
import { ChatPage } from './pages/ChatPage';
import { KnowledgeBase } from './pages/KnowledgeBase';
import { AdminDashboard } from './pages/AdminDashboard';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';

const MainApp = () => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('chat');

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090d16] flex items-center justify-center text-slate-300">
        <div className="flex flex-col items-center gap-3">
          <div className="flex gap-1.5">
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
          </div>
          <span className="text-xs font-mono text-indigo-400">Loading CampusAI Platform...</span>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    // If not authenticated and on auth tabs
    if (activeTab === 'login') {
      return (
        <Login 
          onSwitchToSignup={() => setActiveTab('signup')} 
          onSuccess={() => setActiveTab('chat')} 
        />
      );
    }
    if (activeTab === 'signup') {
      return (
        <Signup 
          onSwitchToLogin={() => setActiveTab('login')} 
          onSuccess={() => setActiveTab('chat')} 
        />
      );
    }

    // If on Knowledge Base
    if (activeTab === 'knowledge') {
      return (
        <KnowledgeBase
          onAskQuestion={(q) => {
            setActiveTab('chat');
          }}
        />
      );
    }

    // If on Admin Tab
    if (activeTab === 'admin') {
      if (!isAuthenticated) {
        return <Login onSwitchToSignup={() => setActiveTab('signup')} onSuccess={() => setActiveTab('admin')} />;
      }
      if (!isAdmin) {
        return (
          <div className="max-w-md mx-auto my-20 p-8 glass-panel text-center space-y-4">
            <h2 className="text-xl font-bold text-rose-400 font-['Outfit']">Access Denied</h2>
            <p className="text-xs text-slate-300">You must be logged in as an Administrator to view this portal.</p>
            <button onClick={() => setActiveTab('chat')} className="btn-primary py-2 px-4 text-xs">
              Return to Chat
            </button>
          </div>
        );
      }
      return <AdminDashboard />;
    }

    // Chat Assistant (Default)
    if (!isAuthenticated) {
      return (
        <Landing
          onGetStarted={() => setActiveTab('chat')}
          onSwitchToAuth={(tab) => setActiveTab(tab)}
        />
      );
    }

    return <ChatPage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090d16] text-slate-100 selection:bg-indigo-500 selection:text-white">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1">
        {renderContent()}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
