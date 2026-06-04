import React, { useState } from 'react';
import { Substation } from '../types';
import { Download, ArrowUpDown, ShieldCheck } from 'lucide-react';

interface AssetTableProps {
  substations: Substation[];
  onRowClick: (substation: Substation) => void;
  onExportCSV: () => void;
  onRowHover?: (substation: Substation | null) => void;
}

type SortField = 'id' | 'name' | 'entity' | 'voltage' | 'existing' | 'queued' | 'total';

export default function AssetTable({ 
  substations, 
  onRowClick, 
  onExportCSV,
  onRowHover,
}: AssetTableProps) {
  const [sortField, setSortField] = useState<SortField>('id');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const getSortedSubstations = () => {
    return [...substations].sort((a, b) => {
      let valA: any = a[sortField as keyof Substation] ?? '';
      let valB: any = b[sortField as keyof Substation] ?? '';
      
      // Calculate total capacity
      if (sortField === 'total') {
        valA = a.existing + a.queued;
        valB = b.existing + b.queued;
      }

      if (typeof valA === 'string') {
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      } else {
        return sortAsc ? valA - valB : valB - valA;
      }
    });
  };

  const sortedSubstations = getSortedSubstations();

  return (
    <section className="h-[240px] bg-white border-t border-outline-variant flex flex-col overflow-hidden shrink-0 font-sans">
      {/* Table Header Controls */}
      <div className="bg-surface-container-high px-lg py-2 flex justify-between items-center border-b border-outline-variant select-none">
        <span 
          className="text-label-caps text-on-surface-variant uppercase tracking-widest text-[10px] font-black"
          id="table-title"
        >
          Asset Inventory: {substations.length > 0 ? 'All Filtered Regions' : 'No Assets Found'}
        </span>
        <button 
          onClick={onExportCSV}
          className="flex items-center gap-xs text-[11px] font-bold text-primary hover:underline bg-white border border-outline-variant px-3 py-1 rounded shadow-xs uppercase font-sans cursor-pointer"
          type="button"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      {/* Spreadsheet grid */}
      <div className="flex-grow overflow-auto custom-scrollbar">
        <table className="w-full text-left border-collapse select-none">
          <thead className="sticky top-0 bg-surface-container border-b border-outline-variant z-10 text-label-caps text-outline uppercase text-[10px] tracking-wide font-black">
            <tr>
              <th 
                onClick={() => handleSort('id')}
                className="px-lg py-2 border-r border-outline-variant cursor-pointer hover:bg-surface-container-high"
              >
                <div className="flex items-center gap-xs">
                  Asset ID
                  <ArrowUpDown className="w-3 h-3 text-outline" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('name')}
                className="px-lg py-2 border-r border-outline-variant cursor-pointer hover:bg-surface-container-high"
              >
                <div className="flex items-center gap-xs">
                  Name
                  <ArrowUpDown className="w-3 h-3 text-outline" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('entity')}
                className="px-lg py-2 border-r border-outline-variant cursor-pointer hover:bg-surface-container-high"
              >
                <div className="flex items-center gap-xs">
                  Entity
                  <ArrowUpDown className="w-3 h-3 text-outline" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('voltage')}
                className="px-lg py-2 border-r border-outline-variant cursor-pointer hover:bg-surface-container-high"
              >
                <div className="flex items-center gap-xs">
                  Voltage
                  <ArrowUpDown className="w-3 h-3 text-outline" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('existing')}
                className="px-lg py-2 border-r border-outline-variant cursor-pointer hover:bg-surface-container-high text-right"
              >
                <div className="flex items-center gap-xs justify-end">
                  Existing DG
                  <ArrowUpDown className="w-3 h-3 text-outline" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('queued')}
                className="px-lg py-2 border-r border-outline-variant cursor-pointer hover:bg-surface-container-high text-right"
              >
                <div className="flex items-center gap-xs justify-end">
                  Queued DG
                  <ArrowUpDown className="w-3 h-3 text-outline" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('total')}
                className="px-lg py-2 cursor-pointer hover:bg-surface-container-high text-right"
              >
                <div className="flex items-center gap-xs justify-end">
                  Total DG
                  <ArrowUpDown className="w-3 h-3 text-outline" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody id="asset-table-body" className="divide-y divide-outline-variant">
            {sortedSubstations.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 font-body-md text-outline">
                  No active high-voltage substation assets match filters.
                </td>
              </tr>
            ) : (
              sortedSubstations.map(sub => (
                <tr 
                  key={sub.id} 
                  onClick={() => onRowClick(sub)}
                  onMouseEnter={() => onRowHover?.(sub)}
                  onMouseLeave={() => onRowHover?.(null)}
                  className="hover:bg-surface-container-low transition-colors font-body-sm text-body-sm cursor-pointer"
                >
                  <td className="px-lg py-2 font-data-mono text-data-mono text-[11px] border-r border-outline-variant text-[#45464d]">{sub.id}</td>
                  <td className="px-lg py-2 font-bold text-primary border-r border-outline-variant flex items-center justify-between gap-md">
                    <span>{sub.name}</span>
                    <span className={`w-2 h-2 rounded-full ${
                      sub.status === 'active' 
                        ? 'bg-green-600' 
                        : sub.status === 'maintenance'
                          ? 'bg-amber-500'
                          : sub.status === 'offline'
                            ? 'bg-red-500'
                            : 'bg-indigo-400'
                    }`} />
                  </td>
                  <td className="px-lg py-2 border-r border-outline-variant font-medium text-[#45464d]">{sub.entity}</td>
                  <td className="px-lg py-2 border-r border-outline-variant font-bold text-primary uppercase font-mono text-xs">{sub.voltage}</td>
                  <td className="px-lg py-2 border-r border-outline-variant text-right font-data-mono text-data-mono text-[#45464d]">{sub.existing.toFixed(1)} MW</td>
                  <td className="px-lg py-2 border-r border-outline-variant text-right font-data-mono text-data-mono text-secondary font-bold">{sub.queued.toFixed(1)} MW</td>
                  <td className="px-lg py-2 text-right font-data-mono text-data-mono font-black text-primary">{(sub.existing + sub.queued).toFixed(1)} MW</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
