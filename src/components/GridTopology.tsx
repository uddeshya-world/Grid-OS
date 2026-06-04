import React, { useState } from 'react';
import { Substation } from '../types';
import { Activity, Zap, Play, CheckCircle2, RotateCw, Settings } from 'lucide-react';

interface GridTopologyProps {
  substations: Substation[];
}

export default function GridTopology({ substations }: GridTopologyProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('SUB-MH001');
  const [isDiagnosticRunning, setIsDiagnosticRunning] = useState<boolean>(false);
  const [diagnosticLog, setDiagnosticLog] = useState<string>('All phases balanced. SCADA nodes reports 100% telemetry coverage.');
  const [shuntActive, setShuntActive] = useState<boolean>(false);

  // Find currently selected node in telemetry
  const selectedNode = substations.find(s => s.id === selectedNodeId) || substations[0];

  const handleRunDiagnostic = () => {
    setIsDiagnosticRunning(true);
    setDiagnosticLog('Initiating frequency sweep on busbar A & B...');
    setTimeout(() => {
      setDiagnosticLog('Measuring circuit impedance... phase angle stability checks normal.');
      setTimeout(() => {
        setDiagnosticLog(`Telemetry matched! Impedance checks normal. Nominal grid frequency calibrated to 50.01 Hz.`);
        setIsDiagnosticRunning(false);
      }, 1000);
    }, 1000);
  };

  const handleShuntToggle = () => {
    setShuntActive(prev => !prev);
    setDiagnosticLog(shuntActive 
      ? 'Static Shunt Capacitor bank disconnected. Phase factor returns to 0.92 lags.' 
      : 'Shunt Capacitor Bank online. Power factor rebalanced to 0.99 lead optimal.'
    );
  };

  // Coordinates mapping on our SVG schematic (Width 640px, Height 360px)
  const svgNodes = [
    { id: 'SUB-GU001', label: 'Ahmedabad (G)', x: 120, y: 70, type: 'source' },
    { id: 'SUB-GU002', label: 'Surat (T)', x: 100, y: 160, type: 'junction' },
    { id: 'SUB-GU003', label: 'Vadodara (H)', x: 230, y: 90, type: 'junction' },
    { id: 'SUB-MH004', label: 'Nashik (P)', x: 250, y: 180, type: 'source' },
    { id: 'SUB-MH001', label: 'Pune East (S)', x: 220, y: 280, type: 'demand' },
    { id: 'SUB-MH002', label: 'Nagpur (C)', x: 420, y: 120, type: 'junction' },
    { id: 'SUB-MH003', label: 'Mumbai (S)', x: 140, y: 240, type: 'demand' },
    { id: 'SUB-KA001', label: 'Bengaluru (T)', x: 380, y: 310, type: 'demand' },
    { id: 'SUB-KA002', label: 'Mysore (G)', x: 500, y: 260, type: 'demand' }
  ];

  // SVG Transmission Lines linking our nodes
  const svgLinks = [
    { from: 'SUB-GU001', to: 'SUB-GU003', kv: '400kV' },
    { from: 'SUB-GU001', to: 'SUB-GU002', kv: '400kV' },
    { from: 'SUB-GU003', to: 'SUB-MH004', kv: '220kV' },
    { from: 'SUB-GU002', to: 'SUB-MH003', kv: '132kV' },
    { from: 'SUB-MH004', to: 'SUB-MH002', kv: '400kV' },
    { from: 'SUB-MH004', to: 'SUB-MH003', kv: '220kV' },
    { from: 'SUB-MH003', to: 'SUB-MH001', kv: '132kV' },
    { from: 'SUB-MH001', to: 'SUB-KA001', kv: '220kV' },
    { from: 'SUB-MH002', to: 'SUB-KA002', kv: '220kV' },
    { from: 'SUB-KA001', to: 'SUB-KA002', kv: '220kV' }
  ];

  return (
    <div className="grid grid-cols-3 gap-md p-lg h-full overflow-y-auto custom-scrollbar font-sans bg-surface">
      
      {/* Schematic Board Left (Col span 2) */}
      <div className="col-span-2 bg-white rounded-xl border border-outline-variant p-md flex flex-col h-[520px] shadow-xs relative">
        <header className="flex justify-between items-center pb-sm border-b border-outline-variant mb-md shrink-0">
          <div>
            <h3 className="text-body-sm font-bold text-primary uppercase tracking-wider">Dynamic Topology Schematics</h3>
            <p className="text-[12px] text-outline">Real-time electricity flow lines, live SCADA interlink impedances.</p>
          </div>
          <span className="flex items-center gap-1.5 text-green-700 bg-green-50 text-[11px] font-bold px-2 py-0.5 rounded-full border border-green-200">
            <Activity className="w-3.5 h-3.5 animate-pulse" /> Live Flow Analysis
          </span>
        </header>

        {/* Dynamic Connected Map Container (SVG) */}
        <div className="flex-grow w-full bg-slate-900 rounded-lg relative overflow-hidden flex items-center justify-center border border-slate-950">
          
          {/* Schematic Overlay legend */}
          <div className="absolute top-3 left-3 bg-slate-950/80 text-white backdrop-blur-md p-2 rounded border border-slate-800 text-[10px] space-y-1 font-mono uppercase">
            <p className="font-bold border-b border-slate-800 pb-0.5 mb-1 text-secondary-container">Legend Key</p>
            <div className="flex items-center gap-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 block"></span>
              <span>Primary Source Gen</span>
            </div>
            <div className="flex items-center gap-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-secondary block"></span>
              <span>Switching Junction</span>
            </div>
            <div className="flex items-center gap-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] block"></span>
              <span>Downstream Consumption</span>
            </div>
          </div>

          <svg className="w-full h-full" viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
            
            {/* Draw Links/Lines */}
            {svgLinks.map((link, idx) => {
              const fromNode = svgNodes.find(n => n.id === link.from);
              const toNode = svgNodes.find(n => n.id === link.to);
              if (!fromNode || !toNode) return null;

              // Check if selected node is part of link to highlight flow lines!
              const isHighlighted = selectedNodeId === link.from || selectedNodeId === link.to;

              return (
                <g key={idx}>
                  {/* Outer line glow */}
                  <line 
                    x1={fromNode.x} 
                    y1={fromNode.y} 
                    x2={toNode.x} 
                    y2={toNode.y} 
                    stroke={isHighlighted ? '#fdc425' : '#475569'} 
                    strokeWidth={isHighlighted ? 4 : 2} 
                    strokeOpacity={isHighlighted ? 0.75 : 0.4} 
                  />
                  {/* Telemetry data labels */}
                  <text 
                    x={(fromNode.x + toNode.x) / 2} 
                    y={(fromNode.y + toNode.y) / 2 - 4}
                    fill="#94a3b8"
                    fontSize="8px"
                    fontFamily="monospace"
                    textAnchor="middle"
                  >
                    {link.kv}
                  </text>
                  {/* Glow Dash moving electron effect */}
                  <line 
                    x1={fromNode.x} 
                    y1={fromNode.y} 
                    x2={toNode.x} 
                    y2={toNode.y} 
                    stroke={isHighlighted ? '#ffffff' : '#e2e8f0'} 
                    strokeWidth={1.5} 
                    strokeDasharray="8, 20" 
                    className="stroke-dash-animation"
                    style={{
                      animation: 'dash-run 4s linear infinite',
                      strokeDashoffset: '100'
                    }}
                  />
                </g>
              );
            })}

            {/* Custom Animation Styles Inline */}
            <style>
              {`
                @keyframes dash-run {
                  to {
                    stroke-dashoffset: 0;
                  }
                }
              `}
            </style>

            {/* Draw Nodes */}
            {svgNodes.map((node) => {
              const nodeData = substations.find(s => s.id === node.id);
              const isSelected = selectedNodeId === node.id;
              
              // Color mapping based on status & node type
              const statusColor = nodeData?.status === 'offline' 
                ? '#ef4444' 
                : node.type === 'source' 
                  ? '#f59e0b' 
                  : node.type === 'junction' 
                    ? '#785a00' 
                    : '#10b981';

              return (
                <g 
                  key={node.id} 
                  className="cursor-pointer group"
                  onClick={() => setSelectedNodeId(node.id)}
                >
                  {/* Selector Ring */}
                  {isSelected && (
                    <circle 
                      cx={node.x} 
                      cy={node.y} 
                      r={18} 
                      fill="none" 
                      stroke="#fdc425" 
                      strokeWidth={2} 
                      strokeDasharray="3 3"
                    />
                  )}

                  {/* Node Circle */}
                  <circle 
                    cx={node.x} 
                    cy={node.y} 
                    r={isSelected ? 11 : 9} 
                    fill={statusColor} 
                    stroke="#ffffff" 
                    strokeWidth={2}
                    className="transition-all duration-200"
                  />

                  {/* Inner Node Core */}
                  <circle 
                    cx={node.x} 
                    cy={node.y} 
                    r={3} 
                    fill="#ffffff" 
                  />

                  {/* Node Text */}
                  <text 
                    x={node.x} 
                    y={node.y - 15}
                    fill={isSelected ? '#fdc425' : '#f8fafc'}
                    fontSize="9px"
                    fontWeight={isSelected ? 'bold' : 'normal'}
                    fontFamily="monospace, sans-serif"
                    textAnchor="middle"
                    className="transition-colors group-hover:fill-secondary-container"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Diagnostic logs strip */}
        <div className="mt-md bg-slate-950 p-sm rounded-lg border border-slate-800 flex justify-between items-center text-green-400 font-mono text-[11px] h-11">
          <span className="flex items-center gap-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping"></span>
            Telemetry Status: {diagnosticLog}
          </span>
          <span className="text-[#76777d]">COUT_OK</span>
        </div>
      </div>

      {/* Control Module Panel Right (Col span 1) */}
      <div className="bg-white rounded-xl border border-outline-variant p-md flex flex-col h-[520px] shadow-xs justify-between">
        <div className="space-y-md">
          <header className="border-b border-outline-variant pb-sm">
            <h4 className="text-label-caps text-outline uppercase text-[11px] font-black">Node Control Cabinet</h4>
            <h2 className="text-title-sm font-bold text-primary mt-1" id="node-name-disp">{selectedNode.name}</h2>
            <code className="text-data-mono text-data-mono text-outline block text-[10px] mt-0.5">Asset Ref: {selectedNode.id}</code>
          </header>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-sm">
            <div className="p-sm bg-surface border border-outline-variant rounded">
              <span className="text-[10px] text-outline uppercase font-bold block">Impedance Angle</span>
              <p className="text-body-sm font-bold text-primary font-mono mt-0.5">X/R: 12.4 ohms</p>
            </div>
            <div className="p-sm bg-surface border border-outline-variant rounded">
              <span className="text-[10px] text-outline uppercase font-bold block">Phase Voltage</span>
              <p className="text-body-sm font-bold text-primary font-mono mt-0.5">{selectedNode.voltage}</p>
            </div>
            <div className="p-sm bg-surface border border-outline-variant rounded">
              <span className="text-[10px] text-outline uppercase font-bold block">Current Utility Load</span>
              <p className="text-body-sm font-bold text-primary font-mono mt-0.5">
                {selectedNode.existing} MW ({selectedNode.currentLoadPercentage}%)
              </p>
            </div>
            <div className="p-sm bg-surface border border-outline-variant rounded">
              <span className="text-[10px] text-outline uppercase font-bold block">Capacity Ceiling</span>
              <p className="text-body-sm font-bold text-primary font-mono mt-0.5">{selectedNode.capacityCeiling} MW</p>
            </div>
          </div>

          <div className="space-y-sm bg-surface-container-low p-sm rounded-lg border border-outline-variant">
            <h5 className="text-[11px] text-primary uppercase font-bold tracking-wider flex items-center gap-xs">
              <Settings className="w-3.5 h-3.5 text-secondary" />
              Busbar Actuator Switches
            </h5>
            <div className="space-y-xs pt-1">
              <button
                type="button"
                onClick={handleShuntToggle}
                className={`w-full py-2 px-sm text-body-sm rounded flex justify-between items-center transition-all ${
                  shuntActive 
                    ? 'bg-secondary text-on-secondary font-bold font-sans' 
                    : 'bg-white text-on-surface-variant hover:bg-slate-50 border border-outline-variant'
                }`}
              >
                <span>Shunt Capacitor Bank</span>
                <span className="text-[10px] font-mono uppercase bg-black/10 px-1 rounded">
                  {shuntActive ? 'Online (Balanced)' : 'OFF (By-pass)'}
                </span>
              </button>

              <button
                type="button"
                className="w-full py-2 px-sm text-body-sm bg-white hover:bg-slate-50 text-on-surface-variant border border-outline-variant rounded flex justify-between items-center transition-all"
              >
                <span>Phase-Shift Transformer</span>
                <span className="text-[10px] font-mono uppercase bg-black/10 px-1 rounded text-outline">NOMINAL</span>
              </button>
            </div>
          </div>
        </div>

        {/* Action button */}
        <div className="space-y-2 pt-md border-t border-outline-variant">
          <button
            onClick={handleRunDiagnostic}
            disabled={isDiagnosticRunning}
            className="w-full bg-primary h-11 text-white font-bold text-body-sm rounded-lg hover:bg-gray-800 disabled:bg-gray-300 transition-colors flex items-center justify-center gap-xs"
          >
            {isDiagnosticRunning ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin" />
                Interrogating Busbars...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Trigger Diagnostic Interrogation
              </>
            )}
          </button>
          
          <div className="text-[10px] text-outline text-center">
            System status: <span className="font-bold text-green-700">ONLINE</span>. SCADA link telemetry frequency: 50Hz.
          </div>
        </div>

      </div>

    </div>
  );
}
