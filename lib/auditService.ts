// lib/auditService.ts
import { AuditLog } from './dummyData';

export type SCMActivityType = 'commit' | 'pipeline' | 'issue' | 'pull-request';

export interface ExtendedAuditLog extends AuditLog {
  id: string;
}

const STORAGE_KEY_LOGS = 'subtrack_audit_logs';
const STORAGE_KEY_SCM = 'subtrack_scm_activities';

export const auditService = {
  // --- Audit Logs ---
  logAction: (type: AuditLog['type'], action: string, entity: string, details: string, performer?: string) => {
    if (typeof window === 'undefined') return;

    const newLog: ExtendedAuditLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString().replace('T', ' ').substr(0, 19),
      user: performer || 'Dhanush T', // Fallback to current admin
      type,
      action,
      entity,
      details
    };

    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY_LOGS) || '[]');
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify([newLog, ...existing]));
    
    // Dispatch event for real-time updates within the same window
    window.dispatchEvent(new Event('audit-log-updated'));
  },

  getLogs: (initialLogs: AuditLog[]): ExtendedAuditLog[] => {
    if (typeof window === 'undefined') return initialLogs as ExtendedAuditLog[];
    const sessionLogs = JSON.parse(localStorage.getItem(STORAGE_KEY_LOGS) || '[]');
    return [...sessionLogs, ...initialLogs];
  },

  // --- SCM Activities ---
  logSCMActivity: (type: SCMActivityType, data: any, performer?: string) => {
    if (typeof window === 'undefined') return;

    const newActivity = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      data,
      timestamp: new Date().toISOString().replace('T', ' ').substr(0, 19),
    };

    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY_SCM) || '[]');
    localStorage.setItem(STORAGE_KEY_SCM, JSON.stringify([newActivity, ...existing]));

    // Automatically log this to audit logs too
    const actor = performer || data.author || 'System';
    auditService.logAction('change', `SCM ${type.replace('-', ' ')}`, data.repository || data.title || 'SCM', `Event triggered by ${actor}: ${data.title || data.message || 'Details'}`, actor);
    
    window.dispatchEvent(new Event('scm-activity-updated'));
  },

  getSCMActivities: (): any[] => {
    if (typeof window === 'undefined') return [];
    return JSON.parse(localStorage.getItem(STORAGE_KEY_SCM) || '[]');
  }
};
