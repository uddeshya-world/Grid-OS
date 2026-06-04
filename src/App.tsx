import React, { useState, useEffect, useMemo } from 'react';
import { Substation, MaintenanceTicket, GridIncident, AuditLog } from './types';
import { 
  INITIAL_SUBSTATIONS, 
  INITIAL_INCIDENTS, 
  INITIAL_MAINTENANCE, 
  INITIAL_AUDIT_LOGS 
} from './data';

// Import Custom components
import Sidebar from './components/Sidebar';
import FilterPanel from './components/FilterPanel';
import MapExplorer from './components/MapExplorer';
import AssetTable from './components/AssetTable';
import MetricsDashboard from './components/MetricsDashboard';
import GridTopology from './components/GridTopology';
import IncidentBoard from './components/IncidentBoard';
import AuditLogViewer from './components/AuditLogViewer';
import DeployModal from './components/DeployModal';
import LoadProfileModal from './components/LoadProfileModal';

// Lucide Utility icons
import { Bell, Settings2, HelpCircle, AlertTriangle, ShieldCheck, Check } from 'lucide-react';

export default function App() {
  // --- Local states (Hydrated from LocalStorage if exists) ---
  const [substations, setSubstations] = useState<Substation[]>(() => {
    const saved = localStorage.getItem('grip_substations');
    return saved ? JSON.parse(saved) : INITIAL_SUBSTATIONS;
  });

  const [incidents, setIncidents] = useState<GridIncident[]>(() => {
    const saved = localStorage.getItem('grip_incidents');
    return saved ? JSON.parse(saved) : INITIAL_INCIDENTS;
  });

  const [tickets, setTickets] = useState<MaintenanceTicket[]>(() => {
    const saved = localStorage.getItem('grip_tickets');
    return saved ? JSON.parse(saved) : INITIAL_MAINTENANCE;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('grip_audit_logs');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  // Navigation tabs config
  const [activeTab, setActiveTab] = useState<string>('explorer');

  // Interactive filters
  const [filterState, setFilterState] = useState<string>('');
  const [filterZone, setFilterZone] = useState<string>('');
  const [filterCircle, setFilterCircle] = useState<string>('');
  const [filterDivision, setFilterDivision] = useState<string>('');
  const [filterSubdivision, setFilterSubdivision] = useState<string>('');

  // Map controls & details drawer
  const [selectedSubstation, setSelectedSubstation] = useState<Substation | null>(null);
  const [hoveredSubstation, setHoveredSubstation] = useState<Substation | null>(null);
  const [viewMode, setViewMode] = useState<'markers' | 'heatmap'>('markers');

  // Modals Toggles
  const [isDeployModalOpen, setIsDeployModalOpen] = useState(false);
  const [isLoadProfileModalOpen, setIsLoadProfileModalOpen] = useState(false);
  const [activeLoadProfileSub, setActiveLoadProfileSub] = useState<Substation | null>(null);

  // Verification states
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [notificationOpen, setNotificationOpen] = useState(false);

  // --- Auto synchronization triggers (LocalStorage backup) ---
  useEffect(() => {
    localStorage.setItem('grip_substations', JSON.stringify(substations));
  }, [substations]);

  useEffect(() => {
    localStorage.setItem('grip_incidents', JSON.stringify(incidents));
  }, [incidents]);

  useEffect(() => {
    localStorage.setItem('grip_tickets', JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    localStorage.setItem('grip_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  // Helper helper to generate systematic audit log entries
  const pushAuditLog = (action: string, details: string, category: AuditLog['category']) => {
    const newLog: AuditLog = {
      id: `LOG-${Math.floor(7000 + Math.random() * 2000)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      user: 'uddeshya350q@gmail.com', // Authentically styled for this session
      action,
      details,
      category,
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // --- Log applying filters dynamically ---
  const handleFilterStateLog = (val: string) => {
    setFilterState(val);
    if (val) {
      pushAuditLog('Filter Applied', `Filtered grid assets geographically to state: ${val}`, 'Grid Filter');
    }
  };

  // --- Reset Filter Handler ---
  const handleResetFilters = () => {
    setFilterState('');
    setFilterZone('');
    setFilterCircle('');
    setFilterDivision('');
    setFilterSubdivision('');
    pushAuditLog('Filter Reset', 'Cleared all nested district/subdivision selectors to global monitoring view.', 'Grid Filter');
  };

  // --- Filtering Asset logic ---
  const filteredSubstations = useMemo(() => {
    return substations.filter(sub => {
      if (filterState && sub.state !== filterState) return false;
      if (filterZone && sub.zone !== filterZone) return false;
      if (filterCircle && sub.circle !== filterCircle) return false;
      if (filterDivision && sub.division !== filterDivision) return false;
      if (filterSubdivision && sub.subdivision !== filterSubdivision) return false;
      return true;
    });
  }, [substations, filterState, filterZone, filterCircle, filterDivision, filterSubdivision]);

  // Count active unresolved incidents to trigger sidebar notifications
  const unresolvedIncidentCount = useMemo(() => {
    return incidents.filter(i => i.status !== 'Mitigated').length;
  }, [incidents]);

  // --- Maintenance dispatch ticket callbacks ---
  const handleAddTicket = (newTicket: MaintenanceTicket) => {
    setTickets(prev => [newTicket, ...prev]);
    
    // Dynamically adjust substation state to 'maintenance'
    setSubstations(prev => prev.map(s => {
      if (s.id === newTicket.assetId) {
        return {
          ...s,
          status: 'maintenance',
          healthScore: Math.max(50, s.healthScore - 12),
          lastInspected: newTicket.date
        };
      }
      return s;
    }));

    pushAuditLog('Maintenance Dispatched', `Scheduled ${newTicket.taskType} mission MNT-ID: ${newTicket.id} to ${newTicket.assetName}`, 'Maintenance');
  };

  // --- Incident Resolve / Mitigation callbacks ---
  const handleMitigateIncident = (id: string) => {
    const targetedIncident = incidents.find(i => i.id === id);
    if (!targetedIncident) return;

    setIncidents(prev => prev.map(i => {
      if (i.id === id) return { ...i, status: 'Mitigated' };
      return i;
    }));

    // Restore affected substation telemetry markers
    setSubstations(prev => prev.map(s => {
      if (s.id === targetedIncident.assetId) {
        return {
          ...s,
          status: 'active',
          healthScore: Math.min(100, s.healthScore + 25),
          activeIncidentsCount: 0,
          gridFrequency: 50.01,
          currentLoadPercentage: Math.max(50, (s.currentLoadPercentage || 70) - 20)
        };
      }
      return s;
    }));

    pushAuditLog('Incident Mitigated', `Successfully applied SCADA load-balancing checks to resolve fault: ${targetedIncident.type}`, 'Alert Cleared');
  };

  const handleInvestigateIncident = (id: string) => {
    setIncidents(prev => prev.map(i => {
      if (i.id === id) return { ...i, status: 'Investigating' };
      return i;
    }));

    const targetInc = incidents.find(i => i.id === id);
    if (targetInc) {
      pushAuditLog('Investigation Triaged', `Assigned field specialist to investigate alarm ${targetInc.id} on ${targetInc.assetName}`, 'Maintenance');
    }
  };

  // Clear Audit Trace history
  const handleClearAuditLogs = () => {
    setAuditLogs([]);
    pushAuditLog('System Trimmed', 'Audit log registries cleared by system supervisor.', 'System');
  };

  // Simulated export table to CSV feedback
  const handleExportCSVFeedIdx = () => {
    pushAuditLog('Data Export', `Exported Asset Inventory (${filteredSubstations.length} sub-records) to CSV sheet format`, 'Export');
    setExportNotice(`SUCCESS: Exported ${filteredSubstations.length} items to CSV formatted sheets.`);
    setTimeout(() => {
      setExportNotice(null);
    }, 3000);

    // Dynamic stimulation file download
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Asset ID,Substation Name,Entity,Voltage,Existing Gen (MW),Queued Gen (MW),Total Target"].concat(
          filteredSubstations.map(s => `${s.id},"${s.name}",${s.entity},${s.voltage},${s.existing},${s.queued},${s.existing + s.queued}`)
        ).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `GRID_OS_Asset_Inventory_${filterState || 'AllRegions'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenLoadProfile = (sub: Substation) => {
    setActiveLoadProfileSub(sub);
    setIsLoadProfileModalOpen(true);
  };

  return (
    <div className="bg-[#f7f9fb] text-[#191c1e] h-screen overflow-hidden flex flex-row font-sans w-full leading-relaxed relative antialiased">
      
      {/* SideNavBar layout zone */}
      <Sidebar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onDeployTrigger={() => setIsDeployModalOpen(true)}
        incidentAlertsCount={unresolvedIncidentCount}
      />

      {/* Main Content Canvas Grid */}
      <main className="flex-grow flex flex-col h-full relative overflow-hidden transition-all duration-300">
        
        {/* Dynamic header navbar matching the visual spacing design */}
        <header className="flex justify-between items-center w-full px-lg h-16 bg-surface border-b border-outline-variant shrink-0 z-50">
          <div className="flex items-center gap-lg select-none">
            <span className="font-headline-md text-headline-md font-black text-primary tracking-tight">GRID.OS</span>
            
            {/* Top Navigation links mirroring the mockup header style */}
            <div className="hidden border-l border-outline-variant pl-lg md:flex items-center gap-md">
              <button 
                type="button"
                onClick={() => setActiveTab('explorer')}
                className={`font-body-md text-body-md transition-all px-xs border-b-2 h-16 flex items-center font-bold cursor-pointer ${
                  activeTab === 'explorer' 
                    ? 'text-primary border-secondary font-black' 
                    : 'text-on-surface-variant hover:text-black border-transparent'
                }`}
              >
                Dashboard
              </button>
              <button 
                type="button"
                onClick={() => setActiveTab('metrics')}
                className={`font-body-md text-body-md transition-all px-xs border-b-2 h-16 flex items-center font-bold cursor-pointer ${
                  activeTab === 'metrics' 
                    ? 'text-primary border-secondary font-black' 
                    : 'text-on-surface-variant hover:text-black border-transparent'
                }`}
              >
                Analytics
              </button>
              <button 
                type="button"
                onClick={() => setActiveTab('audit')}
                className={`font-body-md text-body-md transition-all px-xs border-b-2 h-16 flex items-center font-bold cursor-pointer ${
                  activeTab === 'audit' 
                    ? 'text-primary border-secondary font-black' 
                    : 'text-on-surface-variant hover:text-black border-transparent'
                }`}
              >
                Reports
              </button>
              <button 
                type="button"
                onClick={() => setActiveTab('incidents')}
                className={`font-body-md text-body-md transition-all px-xs border-b-2 h-16 flex items-center font-bold cursor-pointer ${
                  activeTab === 'incidents' 
                    ? 'text-primary border-secondary font-black' 
                    : 'text-on-surface-variant hover:text-black border-transparent'
                }`}
              >
                Assets
              </button>
            </div>
          </div>

          {/* Right utility items */}
          <div className="flex items-center gap-md select-none relative">
            <button 
              onClick={() => setNotificationOpen(prev => !prev)}
              type="button"
              className="relative p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-primary flex items-center justify-center cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unresolvedIncidentCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error animate-ping"></span>
              )}
            </button>

            {/* Notification alert dropdown */}
            {notificationOpen && (
              <div className="absolute right-0 top-11 bg-white border border-outline-variant shadow-lg rounded-xl p-md w-72 z-[1000] animate-in fade-in slide-in-from-top-2 duration-200">
                <header className="border-b border-outline-variant pb-1 flex justify-between items-center mb-sm">
                  <span className="font-bold text-xs uppercase tracking-wider text-primary">SCADA Notifications</span>
                  <span className="text-[10px] bg-red-100 text-red-800 px-1.5 py-0.5 rounded-full font-bold">{unresolvedIncidentCount} alerts</span>
                </header>
                <div className="space-y-sm max-h-[220px] overflow-y-auto custom-scrollbar">
                  {incidents.filter(i => i.status !== 'Mitigated').map(inc => (
                    <div key={inc.id} className="text-xs p-2 bg-red-50 border border-red-100 rounded flex flex-col gap-0.5 font-sans">
                      <p className="font-bold text-red-700">{inc.type}</p>
                      <p className="text-on-surface-variant font-medium text-[11px] truncate">{inc.assetName}</p>
                      <span className="text-outline text-[9px] font-mono mt-1">{inc.date}</span>
                    </div>
                  ))}
                  {unresolvedIncidentCount === 0 && (
                    <p className="text-xs text-center py-4 text-outline font-sans">Grid parameters nominal. Diagnostic sensors healthy.</p>
                  )}
                </div>
              </div>
            )}

            <button 
              type="button"
              className="p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-primary flex items-center justify-center"
              onClick={() => setActiveTab('audit')}
            >
              <Settings2 className="w-5 h-5" />
            </button>
            <button 
              type="button"
              className="p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-primary flex items-center justify-center"
              onClick={() => setActiveTab('metrics')}
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            {/* Avatar image requested */}
            <div className="w-8 h-8 rounded-full bg-outline-variant overflow-hidden border border-outline-variant">
              <img 
                alt="User profile avatar" 
                referrerPolicy="no-referrer"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAM2-t4SFHf16wyKoLxLIvMWA1cCVNQ7nLMaREwa7skh4JhroSSv1dI-E_k9Iag18Ku8UxQSAOWLT7VAlvJYVmcC4-LRQk0_BOlRpP-C95ZZUtwRo9RJkTy00DjGABQUmTWBBwccVxPTAkhmBqrT0iQ_7yn1yUqjQQT1KGgYHYF4009KWehZtOXdJaPEl-Q7Q-Qpc6z7MuRxpSSE8_BqmxaQ24ZtvOKeTqOGCm-obaTDV11OsvOE1vc_W9LOQcy5C0qYTb_b9BSTZ-N"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </header>

        {/* Dynamic Screen Routing Render */}
        <div className="flex-grow flex flex-col relative overflow-hidden" id="tab-routing-canvas">
          
          {/* MAP EXPLORER SCREEN (With top filter dashboard and bottom tables) */}
          {activeTab === 'explorer' && (
            <React.Fragment>
              {/* Dynamic Selective Filters board */}
              <FilterPanel 
                substations={substations}
                filterState={filterState}
                setFilterState={handleFilterStateLog}
                filterZone={filterZone}
                setFilterZone={setFilterZone}
                filterCircle={filterCircle}
                setFilterCircle={setFilterCircle}
                filterDivision={filterDivision}
                setFilterDivision={setFilterDivision}
                filterSubdivision={filterSubdivision}
                setFilterSubdivision={setFilterSubdivision}
                onReset={handleResetFilters}
              />

              {/* Central Map Canvas Zone */}
              <div className="flex-grow relative bg-surface-dim">
                <MapExplorer 
                  substations={filteredSubstations}
                  selectedSubstation={selectedSubstation}
                  onSelectSubstation={setSelectedSubstation}
                  viewMode={viewMode}
                  setViewMode={setViewMode}
                  onAnalyzeLoadProfile={handleOpenLoadProfile}
                  hoveredSubstation={hoveredSubstation}
                  onHoverSubstation={setHoveredSubstation}
                />
              </div>

              {/* Bottom high density spreadsheet database table */}
              <AssetTable 
                substations={filteredSubstations}
                onRowClick={(sub) => {
                  setSelectedSubstation(sub);
                }}
                onExportCSV={handleExportCSVFeedIdx}
                onRowHover={setHoveredSubstation}
              />
            </React.Fragment>
          )}

          {/* ASSET METRICS SCREEN */}
          {activeTab === 'metrics' && (
            <MetricsDashboard substations={substations} />
          )}

          {/* GRID TOPOLOGY SCREEN */}
          {activeTab === 'topology' && (
            <GridTopology substations={substations} />
          )}

          {/* INCIDENTS SCREEN */}
          {activeTab === 'incidents' && (
            <IncidentBoard 
              incidents={incidents}
              onMitigate={handleMitigateIncident}
              onInvestigate={handleInvestigateIncident}
            />
          )}

          {/* AUDIT LOGVIEWER SCREEN */}
          {activeTab === 'audit' && (
            <AuditLogViewer 
              logs={auditLogs}
              onClearLogs={handleClearAuditLogs}
            />
          )}

        </div>

      </main>

      {/* Deploy dispatch ticket modal */}
      <DeployModal 
        isOpen={isDeployModalOpen}
        onClose={() => setIsDeployModalOpen(false)}
        substations={substations}
        onAddTicket={handleAddTicket}
      />

      {/* Substation hourly load analysis simulation */}
      <LoadProfileModal 
        isOpen={isLoadProfileModalOpen}
        onClose={() => setIsLoadProfileModalOpen(false)}
        substation={activeLoadProfileSub}
      />

      {/* Floating alert feedback notification toast */}
      {exportNotice && (
        <div className="fixed bottom-6 right-6 z-[99999] bg-[#111827] text-white border border-[#374151] px-md py-3 rounded-lg shadow-2xl font-mono text-[11px] uppercase flex items-center gap-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Check className="w-4 h-4 text-secondary-container" />
          {exportNotice}
        </div>
      )}

    </div>
  );
}
