'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, Download, Shield, RefreshCw, Database, CreditCard, UserPlus, Trash2, Key, Loader2 } from 'lucide-react';
import { auditLogs as initialLogs, AuditLog } from '@/lib/dummyData';
import { auditService, ExtendedAuditLog } from '@/lib/auditService';

export default function AuditLogsPage() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<AuditLog['type'] | 'all'>('all');
  const [logs, setLogs]   = useState<ExtendedAuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = () => {
    setLoading(true);
    const combined = auditService.getLogs(initialLogs);
    setLogs(combined);
    setLoading(false);
  };

  useEffect(() => {
    fetchLogs();
    window.addEventListener('audit-log-updated', fetchLogs);
    return () => window.removeEventListener('audit-log-updated', fetchLogs);
  }, []);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.user.toLowerCase().includes(search.toLowerCase()) || 
                         log.action.toLowerCase().includes(search.toLowerCase()) ||
                         log.entity.toLowerCase().includes(search.toLowerCase());
    const matchesType = filter === 'all' || log.type === filter;
    return matchesSearch && matchesType;
  });

  const getTypeIcon = (type: AuditLog['type']) => {
    switch (type) {
      case 'security': return <Shield size={16} className="text-red-400" />;
      case 'change': return <RefreshCw size={16} className="text-blue-400" />;
      case 'license': return <Key size={16} className="text-teal" />;
      case 'payment': return <CreditCard size={16} className="text-amber" />;
      case 'system': return <Database size={16} className="text-violet" />;
      default: return <RefreshCw size={16} className="text-gray-400" />;
    }
  };

  const getTypeStyles = (type: AuditLog['type']) => {
    switch (type) {
      case 'security': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'change': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'license': return 'bg-teal/10 text-teal border-teal/20';
      case 'payment': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'system': return 'bg-violet-500/10 text-violet-400 border-violet-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto animate-fadeInUp">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="heading-lg">Audit Logs</h1>
          <p className="text-gray-mid mt-1 Body-sm">Complete traceability of system activities and SCM changes</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium glass-hover border border-white/5">
            <Download size={16} />
            Export CSV
          </button>
          <button className="btn-primary flex items-center gap-2">
            <Shield size={16} />
            Security Audit
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-mid" />
          <input 
            type="text" 
            placeholder="Search by user, action, or entity..." 
            className="w-full pl-10 pr-4 py-3 rounded-xl glass border-white/5 focus:border-teal/30 focus:outline-none transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div>
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-mid pointer-events-none" />
            <select 
              className="w-full pl-10 pr-4 py-3 rounded-xl glass border-white/5 focus:border-teal/30 focus:outline-none appearance-none cursor-pointer"
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
            >
              <option value="all">All Activities</option>
              <option value="security">Security</option>
              <option value="change">Changes</option>
              <option value="license">License</option>
              <option value="payment">Payment</option>
              <option value="system">System</option>
            </select>
          </div>
        </div>
        <div className="flex items-center justify-end">
          <p className="text-sm text-gray-mid">
            Showing <span className="text-white font-semibold">{filteredLogs.length}</span> entries
          </p>
        </div>
      </div>

      {/* Logs Table */}
      <div className="float-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[11px] uppercase tracking-wider text-gray-mid/60 font-bold">
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Entity</th>
                <th className="px-6 py-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={6} className="py-20 text-center text-teal"><Loader2 className="animate-spin mx-auto" /></td></tr>
              ) : filteredLogs.map((log) => (
                <tr key={log.id} className="table-row-hover group transition-colors hover:bg-white/[0.02]">
                  <td className="px-6 py-4">
                    <div className="text-sm text-white font-medium">{log.timestamp.split(' ')[1]}</div>
                    <div className="text-[11px] text-gray-mid">{log.timestamp.split(' ')[0]}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-teal/10 border border-teal/20 flex items-center justify-center text-[10px] font-bold text-teal flex-shrink-0">
                        {log.user.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase()}
                      </div>
                      <span className="text-sm text-white group-hover:text-teal transition-colors font-medium">
                        {log.user}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-white font-semibold">{log.action}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`badge px-2 py-1 rounded-lg text-[10px] font-bold border flex items-center gap-1.5 w-fit ${getTypeStyles(log.type)}`}>
                      {getTypeIcon(log.type)}
                      {log.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-mono text-gray-mid bg-white/5 px-2.5 py-1 rounded-lg border border-white/5">
                      {log.entity}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs text-gray-mid line-clamp-1 max-w-[200px] leading-relaxed">
                      {log.details}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
