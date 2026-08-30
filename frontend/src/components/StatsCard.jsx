import React from 'react';

export const StatsCard = ({ title, value, icon: Icon, description, gradient = "from-indigo-500/20 to-purple-500/20", color = "text-indigo-400" }) => {
  return (
    <div className="glass-panel p-5 relative overflow-hidden group hover:border-indigo-500/30 transition-all">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-['Outfit'] mb-1">
            {title}
          </p>
          <h3 className="text-2xl lg:text-3xl font-extrabold text-white font-['Outfit']">
            {value}
          </h3>
          {description && (
            <p className="text-xs text-slate-400 mt-1">
              {description}
            </p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${gradient} border border-white/10 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
      <div className="absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-indigo-500/5 blur-2xl pointer-events-none" />
    </div>
  );
};
