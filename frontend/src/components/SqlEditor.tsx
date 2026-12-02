import React, { useState, useEffect, useRef } from 'react';
import { Play, Sparkles, Trash2, Code2, BookOpen, ChevronDown } from 'lucide-react';

interface SqlEditorProps {
  value: string;
  onChange: (value: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  onSelectSample?: (sampleQuery: string) => void;
  sampleQueries?: Array<{ id: string; title: string; query: string; description: string }>;
}

export const SqlEditor: React.FC<SqlEditorProps> = ({
  value,
  onChange,
  onAnalyze,
  isLoading,
  onSelectSample,
  sampleQueries = []
}) => {
  const [showSamples, setShowSamples] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Calculate line numbers
  const linesCount = Math.max(1, value.split('\n').length);
  const lineNumbers = Array.from({ length: linesCount }, (_, i) => i + 1);

  // Keyboard shortcut Ctrl+Enter or Cmd+Enter to execute analysis
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onAnalyze();
    }
  };

  const formatSql = () => {
    let formatted = value;
    const keywords = [
      'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'JOIN', 'INNER JOIN', 'LEFT JOIN',
      'RIGHT JOIN', 'ON', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET',
      'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'CREATE TABLE',
      'CREATE INDEX', 'EXISTS', 'IN', 'NOT IN', 'LIKE', 'BETWEEN', 'AS'
    ];
    for (const kw of keywords) {
      const regex = new RegExp(`\\b${kw}\\b`, 'gi');
      formatted = formatted.replace(regex, kw);
    }
    onChange(formatted);
  };

  return (
    <div className="flex flex-col rounded-2xl bg-[#1e293b] border border-[#334155] shadow-xl overflow-hidden">
      {/* Top Bar / Controls */}
      <div className="flex flex-wrap items-center justify-between px-4 py-3 bg-[#0f172a]/90 border-b border-[#334155] gap-2">
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-xs font-mono text-blue-400">
            <Code2 className="w-3.5 h-3.5" />
            <span>SQL WORKBENCH</span>
          </div>
          <span className="text-xs text-slate-400 font-mono hidden sm:inline">
            PostgreSQL / ANSI SQL
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Sample Queries Dropdown */}
          {sampleQueries.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSamples(!showSamples)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-medium border border-slate-700 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                <span>Sample Queries</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {showSamples && (
                <div className="absolute right-0 mt-2 w-80 bg-[#1e293b] border border-slate-700 rounded-xl shadow-2xl z-30 py-2">
                  <div className="px-3 py-1 text-[11px] font-mono text-slate-400 uppercase tracking-wider border-b border-slate-700/60 mb-1">
                    Select Benchmark Anti-Pattern
                  </div>
                  {sampleQueries.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        onChange(s.query);
                        setShowSamples(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-slate-800/80 transition-colors group"
                    >
                      <div className="font-semibold text-slate-200 group-hover:text-blue-400">
                        {s.title}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {s.description}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Beautify */}
          <button
            type="button"
            onClick={formatSql}
            className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            title="Capitalize SQL Keywords"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Beautify</span>
          </button>

          {/* Clear */}
          <button
            type="button"
            onClick={() => onChange('')}
            className="flex items-center space-x-1 p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Clear Editor"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {/* Run Analysis CTA */}
          <button
            type="button"
            onClick={onAnalyze}
            disabled={isLoading || !value.trim()}
            className="flex items-center space-x-2 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-lg shadow-blue-500/20 transition-all group"
          >
            {isLoading ? (
              <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-white" />
            )}
            <span>Analyze & Optimize</span>
            <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 text-[9px] bg-blue-700/80 rounded border border-blue-400/30 text-blue-100 font-mono">
              Ctrl+↵
            </kbd>
          </button>
        </div>
      </div>

      {/* Editor Body with Line Numbers */}
      <div className="relative flex font-mono text-sm min-h-[220px] max-h-[460px] bg-[#090d16]">
        {/* Line numbers gutter */}
        <div className="select-none py-3 px-3 text-right bg-[#090d16]/90 border-r border-slate-800 text-slate-600 text-xs w-12 font-mono">
          {lineNumbers.map((num) => (
            <div key={num} className="leading-6">
              {num}
            </div>
          ))}
        </div>

        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="-- Paste your raw SQL query here...&#10;SELECT *&#10;FROM customers&#10;WHERE email = 'john@gmail.com';"
          className="flex-1 w-full p-3 bg-transparent text-slate-100 placeholder-slate-600 focus:outline-none resize-none font-mono text-sm leading-6 selection:bg-blue-600/30"
          rows={Math.max(8, linesCount)}
          spellCheck={false}
        />
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#0f172a] border-t border-slate-800 text-[11px] text-slate-500 font-mono">
        <div className="flex items-center space-x-4">
          <span>Lines: {linesCount}</span>
          <span>Chars: {value.length}</span>
        </div>
        <div>
          <span>Press Ctrl+Enter to optimize</span>
        </div>
      </div>
    </div>
  );
};
