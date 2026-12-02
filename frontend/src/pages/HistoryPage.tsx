import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  History,
  Search,
  Filter,
  Trash2,
  ExternalLink,
  RefreshCw,
  Terminal,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Gauge
} from 'lucide-react';
import { api } from '../services/api';
import { HistoryItem } from '../types';

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const data = await api.getHistory({
        search: search || undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        query_type: typeFilter !== 'all' ? typeFilter : undefined,
      });
      setHistoryList(data);
    } catch (err) {
      console.error('Failed to load history', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [categoryFilter, typeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Delete this query record from audit history?')) return;
    try {
      await api.deleteHistoryItem(id);
      setHistoryList((prev) => prev.filter((item) => item.id !== id));
      if (selectedRecord && selectedRecord.historyId === id) {
        setSelectedRecord(null);
      }
    } catch (err) {
      console.error('Failed to delete query record', err);
    }
  };

  const handleViewDetail = async (id: number) => {
    try {
      const detail = await api.getHistoryDetail(id);
      setSelectedRecord(detail);
    } catch (err) {
      console.error('Failed to fetch record detail', err);
    }
  };

  const getScoreBadge = (score: number) => {
    if (score >= 90) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    if (score >= 70) return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
    if (score >= 50) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-blue-400 uppercase tracking-wider mb-1">
            <History className="w-3.5 h-3.5" />
            <span>Audit Trail & Historical Telemetry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Query Execution History
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Search, filter, inspect, and benchmark previously analyzed queries.
          </p>
        </div>

        <button
          onClick={fetchHistory}
          className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 border border-slate-700 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-sm flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[240px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search query syntax or table names..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
          />
        </form>

        <div className="flex items-center space-x-3">
          {/* Category Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span>Score:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-[#090d16] border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none"
            >
              <option value="all">All Tiers</option>
              <option value="Excellent">Excellent (90-100)</option>
              <option value="Good">Good (70-89)</option>
              <option value="Moderate">Moderate (50-69)</option>
              <option value="Poor">Poor (0-49)</option>
            </select>
          </div>

          {/* Type Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-slate-400">
            <span>Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-[#090d16] border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="SELECT">SELECT</option>
              <option value="UPDATE">UPDATE</option>
              <option value="INSERT">INSERT</option>
              <option value="DELETE">DELETE</option>
            </select>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="rounded-2xl bg-[#1e293b] border border-[#334155] shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0f172a] border-b border-slate-700 text-slate-400 font-mono uppercase text-[11px]">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Query Excerpt</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Cost Units</th>
                <th className="py-3 px-4">Gain</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 font-mono">
                    <span className="inline-block w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2" />
                    Loading audit trail...
                  </td>
                </tr>
              ) : historyList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No historical queries match your filters. Analyze a query to populate history!
                  </td>
                </tr>
              ) : (
                historyList.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => handleViewDetail(item.id)}
                    className="hover:bg-slate-800/60 cursor-pointer transition-colors group"
                  >
                    <td className="py-3.5 px-4 font-mono text-slate-500">#{item.id}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-200 max-w-xs truncate">
                      {item.query_text.replace(/\s+/g, ' ')}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {item.query_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${getScoreBadge(item.performance_score)}`}>
                        {item.performance_score} / 100
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      {item.execution_cost} units
                    </td>
                    <td className="py-3.5 px-4 font-mono text-emerald-400">
                      {item.improvement_pct > 0 ? `+${item.improvement_pct}%` : 'Baseline'}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                      {new Date(item.created_at).toLocaleDateString()} {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={(e) => handleDelete(item.id, e)}
                        className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Delete query record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1e293b] border border-[#334155] rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <span>Query Audit Record #{selectedRecord.historyId}</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold border ${getScoreBadge(selectedRecord.performanceScore)}`}>
                    Score: {selectedRecord.performanceScore}/100
                  </span>
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Executed at {new Date(selectedRecord.analyzedAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Original Query */}
            <div>
              <h4 className="text-xs font-mono uppercase text-slate-400 mb-1">Original Query:</h4>
              <pre className="p-3 bg-[#090d16] rounded-xl text-xs font-mono text-slate-200 whitespace-pre-wrap border border-slate-800">
                {selectedRecord.query}
              </pre>
            </div>

            {/* Optimized Query Rewrite */}
            {selectedRecord.rewrite?.optimizedQuery && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-mono uppercase text-emerald-400">Optimized Rewrite:</h4>
                  <span className="text-xs text-emerald-400 font-mono font-bold">
                    +{selectedRecord.rewrite.improvementPercentage}% speedup
                  </span>
                </div>
                <pre className="p-3 bg-[#090d16] rounded-xl text-xs font-mono text-emerald-300 whitespace-pre-wrap border border-emerald-500/20">
                  {selectedRecord.rewrite.optimizedQuery}
                </pre>
              </div>
            )}

            {/* Index Recommendations */}
            {selectedRecord.indexRecommendations?.length > 0 && (
              <div>
                <h4 className="text-xs font-mono uppercase text-purple-400 mb-2">Recommended Index:</h4>
                <div className="space-y-2">
                  {selectedRecord.indexRecommendations.map((r: any, idx: number) => (
                    <div key={idx} className="p-3 rounded-lg bg-[#090d16] border border-slate-800 text-xs space-y-1">
                      <div className="font-mono text-blue-300">{r.sql}</div>
                      <div className="text-slate-400 text-[11px]">{r.reason}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-700">
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
