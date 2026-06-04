import React, { useState } from 'react';
import { AuditLog } from '../types';
import { Search, Filter, ArrowUpRight, Check, Database, Trash2 } from 'lucide-react';

interface AuditLogViewerProps {
  logs: AuditLog[];
  onClearLogs: () => void;
}

export default function AuditLogViewer({ logs, onClearLogs }: AuditLogViewerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.details.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          log.action.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          log.user.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || log.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['All', 'Maintenance', 'Grid Filter', 'Alert Cleared', 'Export', 'System'];

  const handleSimulateCSVExport = () => {
    setExportSuccess(true);
    // Download stimulation
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["ID,Timestamp,User,Action,Details,Category"]
        .concat(filteredLogs.map(l => `${l.id},"${l.timestamp}",${l.user},"${l.action}","${l.details}",${l.category}`))
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `GRID_OS_SCADA_AuditLog_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      setExportSuccess(false);
    }, 2000);
  };

  return (
    <div className="p-lg space-y-lg h-full overflow-y-auto custom-scrollbar font-sans bg-surface">
      
      {/* Header */}
      <header className="flex justify-between items-center bg-white p-md rounded-xl border border-outline-variant shadow-xs">
        <div>
          <h2 className="text-headline-md font-bold text-primary tracking-tight">Trace Security Audit Registers</h2>
          <p className="text-body-sm text-on-surface-variant">SCADA parameter changes, developer connections, maintenance dispatches, and diagnostics.</p>
        </div>
        <div className="flex gap-sm">
          <button
            onClick={onClearLogs}
            className="h-9 px-sm border border-red-200 text-error hover:bg-red-50 text-body-sm font-bold rounded-lg flex items-center gap-xs transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear Log Traces
          </button>
          
          <button
            onClick={handleSimulateCSVExport}
            className="h-9 px-md bg-primary text-white hover:bg-gray-800 text-body-sm font-bold rounded-lg flex items-center gap-xs transition-colors shadow-sm"
          >
            {exportSuccess ? (
              <>
                <Check className="w-4 h-4 text-green-400" />
                Sheet Exported!
              </>
            ) : (
              <>
                <ArrowUpRight className="w-4 h-4 text-secondary-container" />
                Trigger CSV Sheet Export
              </>
            )}
          </button>
        </div>
      </header>

      {/* Toggles */}
      <div className="flex justify-between items-center bg-white p-sm rounded-xl border border-outline-variant shadow-xs">
        <div className="flex items-center gap-xs">
          <Filter className="w-4 h-4 text-outline mr-1" />
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`h-8 px-sm text-[11px] font-bold uppercase rounded-lg border transition-all ${
                selectedCategory === cat
                  ? 'bg-secondary text-on-secondary border-secondary shadow-xs'
                  : 'bg-surface hover:bg-surface-container-low text-on-surface-variant border-outline-variant'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-64">
          <input
            type="text"
            placeholder="Search action or operator..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-8 bg-surface border border-outline rounded-lg text-body-sm font-body-sm pl-8 pr-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
          />
          <Search className="absolute left-2.5 top-2 w-4 h-4 text-outline" />
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-xl border border-outline-variant overflow-hidden shadow-xs flex flex-col">
        <div className="bg-surface-container-high px-lg py-2 flex justify-between items-center border-b border-outline-variant">
          <span className="text-label-caps text-outline uppercase tracking-wider text-[10px] font-bold">Trace Sequence Log Registers</span>
          <span className="text-[11px] text-outline font-mono">Matched: {filteredLogs.length} Entries</span>
        </div>

        <div className="overflow-auto max-h-[360px] custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-surface-container z-10 text-label-caps text-outline uppercase text-[10px] border-b border-outline-variant">
              <tr>
                <th className="px-lg py-3 border-r border-outline-variant">Trace ID</th>
                <th className="px-lg py-3 border-r border-outline-variant">SCADA Timestamp</th>
                <th className="px-lg py-3 border-r border-outline-variant">System User Account</th>
                <th className="px-lg py-3 border-r border-outline-variant">Grid System Action</th>
                <th className="px-lg py-3 border-r border-outline-variant">Action Specifications</th>
                <th className="px-lg py-3">Category Tag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center p-xl font-body-md text-outline">
                    No matching SCADA changes logged inside this period.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => {
                  const tagColor = log.category === 'Maintenance' 
                    ? 'bg-amber-50 text-amber-800 border-amber-200' 
                    : log.category === 'Grid Filter'
                      ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                      : log.category === 'Alert Cleared'
                        ? 'bg-green-50 text-green-800 border-green-200'
                        : log.category === 'Export'
                          ? 'bg-sky-50 text-sky-800 border-sky-200'
                          : 'bg-gray-50 text-gray-800 border-gray-200';

                  return (
                    <tr key={log.id} className="hover:bg-surface-container-low transition-colors font-body-sm text-body-sm">
                      <td className="px-lg py-3.5 font-data-mono text-data-mono text-[11px] border-r border-outline-variant">{log.id}</td>
                      <td className="px-lg py-3.5 font-data-mono text-data-mono text-[11px] text-outline border-r border-outline-variant">{log.timestamp}</td>
                      <td className="px-lg py-3.5 border-r border-outline-variant max-w-[160px] truncate" title={log.user}>
                        {log.user}
                      </td>
                      <td className="px-lg py-3.5 border-r border-outline-variant font-bold text-primary">{log.action}</td>
                      <td className="px-lg py-3.5 border-r border-outline-variant text-[#45464d] text-xs font-sans max-w-[280px] break-words">
                        {log.details}
                      </td>
                      <td className="px-lg py-3.5">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${tagColor}`}>
                          {log.category}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
