import React, { useState } from 'react';
import { Substation } from '../types';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import { Zap, Gauge, Heart, Clock, TrendingUp, AlertCircle, FileText } from 'lucide-react';

interface MetricsDashboardProps {
  substations: Substation[];
}

export default function MetricsDashboard({ substations }: MetricsDashboardProps) {
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>('');

  // Computations
  const filteredSubs = selectedStateFilter 
    ? substations.filter(s => s.state === selectedStateFilter) 
    : substations;

  const totalExisting = filteredSubs.reduce((acc, curr) => acc + curr.existing, 0);
  const totalQueued = filteredSubs.reduce((acc, curr) => acc + curr.queued, 0);
  const avgHealth = filteredSubs.reduce((acc, curr) => acc + curr.healthScore, 0) / (filteredSubs.length || 1);
  const highOverloadCount = filteredSubs.filter(s => (s.currentLoadPercentage || 0) > 80).length;

  // Chart 1: State Generation Breakdown
  const statesGrouped = ['maharashtra', 'karnataka', 'gujarat'].map(st => {
    const subs = substations.filter(s => s.state === st);
    return {
      state: st.charAt(0).toUpperCase() + st.slice(1),
      'Existing Gen (MW)': Number(subs.reduce((acc, curr) => acc + curr.existing, 0).toFixed(0)),
      'Queued Gen (MW)': Number(subs.reduce((acc, curr) => acc + curr.queued, 0).toFixed(0))
    };
  });

  // Chart 2: Grid Mix Entity summary
  const entitiesGrouped = ['MAHATRANSCO', 'KPTCL', 'GETCO'].map(ent => {
    const subs = substations.filter(s => s.entity === ent);
    return {
      name: ent,
      value: Number(subs.reduce((acc, curr) => acc + curr.existing, 0).toFixed(0))
    };
  });

  // Chart 3: Load vs Cap limit comparison for top 6 subs
  const topSubstats = [...filteredSubs]
    .sort((a,b) => b.existing - a.existing)
    .slice(0, 6)
    .map(s => ({
      name: s.name.split(' ')[0],
      'Load (MW)': s.existing,
      'Ceiling (MW)': s.capacityCeiling
    }));

  const COLORS = ['#785a00', '#fdc425', '#111827', '#009668'];

  return (
    <div className="p-lg space-y-lg overflow-y-auto h-full custom-scrollbar font-sans bg-surface">
      
      {/* Overview Stats */}
      <header className="flex justify-between items-center bg-white p-md rounded-xl border border-outline-variant shadow-xs">
        <div>
          <h2 className="text-headline-md font-bold text-primary tracking-tight">Enterprise Asset Metrics</h2>
          <p className="text-body-sm text-on-surface-variant">Real-time aggregate data and performance analytics across transmission systems.</p>
        </div>
        <div className="flex items-center gap-sm">
          <label className="text-label-caps text-outline text-[11px] uppercase font-bold">Filter Region Scope</label>
          <select 
            value={selectedStateFilter}
            onChange={(e) => setSelectedStateFilter(e.target.value)}
            className="h-9 border border-outline rounded-lg bg-surface text-body-sm font-body-sm px-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
          >
            <option value="">All Regions</option>
            <option value="maharashtra">Maharashtra</option>
            <option value="karnataka">Karnataka</option>
            <option value="gujarat">Gujarat</option>
          </select>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-md">
        <div className="bg-white p-md border border-outline-variant rounded-xl flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-label-caps text-outline uppercase text-[10px] block">Active Capacity</span>
            <span className="text-headline-md font-black tracking-tight text-primary">{(totalExisting / 1000).toFixed(3)} GW</span>
            <span className="text-[11px] text-green-600 block font-medium">⚡ Live on Grid Busbars</span>
          </div>
          <div className="w-12 h-12 bg-surface-container rounded-lg flex items-center justify-center text-secondary">
            <Zap className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-md border border-outline-variant rounded-xl flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-label-caps text-outline uppercase text-[10px] block">Queued Connection Queue</span>
            <span className="text-headline-md font-black tracking-tight text-secondary">{(totalQueued / 1000).toFixed(3)} GW</span>
            <span className="text-[11px] text-amber-600 block font-medium">⏳ Pending Integration</span>
          </div>
          <div className="w-12 h-12 bg-secondary-container rounded-lg flex items-center justify-center text-on-secondary-container">
            <Clock className="w-6 h-6 text-on-secondary-fixed-variant" />
          </div>
        </div>

        <div className="bg-white p-md border border-outline-variant rounded-xl flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-label-caps text-outline uppercase text-[10px] block">Average Health Quotient</span>
            <span className="text-headline-md font-black tracking-tight text-primary">{avgHealth.toFixed(1)}%</span>
            <span className="text-[11px] text-green-600 block font-bold">● Operations Stable</span>
          </div>
          <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center text-green-700">
            <Heart className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-md border border-outline-variant rounded-xl flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-label-caps text-outline uppercase text-[10px] block">Nodes Under High Stress</span>
            <span className={`text-headline-md font-black tracking-tight ${highOverloadCount > 0 ? 'text-error' : 'text-primary'}`}>{highOverloadCount}</span>
            <span className="text-[11px] text-on-surface-variant block uppercase font-mono">&gt; 80% Max Load Limit</span>
          </div>
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${highOverloadCount > 0 ? 'bg-red-50 text-error' : 'bg-surface-container text-on-surface-variant'}`}>
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Graphical Readouts */}
      <div className="grid grid-cols-3 gap-md">
        
        {/* State Capacity Distribution */}
        <div className="col-span-2 bg-white p-md border border-outline-variant rounded-xl shadow-xs">
          <div className="flex justify-between items-center mb-md">
            <h4 className="text-body-sm font-bold text-primary uppercase tracking-wide">Capacity Allocation per State</h4>
            <span className="text-[11px] text-outline font-mono uppercase">Units in Megawatts (MW)</span>
          </div>
          <div className="h-[260px] w-full font-mono text-[11px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statesGrouped} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceef0" vertical={false} />
                <XAxis dataKey="state" stroke="#76777d" />
                <YAxis stroke="#76777d" />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Legend iconType="circle" />
                <Bar dataKey="Existing Gen (MW)" fill="#785a00" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Queued Gen (MW)" fill="#fdc425" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Entity Market Shares */}
        <div className="bg-white p-md border border-outline-variant rounded-xl shadow-xs">
          <h4 className="text-body-sm font-bold text-primary uppercase tracking-wide mb-md">Asset Distribution by Operator</h4>
          <div className="h-[200px] w-full flex justify-center items-center font-mono text-[11px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={entitiesGrouped}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {entitiesGrouped.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend Table */}
          <div className="grid grid-cols-3 gap-xs mt-sm font-mono text-[11px] text-center">
            {entitiesGrouped.map((item, id) => (
              <div key={id} className="p-1 border border-outline-variant rounded bg-surface">
                <span className="font-bold block" style={{ color: COLORS[id] }}>{item.name}</span>
                <span className="text-outline text-[10px]">{item.value} MW</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Top Substations Load Profile vs Capacity ceiling limits */}
      <div className="bg-white p-md border border-outline-variant rounded-xl shadow-xs">
        <div className="flex justify-between items-center mb-md">
          <div>
            <h4 className="text-body-sm font-bold text-primary uppercase tracking-wide">Dynamic Safe Working Thresholds</h4>
            <p className="text-[12px] text-outline mt-0.5">Top-loaded substations compared against maximum hardware design safety ceiling limits.</p>
          </div>
          <span className="text-[11px] text-secondary font-bold flex items-center gap-xs font-mono bg-amber-50 px-2 py-0.5 rounded">
            <TrendingUp className="w-3.5 h-3.5" /> Static Limits Enabled
          </span>
        </div>
        <div className="h-[220px] w-full font-mono text-[11px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={topSubstats} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <XAxis dataKey="name" stroke="#76777d" />
              <YAxis stroke="#76777d" />
              <Tooltip />
              <Legend iconType="circle" />
              <Area type="monotone" dataKey="Load (MW)" stroke="#785a00" fill="#785a00" fillOpacity={0.15} strokeWidth={2.5} />
              <Area type="monotone" dataKey="Ceiling (MW)" stroke="#ba1a1a" fill="none" strokeDasharray="3 3" strokeWidth={1.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
