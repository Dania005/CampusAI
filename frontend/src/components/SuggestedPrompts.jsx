import React from 'react';
import { Sparkles, BookOpen, Clock, Building, Award, FileQuestion, ArrowUpRight } from 'lucide-react';

const PROMPTS = [
  {
    icon: BookOpen,
    category: "Admissions",
    title: "B.Tech CSE Eligibility",
    prompt: "What are the eligibility criteria and minimum marks required for B.Tech CSE admission?",
    color: "from-blue-500/20 to-cyan-500/20 text-cyan-400 border-cyan-500/30 group-hover:border-cyan-500/60"
  },
  {
    icon: Building,
    category: "Hostel",
    title: "Hostel Tariff & Curfew",
    prompt: "What are the hostel room types, annual fees, and curfew timings?",
    color: "from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30 group-hover:border-purple-500/60"
  },
  {
    icon: Clock,
    category: "Academics",
    title: "Exam & Break Dates",
    prompt: "When do the Fall semester end exams begin and when is the winter vacation?",
    color: "from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/30 group-hover:border-amber-500/60"
  },
  {
    icon: Award,
    category: "Scholarships",
    title: "Merit Fee Waivers",
    prompt: "What scholarships are available for 12th board high scorers and rankers?",
    color: "from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30 group-hover:border-emerald-500/60"
  },
  {
    icon: FileQuestion,
    category: "Regulations",
    title: "Mandatory Attendance",
    prompt: "What is the minimum mandatory attendance percentage to write final exams?",
    color: "from-indigo-500/20 to-violet-500/20 text-indigo-400 border-indigo-500/30 group-hover:border-indigo-500/60"
  }
];

export const SuggestedPrompts = ({ onSelectPrompt }) => {
  return (
    <div className="max-w-3xl mx-auto my-6 px-4">
      <div className="flex items-center gap-2 mb-4 text-slate-300">
        <Sparkles className="w-4 h-4 text-indigo-400" />
        <span className="text-xs font-bold uppercase tracking-wider font-display">
          Suggested Questions from Official Knowledge Base
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {PROMPTS.map((p, idx) => {
          const Icon = p.icon;
          return (
            <button
              key={idx}
              onClick={() => onSelectPrompt(p.prompt)}
              className="text-left p-4 rounded-2xl glass-panel hover:bg-slate-800/80 border border-white/10 hover:border-indigo-500/50 transition-all duration-200 hover:scale-[1.02] group cursor-pointer shadow-lg relative overflow-hidden"
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                  {p.category}
                </span>
                <div className={`w-8 h-8 rounded-xl bg-gradient-to-tr ${p.color} border flex items-center justify-center transition-all duration-200`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <h4 className="font-bold text-slate-200 text-sm mb-1 group-hover:text-indigo-300 transition-colors font-display flex items-center justify-between">
                <span>{p.title}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400" />
              </h4>
              <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">
                {p.prompt}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
