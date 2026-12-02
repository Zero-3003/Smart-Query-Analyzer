import React, { useState, useEffect } from 'react';
import {
  GitBranch,
  Play,
  Copy,
  Check,
  BookOpen,
  CheckCircle2,
  AlertOctagon,
  AlertTriangle,
  Database,
  ArrowRight,
  Sparkles,
  Layers
} from 'lucide-react';
import { api } from '../services/api';
import { NormalizeResponse } from '../types';

export const NormalizationPage: React.FC = () => {
  const [relation, setRelation] = useState<string>(
    "StudentCourse(\n  student_id,\n  course_id,\n  student_name,\n  course_name,\n  faculty_name,\n  grade\n)"
  );
  const [fds, setFds] = useState<string>(
    "student_id, course_id -> grade\nstudent_id -> student_name\ncourse_id -> course_name, faculty_name"
  );
  const [samples, setSamples] = useState<Array<{ id: string; title: string; description: string; relation: string; functionalDependencies: string }>>([]);
  const [result, setResult] = useState<NormalizeResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedDdl, setCopiedDdl] = useState<boolean>(false);

  useEffect(() => {
    const fetchSamples = async () => {
      try {
        const data = await api.getNormalizationSamples();
        setSamples(data);
      } catch (err) {
        console.error('Failed to load normalization samples', err);
      }
    };
    fetchSamples();
    handleCheck();
  }, []);

  const handleCheck = async () => {
    if (!relation.trim()) return;
    setIsLoading(true);
    try {
      const data = await api.checkNormalization(relation, fds);
      setResult(data);
    } catch (err) {
      console.error('Normalization analysis error', err);
    } finally {
      setIsLoading(false);
    }
  };

  const copySqlDdl = () => {
    if (!result?.sqlDdl) return;
    navigator.clipboard.writeText(result.sqlDdl);
    setCopiedDdl(true);
    setTimeout(() => setCopiedDdl(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-purple-400 uppercase tracking-wider mb-1">
            <GitBranch className="w-3.5 h-3.5" />
            <span>Relational Schema Theory Workbench</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Database Normalization Checker (1NF / 2NF / 3NF)
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Analyze functional dependencies, detect partial and transitive update anomalies, and decompose into Boyce-Codd / 3NF schemas.
          </p>
        </div>

        {/* Academic Tag */}
        <div className="px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-mono flex items-center space-x-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Core RDBMS Syllabus Module</span>
        </div>
      </div>

      {/* Input Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Relation & FD Editors */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-5 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono font-bold uppercase text-slate-300 flex items-center space-x-1.5">
                <Database className="w-4 h-4 text-blue-400" />
                <span>Relation Schema: Table(attribute1, attribute2, ...)</span>
              </label>
              <span className="text-[11px] text-slate-400 font-mono">ANSI SQL Table Definition</span>
            </div>
            <textarea
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              rows={4}
              placeholder="Student(student_id, course_id, student_name, course_name, grade)"
              className="w-full p-3 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-purple-500"
            />

            <div className="flex items-center justify-between pt-2">
              <label className="text-xs font-mono font-bold uppercase text-slate-300 flex items-center space-x-1.5">
                <Layers className="w-4 h-4 text-purple-400" />
                <span>Functional Dependencies (FDs): LHS -&gt; RHS (One per line)</span>
              </label>
              <span className="text-[11px] text-slate-400 font-mono">Optional (Auto-inferred if empty)</span>
            </div>
            <textarea
              value={fds}
              onChange={(e) => setFds(e.target.value)}
              rows={4}
              placeholder="student_id -> student_name&#10;course_id -> course_name"
              className="w-full p-3 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-purple-300 font-mono focus:outline-none focus:border-purple-500"
            />

            <div className="flex justify-end pt-2">
              <button
                onClick={handleCheck}
                disabled={isLoading || !relation.trim()}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-500/25 transition-all"
              >
                {isLoading ? (
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-white" />
                )}
                <span>Check Normalization Level</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Col: Curated Textbook Scenarios */}
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-lg space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center space-x-2">
              <BookOpen className="w-4 h-4 text-blue-400" />
              <span>Textbook Benchmark Scenarios</span>
            </h3>
            <p className="text-xs text-slate-400">
              Load classic academic relational schemas with known anomalies:
            </p>

            <div className="space-y-2 pt-1">
              {samples.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setRelation(s.relation);
                    setFds(s.functionalDependencies);
                  }}
                  className="w-full text-left p-3 rounded-xl bg-[#090d16] hover:bg-slate-800 border border-slate-800 hover:border-purple-500/40 transition-all group"
                >
                  <div className="text-xs font-bold text-slate-200 group-hover:text-purple-400">
                    {s.title}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                    {s.description}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Analysis Results */}
      {result && (
        <div className="space-y-6 pt-4 border-t border-slate-800">
          {/* Normal Forms Badges & Diagnosis */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {/* Overall Status */}
            <div className="p-4 rounded-xl bg-[#1e293b] border border-[#334155] shadow-sm flex flex-col justify-between">
              <span className="text-[11px] font-mono text-slate-400 uppercase">CURRENT STATUS</span>
              <div className="text-lg font-black font-mono text-purple-400 mt-1">
                {result.currentNormalForm}
              </div>
            </div>

            {/* 1NF */}
            <div className={`p-4 rounded-xl bg-[#1e293b] border ${result.is1NF ? 'border-emerald-500/30' : 'border-rose-500/30'} shadow-sm flex flex-col justify-between`}>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">1NF (ATOMICITY)</span>
                {result.is1NF ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertOctagon className="w-4 h-4 text-rose-400" />}
              </div>
              <div className={`text-sm font-bold mt-2 font-mono ${result.is1NF ? 'text-emerald-400' : 'text-rose-400'}`}>
                {result.is1NF ? 'Passed (No Repeating Groups)' : 'Violated'}
              </div>
            </div>

            {/* 2NF */}
            <div className={`p-4 rounded-xl bg-[#1e293b] border ${result.is2NF ? 'border-emerald-500/30' : 'border-rose-500/30'} shadow-sm flex flex-col justify-between`}>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">2NF (PARTIAL KEY DEP)</span>
                {result.is2NF ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-rose-400" />}
              </div>
              <div className={`text-sm font-bold mt-2 font-mono ${result.is2NF ? 'text-emerald-400' : 'text-rose-400'}`}>
                {result.is2NF ? 'Passed (Full Key Dependency)' : 'Violated (Partial Key Dependency)'}
              </div>
            </div>

            {/* 3NF */}
            <div className={`p-4 rounded-xl bg-[#1e293b] border ${result.is3NF ? 'border-emerald-500/30' : 'border-rose-500/30'} shadow-sm flex flex-col justify-between`}>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">3NF (TRANSITIVE DEP)</span>
                {result.is3NF ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-rose-400" />}
              </div>
              <div className={`text-sm font-bold mt-2 font-mono ${result.is3NF ? 'text-emerald-400' : 'text-rose-400'}`}>
                {result.is3NF ? 'Passed (No Transitivity)' : 'Violated (Transitive Dependency)'}
              </div>
            </div>
          </div>

          {/* Theoretical Explanation */}
          <div className="p-6 rounded-2xl bg-[#1e293b] border border-[#334155] shadow-lg space-y-3">
            <h3 className="text-xs font-mono uppercase text-purple-400 font-bold flex items-center space-x-2">
              <Sparkles className="w-4 h-4" />
              <span>Normalization Proof & Diagnostic</span>
            </h3>
            <div className="text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed p-4 rounded-xl bg-[#090d16] border border-slate-800">
              {result.explanation}
            </div>
          </div>

          {/* Corrected 3NF Decomposed Schema & DDL */}
          <div className="p-6 rounded-2xl bg-[#1e293b] border border-emerald-500/30 shadow-lg space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Lossless 3NF Decomposed Schema ({result.correctedTables.length} Tables)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Guarantees no update anomalies while preserving functional dependencies
                </p>
              </div>

              <button
                onClick={copySqlDdl}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors"
              >
                {copiedDdl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedDdl ? 'Copied DDL!' : 'Copy PostgreSQL DDL'}</span>
              </button>
            </div>

            {/* Decomposed Tables Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {result.correctedTables.map((t, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-[#090d16] border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="font-mono font-bold text-xs text-blue-400">{t.tableName}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400">
                      3NF Table
                    </span>
                  </div>

                  <div className="text-xs font-mono space-y-1 pt-1">
                    <div className="text-slate-400">
                      <span className="text-amber-400 font-bold">PK: </span>
                      {t.primaryKey.join(', ')}
                    </div>
                    <div className="text-slate-400">
                      <span className="text-emerald-400 font-bold">Attributes: </span>
                      {t.attributes.join(', ')}
                    </div>
                    {t.foreignKeys.length > 0 && (
                      <div className="text-slate-400">
                        <span className="text-purple-400 font-bold">FK: </span>
                        {t.foreignKeys.join('; ')}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Generated SQL DDL */}
            <div className="pt-2">
              <span className="text-[11px] font-mono uppercase text-slate-400 font-bold">Generated PostgreSQL DDL:</span>
              <pre className="mt-2 p-4 rounded-xl bg-[#090d16] border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {result.sqlDdl}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
