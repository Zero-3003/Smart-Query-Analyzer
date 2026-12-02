import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  ExternalLink,
  RefreshCw,
  Calendar,
  CheckCircle2,
  Database,
  Printer
} from 'lucide-react';
import { api } from '../services/api';
import { ReportItem } from '../types';

export const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeReport, setActiveReport] = useState<ReportItem | null>(null);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const data = await api.getReports();
      setReports(data);
    } catch (err) {
      console.error('Failed to load reports', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDownload = (pdfUrl?: string) => {
    if (!pdfUrl) {
      alert('PDF report file path is being generated.');
      return;
    }
    window.open(pdfUrl, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
            <FileText className="w-3.5 h-3.5" />
            <span>Auditing & Governance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Generated Performance Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Downloadable audit reports containing execution cost breakdowns, index recommendations, and query rewrites.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 border border-slate-700 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Reports Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoading ? (
          <div className="col-span-full py-16 text-center text-slate-500 font-mono text-xs">
            <span className="inline-block w-4 h-4 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mr-2" />
            Loading generated reports...
          </div>
        ) : reports.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-500 text-xs bg-[#1e293b] rounded-2xl border border-slate-800 p-8">
            <FileText className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="font-semibold text-slate-300">No reports generated yet.</p>
            <p className="text-slate-500 mt-1">
              Analyze a query in the Query Workbench and click "Download PDF Report" to save an audit log!
            </p>
          </div>
        ) : (
          reports.map((report) => (
            <div
              key={report.id}
              className="p-5 rounded-2xl bg-[#1e293b] border border-[#334155] hover:border-cyan-500/40 transition-all shadow-md flex flex-col justify-between space-y-4 group"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    REPORT #{report.id}
                  </span>
                  <div className="flex items-center space-x-1 text-[11px]">
                    <Calendar className="w-3 h-3 text-slate-500" />
                    <span>{new Date(report.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">
                  {report.report_title}
                </h3>

                <p className="text-xs text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                  {report.summary || 'SQL query audit with cost estimation, index recommendations, and SARGable rewrites.'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => setActiveReport(report)}
                  className="text-xs font-medium text-slate-400 hover:text-white flex items-center space-x-1 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Preview Snapshot</span>
                </button>

                <button
                  onClick={() => handleDownload(report.pdf_url)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Snapshot Preview Modal */}
      {activeReport && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1e293b] border border-[#334155] rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  {activeReport.report_title}
                </h3>
                <span className="text-xs font-mono text-cyan-400">
                  Audit Snapshot #{activeReport.id}
                </span>
              </div>
              <button
                onClick={() => setActiveReport(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-[#090d16] rounded-xl text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed border border-slate-800">
              {JSON.stringify(activeReport.report_data, null, 2)}
            </div>

            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-700">
              <button
                onClick={() => handleDownload(activeReport.pdf_url)}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Official PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
