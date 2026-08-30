import React, { useState } from 'react';
import { FileText, ChevronDown, ChevronUp, ExternalLink, BookmarkCheck, Sparkles } from 'lucide-react';

export const SourceCard = ({ source, index }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-slate-900/90 border border-emerald-500/20 hover:border-emerald-500/40 rounded-xl p-3 text-xs transition-all shadow-md">
      <div 
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between cursor-pointer gap-2 select-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <span className="font-semibold text-slate-200 truncate font-display">
            {source.document || "College Document"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="badge badge-source text-[10px] py-0.5 px-2 font-mono">
            Page {source.page || 1}
          </span>
          {source.category && (
            <span className="badge badge-category text-[10px] py-0.5 px-2 hidden sm:inline-flex">
              {source.category}
            </span>
          )}
          <button className="text-slate-400 hover:text-slate-200 p-0.5 transition-colors">
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {expanded && source.snippet && (
        <div className="mt-2.5 pt-2.5 border-t border-white/10 text-slate-300 font-sans text-[11px] leading-relaxed bg-slate-950/80 p-2.5 rounded-lg border border-white/5">
          <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold mb-1 uppercase tracking-wider">
            <BookmarkCheck className="w-3 h-3" />
            Verified Context Excerpt:
          </div>
          <p className="italic text-slate-300">"{source.snippet}"</p>
        </div>
      )}
    </div>
  );
};
