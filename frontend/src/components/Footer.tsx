import React from 'react';
import { Database, ShieldCheck, Cpu, Code2, Server } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#090d16] border-t border-[#334155]/60 text-slate-400 py-10 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center space-x-2 text-white font-bold text-lg">
            <Database className="w-5 h-5 text-blue-500" />
            <span>Smart Query Optimizer</span>
          </div>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            A self-driving database performance optimization platform that parses SQL syntax, detects full table scan anti-patterns, synthesizes index recommendations, and teaches relational normalization concepts.
          </p>
          <div className="flex items-center space-x-3 text-xs text-slate-500 pt-1 font-mono">
            <span className="flex items-center space-x-1">
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              <span>FastAPI Backend</span>
            </span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Code2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>React 18 + Vite</span>
            </span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Server className="w-3.5 h-3.5 text-emerald-400" />
              <span>Neon PostgreSQL</span>
            </span>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-3">
            Platform Capabilities
          </h4>
          <ul className="space-y-2 text-sm">
            <li className="hover:text-blue-400 transition-colors">SQL AST Syntax Parser</li>
            <li className="hover:text-blue-400 transition-colors">Cost Estimation Engine</li>
            <li className="hover:text-blue-400 transition-colors">Index Recommendation Engine</li>
            <li className="hover:text-blue-400 transition-colors">Non-Sargable Query Rewriter</li>
            <li className="hover:text-blue-400 transition-colors">1NF, 2NF, 3NF Normalizer</li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-3">
            Academic Attribution
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Engineered as an innovative 3rd-Year B.Tech RDBMS Mini-Project & Production Database Optimizer Platform.
          </p>
          <div className="mt-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-400 flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Verified against ANSI SQL:2016 Standards</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
        <p>© 2026 Smart Query Optimizer. Open-source educational & production platform.</p>
        <p className="mt-2 sm:mt-0">Designed with dark-mode glassmorphic architecture.</p>
      </div>
    </footer>
  );
};
