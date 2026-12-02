import React, { useState } from 'react';
import { BookOpen, Layers, Lightbulb, ShieldCheck, CheckCircle2, Terminal } from 'lucide-react';
import { AIExplanation } from '../types';

interface ExplanationPanelProps {
  explanation: AIExplanation;
}

export const ExplanationPanel: React.FC<ExplanationPanelProps> = ({ explanation }) => {
  const [activeTab, setActiveTab] = useState<'walkthrough' | 'bottlenecks' | 'rationale' | 'tips'>('walkthrough');

  return (
    <div className="rounded-2xl bg-[#1e293b] border border-[#334155] shadow-lg overflow-hidden">
      {/* Top Banner: Executive Summary */}
      <div className="p-5 bg-gradient-to-r from-blue-900/30 via-slate-800 to-indigo-900/20 border-b border-[#334155]">
        <div className="flex items-center space-x-2 text-xs font-mono text-blue-400 mb-1.5 uppercase tracking-wider">
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <span>AI Optimizer Synopsis</span>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed font-sans">
          {explanation.summary}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 bg-[#0f172a]/70 px-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('walkthrough')}
          className={`flex items-center space-x-2 py-3 px-3 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'walkthrough'
              ? 'border-blue-500 text-blue-400 bg-blue-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Execution Plan Walkthrough</span>
        </button>

        <button
          onClick={() => setActiveTab('bottlenecks')}
          className={`flex items-center space-x-2 py-3 px-3 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'bottlenecks'
              ? 'border-blue-500 text-blue-400 bg-blue-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Bottlenecks Deep-Dive</span>
        </button>

        <button
          onClick={() => setActiveTab('rationale')}
          className={`flex items-center space-x-2 py-3 px-3 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'rationale'
              ? 'border-blue-500 text-blue-400 bg-blue-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Optimization Rationale</span>
        </button>

        <button
          onClick={() => setActiveTab('tips')}
          className={`flex items-center space-x-2 py-3 px-3 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'tips'
              ? 'border-blue-500 text-blue-400 bg-blue-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Senior DBA Production Tips</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-5">
        {activeTab === 'walkthrough' && (
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Storage Engine Step-by-Step Simulation:
            </h4>
            <div className="p-4 rounded-xl bg-[#090d16] border border-slate-800 text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed space-y-2">
              {explanation.executionPlanWalkthrough}
            </div>
          </div>
        )}

        {activeTab === 'bottlenecks' && (
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Underlying Mechanical Causes:
            </h4>
            <div className="p-4 rounded-xl bg-[#090d16] border border-slate-800 text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
              {explanation.bottlenecksDeepDive}
            </div>
          </div>
        )}

        {activeTab === 'rationale' && (
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Why the Recommended Rewrite Outperforms:
            </h4>
            <div className="p-4 rounded-xl bg-[#090d16] border border-emerald-500/20 text-xs text-slate-200 leading-relaxed">
              {explanation.optimizationRationale}
            </div>
          </div>
        )}

        {activeTab === 'tips' && (
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Senior Database Engineer Best Practices:
            </h4>
            <div className="space-y-2">
              {explanation.seniorEngineerTips.map((tip, idx) => (
                <div
                  key={idx}
                  className="flex items-start space-x-2.5 p-3 rounded-lg bg-[#090d16] border border-slate-800 text-xs text-slate-300"
                >
                  <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-mono text-[11px] shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
