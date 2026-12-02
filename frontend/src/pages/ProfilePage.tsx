import React from 'react';
import { User, Mail, Calendar, ShieldCheck, Database, Zap, Award } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const ProfilePage: React.FC = () => {
  const { user, isAuthenticated, loginAsDemo } = useAuth();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Database Architect Profile
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Manage your query optimization credentials, project permissions, and database cloud credentials.
        </p>
      </div>

      {/* Profile Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-xl space-y-6">
        <div className="flex flex-wrap items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-blue-500/20">
            {user?.name?.charAt(0) || 'D'}
          </div>

          <div>
            <h2 className="text-xl font-bold text-white flex items-center space-x-2">
              <span>{user?.name || 'Demo Engineer'}</span>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20">
                PRO RDBMS
              </span>
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-1 font-mono">
              <span className="flex items-center space-x-1">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span>{user?.email || 'demo@smartquery.io'}</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>Active Member</span>
              </span>
            </div>
          </div>
        </div>

        {/* Credentials / Status */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-700">
          <div className="p-4 rounded-xl bg-[#090d16] border border-slate-800 space-y-1">
            <span className="text-[11px] font-mono text-slate-500 uppercase">ROLE</span>
            <div className="text-sm font-bold text-slate-200">Database Optimizer DBA</div>
          </div>

          <div className="p-4 rounded-xl bg-[#090d16] border border-slate-800 space-y-1">
            <span className="text-[11px] font-mono text-slate-500 uppercase">DATABASE TARGET</span>
            <div className="text-sm font-bold text-emerald-400 flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Neon PostgreSQL Cloud</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#090d16] border border-slate-800 space-y-1">
            <span className="text-[11px] font-mono text-slate-500 uppercase">ACADEMIC LEVEL</span>
            <div className="text-sm font-bold text-purple-400">3rd-Year B.Tech RDBMS</div>
          </div>
        </div>
      </div>
    </div>
  );
};
