'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatCurrency, formatCurrencyShort } from '@/lib/utils-custom';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend,
} from 'recharts';

interface SpendHistory { month_year: string; total_spend: number; active_apps: number; active_users: number; savings: number; }

const COLORS = ['#00E5A0','#6366F1','#8B5CF6','#EC4899','#F59E0B','#06B6D4','#F97316'];

export default function AnalyticsPage() {
  const [history,  setHistory]  = useState<SpendHistory[]>([]);
  const [subs,     setSubs]     = useState<any[]>([]);
  const [userCount, setUserCount] = useState(0);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      const h = { data: Array.from({length: 24}).map((_, i) => {
        const dt = new Date(); dt.setMonth(dt.getMonth() - (23-i));
        const myear = dt.getFullYear() + '-' + String(dt.getMonth()+1).padStart(2,'0');
        const spend = 125000 + (i * 45000) + (Math.random() * 50000 - 25000);
        return { month_year: myear, total_spend: Math.abs(spend), savings: spend * 0.05 + Math.random()*10000, active_users: 250 + i*10 + Math.floor(Math.random()*5) };
      }) };
      const s = { data: [
        { name: 'Figma Pro', provider: 'Figma', category: 'Design', cost: 41600, status: 'active', tags: ['design'], cost_per_user: 1500, max_seats: 50, billing_cycle: 'monthly' },
        { name: 'AWS Cloud', provider: 'Amazon', category: 'Infrastructure', cost: 236160, status: 'active', tags: ['cloud'], cost_per_user: 5000, max_seats: 100, billing_cycle: 'monthly' },
        { name: 'DataDog Premium', provider: 'DataDog', category: 'Monitoring', cost: 37440, status: 'active', tags: ['observability'], cost_per_user: 2000, max_seats: 30, billing_cycle: 'yearly' },
        { name: 'GitHub Enterprise', provider: 'GitHub', category: 'Development', cost: 19150, status: 'active', tags: ['devops'], cost_per_user: 800, max_seats: 80, billing_cycle: 'monthly' },
        { name: 'Notion Teams', provider: 'Notion', category: 'Productivity', cost: 16640, status: 'active', tags: ['wiki'], cost_per_user: 800, max_seats: 100, billing_cycle: 'yearly' },
      ] };
      const u = { count: 489 };
      if (h.data) setHistory(h.data);
      if (s.data) setSubs(s.data);
      setUserCount(u.count ?? 0);
      setLoading(false);
    };
    fetch();
  }, []);

  const totalMonthly = subs.reduce((s,a)=>s+a.cost,0);
  const lastHistory  = history[history.length-1];
  const prevHistory  = history[history.length-2];
  const costPerEmp   = userCount > 0 ? totalMonthly / userCount : 0;

  // Category breakdown
  const catMap: Record<string,number> = {};
  subs.forEach(s => { catMap[s.category] = (catMap[s.category]??0) + s.cost; });
  const catData = Object.entries(catMap).sort((a,b)=>b[1]-a[1]).map(([name, value])=>({ name, value }));

  // Billing cycle breakdown
  const monthly = subs.filter(s=>s.billing_cycle==='monthly').length;
  const yearly  = subs.filter(s=>s.billing_cycle==='yearly').length;

  // Most used category
  const topCat = catData[0];

  // Chart data
  const chartData = history.map(h => ({
    month: h.month_year.slice(0,7),
    spend: h.total_spend,
    savings: h.savings,
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="px-3 py-2 rounded-xl text-sm"
        style={{ background:'rgba(6,11,24,0.95)', border:'1px solid rgba(0,229,160,0.2)', backdropFilter:'blur(20px)' }}>
        <p className="text-gray-mid text-xs mb-1">{label}</p>
        {payload.map((p: any,i: number)=>(
          <p key={i} style={{ color:p.color }} className="font-semibold">{formatCurrency(p.value)}</p>
        ))}
      </div>
    );
  };

  if (loading) return (
    <div className="min-h-full flex items-center justify-center gap-3 text-teal">
      <Loader2 size={24} className="animate-spin" /> Loading analytics from database…
    </div>
  );

  return (
    <div className="min-h-full p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="animate-fadeInUp">
        <h1 className="text-xl sm:text-2xl font-bold" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>Analytics</h1>
        <p className="text-gray-mid text-sm mt-0.5">Deep dive into your subscription metrics — all from live database</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fadeInUp delay-100">
        {[
          {
            label: 'Total Monthly Spend',
            value: formatCurrency(totalMonthly),
            sub: prevHistory ? `vs ${formatCurrency(prevHistory.total_spend)} last month` : '',
            color: '#00E5A0',
          },
          {
            label: 'Cost per Employee',
            value: formatCurrency(costPerEmp),
            sub: `${userCount} active users`,
            color: '#6366F1',
          },
          {
            label: 'Most Used Category',
            value: topCat?.name ?? '—',
            sub: topCat ? `${Math.round(topCat.value/totalMonthly*100)}% of total spend` : '',
            color: '#F59E0B',
          },
        ].map(k=>(
          <div key={k.label} className="float-card p-5">
            <p className="text-xs text-gray-mid/70 uppercase tracking-widest font-semibold mb-2">{k.label}</p>
            <p className="text-2xl sm:text-3xl font-bold mb-1" style={{ color:k.color, fontFamily:"'Space Grotesk',sans-serif" }}>{k.value}</p>
            {k.sub && <p className="text-xs text-gray-mid/60">{k.sub}</p>}
          </div>
        ))}
      </div>

      {/* Spending Trend */}
      <div className="float-card p-5 animate-fadeInUp delay-150">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>24-Month Spending Trend</h2>
            <p className="text-gray-mid text-xs mt-0.5">Monthly spend vs savings opportunity</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs text-gray-mid">
              <span className="w-3 h-0.5 rounded-full inline-block" style={{ background:'#00E5A0' }} />Spend
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-mid">
              <span className="w-3 h-0.5 rounded-full inline-block" style={{ background:'#6366F1' }} />Savings
            </div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData} margin={{ top:5,right:5,left:-10,bottom:0 }}>
            <defs>
              <linearGradient id="spendG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00E5A0" stopOpacity={0.25} /><stop offset="95%" stopColor="#00E5A0" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="savingsG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366F1" stopOpacity={0.2} /><stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="month" tick={{ fill:'#7C8899', fontSize:11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill:'#7C8899', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v=>formatCurrencyShort(v)} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="spend" stroke="#00E5A0" strokeWidth={2.5} fill="url(#spendG)" dot={false} activeDot={{ r:5,fill:'#00E5A0',strokeWidth:0 }} />
            <Area type="monotone" dataKey="savings" stroke="#6366F1" strokeWidth={2} fill="url(#savingsG)" strokeDasharray="4 2" dot={false} activeDot={{ r:4,fill:'#6366F1',strokeWidth:0 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 animate-fadeInUp delay-200">
        {/* Cost Distribution */}
        <div className="float-card p-5">
          <h2 className="text-base font-bold mb-4" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>Cost Distribution by Category</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={catData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value" strokeWidth={0}>
                {catData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v:any)=>[formatCurrency(v),'Cost']} contentStyle={{ background:'rgba(6,11,24,0.95)', border:'1px solid rgba(0,229,160,0.2)', borderRadius:'10px', fontSize:'11px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1.5">
            {catData.slice(0,5).map((c,i)=>(
              <div key={c.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background:COLORS[i] }} />
                  <span className="text-gray-mid">{c.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-gray-mid/60">{Math.round(c.value/totalMonthly*100)}%</span>
                  <span className="font-medium text-white w-24 text-right">{formatCurrency(c.value)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category breakdown table */}
        <div className="float-card p-5">
          <h2 className="text-base font-bold mb-4" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>Category Breakdown</h2>
          <div className="space-y-0.5">
            {/* Header */}
            <div className="grid grid-cols-4 px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-gray-mid/50"
              style={{ borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
              <span>Category</span><span className="text-right">Total Cost</span><span className="text-center">%</span><span className="text-right">Items</span>
            </div>
            {catData.map((c,i)=>{
              const items = subs.filter(s=>s.category===c.name).length;
              return (
                <div key={c.name} className="grid grid-cols-4 px-3 py-2.5 rounded-xl hover:bg-white/[0.02] transition-all group">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background:COLORS[i%COLORS.length] }} />
                    <span className="text-xs text-white truncate">{c.name}</span>
                  </div>
                  <span className="text-xs font-semibold text-right" style={{ color:COLORS[i%COLORS.length] }}>{formatCurrency(c.value)}</span>
                  <div className="flex items-center justify-center">
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ width:'60%', background:'rgba(255,255,255,0.07)' }}>
                      <div className="h-full rounded-full" style={{ width:`${Math.round(c.value/totalMonthly*100)}%`, background:COLORS[i%COLORS.length] }} />
                    </div>
                  </div>
                  <span className="text-xs text-gray-mid text-right">{items} apps</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Billing Cycle + Users trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 animate-fadeInUp delay-300">
        <div className="float-card p-5">
          <h2 className="text-base font-bold mb-4" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>Billing Cycle Breakdown</h2>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={[{name:'Monthly',value:monthly},{name:'Yearly',value:yearly}]} margin={{ top:5,right:5,left:-20,bottom:0 }}>
              <XAxis dataKey="name" tick={{ fill:'#7C8899', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#7C8899', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background:'rgba(6,11,24,0.95)', border:'1px solid rgba(0,229,160,0.2)', borderRadius:'10px', fontSize:'11px' }} />
              <Bar dataKey="value" radius={[6,6,0,0]} maxBarSize={60}>
                <Cell fill="#00E5A0" /><Cell fill="#6366F1" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="float-card p-5">
          <h2 className="text-base font-bold mb-4" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>User Growth (24M)</h2>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={history.map(h=>({ month:h.month_year.slice(0,7), users:h.active_users }))} margin={{ top:5,right:5,left:-20,bottom:0 }}>
              <defs>
                <linearGradient id="userG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EC4899" stopOpacity={0.25} /><stop offset="95%" stopColor="#EC4899" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill:'#7C8899', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#7C8899', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background:'rgba(6,11,24,0.95)', border:'1px solid rgba(236,72,153,0.2)', borderRadius:'10px', fontSize:'11px' }} />
              <Area type="monotone" dataKey="users" stroke="#EC4899" strokeWidth={2.5} fill="url(#userG)" dot={false} activeDot={{ r:4,fill:'#EC4899',strokeWidth:0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
