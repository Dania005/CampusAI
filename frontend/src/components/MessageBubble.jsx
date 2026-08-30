import React, { useState } from 'react';
import { 
  Bot, 
  User, 
  ThumbsUp, 
  ThumbsDown, 
  Copy, 
  Check, 
  BookMarked, 
  AlertCircle,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { SourceCard } from './SourceCard';
import { chatAPI } from '../services/api';

export const MessageBubble = ({ message }) => {
  const isUser = message.role === 'USER';
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState(message.feedback || null);
  const [showSources, setShowSources] = useState(true);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = async (type) => {
    try {
      setFeedback(type);
      if (message.id) {
        await chatAPI.sendFeedback(message.id, type);
      }
    } catch (e) {
      console.error("Failed to submit feedback", e);
    }
  };

  const renderFormattedContent = (content) => {
    const lines = content.split('\n');
    return lines.map((line, idx) => {
      let trimmed = line.trim();
      if (!trimmed) {
        return <div key={idx} className="h-2" />;
      }

      // Check for bullet points
      if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*') || trimmed.startsWith('')) {
        const itemText = trimmed.replace(/^[•\-*]\s*/, '');
        return (
          <li key={idx} className="ml-4 list-disc text-slate-200 my-1.5 leading-relaxed">
            <span dangerouslySetInnerHTML={{ __html: formatInline(itemText) }} />
          </li>
        );
      }

      // Numbered list
      const numMatch = trimmed.match(/^(\d+)\.\s*(.*)/);
      if (numMatch) {
        return (
          <li key={idx} className="ml-4 list-decimal text-slate-200 my-1.5 leading-relaxed">
            <span dangerouslySetInnerHTML={{ __html: formatInline(numMatch[2]) }} />
          </li>
        );
      }

      // Headings
      if (trimmed.startsWith('### ')) {
        return <h4 key={idx} className="text-sm sm:text-base font-bold text-indigo-300 mt-3 mb-1 font-display">{trimmed.replace('### ', '')}</h4>;
      }
      if (trimmed.startsWith('## ')) {
        return <h3 key={idx} className="text-base sm:text-lg font-bold text-white mt-4 mb-1.5 font-display">{trimmed.replace('## ', '')}</h3>;
      }
      if (trimmed.startsWith('# ')) {
        return <h2 key={idx} className="text-lg sm:text-xl font-extrabold text-white mt-4 mb-2 font-display">{trimmed.replace('# ', '')}</h2>;
      }

      return (
        <p key={idx} className="my-1.5 leading-relaxed text-slate-100" dangerouslySetInnerHTML={{ __html: formatInline(line) }} />
      );
    });
  };

  const formatInline = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-indigo-300 font-bold">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="text-slate-300">$1</em>')
      .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300 text-xs font-mono border border-slate-700">$1</code>');
  };

  const isUnknownAnswer = message.content?.toLowerCase().includes("couldn't find this information") || 
                          message.content?.toLowerCase().includes("could not find this information");

  return (
    <div className={`flex gap-3.5 my-5 ${isUser ? 'flex-row-reverse' : 'flex-row'} animate-fade-in`}>
      {/* Avatar */}
      <div className="flex-shrink-0 pt-0.5">
        {isUser ? (
          <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-600/30 border border-cyan-400/30">
            <User className="w-4 h-4 text-white" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-600 flex items-center justify-center shadow-lg shadow-indigo-600/30 border border-indigo-400/30">
            <Bot className="w-4 h-4 text-white" />
          </div>
        )}
      </div>

      {/* Bubble Box */}
      <div className={`flex flex-col max-w-[88%] sm:max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`p-4 sm:p-5 rounded-3xl text-xs sm:text-sm transition-all ${
            isUser
              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-tr-sm shadow-xl shadow-indigo-600/20 border border-indigo-500/30'
              : 'glass-panel text-slate-100 rounded-tl-sm border border-white/10 shadow-2xl'
          }`}
        >
          {/* Unknown warning badge */}
          {!isUser && isUnknownAnswer && (
            <div className="flex items-center gap-2 mb-3 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>Information not present in official knowledge base</span>
            </div>
          )}

          <div className="prose prose-invert max-w-none">
            {renderFormattedContent(message.content)}
          </div>

          {/* Sources Section (FR-09) */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="mt-4 pt-3.5 border-t border-white/10">
              <div 
                onClick={() => setShowSources(!showSources)}
                className="flex items-center justify-between cursor-pointer mb-2.5 group select-none"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 font-display">
                  <BookMarked className="w-3.5 h-3.5" />
                  <span>Verified College Sources ({message.sources.length})</span>
                </div>
                <span className="text-[11px] text-slate-400 group-hover:text-slate-200 font-medium">
                  {showSources ? 'Hide Sources' : 'Show Sources'}
                </span>
              </div>

              {showSources && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2">
                  {message.sources.map((src, i) => (
                    <SourceCard key={i} source={src} index={i} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Message Actions */}
        {!isUser && (
          <div className="flex items-center gap-2.5 mt-2 px-1 text-slate-400 text-xs">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 hover:text-white transition-colors py-1 px-2 rounded-lg hover:bg-white/5 cursor-pointer"
              title="Copy answer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="text-[11px] font-medium">{copied ? 'Copied!' : 'Copy'}</span>
            </button>

            <div className="w-1 h-1 rounded-full bg-slate-700" />

            <button
              onClick={() => handleFeedback('up')}
              className={`p-1.5 rounded-lg hover:bg-white/5 transition-all cursor-pointer ${feedback === 'up' ? 'text-emerald-400 bg-emerald-500/10' : 'hover:text-slate-200'}`}
              title="Helpful response"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => handleFeedback('down')}
              className={`p-1.5 rounded-lg hover:bg-white/5 transition-all cursor-pointer ${feedback === 'down' ? 'text-rose-400 bg-rose-500/10' : 'hover:text-slate-200'}`}
              title="Not helpful"
            >
              <ThumbsDown className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
