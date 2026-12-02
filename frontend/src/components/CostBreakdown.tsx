import React from 'react';
import { Cpu, HardDrive, Network, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { CostEstimate } from '../types';

interface CostBreakdownProps {
  cost: CostEstimate;
}

export const CostBreakdown: React.FC<CostBreakdownProps> = ({ cost }) => {
  const getComplexityColor = (comp: string) => {
    switch (comp.toLowerCase()) {
      case 'low':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'medium':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      case 'high':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      default:
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {/* Estimated Execution Cost */}
      <div className="p-4 rounded-xl bg-[#1e293b] border border-[#334155] shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
          <span>EXECUTION COST</span>
          <Cpu className="w-4 h-4 text-blue-400" />
        </div>
        <div className="mt-2">
          <div className="text-2xl font-bold font-mono text-white">
            {cost.executionCost}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Calibrated Cost Units
          </p>
        </div>
      </div>

      {/* Query Complexity Tier */}
      <div className="p-4 rounded-xl bg-[#1e293b] border border-[#334155] shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
          <span>COMPLEXITY TIER</span>
          <AlertTriangle className="w-4 h-4 text-amber-400" />
        </div>
        <div className="mt-2">
          <div className="text-xl font-bold font-mono text-white">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getComplexityColor(cost.complexity)}`}>
              {cost.complexity}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Combinatoric Index Depth
          </p>
        </div>
      </div>

      {/* Sequential Scans Count */}
      <div className="p-4 rounded-xl bg-[#1e293b] border border-[#334155] shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
          <span>SEQ TABLE SCANS</span>
          <HardDrive className="w-4 h-4 text-purple-400" />
        </div>
        <div className="mt-2">
          <div className="text-2xl font-bold font-mono text-white">
            {cost.tableScans}
          </div>
          <div className="flex items-center space-x-1 mt-0.5">
            <span className="text-[11px] text-slate-400">Scan Risk:</span>
            <span className={`text-[11px] font-mono font-bold ${cost.scanProbability > 50 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {cost.scanProbability}%
            </span>
          </div>
        </div>
      </div>

      {/* Expected Latency */}
      <div className="p-4 rounded-xl bg-[#1e293b] border border-[#334155] shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
          <span>EXPECTED LATENCY</span>
          <Clock className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="mt-2">
          <div className="text-sm font-semibold text-white truncate" title={cost.expectedLatency}>
            {cost.expectedLatency}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
            Buffer: {cost.ioBufferImpact}
          </p>
        </div>
      </div>
    </div>
  );
};
