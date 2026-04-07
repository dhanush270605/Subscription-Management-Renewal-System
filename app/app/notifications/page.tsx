'use client';

import { useState, useEffect } from 'react';
import { Bell, CheckCheck, Info, AlertTriangle, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  is_read: boolean;
  created_at: string;
}

const TYPE_CFG = {
  info:    { color: '#6366F1', bg: 'rgba(99,102,241,0.1)',  border: 'rgba(99,102,241,0.2)',  icon: Info          },
  warning: { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)', icon: AlertTriangle  },
  success: { color: '#00E5A0', bg: 'rgba(0,229,160,0.1)',  border: 'rgba(0,229,160,0.2)',  icon: CheckCircle2   },
  error:   { color: '#EF4444', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.2)',  icon: XCircle        },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    const { data } = await supabase.from('notifications').select('*').order('created_at', { ascending: false });
    if (data) setNotifications(data as Notification[]);
    setLoading(false);
  };

  useEffect(() => { fetchNotifications(); }, []);

  const markAllRead = async () => {
    await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const markRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const unread = notifications.filter(n => !n.is_read).length;

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  return (
    <div className="min-h-full p-4 sm:p-6 space-y-5 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between animate-fadeInUp">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-bold" style={{ fontFamily: "'Space Grotesk',sans-serif" }}>
              Notifications
            </h1>
            {unread > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                style={{ background: 'rgba(0,229,160,0.12)', border: '1px solid rgba(0,229,160,0.25)', color: '#00E5A0' }}>
                {unread} new
              </span>
            )}
          </div>
          <p className="text-gray-mid text-sm mt-0.5">All system events and alerts</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:bg-white/05"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--gray-mid)' }}>
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 gap-3 text-teal">
          <Loader2 size={20} className="animate-spin" /> Loading…
        </div>
      ) : notifications.length === 0 ? (
        <div className="float-card p-16 text-center text-gray-mid">
          <Bell size={40} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg font-medium">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2 animate-fadeInUp delay-100">
          {notifications.map((n, i) => {
            const cfg = TYPE_CFG[n.type] ?? TYPE_CFG.info;
            const Icon = cfg.icon;
            return (
              <div key={n.id}
                onClick={() => markRead(n.id)}
                className="group relative rounded-2xl p-4 cursor-pointer transition-all duration-200 hover:translate-x-1"
                style={{
                  background: n.is_read ? 'rgba(255,255,255,0.025)' : cfg.bg,
                  border: `1px solid ${n.is_read ? 'rgba(255,255,255,0.06)' : cfg.border}`,
                  animationDelay: `${i * 40}ms`,
                }}>
                {/* Unread dot */}
                {!n.is_read && (
                  <div className="absolute right-4 top-4 w-2 h-2 rounded-full"
                    style={{ background: cfg.color, boxShadow: `0 0 8px ${cfg.color}` }} />
                )}
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: `${cfg.color}18`, border: `1px solid ${cfg.color}28` }}>
                    <Icon size={16} style={{ color: cfg.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{n.title}</p>
                    <p className="text-xs text-gray-mid mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-[10px] text-gray-mid/50 mt-1.5">{timeAgo(n.created_at)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
