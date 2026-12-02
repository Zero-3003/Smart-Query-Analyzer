import React, { useState } from 'react';
import { Database, Copy, Check, TrendingUp, Layers, CheckCircle } from 'lucide-react';
import { IndexRecommendationItem } from '../types';

interface IndexCardProps {
  recommendation: IndexRecommendationItem;
}

export const IndexCard: React.FC<IndexCardProps> = ({ recommendation }) => {
  const [copied, setCopied] = useState(false);

  const copySql = () => {
    navigator.clipboard.writeText(recommendation.sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 rounded-xl bg-[#1e293b] border border-[#334155] hover:border-blue-500/40 transition-all shadow-md space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-mono text-slate-400">
              TABLE: <span className="text-slate-200 font-semibold">{recommendation.tableName}</span>
            </div>
            <div className="text-sm font-semibold text-white">
              {recommendation.indexName}
            </div>
          </div>
        </div>

        {/* Index Type & Impact Score */}
        <div className="flex items-center space-x-2">
          <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20">
            {recommendation.type}
          </span>
          <div className="flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <TrendingUp className="w-3 h-3" />
            <span>Score: {recommendation.impactScore}/10</span>
          </div>
        </div>
      </div>

      {/* SQL Snippet with Copy Button */}
      <div className="relative group">
        <pre className="p-3 rounded-lg bg-[#090d16] border border-slate-800 text-xs text-blue-300 font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed">
          {recommendation.sql}
        </pre>
        <button
          onClick={copySql}
          className="absolute right-2 top-2 p-1.5 rounded bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors shadow-sm"
          title="Copy Index SQL"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Reason & Expected Gain */}
      <div className="text-xs text-slate-300 leading-relaxed">
        <span className="font-semibold text-slate-200">Rationale: </span>
        {recommendation.reason}
      </div>

      <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 bg-emerald-500/5 p-2 rounded-lg border border-emerald-500/15">
        <CheckCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{recommendation.expectedImprovement}</span>
      </div>
    </div>
  );
};
