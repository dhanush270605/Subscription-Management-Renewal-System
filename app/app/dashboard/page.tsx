'use client';

import { useEffect, useState } from 'react';
import {
  TrendingDown, AlertCircle, CheckCircle2, Plus, ArrowUpRight, ArrowDownRight,
  Zap, DollarSign, Activity, Package, Users, ChevronRight, RefreshCw, Star, Shield, Cpu, Clock,
  GitBranch, GitCommit, GitPullRequest, History, Search
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { formatCurrency, formatCurrencyShort } from '@/lib/utils-custom';
import { subscriptions, users as dummyUsers, auditLogs, commits, pipelines, dashboardMetrics } from '@/lib/dummyData';

// ── Animated Counter ───────────────────────────────────────────────
function AnimatedNumber({ value, prefix='', suffix='', duration=1800 }: { value:number; prefix?:string; suffix?:string; duration?:number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start: number;
    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.floor(ease * value));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value, duration]);
  return <span>{prefix}{display.toLocaleString('en-IN')}{suffix}</span>;
}

// ── KPI Card ──────────────────────────────────────────────────────
function KpiCard({ label, value, prefix='', suffix='', icon:Icon, iconColor, iconBg, trend, trendLabel, delay=0 }: {
  label:string; value:number; prefix?:string; suffix?:string; icon:any; iconColor:string; iconBg:string; trend?:number; trendLabel?:string; delay?:number;
}) {
  const isPositive = trend !== undefined && trend > 0;
  const TrendIcon  = isPositive ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="float-card p-6 cursor-default animate-fadeInUp" style={{ animationDelay:`${delay}ms` }}>
      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-mid/60 mb-1">{label}</p>
          <div className="text-3xl font-bold tracking-tight" style={{ fontFamily:"'Space Grotesk', sans-serif", color:iconColor }}>
            <AnimatedNumber value={value} prefix={prefix} suffix={suffix} />
          </div>
        </div>
        <div className="icon-box" style={{ background:iconBg, border:`1px solid ${iconColor}25` }}>
          <Icon size={20} style={{ color:iconColor }} />
        </div>
      </div>
      {trend != null && (
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
            style={{ background:isPositive?'rgba(0,229,160,0.1)':'rgba(239,68,68,0.1)', color:isPositive?'#00E5A0':'#F87171', border:`1px solid ${isPositive?'rgba(0,229,160,0.2)':'rgba(239,68,68,0.2)'}` }}>
            <TrendIcon size={11} />{Math.abs(trend)}%
          </div>
          <span className="text-[10px] uppercase font-bold text-gray-mid/40">{trendLabel}</span>
        </div>
      )}
    </div>
  );
}

