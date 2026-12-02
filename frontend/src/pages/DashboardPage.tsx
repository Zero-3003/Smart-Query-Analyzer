import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Layers,
  Sparkles,
  FileText,
  TrendingUp,
  Cpu,
  ArrowUpRight,
  RefreshCw,
  Terminal,
  Zap,
  BarChart3
} from 'lucide-react';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { api } from '../services/api';
import { DashboardSummary } from '../types';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboard = async () => {
    setIsLoading(true);
    try {
      const summary = await api.getAnalyticsSummary();
      setData(summary);
    } catch (err) {
      console.error('Failed to load dashboard statistics', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-blue-400 uppercase tracking-wider mb-1">
            <Activity className="w-3.5 h-3.5" />
            <span>Telemetry & Execution Metrics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Database Performance Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time analytics across query execution plans, index recommendations, and cost trends.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchDashboard}
            disabled={isLoading}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 border border-slate-700 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            to="/analyzer"
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white shadow-lg shadow-blue-500/20 transition-all"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Analyze Query</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Total Queries */}
        <div className="p-5 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>TOTAL QUERIES</span>
            <Terminal className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-4">
            <div className="text-2xl font-black font-mono text-white">
              {data ? data.totalQueries : '--'}
            </div>
            <div className="flex items-center space-x-1 mt-1 text-[11px] text-emerald-400 font-mono">
              <TrendingUp className="w-3 h-3" />
              <span>+18% from last week</span>
            </div>
          </div>
        </div>

        {/* Card 2: Average Score */}
        <div className="p-5 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>AVG PERF SCORE</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-4">
            <div className="text-2xl font-black font-mono text-emerald-400">
              {data ? `${data.avgScore}/100` : '--'}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              Good Baseline Health
            </div>
          </div>
        </div>

        {/* Card 3: Index Recommendations */}
        <div className="p-5 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>INDEX RECS</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-4">
            <div className="text-2xl font-black font-mono text-purple-400">
              {data ? data.totalRecommendations : '--'}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              Covering & B-Trees
            </div>
          </div>
        </div>

        {/* Card 4: Optimized Queries */}
        <div className="p-5 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>OPTIMIZED REWRITES</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-4">
            <div className="text-2xl font-black font-mono text-amber-400">
              {data ? data.optimizedQueriesCount : '--'}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              SARGable rewrites
            </div>
          </div>
        </div>

        {/* Card 5: Saved Reports */}
        <div className="p-5 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>SAVED REPORTS</span>
            <FileText className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-4">
            <div className="text-2xl font-black font-mono text-cyan-400">
              {data ? data.savedReportsCount : '--'}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              PDF Audit Records
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid: 4 Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graph 1: Query Activity (Line Chart) */}
        <div className="p-5 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-lg flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Activity className="w-4 h-4 text-blue-400" />
                <span>Query Activity & Frequency</span>
              </h3>
              <p className="text-xs text-slate-400">Daily queries evaluated over the past week</p>
            </div>
            <span className="text-xs font-mono text-blue-400 px-2 py-0.5 rounded bg-blue-500/10">Line Chart</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.activityChart || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="count" name="Queries Analyzed" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graph 2: Query Types Breakdown (Pie Chart) */}
        <div className="p-5 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-lg flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-purple-400" />
                <span>Query Types Classification</span>
              </h3>
              <p className="text-xs text-slate-400">Distribution of DML & DDL operations</p>
            </div>
            <span className="text-xs font-mono text-purple-400 px-2 py-0.5 rounded bg-purple-500/10">Donut Pie Chart</span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.queryTypeChart || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }: { name?: string; percent?: number }) => `${name ?? ''} ${((percent ?? 0) * 100).toFixed(0)}%`}
                >
                  {(data?.queryTypeChart || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graph 3: Performance Trends (Area Chart) */}
        <div className="p-5 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-lg flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>Score vs Execution Cost Trends</span>
              </h3>
              <p className="text-xs text-slate-400">Average performance score compared against estimated cost</p>
            </div>
            <span className="text-xs font-mono text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10">Area Chart</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.performanceTrends || []}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area type="monotone" dataKey="score" name="Perf Score (0-100)" stroke="#10b981" fillOpacity={1} fill="url(#scoreGrad)" />
                <Area type="monotone" dataKey="cost" name="Execution Cost Units" stroke="#ef4444" fillOpacity={1} fill="url(#costGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graph 4: Score Distribution (Bar Chart) */}
        <div className="p-5 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-lg flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-amber-400" />
                <span>Optimization Health Distribution</span>
              </h3>
              <p className="text-xs text-slate-400">Total queries segmented by score categories</p>
            </div>
            <span className="text-xs font-mono text-amber-400 px-2 py-0.5 rounded bg-amber-500/10">Bar Chart</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.scoreDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="range" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" name="Query Count" fill="#3b82f6" radius={[6, 6, 0, 0]}>
                  {(data?.scoreDistribution || []).map((entry, index) => {
                    const colors = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'];
                    return <Cell key={`bar-${index}`} fill={colors[index % colors.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
