import React from 'react';
import { Link } from 'react-router-dom';
import {
  Database,
  Terminal,
  Zap,
  TrendingUp,
  Cpu,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Code2,
  GitBranch,
  Sparkles
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28">
        {/* Glow backdrop effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-blue-500/15 blur-[120px] rounded-full pointer-events-none -z-10" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[300px] bg-purple-500/10 blur-[100px] rounded-full pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Innovation Pill */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono mb-8 backdrop-blur-sm shadow-sm shadow-blue-500/10">
            <Sparkles className="w-3.5 h-3.5" />
            <span>INNOVATIVE 3RD-YEAR B.TECH RDBMS CAPSTONE PROJECT</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
            Stop Guessing Slow Queries.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-indigo-400">
              Optimize Databases Instantly.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Smart Query Optimizer parses SQL queries, exposes full table scan bottlenecks, recommends optimal single & composite indexes, rewrites non-sargable predicates, and teaches relational normalization.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/analyzer"
              className="flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all"
            >
              <Terminal className="w-4 h-4" />
              <span>Launch Query Analyzer</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/normalize"
              className="flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 hover:border-slate-600 transition-all"
            >
              <GitBranch className="w-4 h-4 text-purple-400" />
              <span>Check Normalization (1NF/2NF/3NF)</span>
            </Link>
          </div>

          {/* Cloud & Standards Badges */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-mono">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Neon PostgreSQL Cloud Deployable</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>ANSI SQL:2016 Compliant</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Zero External AI API Dependencies</span>
            </div>
          </div>
        </div>

        {/* Live Interactive Preview Card */}
        <div className="max-w-5xl mx-auto mt-16 px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#1e293b] border border-[#334155] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-[#0f172a] border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs text-slate-400 font-mono ml-2">benchmark_analysis.sql</span>
              </div>
              <span className="text-xs font-mono text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                Score: 94 / 100 (Optimized)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800 p-4 font-mono text-xs">
              <div className="p-3 bg-[#090d16] rounded-xl text-rose-300">
                <div className="text-[10px] text-rose-400 uppercase tracking-widest font-bold mb-2">
                  BEFORE: Unindexed Wildcard + Non-Sargable Function
                </div>
                <code>
                  SELECT *<br />
                  FROM customers<br />
                  WHERE YEAR(created_at) = 2024<br />
                  &nbsp;&nbsp;AND email LIKE '%@gmail.com';
                </code>
                <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-rose-400">
                  ⚠️ Potential Full Table Scan (100% Scan Probability)
                </div>
              </div>

              <div className="p-3 bg-[#090d16] rounded-xl text-emerald-300">
                <div className="text-[10px] text-emerald-400 uppercase tracking-widest font-bold mb-2">
                  AFTER: SARGable Range + Covering Index Rewrite
                </div>
                <code>
                  SELECT id, name, email<br />
                  FROM customers<br />
                  WHERE created_at &gt;= '2024-01-01'<br />
                  &nbsp;&nbsp;AND created_at &lt; '2025-01-01';<br />
                  <br />
                  <span className="text-blue-400">CREATE INDEX idx_customers_created_at<br />ON customers(created_at);</span>
                </code>
                <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-emerald-400">
                  ⚡ O(log N) B-Tree Index Seek (+85% Latency Reduction)
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Architecture Grid */}
      <section className="py-16 bg-[#090d16]/60 border-y border-[#334155]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <h2 className="text-xs font-mono uppercase tracking-widest text-blue-400">
              Complete Self-Driving Database Suite
            </h2>
            <p className="mt-2 text-3xl font-extrabold text-white">
              Every Engine Built For High-Performance RDBMS
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-[#1e293b] border border-[#334155] hover:border-blue-500/40 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Terminal className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">
                SQL AST Parsing Engine
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Extracts query types, referenced tables, projected columns, multi-table joins, WHERE filter bounds, and subqueries without relying on live production schemas.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-[#1e293b] border border-[#334155] hover:border-emerald-500/40 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">
                Cost & Latency Estimator
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Simulates PostgreSQL cost formulas (sequential page cost, random page reads, CPU tuple cost, and join memory buffer spills) to quantify query footprint.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-[#1e293b] border border-[#334155] hover:border-purple-500/40 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">
                Index Recommendation Engine
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Synthesizes single-column, multi-column composite, GIN trigram, and covering INCLUDE indexes with precise impact ratings and copyable DDL scripts.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-2xl bg-[#1e293b] border border-[#334155] hover:border-amber-500/40 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">
                Automated Query Rewriter
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Transforms non-sargable function conditions, converts SELECT * into explicit projections, consolidates OR filters into sargable bounds, and formats clean ANSI SQL.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-2xl bg-[#1e293b] border border-[#334155] hover:border-cyan-500/40 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <GitBranch className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">
                1NF / 2NF / 3NF Normalizer
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Interactive educational module that parses table schemas & functional dependencies, flags anomalies, and automatically decomposes schemas into 3NF tables with foreign keys.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 rounded-2xl bg-[#1e293b] border border-[#334155] hover:border-indigo-500/40 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">
                Downloadable PDF Audit Reports
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Instantly compiles queries, detected bottlenecks, index recommendations, and query rewrites into publication-ready executive PDF audit reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mini-Project Callout */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-900/30 via-slate-800 to-indigo-900/30 border border-blue-500/30 text-center relative overflow-hidden shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-3">
              Ready to Optimize Your Database?
            </h3>
            <p className="text-slate-300 text-sm max-w-xl mx-auto mb-6">
              Paste your SQL queries into our analyzer workbench, inspect real-time performance scores, and generate production-grade index architectures.
            </p>
            <Link
              to="/analyzer"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-500/30 transition-all"
            >
              <Terminal className="w-4 h-4" />
              <span>Get Started in Workbench</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
