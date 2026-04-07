'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, X, LayoutGrid, List, ChevronRight, AlertTriangle, Zap, Clock, Loader2, Package } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatCurrency, formatDate } from '@/lib/utils-custom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { auditService } from '@/lib/auditService';

type AppStatus = 'active' | 'paused' | 'cancelled';

const S: Record<AppStatus, { label: string; color: string; bg: string; border: string }> = {
  active:    { label: 'Active',    color: '#00E5A0', bg: 'rgba(0,229,160,0.12)',  border: 'rgba(0,229,160,0.25)'  },
  paused:    { label: 'Underused', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)' },
  cancelled: { label: 'Critical',  color: '#EF4444', bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.25)'  },
};

const CAT_COLORS: Record<string, string> = {
  Design: '#8B5CF6', Development: '#6366F1', Communication: '#3B82F6',
  Productivity: '#00E5A0', Hosting: '#06B6D4', Monitoring: '#F59E0B',
  Payments: '#10B981', Infrastructure: '#EC4899', Database: '#F97316',
  'Project Management': '#14B8A6', Analytics: '#A78BFA', Security: '#EF4444',
  CRM: '#F97316', Support: '#06B6D4', Documentation: '#8B5CF6',
};
const cc = (c: string) => CAT_COLORS[c] ?? '#7C8899';

interface Subscription {
  id: string; name: string; provider: string; status: string; cost: number;
  billing_cycle: string; category: string; next_billing_date: string;
  last_billed_date: string; tags: string[]; cost_per_user: number; max_seats: number;
  user_count?: number;
}

function Badge({ status }: { status: AppStatus }) {
  const cfg = S[status] ?? S.active;
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold"
      style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}>
      {cfg.label}
    </span>
  );
}

function Ring({ pct, status }: { pct: number; status: AppStatus }) {
  const cfg = S[status] ?? S.active;
  const r = 38; const circ = 2 * Math.PI * r; const fill = (pct / 100) * circ;
  return (
    <div className="relative flex items-center justify-center" style={{ width: 96, height: 96 }}>
      <svg width={96} height={96} viewBox="0 0 96 96" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={48} cy={48} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={7} />
        <circle cx={48} cy={48} r={r} fill="none" stroke={cfg.color} strokeWidth={7} strokeLinecap="round"
          strokeDasharray={`${fill} ${circ - fill}`}
          style={{ filter: `drop-shadow(0 0 6px ${cfg.color}55)`, transition: 'stroke-dasharray 0.9s cubic-bezier(.4,0,.2,1)' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-bold" style={{ color: cfg.color, fontFamily: "'Space Grotesk',sans-serif" }}>{pct}%</span>
      </div>
    </div>
  );
}

function UtilBar({ pct, status }: { pct: number; status: AppStatus }) {
  const cfg = S[status] ?? S.active;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)', minWidth: 60 }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: cfg.color, boxShadow: `0 0 4px ${cfg.color}60` }} />
      </div>
      <span className="text-xs font-semibold w-8 text-right" style={{ color: cfg.color }}>{pct}%</span>
    </div>
  );
}

function usagePct(app: Subscription) {
  const total = app.max_seats || 100;
  const used  = app.user_count ?? 0;
  return Math.min(99, Math.max(5, Math.round((used / total) * 100)));
}

function AppCard({ app, onClick }: { app: Subscription; onClick: () => void }) {
  const cfg   = S[app.status as AppStatus] ?? S.active;
  const catC  = cc(app.category);
  const pct   = usagePct(app);
  const used  = app.user_count ?? 0;

  return (
    <div onClick={onClick} className="float-card relative overflow-hidden cursor-pointer group flex flex-col" style={{ minHeight: 200 }}>
      <div className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: `linear-gradient(90deg,transparent,${cfg.color},transparent)` }} />
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-[20px]"
        style={{ background: `radial-gradient(350px circle at 50% 0%,${cfg.color}08,transparent 60%)` }} />
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between mb-4 gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
              style={{ background: `${catC}18`, border: `1px solid ${catC}30`, color: catC, fontFamily: "'Space Grotesk',sans-serif" }}>
              {app.name[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-sm text-white truncate leading-tight group-hover:text-teal transition-colors">{app.name}</h3>
              <p className="text-[11px] text-gray-mid truncate">{app.provider}</p>
            </div>
          </div>
          <Badge status={app.status as AppStatus} />
        </div>
        <div className="flex justify-center my-2">
          <Ring pct={pct} status={app.status as AppStatus} />
        </div>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="text-gray-mid">{used}/{app.max_seats} users</span>
          <span className="font-semibold" style={{ color: cfg.color }}>{formatCurrency(app.cost)}/mo</span>
        </div>
      </div>
    </div>
  );
}

