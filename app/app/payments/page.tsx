'use client';

import { useState, useEffect } from 'react';
import {
  IndianRupee, CheckCircle2, Clock, AlertTriangle, Zap,
  TrendingUp, Users, Package, ChevronDown, ChevronUp,
  Search, Filter, X, CreditCard, BadgeCheck, Loader2,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatCurrency, formatDate } from '@/lib/utils-custom';
import { auditService } from '@/lib/auditService';

// ── Types ────────────────────────────────────────────────────────
interface Payment {
  id: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  due_date: string;
  paid_at: string | null;
  month_year: string;
  user: { id: string; name: string; avatar: string; department: string };
  subscription: { id: string; name: string; provider: string; category: string };
}

// ── Status config ────────────────────────────────────────────────
const PS = {
  paid:    { color: '#00E5A0', bg: 'rgba(0,229,160,0.1)',  border: 'rgba(0,229,160,0.2)',  label: 'Paid'    },
  pending: { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)', label: 'Pending' },
  overdue: { color: '#EF4444', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.2)',  label: 'Overdue' },
};

// ── Pay Now Animation ────────────────────────────────────────────
function PayAnimation({ amount, onDone }: { amount: number; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2800);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />
      <div className="relative flex flex-col items-center gap-4" style={{ perspective: '800px' }}>
        {/* 3D Coin flip */}
        <div style={{ animation: 'coinFlip 0.9s ease-in-out forwards', transformStyle: 'preserve-3d' }}>
          <div className="w-28 h-28 rounded-full flex items-center justify-center font-black text-2xl"
            style={{
              background: 'linear-gradient(135deg, #00E5A0, #00C4FF)',
              boxShadow: '0 0 60px rgba(0,229,160,.8), 0 20px 60px rgba(0,0,0,.5)',
              color: '#060B18',
            }}>
            ₹
          </div>
        </div>
        {/* Amount pop */}
        <div className="text-4xl font-black text-white" style={{ animation: 'fadeInUp 0.4s ease 0.9s both', fontFamily: "'Space Grotesk',sans-serif" }}>
          {formatCurrency(amount)}
        </div>
        <div className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold"
          style={{ background: 'rgba(0,229,160,0.15)', border: '1px solid rgba(0,229,160,.3)', color: '#00E5A0', animation: 'fadeInUp 0.4s ease 1.2s both' }}>
          <BadgeCheck size={18} />  Payment Processed Successfully!
        </div>
        {/* Sparkle particles */}
        {[...Array(12)].map((_, i) => (
          <div key={i} className="absolute w-2 h-2 rounded-full"
            style={{
              background: ['#00E5A0','#F59E0B','#EC4899','#6366F1','#00C4FF'][i % 5],
              animation: `particle${(i % 4) + 1} 1.2s ease ${0.8 + i * 0.07}s both`,
              transformOrigin: 'center',
            }} />
        ))}
        <style>{`
          @keyframes coinFlip {
            0%   { transform: rotateY(0deg) scale(0.5); opacity:0; }
            40%  { transform: rotateY(360deg) scale(1.15); opacity:1; }
            70%  { transform: rotateY(720deg) scale(0.95); }
            100% { transform: rotateY(720deg) scale(1); }
          }
          @keyframes particle1 { 0%{transform:translate(0,0) scale(0);opacity:0} 50%{opacity:1} 100%{transform:translate(80px,-80px) scale(0);opacity:0} }
          @keyframes particle2 { 0%{transform:translate(0,0) scale(0);opacity:0} 50%{opacity:1} 100%{transform:translate(-80px,-60px) scale(0);opacity:0} }
          @keyframes particle3 { 0%{transform:translate(0,0) scale(0);opacity:0} 50%{opacity:1} 100%{transform:translate(60px,70px) scale(0);opacity:0} }
          @keyframes particle4 { 0%{transform:translate(0,0) scale(0);opacity:0} 50%{opacity:1} 100%{transform:translate(-70px,60px) scale(0);opacity:0} }
        `}</style>
      </div>
    </div>
  );
}

