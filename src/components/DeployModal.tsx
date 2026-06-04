import React, { useState } from 'react';
import { Substation, MaintenanceTicket } from '../types';
import { X, CheckCircle, Clock, AlertTriangle, User, Calendar, ClipboardList } from 'lucide-react';

interface DeployModalProps {
  isOpen: boolean;
  onClose: () => void;
  substations: Substation[];
  onAddTicket: (ticket: MaintenanceTicket) => void;
}

export default function DeployModal({ isOpen, onClose, substations, onAddTicket }: DeployModalProps) {
  const [assetId, setAssetId] = useState('');
  const [engineer, setEngineer] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [taskType, setTaskType] = useState<MaintenanceTicket['taskType']>('Inspection');
  const [priority, setPriority] = useState<MaintenanceTicket['priority']>('medium');
  const [notes, setNotes] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const activeSub = substations.find(s => s.id === assetId);
    if (!activeSub) return;

    const newTicket: MaintenanceTicket = {
      id: `MNT-${Math.floor(10000 + Math.random() * 90000)}`,
      assetId: activeSub.id,
      assetName: activeSub.name,
      engineer: engineer || 'Unassigned',
      date: date || new Date().toISOString().split('T')[0],
      taskType,
      priority,
      status: 'Scheduled',
      notes: notes || 'N/A'
    };

    onAddTicket(newTicket);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
      // Reset state
      setAssetId('');
      setEngineer('');
      setNotes('');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs font-sans">
      <div 
        id="deploy-modal-content"
        className="w-full max-w-lg bg-surface-container-lowest rounded-xl border border-outline-variant shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex justify-between items-center bg-primary text-white p-lg">
          <div>
            <h3 className="text-title-sm font-bold tracking-tight">Deploy Maintenance Mission</h3>
            <p className="text-body-sm text-on-primary-container font-mono text-[11px] opacity-80 uppercase mt-1">Grid Controller Suite v4.1</p>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-white"
            id="deploy-modal-close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          <div className="p-12 flex flex-col items-center justify-center text-center space-y-md">
            <div className="w-16 h-16 bg-secondary-container text-on-secondary-container rounded-full flex items-center justify-center animate-bounce">
              <CheckCircle className="w-10 h-10 text-secondary" />
            </div>
            <div>
              <h4 className="text-headline-md font-bold text-primary">Ticket Deployed Successfully</h4>
              <p className="text-body-sm text-on-surface-variant mt-2">Team dispatched. Grid topology and audit log updated in real-time.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-lg space-y-md">
            {/* Substation Picker */}
            <div className="flex flex-col gap-xs">
              <label className="text-label-caps text-on-surface-variant uppercase font-bold text-[11px]">Select Target Substation / Node *</label>
              <div className="relative">
                <select
                  required
                  value={assetId}
                  onChange={(e) => setAssetId(e.target.value)}
                  className="w-full h-10 bg-surface border border-outline rounded-lg text-body-sm font-body-sm px-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none appearance-none"
                >
                  <option value="">-- Choose Node --</option>
                  {substations.map(sub => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name} ({sub.id} - {sub.voltage})
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-sm text-outline">
                  <ClipboardList className="w-4 h-4 mr-2" />
                </div>
              </div>
            </div>

            {/* Grid 2 Columns */}
            <div className="grid grid-cols-2 gap-md">
              {/* Engineer */}
              <div className="flex flex-col gap-xs">
                <label className="text-label-caps text-on-surface-variant uppercase font-bold text-[11px]">Lead Field Engineer</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Chandra"
                    value={engineer}
                    onChange={(e) => setEngineer(e.target.value)}
                    className="w-full h-10 bg-surface border border-outline rounded-lg text-body-sm font-body-sm pl-8 pr-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
                  />
                  <User className="absolute left-2.5 top-3 w-4 h-4 text-outline" />
                </div>
              </div>

              {/* Date */}
              <div className="flex flex-col gap-xs">
                <label className="text-label-caps text-on-surface-variant uppercase font-bold text-[11px]">Scheduled Date</label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-10 bg-surface border border-outline rounded-lg text-body-sm font-body-sm pl-8 pr-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
                  />
                  <Calendar className="absolute left-2.5 top-3 w-4 h-4 text-outline" />
                </div>
              </div>
            </div>

            {/* Grid 2 Columns */}
            <div className="grid grid-cols-2 gap-md">
              {/* Task Type */}
              <div className="flex flex-col gap-xs">
                <label className="text-label-caps text-on-surface-variant uppercase font-bold text-[11px]">Task Category</label>
                <select
                  value={taskType}
                  onChange={(e) => setTaskType(e.target.value as MaintenanceTicket['taskType'])}
                  className="w-full h-10 bg-surface border border-outline rounded-lg text-body-sm font-body-sm px-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
                >
                  <option value="Inspection">Visual Inspection</option>
                  <option value="Overload Diagnostic">Overload Diagnostic</option>
                  <option value="Transformer Replacement">Transformer Replacement</option>
                  <option value="Substation Upgrade">Substation Upgrade</option>
                  <option value="Grid Rebalancing">Grid Rebalancing</option>
                </select>
              </div>

              {/* Priority */}
              <div className="flex flex-col gap-xs">
                <label className="text-label-caps text-on-surface-variant uppercase font-bold text-[11px]">Dispatch Priority</label>
                <div className="grid grid-cols-4 gap-xs">
                  {(['low', 'medium', 'high', 'critical'] as const).map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`h-10 text-[10px] font-bold uppercase rounded-lg border flex items-center justify-center transition-all ${
                        priority === p 
                          ? p === 'critical'
                            ? 'bg-error text-white border-error ring-1 ring-error'
                            : p === 'high'
                              ? 'bg-orange-500 text-white border-orange-500'
                              : p === 'medium'
                                ? 'bg-secondary text-white border-secondary'
                                : 'bg-gray-800 text-white border-gray-800'
                          : 'bg-surface border-outline-variant text-on-surface-variant hover:bg-surface-container-low'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Work Notes */}
            <div className="flex flex-col gap-xs">
              <label className="text-label-caps text-on-surface-variant uppercase font-bold text-[11px]">Work Order Scope & Instructions</label>
              <textarea
                rows={3}
                placeholder="Specify exact diagnostic actions, busbar isolations, or hardware serial replacements requested..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-surface border border-outline rounded-lg text-body-sm font-body-sm p-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none resize-none"
              />
            </div>

            {/* Footer Buttons */}
            <div className="pt-md border-t border-outline-variant flex justify-end gap-sm">
              <button
                type="button"
                onClick={onClose}
                className="px-md h-10 border border-outline-variant text-[#45464d] text-body-sm font-bold rounded-lg hover:bg-surface-container-low transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-md h-10 bg-secondary text-on-secondary font-bold text-body-sm rounded-lg hover:opacity-90 flex items-center gap-xs shadow-md"
              >
                <Clock className="w-4 h-4" />
                Dispatch Fleet
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
