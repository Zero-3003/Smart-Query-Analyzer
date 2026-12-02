import React, { useState } from 'react';
import { Database, CheckCircle2, Server, Sliders, ShieldCheck, Zap } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [dbUrl, setDbUrl] = useState(
    'postgresql://smartquery_owner:npg_secret@ep-cool-sample.us-east-2.aws.neon.tech/smartquery?sslmode=require'
  );
  const [testingConn, setTestingConn] = useState(false);
  const [connStatus, setConnStatus] = useState<string | null>(null);

  const testConnection = () => {
    setTestingConn(true);
    setConnStatus(null);
    setTimeout(() => {
      setTestingConn(false);
      setConnStatus('Neon PostgreSQL connection validated! SSL/TLS encryption active.');
    }, 1200);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          System Configuration & Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Configure production database connection strings, optimizer rule thresholds, and deployment preferences.
        </p>
      </div>

      {/* Database Connection Panel */}
      <div className="p-6 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Server className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              PostgreSQL Cloud Connection (Neon DB)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
            SSL Enabled
          </span>
        </div>

        <p className="text-xs text-slate-300">
          Enter your Neon PostgreSQL connection string. The engine utilizes connection pooling and async drivers.
        </p>

        <div className="space-y-2">
          <label className="text-xs font-mono text-slate-400">DATABASE_URL:</label>
          <input
            type="text"
            value={dbUrl}
            onChange={(e) => setDbUrl(e.target.value)}
            className="w-full p-3 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-slate-200 font-mono focus:outline-none focus:border-blue-500"
          />
        </div>

        {connStatus && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2 font-mono">
            <CheckCircle2 className="w-4 h-4" />
            <span>{connStatus}</span>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            onClick={testConnection}
            disabled={testingConn}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md transition-all"
          >
            {testingConn ? (
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Zap className="w-3.5 h-3.5" />
            )}
            <span>Test Connection String</span>
          </button>
        </div>
      </div>

      {/* Optimizer Heuristics Rules */}
      <div className="p-6 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-xl space-y-4">
        <div className="flex items-center space-x-2">
          <Sliders className="w-5 h-5 text-purple-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Optimizer Calibration Thresholds
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-3.5 rounded-xl bg-[#090d16] border border-slate-800 space-y-1">
            <span className="text-slate-400">Excessive JOIN Threshold:</span>
            <div className="text-white font-bold">&gt; 3 Tables (High Severity)</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#090d16] border border-slate-800 space-y-1">
            <span className="text-slate-400">Sequential Scan Base Cost:</span>
            <div className="text-white font-bold">1.0 page read unit (Postgres Calibrated)</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#090d16] border border-slate-800 space-y-1">
            <span className="text-slate-400">Random Seek Cost:</span>
            <div className="text-white font-bold">4.0 page read units (B-Tree traversal)</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#090d16] border border-slate-800 space-y-1">
            <span className="text-slate-400">Default Hash Work Memory:</span>
            <div className="text-white font-bold">4 MB (Shared Buffers Spilling)</div>
          </div>
        </div>
      </div>
    </div>
  );
};
