import React from 'react';
import { Substation } from '../types';
import { X, TrendingUp, Zap, Radio, ShieldCheck, Activity } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

interface LoadProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  substation: Substation | null;
}

export default function LoadProfileModal({ isOpen, onClose, substation }: LoadProfileModalProps) {
  if (!isOpen || !substation) return null;

  // Generate a realistic 24h load profile based on the substation's actual existing capacity
  const baseLoad = substation.existing;
  const ceiling = substation.capacityCeiling;

  // Realist demand curve: dipping in early morning, rising at 9 AM, hitting peak at 6-8 PM
  const periods = [
    { hour: '00:00', multiplier: 0.45 },
    { hour: '02:00', multiplier: 0.38 },
    { hour: '04:00', multiplier: 0.32 },
    { hour: '06:00', multiplier: 0.40 },
    { hour: '08:00', multiplier: 0.65 },
    { hour: '10:00', multiplier: 0.85 },
    { hour: '12:00', multiplier: 0.90 },
    { hour: '14:00', multiplier: 0.82 },
    { hour: '16:00', multiplier: 0.78 },
    { hour: '18:00', multiplier: 0.98 },
    { hour: '20:00', multiplier: 0.95 },
    { hour: '22:00', multiplier: 0.70 }
  ];

  const profileData = periods.map(p => {
    const activeLoad = Number((baseLoad * p.multiplier).toFixed(1));
    const queuedContribution = Number((substation.queued * (p.multiplier * 0.7)).toFixed(1));
    const isOverload = activeLoad + queuedContribution > ceiling;

    return {
      time: p.hour,
      'Active Load (MW)': activeLoad,
      'Queued Renewables (MW)': queuedContribution,
      'Total Demand (MW)': Number((activeLoad + queuedContribution).toFixed(1)),
      'Safe Threshold (MW)': ceiling,
      status: isOverload ? 'OVERLOAD' : 'NOMINAL'
    };
  });

  const aggregatePeak = Math.max(...profileData.map(d => d['Total Demand (MW)']));
  const safeMarginPercentage = Number(((1 - (aggregatePeak / ceiling)) * 100).toFixed(1));

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-xs font-sans">
      <div className="w-full max-w-3xl bg-surface-container-lowest rounded-xl border border-outline-variant shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-primary-container text-white p-lg flex justify-between items-center border-b border-outline">
          <div>
            <div className="flex items-center gap-sm">
              <Activity className="w-5 h-5 text-secondary-container" />
              <h3 className="text-title-sm font-bold text-white">{substation.name} — Real-Time Load Profile</h3>
            </div>
            <p className="font-data-mono text-data-mono text-[#94a3b8] text-[11px] uppercase mt-1">
              UUID: {substation.id} | Entity: {substation.entity} | Limit: {substation.capacityCeiling} MW
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-[#bec6e0]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Real-time statistics Grid */}
        <div className="grid grid-cols-4 gap-md p-lg bg-surface border-b border-outline-variant">
          <div className="bg-surface-container-lowest p-sm border border-outline-variant rounded-lg">
            <span className="text-label-caps text-outline uppercase text-[10px]">Nominal Voltage</span>
            <p className="text-title-sm font-bold text-primary flex items-center gap-xs mt-1">
              <Zap className="w-4 h-4 text-secondary" />
              {substation.voltage}
            </p>
          </div>
          <div className="bg-surface-container-lowest p-sm border border-outline-variant rounded-lg">
            <span className="text-label-caps text-outline uppercase text-[10px]">Peak Demand</span>
            <p className="text-title-sm font-bold text-primary mt-1">
              {aggregatePeak.toFixed(1)} MW
            </p>
          </div>
          <div className="bg-surface-container-lowest p-sm border border-outline-variant rounded-lg">
            <span className="text-label-caps text-outline uppercase text-[10px]">Frequency stability</span>
            <p className="text-title-sm font-bold text-green-600 flex items-center gap-xs mt-1">
              <Radio className="w-4 h-4 animate-pulse" />
              {substation.gridFrequency?.toFixed(2) || '50.00'} Hz
            </p>
          </div>
          <div className="bg-surface-container-lowest p-sm border border-outline-variant rounded-lg">
            <span className="text-label-caps text-outline uppercase text-[10px]">Safe Grid Margin</span>
            <p className={`text-title-sm font-bold mt-1 ${safeMarginPercentage < 15 ? 'text-error' : 'text-green-600'}`}>
              {safeMarginPercentage}% {safeMarginPercentage < 15 ? 'CRITICAL' : 'SAFE'}
            </p>
          </div>
        </div>

        {/* Live Recharts Canvas */}
        <div className="p-lg space-y-md">
          <div className="flex justify-between items-center">
            <h4 className="text-body-sm font-bold text-primary uppercase tracking-wide">24-Hour Generative Load Distribution & Queued Capacity</h4>
            <span className="flex items-center gap-1 text-[11px] bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              Grid Integrated
            </span>
          </div>

          <div className="h-[280px] w-full font-mono text-[11px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={profileData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#785a00" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#785a00" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorRenew" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef0" />
                <XAxis dataKey="time" stroke="#76777d" />
                <YAxis stroke="#76777d" unit=" MW" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #c6c6cd', fontFamily: 'monospace' }} 
                />
                <Legend iconType="circle" />
                <Area type="monotone" dataKey="Active Load (MW)" stroke="#785a00" fillOpacity={1} fill="url(#colorActive)" strokeWidth={2} />
                <Area type="monotone" dataKey="Queued Renewables (MW)" stroke="#10b981" fillOpacity={1} fill="url(#colorRenew)" strokeWidth={2} />
                <Area type="monotone" dataKey="Safe Threshold (MW)" stroke="#ba1a1a" strokeDasharray="5 5" fill="none" strokeWidth={1} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Load optimization advice */}
          <div className="bg-[#fafafa] p-md rounded-lg border border-outline-variant flex gap-sm items-start">
            <TrendingUp className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h5 className="text-body-sm font-bold text-primary">Peak Load Prediction & Integrated Stability Strategy:</h5>
              <p className="text-body-sm text-on-surface-variant leading-relaxed">
                Substation peak load typically clusters around 18:00 to 20:00 (Evening Industrial Shift). Queued developer renewable connections can offset up to {(substation.queued * 0.7).toFixed(1)} MW of carbon-heavy grid supply during daylight hours. To avoid overload at sunset, dispatching a local battery storage system (BESS) is highly recommended.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-md border-t border-outline-variant flex justify-end bg-surface-container-low">
          <button
            onClick={onClose}
            className="px-lg h-9 bg-primary text-white font-bold text-body-sm rounded-lg hover:bg-gray-800 transition-colors"
          >
            Close Analysis
          </button>
        </div>

      </div>
    </div>
  );
}
