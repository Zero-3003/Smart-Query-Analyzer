import React from 'react';
import { Gauge, ShieldAlert, CheckCircle2, AlertTriangle, AlertOctagon } from 'lucide-react';

interface ScoreMeterProps {
  score: number;
  category: 'Excellent' | 'Good' | 'Moderate' | 'Poor' | string;
  size?: 'sm' | 'md' | 'lg';
}

export const ScoreMeter: React.FC<ScoreMeterProps> = ({ score, category, size = 'md' }) => {
  // Determine color palette based on score
  const getColor = () => {
    if (score >= 90) return {
      stroke: '#10b981',
      text: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
      label: 'Excellent',
      icon: CheckCircle2
    };
    if (score >= 70) return {
      stroke: '#3b82f6',
      text: 'text-blue-400',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/30',
      label: 'Good',
      icon: Gauge
    };
    if (score >= 50) return {
      stroke: '#f59e0b',
      text: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      label: 'Moderate',
      icon: AlertTriangle
    };
    return {
      stroke: '#ef4444',
      text: 'text-rose-400',
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/30',
      label: 'Poor',
      icon: AlertOctagon
    };
  };

  const theme = getColor();
  const Icon = theme.icon;

  // SVG circular progress calculation
  const radius = size === 'lg' ? 52 : (size === 'sm' ? 28 : 42);
  const strokeWidth = size === 'lg' ? 9 : (size === 'sm' ? 6 : 8);
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const svgSize = (radius + strokeWidth) * 2;

  return (
    <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#1e293b]/90 border border-[#334155] shadow-lg">
      <div className="relative flex items-center justify-center" style={{ width: svgSize, height: svgSize }}>
        <svg className="transform -rotate-90" width={svgSize} height={svgSize}>
          {/* Background circle */}
          <circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            stroke="#334155"
            strokeWidth={strokeWidth}
            fill="transparent"
            className="opacity-40"
          />
          {/* Dynamic Score Ring */}
          <circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            stroke={theme.stroke}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 1s ease-in-out',
            }}
          />
        </svg>

        {/* Center score readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`font-mono font-extrabold tracking-tight ${size === 'lg' ? 'text-3xl' : (size === 'sm' ? 'text-base' : 'text-2xl')} text-white`}>
            {score}
          </span>
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
            / 100
          </span>
        </div>
      </div>

      {/* Category Pill */}
      <div className={`mt-3 flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${theme.bg} ${theme.text} ${theme.border}`}>
        <Icon className="w-3.5 h-3.5" />
        <span>{category || theme.label}</span>
      </div>

      <p className="mt-2 text-[11px] text-slate-400 text-center font-mono">
        {score >= 90 ? 'Production Ready (Fast)' : (score >= 70 ? 'Performant Query' : (score >= 50 ? 'Optimization Recommended' : 'High Resource Drain'))}
      </p>
    </div>
  );
};
