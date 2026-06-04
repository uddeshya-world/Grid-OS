import React from 'react';
import { Substation } from '../types';
import { RefreshCw } from 'lucide-react';

interface FilterPanelProps {
  substations: Substation[];
  filterState: string;
  setFilterState: (s: string) => void;
  filterZone: string;
  setFilterZone: (z: string) => void;
  filterCircle: string;
  setFilterCircle: (c: string) => void;
  filterDivision: string;
  setFilterDivision: (d: string) => void;
  filterSubdivision: string;
  setFilterSubdivision: (sd: string) => void;
  onReset: () => void;
}

export default function FilterPanel({
  substations,
  filterState,
  setFilterState,
  filterZone,
  setFilterZone,
  filterCircle,
  setFilterCircle,
  filterDivision,
  setFilterDivision,
  filterSubdivision,
  setFilterSubdivision,
  onReset,
}: FilterPanelProps) {
  
  // Dynamically derive hierarchy options depending on already selected prior filters
  const availableZoneScope = [...new Set(
    substations
      .filter(s => !filterState || s.state === filterState)
      .map(s => s.zone)
  )].filter(Boolean);

  const availableCircleScope = [...new Set(
    substations
      .filter(s => (!filterState || s.state === filterState) && (!filterZone || s.zone === filterZone))
      .map(s => s.circle)
  )].filter(Boolean);

  const availableDivisionScope = [...new Set(
    substations
      .filter(s => 
        (!filterState || s.state === filterState) && 
        (!filterZone || s.zone === filterZone) && 
        (!filterCircle || s.circle === filterCircle)
      )
      .map(s => s.division)
  )].filter(Boolean);

  const availableSubdivisionScope = [...new Set(
    substations
      .filter(s => 
        (!filterState || s.state === filterState) && 
        (!filterZone || s.zone === filterZone) && 
        (!filterCircle || s.circle === filterCircle) && 
        (!filterDivision || s.division === filterDivision)
      )
      .map(s => s.subdivision)
  )].filter(Boolean);

  return (
    <section 
      id="filter-panel"
      className="bg-surface-container-low px-lg py-3 flex items-center gap-md border-b border-outline-variant overflow-x-auto custom-scrollbar shadow-xs shrink-0 font-sans"
    >
      {/* State Filter */}
      <div className="flex flex-col gap-xs min-w-[140px]">
        <label className="text-label-caps text-on-surface-variant uppercase font-bold text-[10px] tracking-wider">State Region</label>
        <select 
          id="state-select"
          value={filterState}
          onChange={(e) => {
            setFilterState(e.target.value);
            // Cascaded reset downstream
            setFilterZone('');
            setFilterCircle('');
            setFilterDivision('');
            setFilterSubdivision('');
          }}
          className="h-8 border border-outline rounded-lg bg-white text-body-sm px-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none select-theme"
        >
          <option value="">Select State</option>
          <option value="maharashtra">Maharashtra</option>
          <option value="karnataka font-sans">Karnataka</option>
          <option value="gujarat">Gujarat</option>
        </select>
      </div>

      {/* Zone Filter */}
      <div className="flex flex-col gap-xs min-w-[140px]">
        <label className="text-label-caps text-on-surface-variant uppercase font-bold text-[10px] tracking-wider">Zone Sector</label>
        <select 
          id="zone-select"
          value={filterZone}
          onChange={(e) => {
            setFilterZone(e.target.value);
            setFilterCircle('');
            setFilterDivision('');
            setFilterSubdivision('');
          }}
          className="h-8 border border-outline rounded-lg bg-white text-body-sm px-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
        >
          <option value="">Select Zone</option>
          {availableZoneScope.map(z => (
            <option key={z} value={z}>{z}</option>
          ))}
        </select>
      </div>

      {/* Circle Filter */}
      <div className="flex flex-col gap-xs min-w-[140px]">
        <label className="text-label-caps text-on-surface-variant uppercase font-bold text-[10px] tracking-wider">Circle District</label>
        <select 
          id="circle-select"
          value={filterCircle}
          onChange={(e) => {
            setFilterCircle(e.target.value);
            setFilterDivision('');
            setFilterSubdivision('');
          }}
          className="h-8 border border-outline rounded-lg bg-white text-body-sm px-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
        >
          <option value="">Select Circle</option>
          {availableCircleScope.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Division Filter */}
      <div className="flex flex-col gap-xs min-w-[140px]">
        <label className="text-label-caps text-on-surface-variant uppercase font-bold text-[10px] tracking-wider">Division Branch</label>
        <select 
          id="division-select"
          value={filterDivision}
          onChange={(e) => {
            setFilterDivision(e.target.value);
            setFilterSubdivision('');
          }}
          className="h-8 border border-outline rounded-lg bg-white text-body-sm px-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
        >
          <option value="">Select Division</option>
          {availableDivisionScope.map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* Sub-Division Filter */}
      <div className="flex flex-col gap-xs min-w-[140px]">
        <label className="text-label-caps text-on-surface-variant uppercase font-bold text-[10px] tracking-wider">Sub-Division Unit</label>
        <select 
          id="subdivision-select"
          value={filterSubdivision}
          onChange={(e) => setFilterSubdivision(e.target.value)}
          className="h-8 border border-outline rounded-lg bg-white text-body-sm px-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
        >
          <option value="">Select Sub-Div</option>
          {availableSubdivisionScope.map(sd => (
            <option key={sd} value={sd}>{sd}</option>
          ))}
        </select>
      </div>

      {/* Reset Filter Button */}
      <button 
        type="button"
        id="reset-filters"
        onClick={onReset}
        className="mt-4 px-md py-1 h-8 border border-outline text-[#45464d] text-label-caps uppercase rounded-lg hover:bg-surface-container-high transition-colors font-bold flex items-center justify-center gap-xs cursor-pointer shadow-xs bg-white"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        Reset Filter
      </button>
    </section>
  );
}
