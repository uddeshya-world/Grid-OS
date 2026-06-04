export interface Substation {
  id: string;
  name: string;
  entity: string;
  voltage: string;
  existing: number; // in MW
  queued: number; // in MW
  lat: number;
  lng: number;
  state: 'maharashtra' | 'karnataka' | 'gujarat' | string;
  zone: 'West' | 'East' | 'North' | 'South' | 'Central' | string;
  circle: string;
  division: string;
  subdivision: string;
  status: 'active' | 'queued' | 'maintenance' | 'offline';
  capacityCeiling: number;
  lastInspected: string;
  activeIncidentsCount: number;
  healthScore: number; // 0 to 100
  gridFrequency?: number; // around 50Hz
  currentLoadPercentage?: number; // 0 to 100
}

export interface MaintenanceTicket {
  id: string;
  assetId: string;
  assetName: string;
  engineer: string;
  date: string;
  taskType: 'Inspection' | 'Overload Diagnostic' | 'Transformer Replacement' | 'Substation Upgrade' | 'Grid Rebalancing';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'Scheduled' | 'In Progress' | 'Completed';
  notes?: string;
}

export interface GridIncident {
  id: string;
  assetId: string;
  assetName: string;
  type: string;
  date: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'Unresolved' | 'Investigating' | 'Mitigated';
  description: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
  category: 'Maintenance' | 'Grid Filter' | 'Alert Cleared' | 'Export' | 'System';
}
