import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Substation } from '../types';
import { ZoomIn, ZoomOut, Navigation, Layers, ShieldCheck, CheckCircle2, TrendingUp, HelpCircle, Activity, PowerOff, X } from 'lucide-react';
import { STATE_BORDERS } from '../data/borders';

interface MapExplorerProps {
  substations: Substation[];
  selectedSubstation: Substation | null;
  onSelectSubstation: (substation: Substation | null) => void;
  viewMode: 'markers' | 'heatmap';
  setViewMode: (mode: 'markers' | 'heatmap') => void;
  onAnalyzeLoadProfile: (substation: Substation) => void;
  hoveredSubstation?: Substation | null;
  onHoverSubstation?: (substation: Substation | null) => void;
}

export default function MapExplorer({
  substations,
  selectedSubstation,
  onSelectSubstation,
  viewMode,
  setViewMode,
  onAnalyzeLoadProfile,
  hoveredSubstation = null,
  onHoverSubstation,
}: MapExplorerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const markersLayerGroup = useRef<L.LayerGroup | null>(null);
  const boundaryCircleGroup = useRef<L.LayerGroup | null>(null);
  const [isLayerMenuOpen, setIsLayerMenuOpen] = useState(false);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Create Map
    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: false,
      center: [20.5937, 78.9629], // Center of India
      zoom: 5,
    });

    // Light CartoDB Tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 18,
    }).addTo(map);

    // Create Groups
    markersLayerGroup.current = L.layerGroup().addTo(map);
    boundaryCircleGroup.current = L.layerGroup().addTo(map);

    mapInstance.current = map;

    return () => {
      // Graceful Cleanups to prevent "Map container is already initialized" error
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Sync FlyTo on selectedSubstation or bounds
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    if (selectedSubstation) {
      map.setView([selectedSubstation.lat, selectedSubstation.lng], 10);
    }
  }, [selectedSubstation]);

  // Handle fly-over visual boundaries and state highlights
  useEffect(() => {
    const map = mapInstance.current;
    const boundaryGroup = boundaryCircleGroup.current;
    if (!map || !boundaryGroup) return;

    boundaryGroup.clearLayers();

    // Check which states exist in current filter list
    const uniqueStatesInFiltered = [...new Set(substations.map(s => s.state))];
    const isSingleStateActive = uniqueStatesInFiltered.length === 1;
    
    // Highlight based on current hovered substation, selected substation, or single state filter
    const activeState = hoveredSubstation 
      ? hoveredSubstation.state 
      : selectedSubstation 
        ? selectedSubstation.state 
        : (isSingleStateActive ? uniqueStatesInFiltered[0] : null);

    // Draw polygons for ALL regions, highlighting the selected one
    Object.keys(STATE_BORDERS).forEach((stateKey) => {
      const stateBorder = STATE_BORDERS[stateKey];
      const isActive = activeState === stateKey;

      const polygonOptions: L.PolylineOptions = isActive
        ? {
            color: '#d4af37', // Gold/brass high-contrast highlight accent
            fillColor: '#d4af37',
            fillOpacity: 0.08,
            weight: 4, // Bold entire border!
            dashArray: '', // Solid border when highlighted
          }
        : {
            color: '#94a3b8', // Subtle grey border when inactive
            fillColor: 'transparent',
            fillOpacity: 0,
            weight: 1.5,
            dashArray: '4, 6', // Elegant dashed border
          };

      const polygon = L.polygon(stateBorder.coordinates as L.LatLngExpression[], polygonOptions);
      
      // Bind descriptive State label in a tooltip
      polygon.bindTooltip(stateBorder.name, {
        permanent: isActive, // Keep visible if active
        direction: 'center',
        className: isActive 
          ? 'bg-[#785a00] text-white px-2 py-0.5 rounded text-[10px] font-bold border border-[#785a00] shadow-sm font-sans'
          : 'bg-white text-primary px-1.5 py-0.5 rounded text-[9px] border border-outline-variant shadow-xs font-sans opacity-70',
      });

      boundaryGroup.addLayer(polygon);
    });

    if (isSingleStateActive && activeState === uniqueStatesInFiltered[0]) {
      const stateCoords: Record<string, [number, number, number]> = {
        maharashtra: [19.7515, 75.7139, 7],
        karnataka: [15.3173, 75.7139, 7],
        gujarat: [22.2587, 71.1924, 7],
      };

      const coords = stateCoords[activeState];
      if (coords) {
        map.setView([coords[0], coords[1]], coords[2]);
      }
    } else if (!selectedSubstation && !hoveredSubstation) {
      // If reset to multi-regions and not hovering/selected, restore center projection zoom
      if (substations.length > 10) {
        map.setView([20.5937, 78.9629], 5);
      }
    }
  }, [substations, selectedSubstation, hoveredSubstation]);

  // Redraw Markers or Density Circles based on viewMode & filtered items
  useEffect(() => {
    const map = mapInstance.current;
    const layerGroup = markersLayerGroup.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    if (viewMode === 'markers') {
      substations.forEach(sub => {
        const isSelected = selectedSubstation?.id === sub.id;

        // Custom High-Contrast status pips
        const statusColor = sub.status === 'active' 
          ? '#10b981' // Green
          : sub.status === 'maintenance'
            ? '#f59e0b' // Amber
            : sub.status === 'offline'
              ? '#ef4444' // Red
              : '#94a3b8'; // Queued

        // Construct dynamic marker HTML
        const markerClass = isSelected ? 'substation-marker-active' : 'substation-marker';
        const markerHtml = `
          <div class="${markerClass}" style="width: 24px; height: 24px;">
            <div style="width: 10px; height: 10px; background-color: ${statusColor}; border-radius: 50%;"></div>
          </div>
        `;

        const divIcon = L.divIcon({
          className: 'substation-marker-container',
          html: markerHtml,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker([sub.lat, sub.lng], { icon: divIcon })
          .on('click', () => onSelectSubstation(sub))
          .on('mouseover', () => onHoverSubstation?.(sub))
          .on('mouseout', () => onHoverSubstation?.(null));
        
        layerGroup.addLayer(marker);
      });
    } else {
      // Density Heatmap: render beautiful, blended overlapping radial circles
      substations.forEach(sub => {
        const circleIntensity = Number((sub.existing + sub.queued).toFixed(0));
        const colorScale = circleIntensity > 300 
          ? '#ba1a1a' // High peak
          : circleIntensity > 150 
            ? '#785a00' // Medium Peak
            : '#009668'; // Nominal

        const heatCircle = L.circle([sub.lat, sub.lng], {
          radius: 40000 + (circleIntensity * 100),
          color: colorScale,
          fillColor: colorScale,
          fillOpacity: 0.22,
          weight: 1,
        })
          .on('click', () => onSelectSubstation(sub))
          .on('mouseover', () => onHoverSubstation?.(sub))
          .on('mouseout', () => onHoverSubstation?.(null));

        layerGroup.addLayer(heatCircle);
      });
    }
  }, [substations, viewMode, selectedSubstation, onHoverSubstation]);

  // Zoom Actions
  const handleZoomIn = () => mapInstance.current?.zoomIn();
  const handleZoomOut = () => mapInstance.current?.zoomOut();
  const handleRecenter = () => mapInstance.current?.setView([20.5937, 78.9629], 5);

  return (
    <div className="w-full h-full relative" id="map-explorer-container">
      {/* Map DOM Element */}
      <div ref={mapContainerRef} className="w-full h-full z-1" id="leaflet-map-root" />

      {/* Floating Map Action Keys (Zoom, Layer filters) */}
      <div className="absolute right-4 top-4 z-[999] flex flex-col gap-sm">
        
        {/* Basic Map controls */}
        <div className="bg-white rounded-xl shadow-lg border border-outline-variant flex flex-col overflow-hidden">
          <button 
            onClick={handleZoomIn}
            className="p-2 sm:p-2.5 hover:bg-surface-container-low border-b border-outline-variant transition-colors text-primary"
            title="Zoom In"
            type="button"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button 
            onClick={handleZoomOut}
            className="p-2 sm:p-2.5 hover:bg-surface-container-low border-b border-outline-variant transition-colors text-primary"
            title="Zoom Out"
            type="button"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button 
            onClick={handleRecenter}
            className="p-2 sm:p-2.5 hover:bg-surface-container-low transition-colors text-primary"
            title="Recenter Map"
            type="button"
          >
            <Navigation className="w-4 h-4 rotate-45" />
          </button>
        </div>

        {/* Dynamic Layer Toggle Selector */}
        <div className="relative">
          <button 
            onClick={() => setIsLayerMenuOpen(prev => !prev)}
            className="bg-white rounded-xl shadow-lg border border-outline-variant p-2 sm:p-2.5 hover:bg-surface-container-low cursor-pointer transition-colors text-primary flex items-center justify-center"
            title="Layer Settings"
            type="button"
          >
            <Layers className="w-4 h-4" />
          </button>

          {isLayerMenuOpen && (
            <div className="absolute right-0 top-11 bg-white rounded-xl shadow-xl border border-outline-variant p-sm flex flex-col gap-sm w-44">
              <h4 className="text-label-caps text-outline uppercase tracking-wider text-[9px] font-black border-b border-outline-variant pb-1">Map Visualization</h4>
              
              <label className="flex items-center gap-sm cursor-pointer hover:bg-surface-container-low p-sm rounded transition-colors text-xs text-on-surface font-sans">
                <input 
                  type="radio" 
                  name="map-view-toggle"
                  checked={viewMode === 'markers'}
                  onChange={() => {
                    setViewMode('markers');
                    setIsLayerMenuOpen(false);
                  }}
                  className="text-secondary focus:ring-secondary scale-90"
                />
                <span>Asset Markers</span>
              </label>

              <label className="flex items-center gap-sm cursor-pointer hover:bg-surface-container-low p-sm rounded transition-colors text-xs text-on-surface font-sans">
                <input 
                  type="radio" 
                  name="map-view-toggle"
                  checked={viewMode === 'heatmap'}
                  onChange={() => {
                    setViewMode('heatmap');
                    setIsLayerMenuOpen(false);
                  }}
                  className="text-secondary focus:ring-secondary scale-90"
                />
                <span>Density Heatmap</span>
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Density Gradation Box (Visible only on Heatmap mode) */}
      {viewMode === 'heatmap' && (
        <div className="absolute bottom-4 right-4 z-[999] bg-white p-2 border border-outline-variant rounded-lg shadow-md max-w-xs text-center font-sans">
          <div className="text-label-caps uppercase text-outline text-[9px] font-bold tracking-wider mb-1">Asset Generation Load (MW)</div>
          <div className="flex justify-between text-[10px] text-outline font-mono mb-1">
            <span>Low (Solar Node)</span>
            <span>High (Bulk Grid)</span>
          </div>
          <div className="legend-gradient w-44 h-2.5 rounded bg-gradient-to-r from-emerald-500 via-amber-400 to-red-600"></div>
        </div>
      )}

      {/* Floating Detailed Drawer on click */}
      {selectedSubstation && (
        <div 
          id="details-panel"
          className="absolute left-4 top-4 z-[999] w-[340px] bg-white rounded-xl shadow-xl border border-outline-variant p-md animate-in fade-in slide-in-from-left duration-200"
        >
          {/* Panel Top */}
          <div className="flex justify-between items-start mb-sm pb-1 border-b border-outline-variant">
            <div>
              <h3 className="font-sans text-body-md font-bold text-primary" id="detail-name">{selectedSubstation.name}</h3>
              <p className="font-data-mono text-[10px] text-outline uppercase tracking-wider mt-0.5" id="detail-id">ID: {selectedSubstation.id}</p>
            </div>
            <button 
              onClick={() => onSelectSubstation(null)}
              className="p-1 hover:bg-surface-container-low rounded-full transition-colors text-outline"
              type="button"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Core Spec Widgets */}
          <div className="grid grid-cols-2 gap-sm mb-sm bg-surface p-2 rounded-lg border border-outline-variant text-center font-sans">
            <div>
              <p className="text-[10px] text-outline uppercase font-mono">Voltage Rating</p>
              <p className="text-headline-md font-black text-primary mt-1" id="detail-voltage">{selectedSubstation.voltage}</p>
            </div>
            <div>
              <p className="text-[10px] text-outline uppercase font-mono">Operator Entity</p>
              <p className="text-body-sm font-bold text-primary mt-1" id="detail-entity">{selectedSubstation.entity}</p>
            </div>
          </div>

          {/* Telemetry data list */}
          <div className="space-y-sm font-sans">
            <div className="flex justify-between text-xs py-1.5 border-b border-outline-variant">
              <span className="text-on-surface-variant flex items-center gap-xs">
                <span className="w-2 h-2 rounded-full bg-secondary"></span>
                Active Load Gen
              </span>
              <span className="font-bold text-primary" id="detail-existing">{selectedSubstation.existing.toFixed(1)} MW</span>
            </div>

            <div className="flex justify-between text-xs py-1.5 border-b border-outline-variant">
              <span className="text-on-surface-variant flex items-center gap-xs">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                Queued Connections
              </span>
              <span className="font-bold text-secondary" id="detail-queued">{selectedSubstation.queued.toFixed(1)} MW</span>
            </div>

            <div className="flex justify-between text-xs py-1.5 border-b border-outline-variant">
              <span className="text-on-surface-variant flex items-center gap-xs">
                <Activity className="w-3.5 h-3.5 text-outline" />
                Capacity Safety Limit
              </span>
              <span className="font-bold text-primary">{selectedSubstation.capacityCeiling.toFixed(1)} MW</span>
            </div>

            <div className="flex justify-between text-xs py-1">
              <span className="text-on-surface-variant flex items-center gap-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-outline" />
                Condition Health
              </span>
              <span className={`font-bold ${selectedSubstation.healthScore < 60 ? 'text-error' : 'text-green-600'}`}>
                {selectedSubstation.healthScore}% OK
              </span>
            </div>
          </div>

          {/* Bottom Call to Analyze simulated 24h peaks */}
          <button
            type="button"
            onClick={() => onAnalyzeLoadProfile(selectedSubstation)}
            className="w-full mt-md bg-secondary text-on-secondary py-2.5 rounded-lg text-xs font-bold hover:bg-opacity-90 transition-all flex items-center justify-center gap-xs font-sans shadow-xs"
          >
            <TrendingUp className="w-4 h-4" />
            Analyze 24h Load Profile
          </button>
        </div>
      )}
    </div>
  );
}