// ── Stat Card ────────────────────────────────────────────────────
function StatCard({ label, value, color, icon: Icon, sub }: { label: string; value: string; color: string; icon: any; sub?: string }) {
  return (
    <div className="float-card p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs text-gray-mid/70 uppercase tracking-widest font-semibold mb-1">{label}</p>
          <p className="text-2xl sm:text-3xl font-bold" style={{ color, fontFamily: "'Space Grotesk',sans-serif" }}>{value}</p>
          {sub && <p className="text-xs text-gray-mid/60 mt-1">{sub}</p>}
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}12`, border: `1px solid ${color}25` }}>
          <Icon size={18} style={{ color }} />
        </div>
      </div>
    </div>
  );
}

// ── Payment Row ──────────────────────────────────────────────────
function PayRow({
  payment, onPay,
}: {
  payment: Payment;
  onPay: (id: string, amount: number) => void;
}) {
  const cfg  = PS[payment.status];
  const cc   = payment.subscription?.name?.[0] ?? 'A';

  return (
    <div className="group flex items-center gap-3 sm:gap-4 px-4 py-3 rounded-xl hover:bg-white/[0.02] transition-all">
      {/* Avatar */}
      <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
        style={{ background: 'linear-gradient(135deg,rgba(0,229,160,.14),rgba(99,102,241,.1))', border: '1px solid rgba(0,229,160,.2)', color: '#00E5A0' }}>
        {payment.user?.avatar ?? 'U'}
      </div>

      {/* Name */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate">{payment.user?.name ?? '—'}</p>
        <p className="text-[11px] text-gray-mid truncate">{payment.subscription?.name ?? '—'} · {payment.user?.department ?? '—'}</p>
      </div>

      {/* Amount */}
      <div className="text-right flex-shrink-0 hidden sm:block">
        <p className="text-sm font-bold" style={{ color: cfg.color }}>{formatCurrency(payment.amount)}</p>
        <p className="text-[10px] text-gray-mid">{payment.month_year}</p>
      </div>

      {/* Due date */}
      <div className="text-right flex-shrink-0 hidden md:block w-24">
        <p className="text-xs text-gray-mid">{formatDate(payment.due_date)}</p>
      </div>

      {/* Status badge */}
      <span className="flex-shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold"
        style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}>
        {cfg.label}
      </span>

      {/* Action */}
      <div className="flex-shrink-0">
        {payment.status !== 'paid' ? (
          <button
            onClick={() => onPay(payment.id, payment.amount)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, #00E5A0, #00C4FF)',
              color: '#060B18',
              boxShadow: '0 0 14px rgba(0,229,160,.3)',
            }}>
            <Zap size={11} />
            Pay Now
          </button>
        ) : (
          <div className="flex items-center gap-1 text-xs text-teal">
            <CheckCircle2 size={13} />
            <span className="hidden sm:inline">Paid</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────
export default function PaymentsPage() {
  const [payments,     setPayments]     = useState<Payment[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');
  const [payingId,     setPayingId]     = useState<string | null>(null);
  const [payingAmount, setPayingAmount] = useState(0);
  const [showAnim,     setShowAnim]     = useState(false);

  const fetchPayments = async () => {
    setLoading(true);
    const data = [
      { id: '1', amount: 15400, status: 'paid', due_date: '2026-04-01', paid_at: '2026-04-01T10:00:00Z', month_year: '2026-04', user: { id: 'u1', name: 'Kadhir Anbu', avatar: 'KA', department: 'Engineering' }, subscription: { id: 's1', name: 'AWS Cloud', provider: 'Amazon', category: 'Infrastructure' } },
      { id: '2', amount: 2800, status: 'pending', due_date: '2026-04-10', paid_at: null, month_year: '2026-04', user: { id: 'u2', name: 'Malathi Ravi', avatar: 'MR', department: 'Design' }, subscription: { id: 's2', name: 'Figma Pro', provider: 'Figma', category: 'Design' } },
      { id: '3', amount: 37440, status: 'overdue', due_date: '2026-04-02', paid_at: null, month_year: '2026-04', user: { id: 'u3', name: 'Senthil Kumaran', avatar: 'SK', department: 'DevOps' }, subscription: { id: 's3', name: 'DataDog Premium', provider: 'DataDog', category: 'Monitoring' } },
      { id: '4', amount: 16640, status: 'paid', due_date: '2026-04-05', paid_at: '2026-04-04T12:00:00Z', month_year: '2026-04', user: { id: 'u4', name: 'Poompavai Nila', avatar: 'PN', department: 'Product' }, subscription: { id: 's4', name: 'Notion Teams', provider: 'Notion', category: 'Productivity' } },
      { id: '5', amount: 49920, status: 'pending', due_date: '2026-04-15', paid_at: null, month_year: '2026-04', user: { id: 'u5', name: 'Arumugam Valluvan', avatar: 'AV', department: 'Support' }, subscription: { id: 's5', name: 'Zendesk Suite', provider: 'Zendesk', category: 'Support' } },
    ];
    for(let i=6;i<=35;i++){
      const st = i%6===0 ? 'overdue' : (i%3===0 ? 'pending' : 'paid');
      data.push({
        id: i.toString(), amount: 500 + Math.floor(Math.random()*9000), status: st, due_date: '2026-04-10', paid_at: st==='paid'?'2026-04-08T00:00:00Z':null, month_year: '2026-04',
        user: { id: 'u'+i, name: `Karthik S ${i}`, avatar: 'KS', department: 'Engineering' }, subscription: { id: 's'+i, name: 'GitHub Enterprise', provider: 'GitHub', category: 'Development' }
      });
    }
    setPayments(data as any);
    setLoading(false);
  };

  useEffect(() => { fetchPayments(); }, []);

  const handlePay = async (id: string, amount: number) => {
    setPayingId(id);
    setPayingAmount(amount);
    setShowAnim(true);

    const now = new Date().toISOString();
    await supabase.from('payments').update({ status: 'paid', paid_at: now }).eq('id', id);

    // Get user + subscription info for notification
    const p = payments.find(p => p.id === id);
    if (p) {
      await supabase.from('notifications').insert({
        title: 'Payment Successful',
        message: `Payment of ${formatCurrency(amount)} for ${p.subscription?.name} by ${p.user?.name} has been processed.`,
        type: 'success',
        is_read: false,
      });

      // Log to audit service
      auditService.logAction('payment', 'Successful Payment', p.subscription?.name || 'SaaS', `Payment of ${formatCurrency(amount)} processed for ${p.user?.name}.`, p.user?.name);
    }
  };

  const handleAnimDone = async () => {
    setShowAnim(false);
    // Update local state
    setPayments(prev => prev.map(p => p.id === payingId ? { ...p, status: 'paid' as const, paid_at: new Date().toISOString() } : p));
    setPayingId(null);
  };

  // Stats
  const total   = payments.reduce((s, p) => s + p.amount, 0);
  const paid    = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const pending = payments.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0);
  const overdue = payments.filter(p => p.status === 'overdue').reduce((s, p) => s + p.amount, 0);

  const filtered = payments.filter(p => {
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch = !search || (p.user?.name ?? '').toLowerCase().includes(q) || (p.subscription?.name ?? '').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div className="min-h-full p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      {showAnim && <PayAnimation amount={payingAmount} onDone={handleAnimDone} />}

      {/* Header */}
      <div className="flex items-center justify-between gap-3 animate-fadeInUp">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold" style={{ fontFamily: "'Space Grotesk',sans-serif" }}>
            Payments
          </h1>
          <p className="text-gray-mid text-sm mt-0.5">Track and manage all subscription billing</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold"
          style={{ background: 'rgba(0,229,160,0.08)', border: '1px solid rgba(0,229,160,0.2)', color: '#00E5A0' }}>
          April 2026
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fadeInUp delay-100">
        <StatCard label="Total Billed"  value={formatCurrency(total)}   color="white"    icon={IndianRupee} sub={`${payments.length} records`} />
        <StatCard label="Collected"     value={formatCurrency(paid)}    color="#00E5A0"  icon={CheckCircle2} sub={`${payments.filter(p=>p.status==='paid').length} payments`} />
        <StatCard label="Pending"       value={formatCurrency(pending)} color="#F59E0B"  icon={Clock}       sub={`${payments.filter(p=>p.status==='pending').length} users`} />
        <StatCard label="Overdue"       value={formatCurrency(overdue)} color="#EF4444"  icon={AlertTriangle} sub={`${payments.filter(p=>p.status==='overdue').length} users`} />
      </div>

      {/* Progress bar: collection rate */}
      <div className="float-card p-5 animate-fadeInUp delay-150">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm font-semibold text-white">Collection Rate</p>
            <p className="text-xs text-gray-mid mt-0.5">Payments collected this month</p>
          </div>
          <span className="text-2xl font-black" style={{ fontFamily: "'Space Grotesk',sans-serif", color: '#00E5A0' }}>
            {total > 0 ? Math.round(paid / total * 100) : 0}%
          </span>
        </div>
        <div className="h-3 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <div className="h-full rounded-full transition-all duration-1000 relative overflow-hidden"
            style={{ width: `${total > 0 ? (paid / total * 100) : 0}%`, background: 'linear-gradient(90deg, #00E5A0, #00C4FF)' }}>
            <div className="absolute inset-0 opacity-40"
              style={{ background: 'linear-gradient(90deg, transparent, white, transparent)', animation: 'shimmer 2s infinite' }} />
          </div>
        </div>
        <style>{`@keyframes shimmer { 0%{transform:translateX(-100%)} 100%{transform:translateX(100%)} }`}</style>
        <div className="flex justify-between mt-2 text-xs text-gray-mid">
          <span className="text-teal font-semibold">Collected: {formatCurrency(paid)}</span>
          <span className="text-yellow-400">Pending: {formatCurrency(pending)}</span>
          <span className="text-red-400">Overdue: {formatCurrency(overdue)}</span>
        </div>
      </div>

      {/* Filters + Table */}
      <div className="float-card overflow-hidden animate-fadeInUp delay-200">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-4"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-mid/50 pointer-events-none" />
            <input type="text" placeholder="Search user or app…"
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'white' }}
              onFocus={e => (e.currentTarget.style.borderColor = 'rgba(0,229,160,0.3)')}
              onBlur={e  => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
            />
          </div>
          <div className="flex gap-2 flex-shrink-0">
            {(['all','paid','pending','overdue'] as const).map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className="px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-all"
                style={{
                  background: statusFilter === s ? (s === 'all' ? 'rgba(0,229,160,0.12)' : `${PS[s]?.bg ?? 'rgba(0,229,160,0.12)'}`) : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${statusFilter === s ? (s === 'all' ? 'rgba(0,229,160,0.3)' : PS[s]?.border ?? 'rgba(0,229,160,.3)') : 'rgba(255,255,255,0.08)'}`,
                  color: statusFilter === s ? (s === 'all' ? '#00E5A0' : PS[s]?.color ?? '#00E5A0') : 'var(--gray-mid)',
                }}>
                {s === 'all' ? 'All' : PS[s]?.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table Header */}
        <div className="hidden md:grid px-4 py-3 text-[10px] font-semibold uppercase tracking-widest text-gray-mid/50"
          style={{
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            gridTemplateColumns: '2.5rem 1fr 100px 100px 90px 110px',
            gap: '1rem',
          }}>
          <div />
          <span>User / App</span>
          <span className="text-right">Amount</span>
          <span className="text-right">Due Date</span>
          <span>Status</span>
          <span>Action</span>
        </div>

        {/* Rows */}
        {loading ? (
          <div className="py-20 flex items-center justify-center gap-3 text-teal">
            <Loader2 size={20} className="animate-spin" />
            <span>Loading payments…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center text-gray-mid">
            <CreditCard size={40} className="mx-auto mb-4 opacity-20" />
            <p>No payments found</p>
          </div>
        ) : (
          <div className="p-2 space-y-0.5 max-h-[520px] overflow-y-auto">
            {filtered.map(p => (
              <PayRow key={p.id} payment={p} onPay={handlePay} />
            ))}
          </div>
        )}

        <div className="px-4 py-3 text-xs text-gray-mid/50 text-right"
          style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          Showing {filtered.length} of {payments.length} records
        </div>
      </div>
    </div>
  );
}
