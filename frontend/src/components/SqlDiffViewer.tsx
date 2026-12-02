import React, { useState } from 'react';
import { Copy, Check, ArrowRight, Zap, Sparkles } from 'lucide-react';
import { QueryRewriteResult } from '../types';

interface SqlDiffViewerProps {
  rewrite: QueryRewriteResult;
}

export const SqlDiffViewer: React.FC<SqlDiffViewerProps> = ({ rewrite }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(rewrite.optimizedQuery);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl bg-[#1e293b] border border-[#334155] shadow-lg overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between px-5 py-3.5 bg-[#0f172a]/90 border-b border-[#334155] gap-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              Automated Query Rewriter
            </h3>
            <p className="text-xs text-slate-400">
              SARGable transformation & projection pruning
            </p>
          </div>
        </div>

        {/* Improvement Badge */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-bold shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>+{rewrite.improvementPercentage}% FASTER</span>
          </div>
          <button
            onClick={copyToClipboard}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy SQL'}</span>
          </button>
        </div>
      </div>

      {/* Side-by-side or stacked Query comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
        {/* Original Query */}
        <div className="p-4 bg-[#090d16]/70">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-rose-400 font-semibold flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              <span>Original Query (Inefficient)</span>
            </span>
          </div>
          <pre className="p-3.5 rounded-xl bg-[#090d16] border border-rose-500/20 text-slate-300 font-mono text-xs overflow-x-auto leading-relaxed whitespace-pre-wrap">
            {rewrite.originalQuery}
          </pre>
        </div>

        {/* Optimized Query */}
        <div className="p-4 bg-[#090d16]/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-semibold flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Optimized Rewrite (Production Grade)</span>
            </span>
          </div>
          <pre className="p-3.5 rounded-xl bg-[#090d16] border border-emerald-500/30 text-emerald-300 font-mono text-xs overflow-x-auto leading-relaxed whitespace-pre-wrap">
            {rewrite.optimizedQuery}
          </pre>
        </div>
      </div>

      {/* Applied Optimizations Summary */}
      <div className="p-4 bg-[#1e293b]/60 border-t border-slate-800">
        <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
          <span>Transformations Applied:</span>
        </h4>
        <ul className="space-y-1.5">
          {rewrite.changes.map((change, idx) => (
            <li key={idx} className="flex items-start space-x-2 text-xs text-slate-400">
              <ArrowRight className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
              <span>{change}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