// ── Main Dashboard Page ───────────────────────────────────────────
export default function DashboardPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const COLORS = ['#00E5A0','#6366F1','#8B5CF6','#EC4899','#F59E0B'];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const chartData = [
    { name: 'Mon', value: 4000 }, { name: 'Tue', value: 3000 }, { name: 'Wed', value: 5000 },
    { name: 'Thu', value: 2780 }, { name: 'Fri', value: 1890 }, { name: 'Sat', value: 2390 }, { name: 'Sun', value: 3490 }
  ];

  return (
    <div className="p-6 md:p-8 space-y-7 max-w-[1600px] mx-auto animate-fadeInUp">
      {/* Top Banner: SCM Pulse */}
      <div className="glass-premium p-1 rounded-2xl flex flex-col md:flex-row items-center gap-4 overflow-hidden relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-teal/5 via-transparent to-indigo/5 opacity-50" />
        <div className="flex-1 flex flex-col md:flex-row items-center gap-6 px-6 py-4 relative z-10 w-full">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-teal/10 flex items-center justify-center text-teal relative">
                 <div className="absolute inset-0 rounded-2xl bg-teal/20 animate-ping opacity-20" />
                 <Zap size={24} className="relative z-10" />
              </div>
              <div>
                <h2 className="text-lg font-bold leading-none mb-1">SCM Intelligent Core</h2>
                <p className="text-[11px] text-gray-mid font-semibold uppercase tracking-wider">Automated Lifecycle Monitoring Active</p>
              </div>
           </div>
           
           <div className="hidden lg:flex items-center gap-8 flex-1 justify-center">
              {[
                { label: 'Cloud Status', value: 'Healthy', color: '#00E5A0' },
                { label: 'Active Builds', value: '3 Running', color: '#6366F1' },
                { label: 'Traceability', value: '100% Solid', color: '#8B5CF6' }
              ].map((s, i) => (
                <div key={i} className="flex flex-col items-center">
                  <span className="text-[10px] text-gray-mid font-bold uppercase tracking-widest mb-1">{s.label}</span>
                  <span className="text-sm font-bold text-white flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.color }} />
                    {s.value}
                  </span>
                </div>
              ))}
           </div>

           <div className="flex items-center gap-3">
              <button onClick={handleRefresh} className="p-2.5 rounded-xl glass hover:bg-white/5 transition-colors">
                <RefreshCw size={16} className={`${isRefreshing ? 'animate-spin' : ''} text-gray-mid`} />
              </button>
              <button className="btn-primary flex items-center gap-2 group px-5">
                <Plus size={16} /><span className="relative z-10">Deploy New App</span>
              </button>
           </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KpiCard label="Total Monthly Spend" value={dashboardMetrics.monthlySpend} prefix="₹" icon={DollarSign} iconColor="#00E5A0" iconBg="rgba(0,229,160,0.1)" trend={8.2} trendLabel="up vs avg" delay={0} />
        <KpiCard label="Team Capacity" value={dummyUsers.length} icon={Users} iconColor="#6366F1" iconBg="rgba(99,102,241,0.1)" trend={2} trendLabel="new hires" delay={100} />
        <KpiCard label="Compliance Score" value={98} suffix="%" icon={Shield} iconColor="#F59E0B" iconBg="rgba(245,158,11,0.1)" trend={100} trendLabel="fully audited" delay={200} />
        <KpiCard label="SCM Healthy" value={12} suffix=" Repos" icon={GitBranch} iconColor="#EC4899" iconBg="rgba(236,72,153,0.1)" trend={100} trendLabel="all sync'd" delay={300} />
      </div>

      {/* Analytics & Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Spend History */}
        <div className="xl:col-span-2 float-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <Activity size={20} />
              </div>
              <div>
                <h3 className="heading-md leading-none mb-1">Financial Intelligence</h3>
                <p className="text-xs text-gray-mid">SCM cost tracking & predictive spend analysis</p>
              </div>
            </div>
            <button className="text-[11px] font-bold uppercase tracking-widest text-teal hover:text-white transition-colors">Details</button>
          </div>
          <div className="flex-1 min-h-[280px]">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00E5A0" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00E5A0" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(6,11,24,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                  <Area type="monotone" dataKey="value" stroke="#00E5A0" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* Right: SCM Activity Stream */}
        <div className="float-card p-6 flex flex-col h-full">
           <div className="flex items-center justify-between mb-6">
              <h3 className="heading-md">SCM Live Stream</h3>
              <History size={16} className="text-gray-mid" />
           </div>
           <div className="space-y-5 flex-1 relative overflow-hidden">
              <div className="absolute left-4 top-2 bottom-2 w-px bg-white/5" />
              {auditLogs.slice(0, 6).map((log, i) => (
                <div key={log.id} className="relative pl-10 group cursor-default" style={{ animationDelay: `${i*100}ms` }}>
                   <div className="absolute left-0 w-8 h-8 rounded-full bg-dark border border-white/10 flex items-center justify-center z-10 group-hover:border-teal/50 transition-colors">
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        log.type === 'security' ? 'bg-red-400' : 
                        log.type === 'license' ? 'bg-teal' : 'bg-indigo-400'
                      }`} />
                   </div>
                   <div>
                      <p className="text-[10px] text-gray-mid font-bold uppercase tracking-widest mb-0.5">{log.timestamp.split(' ')[1]}</p>
                      <p className="text-sm font-semibold text-white group-hover:text-teal transition-colors leading-tight">{log.action}</p>
                      <p className="text-[11px] text-gray-mid/60 truncate mt-1">
                        By <span className="text-white/60">{log.user}</span> • {log.entity}
                      </p>
                   </div>
                </div>
              ))}
           </div>
           <button className="w-full mt-6 py-3 rounded-xl glass border-white/5 text-xs font-bold uppercase tracking-widest text-gray-mid hover:text-white hover:border-teal/30 transition-all">
             View All Audit Logs
           </button>
        </div>
      </div>

      {/* Bottom Features: SCM Traceability & Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Top Repos */}
         <div className="lg:col-span-2 float-card p-6 relative overflow-hidden group">
            <div className="flex items-center justify-between mb-6">
               <div className="flex items-center gap-3">
                  <GitBranch size={20} className="text-indigo-400" />
                  <h3 className="heading-md">Active Repositories</h3>
               </div>
               <span className="text-[10px] text-gray-mid font-bold uppercase py-1 px-3 glass rounded-lg border-white/5">Auto-Sync</span>
            </div>
            <div className="space-y-2">
               {commits.slice(0, 3).map((commit, i) => (
                 <div key={commit.id} className="p-4 rounded-2xl glass-hover border-white/5 flex items-center justify-between group/row">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-mid group-hover/row:text-teal transition-colors">
                          <GitCommit size={18} />
                       </div>
                       <div>
                          <p className="text-sm font-bold text-white group-hover/row:text-teal transition-colors truncate max-w-[200px] sm:max-w-md">{commit.message}</p>
                          <p className="text-[11px] text-gray-mid mt-0.5">{commit.repository} • {commit.author}</p>
                       </div>
                    </div>
                    <div className="text-right flex items-center gap-4">
                       <div className="hidden sm:block">
                          <p className="text-[10px] text-gray-mid font-bold uppercase tracking-wider">Hash</p>
                          <p className="text-xs font-mono text-white opacity-40">{commit.hash}</p>
                       </div>
                       <ChevronRight size={16} className="text-gray-mid group-hover/row:translate-x-1 transition-transform" />
                    </div>
                 </div>
               ))}
            </div>
         </div>

         {/* Configuration Intelligence */}
         <div className="rounded-2xl p-6 relative overflow-hidden glass-premium border-indigo-500/20 shadow-indigo-500/5 group text-center flex flex-col justify-center items-center">
            <div className="w-20 h-20 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform relative">
               <div className="absolute inset-0 rounded-full bg-indigo-500/20 animate-pulse opacity-20" />
               <Cpu size={40} className="relative z-10" />
            </div>
            <h3 className="text-xl font-bold mb-2">Automated Configuration</h3>
            <p className="text-sm text-gray-mid mb-6 max-w-[240px]">Real-time detection of infrastructure drift and license mismatches across all systems.</p>
            <div className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="text-left">
                   <p className="text-[10px] text-gray-mid font-bold uppercase tracking-widest">Consistency</p>
                   <p className="text-lg font-bold text-teal">99.2%</p>
                </div>
                <div className="text-right">
                   <p className="text-[10px] text-gray-mid font-bold uppercase tracking-widest">Drift Detected</p>
                   <p className="text-lg font-bold text-red-400">0</p>
                </div>
            </div>
         </div>
      </div>

    </div>
  );
}
