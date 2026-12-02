import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Terminal,
  FileDown,
  Sparkles,
  Layers,
  Zap,
  CheckCircle2,
  AlertCircle,
  Database,
  ArrowRight,
  BookOpen,
  Share2
} from 'lucide-react';
import { api } from '../services/api';
import { QueryAnalyzeResponse } from '../types';
import { SqlEditor } from '../components/SqlEditor';
import { ScoreMeter } from '../components/ScoreMeter';
import { CostBreakdown } from '../components/CostBreakdown';
import { IssuesList } from '../components/IssuesList';
import { IndexCard } from '../components/IndexCard';
import { SqlDiffViewer } from '../components/SqlDiffViewer';
import { ExplanationPanel } from '../components/ExplanationPanel';

export const AnalyzerPage: React.FC = () => {
  const location = useLocation();
  const [query, setQuery] = useState<string>(
    "SELECT *\nFROM customers\nWHERE YEAR(created_at) = 2024\n  AND email LIKE '%@gmail.com';"
  );
  const [samples, setSamples] = useState<Array<{ id: string; title: string; query: string; description: string }>>([]);
  const [analysis, setAnalysis] = useState<QueryAnalyzeResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'issues' | 'indexes' | 'rewrite' | 'ast' | 'ai'>('issues');
  const [pdfNotification, setPdfNotification] = useState<string | null>(null);

  // Fetch samples on mount
  useEffect(() => {
    const loadSamples = async () => {
      try {
        const data = await api.getSampleQueries();
        setSamples(data);
      } catch (err) {
        console.error('Failed to load sample queries', err);
      }
    };
    loadSamples();
  }, []);

  // Run initial analysis on first load
  useEffect(() => {
    handleAnalyze();
  }, []);

  const handleAnalyze = async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    setPdfNotification(null);
    try {
      const res = await api.analyzeQuery(query, true);
      setAnalysis(res);
    } catch (err) {
      console.error('Query analysis error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPdf = async () => {
    if (!analysis) return;
    setIsExporting(true);
    try {
      const report = await api.generateReport(analysis, analysis.historyId, `SQL Audit Report - ${analysis.parsed.queryType} ${analysis.parsed.tables.join(', ')}`);
      if (report.pdf_url) {
        // Trigger download
        const fullUrl = report.pdf_url.startsWith('http') ? report.pdf_url : `${report.pdf_url}`;
        window.open(fullUrl, '_blank');
        setPdfNotification(`Report #${report.id} generated successfully! Download started.`);
      } else {
        setPdfNotification(`Report #${report.id} generated and saved to reports directory.`);
      }
    } catch (err) {
      console.error('PDF export failed:', err);
      setPdfNotification('Failed to generate PDF. Make sure backend is running.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-blue-400 uppercase tracking-wider mb-1">
            <Terminal className="w-3.5 h-3.5" />
            <span>Autonomous Optimizer Workbench</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            SQL Query Analyzer & Optimizer
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Analyze queries, detect table scan bottlenecks, compute cost units, and generate index architectures.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          {analysis && (
            <button
              onClick={handleExportPdf}
              disabled={isExporting}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold shadow-sm transition-all"
            >
              <FileDown className={`w-3.5 h-3.5 text-blue-400 ${isExporting ? 'animate-bounce' : ''}`} />
              <span>{isExporting ? 'Generating PDF...' : 'Download PDF Report'}</span>
            </button>
          )}
        </div>
      </div>

      {pdfNotification && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{pdfNotification}</span>
          </div>
          <button onClick={() => setPdfNotification(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* SQL Editor Input Section */}
      <SqlEditor
        value={query}
        onChange={setQuery}
        onAnalyze={handleAnalyze}
        isLoading={isLoading}
        onSelectSample={setQuery}
        sampleQueries={samples}
      />

      {/* Analysis Results Display */}
      {analysis && (
        <div className="space-y-6 pt-4 border-t border-slate-800">
          {/* Performance Overview Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch">
            {/* Score Gauge */}
            <div className="lg:col-span-1">
              <ScoreMeter
                score={analysis.performanceScore}
                category={analysis.performanceCategory}
                size="lg"
              />
            </div>

            {/* Cost and Latency Breakdown */}
            <div className="lg:col-span-3 flex flex-col justify-between space-y-4">
              <CostBreakdown cost={analysis.cost} />

              {/* Quick AST Extracted Pill Tags */}
              <div className="flex flex-wrap items-center gap-2 p-3.5 rounded-xl bg-[#1e293b] border border-[#334155] text-xs font-mono text-slate-300">
                <span className="text-slate-400 font-semibold uppercase text-[10px]">AST Snapshot:</span>
                <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Type: {analysis.parsed.queryType}
                </span>
                <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  Tables: {analysis.parsed.tables.length > 0 ? analysis.parsed.tables.join(', ') : 'None'}
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Columns: {analysis.parsed.columns.length > 0 ? analysis.parsed.columns.slice(0, 4).join(', ') : '*'}
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Joins: {analysis.parsed.joins.length}
                </span>
                <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                  Predicates: {analysis.parsed.whereConditions.length}
                </span>
              </div>
            </div>
          </div>

          {/* Analysis Modules Tabbed View */}
          <div className="rounded-2xl bg-[#1e293b] border border-[#334155] overflow-hidden shadow-xl">
            {/* Tabs Header */}
            <div className="flex items-center space-x-1 border-b border-slate-800 bg-[#0f172a] px-4 overflow-x-auto">
              <button
                onClick={() => setActiveTab('issues')}
                className={`flex items-center space-x-2 py-3.5 px-4 text-xs font-semibold border-b-2 transition-all whitespace-nowrap ${
                  activeTab === 'issues'
                    ? 'border-blue-500 text-blue-400 bg-blue-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Performance Bottlenecks ({analysis.issues.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('indexes')}
                className={`flex items-center space-x-2 py-3.5 px-4 text-xs font-semibold border-b-2 transition-all whitespace-nowrap ${
                  activeTab === 'indexes'
                    ? 'border-blue-500 text-blue-400 bg-blue-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Index Recommendations ({analysis.indexRecommendations.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('rewrite')}
                className={`flex items-center space-x-2 py-3.5 px-4 text-xs font-semibold border-b-2 transition-all whitespace-nowrap ${
                  activeTab === 'rewrite'
                    ? 'border-blue-500 text-blue-400 bg-blue-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Optimized Query Rewrite</span>
                <span className="px-1.5 py-0.2 rounded text-[10px] bg-emerald-500/20 text-emerald-400 font-mono">
                  +{analysis.rewrite.improvementPercentage}%
                </span>
              </button>

              <button
                onClick={() => setActiveTab('ai')}
                className={`flex items-center space-x-2 py-3.5 px-4 text-xs font-semibold border-b-2 transition-all whitespace-nowrap ${
                  activeTab === 'ai'
                    ? 'border-blue-500 text-blue-400 bg-blue-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>AI Storage Explanation</span>
              </button>

              <button
                onClick={() => setActiveTab('ast')}
                className={`flex items-center space-x-2 py-3.5 px-4 text-xs font-semibold border-b-2 transition-all whitespace-nowrap ${
                  activeTab === 'ast'
                    ? 'border-blue-500 text-blue-400 bg-blue-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>Parsed AST Tokens</span>
              </button>
            </div>

            {/* Tab Body */}
            <div className="p-6">
              {activeTab === 'issues' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">
                      Detected Database Anti-Patterns & Bottlenecks
                    </h3>
                    <span className="text-xs text-slate-400">
                      Evaluated against PostgreSQL 15 & ANSI SQL heuristics
                    </span>
                  </div>
                  <IssuesList issues={analysis.issues} />
                </div>
              )}

              {activeTab === 'indexes' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Recommended Index Architecture
                      </h3>
                      <p className="text-xs text-slate-400">
                        Derived from query predicates, JOIN foreign keys, and projection columns
                      </p>
                    </div>
                  </div>

                  {analysis.indexRecommendations.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs bg-[#090d16] rounded-xl border border-slate-800">
                      No additional indexes recommended for this query.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {analysis.indexRecommendations.map((rec, idx) => (
                        <IndexCard key={idx} recommendation={rec} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'rewrite' && (
                <div className="space-y-4">
                  <SqlDiffViewer rewrite={analysis.rewrite} />
                </div>
              )}

              {activeTab === 'ai' && (
                <div className="space-y-4">
                  <ExplanationPanel explanation={analysis.explanation} />
                </div>
              )}

              {activeTab === 'ast' && (
                <div className="space-y-4 font-mono text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-[#090d16] border border-slate-800 space-y-2">
                      <div className="text-blue-400 font-bold uppercase">Tables Referenced:</div>
                      <div className="text-slate-200">
                        {analysis.parsed.tables.length > 0 ? analysis.parsed.tables.join(', ') : 'None extracted'}
                      </div>

                      <div className="text-blue-400 font-bold uppercase mt-4">Projected Columns:</div>
                      <div className="text-slate-200">
                        {analysis.parsed.columns.join(', ')}
                      </div>

                      <div className="text-blue-400 font-bold uppercase mt-4">Query Type:</div>
                      <div className="text-slate-200">{analysis.parsed.queryType}</div>
                    </div>

                    <div className="p-4 rounded-xl bg-[#090d16] border border-slate-800 space-y-2">
                      <div className="text-emerald-400 font-bold uppercase">JOIN Specifications:</div>
                      {analysis.parsed.joins.length === 0 ? (
                        <div className="text-slate-400">No JOINs detected</div>
                      ) : (
                        analysis.parsed.joins.map((j, i) => (
                          <div key={i} className="text-slate-200">
                            • {j.type} {j.table} {j.on ? `ON ${j.on}` : ''}
                          </div>
                        ))
                      )}

                      <div className="text-emerald-400 font-bold uppercase mt-4">WHERE Filter Predicates:</div>
                      {analysis.parsed.whereConditions.length === 0 ? (
                        <div className="text-slate-400">No WHERE filters specified</div>
                      ) : (
                        analysis.parsed.whereConditions.map((w, i) => (
                          <div key={i} className="text-slate-200">• {w}</div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
