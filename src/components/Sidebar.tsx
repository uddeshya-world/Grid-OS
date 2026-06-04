import React from 'react';
import { Map, BarChart3, Network, AlertCircle, History, Sliders, Headphones, Cpu } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onDeployTrigger: () => void;
  incidentAlertsCount: number;
}

export default function Sidebar({ activeTab, setActiveTab, onDeployTrigger, incidentAlertsCount }: SidebarProps) {
  return (
    <aside className="flex flex-col h-full p-md gap-base bg-surface-container border-r border-outline-variant w-[280px] shrink-0 font-sans select-none">
      
      {/* Brand logo container */}
      <div className="mb-lg">
        <div className="flex items-center gap-sm">
          <Cpu className="w-8 h-8 text-secondary-container bg-primary p-1.5 rounded-lg text-white" />
          <span className="font-display-lg text-headline-md font-black text-primary tracking-tighter">GRID.OS</span>
        </div>
        <span className="font-label-caps text-[9px] text-[#45464d] tracking-widest uppercase font-bold opacity-80 mt-1 block">Grid Resilience & Infrastructure Mesh</span>
      </div>

      {/* Primary Navigation selectors */}
      <div className="flex flex-col gap-xs flex-grow">
        
        {/* Map Explorer tab */}
        <button
          type="button"
          onClick={() => setActiveTab('explorer')}
          className={`flex items-center gap-sm px-md py-2.5 rounded-lg text-left text-body-sm font-bold transition-all duration-250 cursor-pointer ${
            activeTab === 'explorer'
              ? 'bg-secondary-container text-on-secondary-container shadow-xs scale-102 border-l-4 border-secondary'
              : 'text-[#45464d] hover:bg-surface-container-high hover:text-primary'
          }`}
        >
          <Map className="w-5 h-5 opacity-90" />
          <span>Map Explorer</span>
        </button>

        {/* Asset Metrics tab */}
        <button
          type="button"
          onClick={() => setActiveTab('metrics')}
          className={`flex items-center gap-sm px-md py-2.5 rounded-lg text-left text-body-sm font-bold transition-all duration-250 cursor-pointer ${
            activeTab === 'metrics'
              ? 'bg-secondary-container text-on-secondary-container shadow-xs scale-102 border-l-4 border-secondary'
              : 'text-[#45464d] hover:bg-surface-container-high hover:text-primary'
          }`}
        >
          <BarChart3 className="w-5 h-5 opacity-90" />
          <span>Asset Metrics</span>
        </button>

        {/* Grid Topology tab */}
        <button
          type="button"
          onClick={() => setActiveTab('topology')}
          className={`flex items-center gap-sm px-md py-2.5 rounded-lg text-left text-body-sm font-bold transition-all duration-250 cursor-pointer ${
            activeTab === 'topology'
              ? 'bg-secondary-container text-on-secondary-container shadow-xs scale-102 border-l-4 border-secondary'
              : 'text-[#45464d] hover:bg-surface-container-high hover:text-primary'
          }`}
        >
          <Network className="w-5 h-5 opacity-90 animate-pulse" />
          <span>Grid Topology</span>
        </button>

        {/* Incidents tab */}
        <button
          type="button"
          onClick={() => setActiveTab('incidents')}
          className={`flex items-center justify-between px-md py-2.5 rounded-lg text-left text-body-sm font-bold transition-all duration-250 cursor-pointer ${
            activeTab === 'incidents'
              ? 'bg-secondary-container text-on-secondary-container shadow-xs scale-102 border-l-4 border-secondary'
              : 'text-[#45464d] hover:bg-surface-container-high hover:text-primary'
          }`}
        >
          <div className="flex items-center gap-sm">
            <AlertCircle className="w-5 h-5 opacity-90" />
            <span>Incidents</span>
          </div>
          {incidentAlertsCount > 0 && (
            <span className="bg-red-500 text-white font-mono text-[10px] px-2 py-0.5 rounded-full animate-bounce font-bold border border-red-400">
              {incidentAlertsCount}
            </span>
          )}
        </button>

        {/* Audit Logs tab */}
        <button
          type="button"
          onClick={() => setActiveTab('audit')}
          className={`flex items-center gap-sm px-md py-2.5 rounded-lg text-left text-body-sm font-bold transition-all duration-250 cursor-pointer ${
            activeTab === 'audit'
              ? 'bg-secondary-container text-on-secondary-container shadow-xs scale-102 border-l-4 border-secondary'
              : 'text-[#45464d] hover:bg-surface-container-high hover:text-primary'
          }`}
        >
          <History className="w-5 h-5 opacity-90" />
          <span>Audit Logs</span>
        </button>
      </div>

      {/* Action triggers bottom */}
      <div className="pt-md border-t border-outline-variant">
        <button 
          onClick={onDeployTrigger}
          className="w-full bg-secondary py-2.5 px-md rounded-lg text-on-secondary font-bold text-body-sm hover:opacity-90 transition-all cursor-pointer shadow-md"
          type="button"
        >
          Deploy Maintenance
        </button>
        
        <div className="flex flex-col gap-xs mt-2">
          <a className="flex items-center gap-sm px-md py-2 text-[#45464d] hover:bg-surface-dim rounded-lg text-body-sm font-sans" href="#support">
            <Headphones className="w-4 h-4" />
            <span>Support</span>
          </a>
          <a className="flex items-center gap-sm px-md py-2 text-[#45464d] hover:bg-surface-dim rounded-lg text-body-sm font-sans" href="#settings">
            <Sliders className="w-4 h-4" />
            <span>Settings</span>
          </a>
        </div>
      </div>

    </aside>
  );
}
