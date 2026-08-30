import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Sparkles, 
  Bot, 
  PanelLeft, 
  RotateCcw, 
  BookOpen, 
  Layers,
  AlertCircle,
  CornerDownLeft
} from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { MessageBubble } from '../components/MessageBubble';
import { SuggestedPrompts } from '../components/SuggestedPrompts';
import { chatAPI } from '../services/api';

export const ChatPage = () => {
  const [conversations, setConversations] = useState([]);
  const [currentConvId, setCurrentConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const res = await chatAPI.getConversations();
      setConversations(res.data);
    } catch (e) {
      console.error("Failed to load conversations:", e);
    }
  };

  const handleSelectConv = async (convId) => {
    setCurrentConvId(convId);
    setError('');
    try {
      setLoading(true);
      const res = await chatAPI.getConversation(convId);
      setMessages(res.data.messages || []);
    } catch (e) {
      console.error("Failed to load conversation details:", e);
      setError("Failed to load conversation history.");
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    setCurrentConvId(null);
    setMessages([]);
    setError('');
    setInput('');
  };

  const handleDeleteConv = async (convId) => {
    try {
      await chatAPI.deleteConversation(convId);
      setConversations(prev => prev.filter(c => c.id !== convId));
      if (currentConvId === convId) {
        handleNewChat();
      }
    } catch (e) {
      console.error("Failed to delete conversation:", e);
    }
  };

  const handleSend = async (questionToSend = null) => {
    const text = questionToSend || input;
    if (!text.trim() || loading) return;

    const userMessageText = text.trim();
    setInput('');
    setError('');

    const tempUserMsg = {
      id: `temp-${Date.now()}`,
      role: 'USER',
      content: userMessageText,
      created_at: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const res = await chatAPI.ask(userMessageText, currentConvId);
      const { conversation_id, message_id, answer, sources } = res.data;

      if (!currentConvId) {
        setCurrentConvId(conversation_id);
        loadConversations();
      }

      const assistantMsg = {
        id: message_id,
        role: 'ASSISTANT',
        content: answer,
        sources: sources,
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error("Chat error:", err);
      setError(err.response?.data?.detail || "Failed to get an answer. Please check if the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-[calc(100vh-70px)] overflow-hidden relative bg-[#070a12]">
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        currentConvId={currentConvId}
        onSelectConv={handleSelectConv}
        onNewChat={handleNewChat}
        onDeleteConv={handleDeleteConv}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main Chat Workspace */}
      <div className="flex-1 flex flex-col h-full bg-[#070a12] relative min-w-0">
        {/* Chat Header Bar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-white/5 flex items-center justify-between bg-slate-900/40 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
              title="Toggle history sidebar"
            >
              <PanelLeft className="w-4 h-4" />
            </button>

            <div>
              <h2 className="text-sm font-bold text-white font-display flex items-center gap-2">
                <span>College Assistant</span>
                <span className="badge badge-source text-[9px] py-0.5 px-2 font-mono">
                  RAG Grounded
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Retrieving from official college knowledge base with citations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleNewChat}
              className="btn-secondary py-1.5 px-3 text-xs"
              title="Clear & Start New Conversation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Chat</span>
            </button>
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5 max-w-2xl mx-auto shadow-lg">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {messages.length === 0 ? (
            <div className="py-8">
              <div className="text-center max-w-lg mx-auto mb-6">
                <div className="w-14 h-14 rounded-3xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-500 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-indigo-500/30 border border-white/20">
                  <Bot className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white font-display">
                  How can I help you today?
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1.5 max-w-md mx-auto leading-relaxed">
                  Ask any question regarding admissions, hostel fees, syllabus, exams, scholarships, or college policies.
                </p>
              </div>

              {/* Suggested Questions Grid */}
              <SuggestedPrompts onSelectPrompt={(prompt) => handleSend(prompt)} />
            </div>
          ) : (
            <div className="max-w-4xl mx-auto w-full">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
            </div>
          )}

          {/* Typing / Retrieval Indicator */}
          {loading && (
            <div className="max-w-4xl mx-auto w-full">
              <div className="flex gap-3.5 animate-fade-in my-3">
                <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-md shadow-indigo-600/30">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="glass-panel p-4 rounded-3xl rounded-tl-sm text-xs text-slate-300 flex items-center gap-3 shadow-lg border border-indigo-500/30">
                  <div className="flex items-center gap-1.5">
                    <span className="typing-dot"></span>
                    <span className="typing-dot"></span>
                    <span className="typing-dot"></span>
                  </div>
                  <span className="text-indigo-300 font-semibold font-display">
                    Searching knowledge base & synthesizing answer...
                  </span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Composer */}
        <div className="p-4 sm:p-6 border-t border-white/5 bg-slate-900/60 backdrop-blur-xl">
          <div className="max-w-4xl mx-auto">
            <div className="glass-panel p-2 flex items-center gap-2 border border-white/10 focus-within:border-indigo-500/60 focus-within:shadow-glow-indigo transition-all rounded-2xl">
              <textarea
                rows="1"
                placeholder="Ask about admissions, hostel rules, exam dates, scholarships..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent border-none text-slate-100 text-xs sm:text-sm placeholder-slate-500 focus:outline-none resize-none px-3 py-2 max-h-32"
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || loading}
                className={`p-3 rounded-xl transition-all flex items-center justify-center ${
                  input.trim() && !loading
                    ? 'btn-primary shadow-lg shadow-indigo-600/40 hover:scale-105 cursor-pointer'
                    : 'bg-white/5 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-between mt-2 px-2 text-[11px] text-slate-400">
              <span>Press <strong className="text-slate-300 font-mono">Enter</strong> to send • <strong className="text-slate-300 font-mono">Shift + Enter</strong> for new line</span>
              <span className="hidden sm:inline font-medium text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                Official Knowledge Base Grounded
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