function AppListRow({ app, idx, onClick }: { app: Subscription; idx: number; onClick: () => void }) {
  const cfg  = S[app.status as AppStatus] ?? S.active;
  const catC = cc(app.category);
  const pct  = usagePct(app);
  const used = app.user_count ?? 0;
  const idle = (app.max_seats ?? 0) - used;

  return (
    <div onClick={onClick} className="group flex items-center gap-3 lg:gap-4 px-4 py-3 cursor-pointer transition-all duration-150 hover:bg-white/[0.025] rounded-xl">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
        style={{ background: `${catC}15`, border: `1px solid ${catC}28`, color: catC }}>
        {app.name[0].toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate group-hover:text-teal transition-colors">{app.name}</p>
      </div>
      <div className="hidden md:flex gap-4 flex-shrink-0">
        <div className="w-10 text-center"><p className="text-xs text-gray-mid">{app.max_seats}</p></div>
        <div className="w-10 text-center"><p className="text-xs text-white">{used}</p></div>
        <div className="w-10 text-center"><p className="text-xs text-gray-mid">{idle}</p></div>
      </div>
      <div className="w-32 hidden sm:block flex-shrink-0"><UtilBar pct={pct} status={app.status as AppStatus} /></div>
      <div className="w-20 text-right flex-shrink-0">
        <p className="text-sm font-bold" style={{ color: cfg.color }}>{formatCurrency(app.cost)}</p>
      </div>
      <div className="w-24 text-right hidden lg:block flex-shrink-0">
        <p className="text-xs text-gray-mid">{formatDate(app.next_billing_date)}</p>
      </div>
      <div className="flex-shrink-0"><Badge status={app.status as AppStatus} /></div>
      <ChevronRight size={14} className="flex-shrink-0 text-gray-mid/40 group-hover:text-teal transition-all" />
    </div>
  );
}

function DetailPanel({ app, onClose }: { app: Subscription | null; onClose: () => void }) {
  if (!app) return null;
  const cfg  = S[app.status as AppStatus] ?? S.active;
  const catC = cc(app.category);
  const pct  = usagePct(app);
  const used = app.user_count ?? 0;
  const idle = (app.max_seats ?? 0) - used;
  const hist = [60,65,70,72,pct-5,pct].map((v,i) => ({ m:['Oct','Nov','Dec','Jan','Feb','Mar'][i], v: Math.max(5, v) }));

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-40" onClick={onClose} />
      <aside className="fixed right-0 top-0 bottom-0 z-50 flex flex-col overflow-hidden"
        style={{ width:'min(100vw,380px)', background:'rgba(8,13,26,0.97)', backdropFilter:'blur(32px)', WebkitBackdropFilter:'blur(32px)', borderLeft:'1px solid rgba(255,255,255,0.07)', animation:'slideInRight 0.28s cubic-bezier(0.34,1.2,0.64,1)' }}>
        <style>{`@keyframes slideInRight{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background:`linear-gradient(90deg,transparent,${cfg.color}60,transparent)` }} />
        <div className="flex items-start justify-between p-5 flex-shrink-0" style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-xl" style={{ background:`${catC}18`, border:`1px solid ${catC}30`, color:catC }}>
              {app.name[0].toUpperCase()}
            </div>
            <div>
              <h2 className="font-bold text-base text-white" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>{app.name}</h2>
              <p className="text-xs text-gray-mid">{app.provider} · {app.category}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-mid hover:text-white hover:bg-white/05 transition-all" style={{ border:'1px solid rgba(255,255,255,0.07)' }}>
            <X size={14} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[{label:'Total Seats',value:app.max_seats},{label:'Active Users',value:used},{label:'Idle Seats',value:idle},{label:'Utilization',value:`${pct}%`}].map(item=>(
              <div key={item.label} className="rounded-xl p-3" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-[10px] text-gray-mid/60 uppercase tracking-wider mb-1">{item.label}</p>
                <p className="font-bold text-lg" style={{ fontFamily:"'Space Grotesk',sans-serif", color:item.label==='Utilization'?cfg.color:'white' }}>{item.value}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl p-4" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-[10px] text-gray-mid/60 uppercase tracking-wider font-semibold mb-3">Usage History (6M)</p>
            <ResponsiveContainer width="100%" height={100}>
              <LineChart data={hist} margin={{ top:5,right:5,left:-28,bottom:0 }}>
                <XAxis dataKey="m" tick={{ fill:'#7C8899', fontSize:10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0,110]} tick={{ fill:'#7C8899', fontSize:10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background:'rgba(6,11,24,0.95)', border:`1px solid ${cfg.color}40`, borderRadius:'10px', fontSize:'11px' }} labelStyle={{ color:cfg.color }} formatter={(v:any)=>[`${Math.round(v)}%`,'usage']} />
                <Line type="monotone" dataKey="v" stroke={cfg.color} strokeWidth={2.5} dot={false} activeDot={{ r:4, fill:cfg.color, strokeWidth:0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="rounded-xl p-4 space-y-3" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-[10px] text-gray-mid/60 uppercase tracking-wider font-semibold">Billing</p>
            {[{label:'Monthly Cost',value:formatCurrency(app.cost)},{label:'Annual Cost',value:formatCurrency(app.cost*(app.billing_cycle==='yearly'?1:12))},{label:'Cost/User',value:formatCurrency(app.cost_per_user||0)},{label:'Next Bill',value:formatDate(app.next_billing_date)},{label:'Last Billed',value:formatDate(app.last_billed_date)}].map(r=>(
              <div key={r.label} className="flex items-center justify-between">
                <span className="text-xs text-gray-mid">{r.label}</span>
                <span className="text-sm font-medium text-white">{r.value}</span>
              </div>
            ))}
          </div>
          {app.status === 'paused' && (
            <div className="rounded-xl p-4" style={{ background:'rgba(245,158,11,0.07)', border:'1px solid rgba(245,158,11,0.2)' }}>
              <div className="flex items-center gap-2 mb-1.5">
                <AlertTriangle size={13} style={{ color:'#F59E0B' }} />
                <p className="text-xs font-semibold" style={{ color:'#F59E0B' }}>AI Insight</p>
              </div>
              <p className="text-xs text-white/70 leading-relaxed">Underutilized — consider downgrading to save <span className="font-semibold text-amber-300">{formatCurrency(app.cost*0.55)}/mo</span>.</p>
            </div>
          )}
          {app.tags?.length > 0 && (
            <div>
              <p className="text-[10px] text-gray-mid/60 uppercase tracking-wider font-semibold mb-2">Tags</p>
              <div className="flex flex-wrap gap-2">
                {app.tags.map((t,i)=>(<span key={i} className="px-2.5 py-0.5 text-xs rounded-full" style={{ background:`${catC}12`, border:`1px solid ${catC}25`, color:catC }}>#{t}</span>))}
              </div>
            </div>
          )}
        </div>
        <div className="p-4 flex-shrink-0 space-y-2" style={{ borderTop:'1px solid rgba(255,255,255,0.06)' }}>
          <button 
            onClick={() => auditService.logAction('change', 'Optimized App', app.name, `Optimization routine run for ${app.name}. Recommendations applied.`)}
            className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-2.5 relative z-10">
            <Zap size={14} className="relative z-10" /><span className="relative z-10">Optimize</span>
          </button>
          <button onClick={onClose} className="w-full py-2 rounded-xl text-sm font-medium transition hover:bg-white/05"
            style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', color:'var(--gray-mid)' }}>Close</button>
        </div>
      </aside>
    </>
  );
}

function StatCard({ label, value, color, sub }: { label: string; value: string; color: string; sub?: string }) {
  return (
    <div className="float-card p-5 flex flex-col gap-1">
      <p className="text-xs text-gray-mid">{label}</p>
      <p className="text-3xl font-bold mt-1" style={{ color, fontFamily:"'Space Grotesk',sans-serif" }}>{value}</p>
      {sub && <p className="text-xs text-gray-mid/60 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function ApplicationsPage() {
  const [apps,     setApps]    = useState<Subscription[]>([]);
  const [loading,  setLoading] = useState(true);
  const [search,   setSearch]  = useState('');
  const [status,   setStatus]  = useState('all');
  const [sortBy,   setSort]    = useState('cost');
  const [view,     setView]    = useState<'grid'|'list'>('grid');
  const [selected, setSelect]  = useState<Subscription|null>(null);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      const subs = [
        { id: '1', name: 'Figma Pro', provider: 'Figma', category: 'Design', cost: 41600, status: 'active', tags: ['design'], cost_per_user: 1500, max_seats: 50, next_billing_date: '2026-05-04', last_billed_date: '2026-04-04' },
        { id: '2', name: 'AWS Cloud', provider: 'Amazon', category: 'Infrastructure', cost: 236160, status: 'active', tags: ['cloud'], cost_per_user: 5000, max_seats: 100, next_billing_date: '2026-05-04', last_billed_date: '2026-04-04' },
        { id: '3', name: 'DataDog Premium', provider: 'DataDog', category: 'Monitoring', cost: 37440, status: 'active', tags: ['observability'], cost_per_user: 2000, max_seats: 30, next_billing_date: '2026-05-04', last_billed_date: '2026-04-04' },
        { id: '4', name: 'GitHub Enterprise', provider: 'GitHub', category: 'Development', cost: 19150, status: 'active', tags: ['devops'], cost_per_user: 800, max_seats: 80, next_billing_date: '2026-05-04', last_billed_date: '2026-04-04' },
        { id: '5', name: 'Slack Professional', provider: 'Slack', category: 'Communication', cost: 7490, status: 'active', tags: ['chat'], cost_per_user: 150, max_seats: 200, next_billing_date: '2026-05-04', last_billed_date: '2026-04-04' },
        { id: '6', name: 'Adobe Creative Cloud', provider: 'Adobe', category: 'Design', cost: 4573, status: 'paused', tags: ['design'], cost_per_user: 1200, max_seats: 30, next_billing_date: '2026-05-04', last_billed_date: '2026-04-04' },
        { id: '7', name: 'Notion Teams', provider: 'Notion', category: 'Productivity', cost: 16640, status: 'active', tags: ['wiki'], cost_per_user: 800, max_seats: 100, next_billing_date: '2026-05-04', last_billed_date: '2026-04-04' },
        { id: '8', name: 'Zendesk Suite', provider: 'Zendesk', category: 'Support', cost: 49920, status: 'active', tags: ['tickets'], cost_per_user: 2500, max_seats: 30, next_billing_date: '2026-05-04', last_billed_date: '2026-04-04' },
      ];
      setApps(subs.map(s => ({ ...s, user_count: Math.floor(s.max_seats * (Math.random() * 0.4 + 0.5)), billing_cycle: 'monthly' })));
      setLoading(false);
    };
    fetch();
  }, []);

  const filtered = useMemo(() => {
    let list = [...apps];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(q) || s.provider.toLowerCase().includes(q) || s.category.toLowerCase().includes(q));
    }
    if (status !== 'all') list = list.filter(s => s.status === status);
    list.sort((a,b) => sortBy==='cost'?b.cost-a.cost : sortBy==='name'?a.name.localeCompare(b.name) : new Date(a.next_billing_date).getTime()-new Date(b.next_billing_date).getTime());
    return list;
  }, [apps, search, status, sortBy]);

  const totalMonthly = apps.filter(a=>a.status==='active').reduce((s,a)=>s+a.cost,0);
  const idleCount    = apps.reduce((s,a)=>s+(Math.max(0,(a.max_seats??0)-(a.user_count??0))),0);

  return (
    <div className="min-h-full p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between gap-3 animate-fadeInUp">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>Applications</h1>
          <p className="text-gray-mid text-sm mt-0.5">Manage all your SaaS subscriptions</p>
        </div>
        <button 
          onClick={() => auditService.logAction('change', 'Added Application', 'New SaaS', 'Started wizard to integrate new SaaS application.')}
          className="btn-primary text-sm px-4 py-2 flex-shrink-0 relative z-10">
          <span className="relative z-10">+ Add App</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fadeInUp delay-100">
        <StatCard label="Total Apps"          value={String(apps.length)}        color="white"   />
        <StatCard label="Total Monthly Spend" value={formatCurrency(totalMonthly)} color="#00E5A0" />
        <StatCard label="Idle Licenses"       value={String(idleCount)}          color="#EF4444" sub="action required" />
      </div>

      <div className="animate-fadeInUp delay-200">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-mid/50 pointer-events-none" />
            <input type="text" placeholder="Search applications..." value={search} onChange={e=>setSearch(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 rounded-xl text-sm outline-none"
              style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.10)', color:'white' }}
              onFocus={e=>(e.currentTarget.style.borderColor='rgba(0,229,160,0.4)')}
              onBlur={e=>(e.currentTarget.style.borderColor='rgba(255,255,255,0.10)')}
            />
          </div>
          <select value={status} onChange={e=>setStatus(e.target.value)} className="py-2 px-3 rounded-xl text-xs font-medium outline-none cursor-pointer appearance-none"
            style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.10)', color:'white', minWidth:110 }}>
            <option value="all" className="bg-[#060B18] text-white">All Status</option>
            <option value="active" className="bg-[#060B18] text-white">Active</option>
            <option value="paused" className="bg-[#060B18] text-white">Underused</option>
            <option value="cancelled" className="bg-[#060B18] text-white">Critical</option>
          </select>
          <select value={sortBy} onChange={e=>setSort(e.target.value)} className="py-2 px-3 rounded-xl text-xs font-medium outline-none cursor-pointer appearance-none"
            style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.10)', color:'white', minWidth:120 }}>
            <option value="cost" className="bg-[#060B18] text-white">Sort by Cost</option>
            <option value="name" className="bg-[#060B18] text-white">Sort by Name</option>
            <option value="date" className="bg-[#060B18] text-white">Sort by Renewal</option>
          </select>
          <div className="flex rounded-xl overflow-hidden flex-shrink-0" style={{ border:'1px solid rgba(255,255,255,0.10)', background:'rgba(255,255,255,0.04)' }}>
            {(['list','grid'] as const).map(v=>(
              <button key={v} onClick={()=>setView(v)} className="w-9 h-9 flex items-center justify-center transition-all"
                style={{ background:view===v?'rgba(0,229,160,0.14)':'transparent', color:view===v?'#00E5A0':'var(--gray-mid)' }}>
                {v==='grid' ? <LayoutGrid size={15} /> : <List size={15} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 gap-3 text-teal">
          <Loader2 size={20} className="animate-spin" /> Loading applications from database…
        </div>
      ) : view==='grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-fadeInUp delay-300">
          {filtered.map((app,i)=>(
            <div key={app.id} className="animate-fadeInUp" style={{ animationDelay:`${i*45}ms` }}>
              <AppCard app={app} onClick={()=>setSelect(app)} />
            </div>
          ))}
          {filtered.length===0 && <div className="col-span-full py-20 text-center text-gray-mid"><Package size={40} className="mx-auto mb-4 opacity-20" /><p>No applications found</p></div>}
        </div>
      ) : (
        <div className="float-card overflow-hidden animate-fadeInUp delay-300">
          <div className="hidden md:grid px-4 py-3 text-[10px] font-semibold uppercase tracking-widest text-gray-mid/50"
            style={{ borderBottom:'1px solid rgba(255,255,255,0.05)', gridTemplateColumns:'2fr repeat(3,40px) 140px 90px 110px 100px 1fr', gap:'1rem' }}>
            <span>Application</span><span className="text-center">Total</span><span className="text-center">Active</span>
            <span className="text-center">Idle</span><span>Utilization</span><span className="text-right">Monthly Cost</span>
            <span className="text-right">Renewal</span><span>Status</span><span>Actions</span>
          </div>
          <div className="p-2 space-y-0.5">
            {filtered.map((app,i)=><AppListRow key={app.id} app={app} idx={i} onClick={()=>setSelect(app)} />)}
          </div>
        </div>
      )}

      <DetailPanel app={selected} onClose={()=>setSelect(null)} />
    </div>
  );
}
