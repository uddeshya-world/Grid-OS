import React, { useState } from 'react';
import { GridIncident } from '../types';
import { ShieldAlert, RefreshCw, CheckCircle, Search, ClipboardList, AlertOctagon, RefreshCcw, UserPlus } from 'lucide-react';

interface IncidentBoardProps {
  incidents: GridIncident[];
  onMitigate: (incidentId: string) => void;
  onInvestigate: (incidentId: string) => void;
}

export default function IncidentBoard({ incidents, onMitigate, onInvestigate }: IncidentBoardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  const filteredIncidents = incidents.filter(inc => {
    const matchesSearch = inc.assetName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          inc.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          inc.type.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === 'all' || inc.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const criticalCount = incidents.filter(i => i.priority === 'critical' && i.status !== 'Mitigated').length;
  const unresolvedCount = incidents.filter(i => i.status !== 'Mitigated').length;

  return (
    <div className="p-lg space-y-lg h-full overflow-y-auto custom-scrollbar font-sans bg-surface">
      
      {/* Banner */}
      <header className="flex justify-between items-center bg-white p-md rounded-xl border border-outline-variant shadow-xs">
        <div>
          <h2 className="text-headline-md font-bold text-primary tracking-tight">Grid Incident Alerts</h2>
          <p className="text-body-sm text-on-surface-variant">Real-timeSCADA diagnostic faults, safety breaches, and busbar hardware outages.</p>
        </div>
        <div className="flex gap-sm">
          <div className="text-center px-lg py-sm bg-red-50 border border-red-200 rounded-lg">
            <span className="text-[10px] text-red-800 uppercase font-black block">Critical active</span>
            <span className="text-title-sm font-black text-red-600">{criticalCount} Faults</span>
          </div>
          <div className="text-center px-lg py-sm bg-surface-container border border-outline-variant rounded-lg">
            <span className="text-[10px] text-outline uppercase font-black block">Total Unresolved</span>
            <span className="text-title-sm font-black text-primary">{unresolvedCount} items</span>
          </div>
        </div>
      </header>

      {/* Controls */}
      <div className="flex justify-between items-center bg-white p-sm rounded-xl border border-outline-variant shadow-xs">
        {/* Priority Tab Filters */}
        <div className="flex items-center gap-xs">
          {(['all', 'critical', 'high', 'medium', 'low'] as const).map(p => (
            <button
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={`h-8 px-md text-label-caps uppercase rounded-lg border font-bold transition-all ${
                priorityFilter === p
                  ? p === 'critical'
                    ? 'bg-error text-white border-error shadow-sm'
                    : p === 'high'
                      ? 'bg-orange-500 text-white border-orange-500'
                      : p === 'medium'
                        ? 'bg-secondary text-white border-secondary'
                        : 'bg-black text-white border-black'
                  : 'bg-surface hover:bg-surface-container-low text-on-surface-variant border-outline-variant'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-64">
          <input
            type="text"
            placeholder="Search assets or types..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-8 bg-surface border border-outline rounded-lg text-body-sm font-body-sm pl-8 pr-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
          />
          <Search className="absolute left-2.5 top-2 w-4 h-4 text-outline" />
        </div>
      </div>

      {/* Grid of incidents */}
      <div className="grid grid-cols-2 gap-md">
        {filteredIncidents.length === 0 ? (
          <div className="col-span-2 bg-white text-center p-xl rounded-xl border border-outline-variant">
            <ShieldAlert className="w-12 h-12 text-outline mx-auto mb-sm opacity-50" />
            <h4 className="text-title-sm font-bold text-primary">No Incident Alarms Match Filters</h4>
            <p className="text-body-sm text-outline mt-1">Grid parameters conform to safety limits.</p>
          </div>
        ) : (
          filteredIncidents.map(inc => {
            const isMitigated = inc.status === 'Mitigated';
            const urgencyColorValue = inc.priority === 'critical' 
              ? 'border-l-4 border-l-error' 
              : inc.priority === 'high' 
                ? 'border-l-4 border-l-orange-500' 
                : inc.priority === 'medium'
                  ? 'border-l-4 border-l-secondary'
                  : 'border-l-4 border-l-black';

            return (
              <div 
                key={inc.id}
                className={`bg-white rounded-xl border border-outline-variant p-md flex flex-col justify-between shadow-xs transition-shadow hover:shadow-md ${urgencyColorValue} ${isMitigated ? 'opacity-65 bg-slate-50' : ''}`}
              >
                {/* Upper Content */}
                <div className="space-y-sm">
                  <header className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono uppercase bg-slate-100 text-[#45464d] px-1.5 py-0.5 rounded font-bold">
                        {inc.id}
                      </span>
                      <h4 className="text-body-md font-bold text-primary mt-1">{inc.assetName}</h4>
                    </div>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      inc.priority === 'critical' 
                        ? 'bg-red-50 text-error border border-red-200' 
                        : inc.priority === 'high'
                          ? 'bg-orange-50 text-orange-700 border border-orange-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {inc.priority} Priority
                    </span>
                  </header>

                  <div className="p-sm bg-surface rounded border border-outline-variant">
                    <span className="text-[10px] text-outline uppercase font-mono block">Diagnostic Fault Sequence</span>
                    <p className="text-body-sm font-bold text-danger mt-1">{inc.type}</p>
                    <p className="text-body-sm text-on-surface-variant font-sans mt-1.5 leading-relaxed">
                      {inc.description}
                    </p>
                  </div>

                  {/* Timestamp detail */}
                  <div className="flex gap-sm items-center font-mono text-[11px] text-outline">
                    <span>Alarm Time: {inc.date}</span>
                    <span>•</span>
                    <span className={`font-bold ${isMitigated ? 'text-green-600' : 'text-amber-600 animate-pulse'}`}>
                      SCADA Status: {inc.status}
                    </span>
                  </div>
                </div>

                {/* Foot Action Buttons */}
                {!isMitigated && (
                  <div className="pt-md border-t border-outline-variant mt-sm flex justify-end gap-sm">
                    <button
                      type="button"
                      onClick={() => onInvestigate(inc.id)}
                      disabled={inc.status === 'Investigating'}
                      className={`px-sm h-8 rounded text-[11px] font-bold uppercase transition-all flex items-center gap-1 ${
                        inc.status === 'Investigating'
                          ? 'bg-slate-100 text-outline border border-outline-variant cursor-not-allowed'
                          : 'bg-white hover:bg-slate-50 text-[#191c1e] border border-outline-variant'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {inc.status === 'Investigating' ? 'Investigating...' : 'Mark Investigating'}
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => onMitigate(inc.id)}
                      className="px-sm h-8 bg-secondary-container text-on-secondary-container border border-secondary text-[11px] font-bold uppercase rounded hover:bg-secondary hover:text-white transition-all flex items-center gap-1"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Perform Grid Shed/Mitigate
                    </button>
                  </div>
                )}

                {isMitigated && (
                  <div className="pt-sm mt-sm flex items-center gap-xs font-mono text-[11px] text-green-700 font-bold justify-end">
                    <CheckCircle className="w-4 h-4" />
                    Grid Incident Mitigated & Archives Updated
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
