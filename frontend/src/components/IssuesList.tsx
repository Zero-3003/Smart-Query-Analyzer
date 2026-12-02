import React from 'react';
import { AlertCircle, AlertTriangle, Info, CheckCircle2, ArrowRight } from 'lucide-react';
import { PerformanceIssue } from '../types';

interface IssuesListProps {
  issues: PerformanceIssue[];
}

export const IssuesList: React.FC<IssuesListProps> = ({ issues }) => {
  if (!issues || issues.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 rounded-2xl bg-[#1e293b] border border-emerald-500/30 text-center">
        <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-3">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h4 className="text-base font-semibold text-white">No Critical Bottlenecks Found</h4>
        <p className="text-xs text-slate-400 max-w-sm mt-1">
          Your SQL query avoids common anti-patterns like leading wildcards, Cartesian products, and non-sargable wrappers.
        </p>
      </div>
    );
  }

  const getSeverityStyle = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical':
        return {
          badge: 'bg-rose-500/20 text-rose-400 border-rose-500/40',
          border: 'border-l-4 border-l-rose-500',
          icon: AlertCircle,
          iconColor: 'text-rose-400'
        };
      case 'high':
        return {
          badge: 'bg-orange-500/20 text-orange-400 border-orange-500/40',
          border: 'border-l-4 border-l-orange-500',
          icon: AlertTriangle,
          iconColor: 'text-orange-400'
        };
      case 'medium':
        return {
          badge: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
          border: 'border-l-4 border-l-amber-500',
          icon: AlertTriangle,
          iconColor: 'text-amber-400'
        };
      default:
        return {
          badge: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
          border: 'border-l-4 border-l-blue-500',
          icon: Info,
          iconColor: 'text-blue-400'
        };
    }
  };

  return (
    <div className="space-y-3">
      {issues.map((issue, idx) => {
        const style = getSeverityStyle(issue.severity);
        const Icon = style.icon;

        return (
          <div
            key={idx}
            className={`p-4 rounded-xl bg-[#1e293b] border border-[#334155] ${style.border} shadow-sm space-y-2.5 transition-all hover:border-[#475569]`}
          >
            {/* Top row: Issue Title, Severity & Penalty */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <Icon className={`w-4 h-4 ${style.iconColor} shrink-0`} />
                <span className="font-semibold text-sm text-slate-100">
                  {issue.issue}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold border ${style.badge}`}>
                  {issue.severity.toUpperCase()}
                </span>
                <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-rose-500/10 text-rose-400 border border-rose-500/30">
                  -{issue.penalty} pts
                </span>
              </div>
            </div>

            {/* Explanation / Details */}
            <p className="text-xs text-slate-300 leading-relaxed">
              {issue.details}
            </p>

            {/* Recommended Action */}
            <div className="p-2.5 rounded-lg bg-[#0f172a] border border-slate-800 text-xs text-emerald-400/90 flex items-start space-x-2">
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-emerald-400">Recommendation: </span>
                <span className="text-slate-300">{issue.recommendation}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
