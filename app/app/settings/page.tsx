'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Shield, Bell, Palette, Save, Loader2, CheckCircle2, Lock } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function SettingsPage() {
  const [profile, setProfile] = useState({ name:'Dhanush T', email:'demo@subtrack.com', avatar:'DT', role:'admin' });
  const [saving, setSaving]   = useState(false);
  const [saved,  setSaved]    = useState(false);
  const [tab,    setTab]      = useState<'profile'|'notifications'|'security'|'appearance'>('profile');
  const [notifs, setNotifs]   = useState({ paymentDue:true, newUser:true, budgetAlert:true, weeklyReport:false, underutilized:true });

  useEffect(() => {
    const stored = localStorage.getItem('subtrack_user');
    if (stored) {
      const u = JSON.parse(stored);
      setProfile(p => ({ ...p, ...u }));
    }
  }, []);

  const handleSave = async () => {
    setSaving(true);
    // Update profiles table
    await supabase.from('profiles').update({ name: profile.name }).eq('email', profile.email);
    // Update localStorage
    localStorage.setItem('subtrack_user', JSON.stringify(profile));
    // Add notification
    await supabase.from('notifications').insert({
      title: 'Profile Updated',
      message: `Profile settings for ${profile.name} have been saved successfully.`,
      type: 'success',
      is_read: false,
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const TABS = [
    { id:'profile',       label:'Profile',       icon:User    },
    { id:'notifications', label:'Notifications', icon:Bell    },
    { id:'security',      label:'Security',      icon:Shield  },
    { id:'appearance',    label:'Appearance',    icon:Palette },
  ];

  return (
    <div className="min-h-full p-4 sm:p-6 max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="animate-fadeInUp">
        <h1 className="text-xl sm:text-2xl font-bold" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>Settings</h1>
        <p className="text-gray-mid text-sm mt-0.5">Manage your profile and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 animate-fadeInUp delay-100">
        {/* Left: Avatar + Tab nav */}
        <div className="lg:col-span-1 space-y-3">
          {/* Profile card */}
          <div className="float-card p-5 text-center">
            <div className="relative inline-block mb-3">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center font-black text-2xl mx-auto"
                style={{ background:'linear-gradient(135deg,rgba(0,229,160,.2),rgba(99,102,241,.2))', border:'2px solid rgba(0,229,160,.3)', color:'#00E5A0' }}>
                {profile.avatar}
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 flex items-center justify-center"
                style={{ background:'#00E5A0', borderColor:'var(--dark)' }}>
                <div className="w-2 h-2 rounded-full bg-dark" />
              </div>
            </div>
            <p className="font-bold text-white text-base" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>{profile.name}</p>
            <p className="text-xs text-gray-mid mt-0.5">{profile.email}</p>
            <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize"
              style={{ background:'rgba(0,229,160,0.12)', border:'1px solid rgba(0,229,160,0.25)', color:'#00E5A0' }}>
              {profile.role}
            </span>
          </div>

          {/* Tab nav */}
          <div className="float-card p-2 space-y-1">
            {TABS.map(t => {
              const Icon = t.icon;
              const isActive = tab === t.id;
              return (
                <button key={t.id} onClick={() => setTab(t.id as any)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left"
                  style={{ background:isActive?'rgba(0,229,160,0.1)':'transparent', border:`1px solid ${isActive?'rgba(0,229,160,0.25)':'transparent'}` }}>
                  <Icon size={16} style={{ color:isActive?'#00E5A0':'var(--gray-mid)' }} />
                  <span className="text-sm font-medium" style={{ color:isActive?'#00E5A0':'var(--gray-mid)' }}>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Content */}
        <div className="lg:col-span-3">
          {tab === 'profile' && (
            <div className="float-card p-6 space-y-5">
              <h2 className="text-base font-bold mb-1" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>Profile Information</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-mid uppercase tracking-widest mb-2 block">Full Name</label>
                  <input value={profile.name} onChange={e=>setProfile(p=>({...p,name:e.target.value}))}
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                    style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', color:'white' }}
                    onFocus={e=>(e.currentTarget.style.borderColor='rgba(0,229,160,0.4)')}
                    onBlur={e=>(e.currentTarget.style.borderColor='rgba(255,255,255,0.08)')}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-mid uppercase tracking-widest mb-2 block">Email</label>
                  <input value={profile.email} readOnly
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none opacity-60"
                    style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', color:'var(--gray-mid)' }}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-mid uppercase tracking-widest mb-2 block">Role</label>
                  <input value={profile.role} readOnly
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none opacity-60 capitalize"
                    style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', color:'var(--gray-mid)' }}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-mid uppercase tracking-widest mb-2 block">Avatar Initials</label>
                  <input value={profile.avatar} onChange={e=>setProfile(p=>({...p,avatar:e.target.value.toUpperCase().slice(0,2)}))}
                    maxLength={2}
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all uppercase"
                    style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', color:'white' }}
                    onFocus={e=>(e.currentTarget.style.borderColor='rgba(0,229,160,0.4)')}
                    onBlur={e=>(e.currentTarget.style.borderColor='rgba(255,255,255,0.08)')}
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button onClick={handleSave} disabled={saving}
                  className="btn-primary flex items-center gap-2 px-6 py-2.5 text-sm font-semibold disabled:opacity-60 relative z-10">
                  {saving ? <Loader2 size={14} className="animate-spin relative z-10" /> : <Save size={14} className="relative z-10" />}
                  <span className="relative z-10">{saving?'Saving…':'Save Changes'}</span>
                </button>
                {saved && (
                  <div className="flex items-center gap-1.5 text-sm text-teal animate-fadeInUp">
                    <CheckCircle2 size={16} /> Saved to database!
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="float-card p-6 space-y-4">
              <h2 className="text-base font-bold mb-1" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>Notification Preferences</h2>
              {[
                { key:'paymentDue',    label:'Payment Due Alerts',       desc:'Get notified when a payment is due within 7 days' },
                { key:'newUser',       label:'New User Added',           desc:'Alert when a new team member joins' },
                { key:'budgetAlert',   label:'Budget Threshold Alerts',  desc:'Notify when monthly spend exceeds budget' },
                { key:'weeklyReport',  label:'Weekly Summary Report',    desc:'Receive a weekly email digest of spending' },
                { key:'underutilized', label:'Underutilized App Alerts', desc:'Notify when apps have low usage rates' },
              ].map(n=>(
                <div key={n.key} className="flex items-start justify-between p-4 rounded-xl transition hover:bg-white/[0.02]"
                  style={{ border:'1px solid rgba(255,255,255,0.05)' }}>
                  <div>
                    <p className="text-sm font-medium text-white">{n.label}</p>
                    <p className="text-xs text-gray-mid mt-0.5">{n.desc}</p>
                  </div>
                  <button onClick={()=>setNotifs(p=>({...p,[n.key]:!p[n.key as keyof typeof p]}))}
                    className="relative w-11 h-6 rounded-full transition-all flex-shrink-0 ml-4"
                    style={{ background:notifs[n.key as keyof typeof notifs]?'#00E5A0':'rgba(255,255,255,0.08)' }}>
                    <div className="absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-200"
                      style={{ left:notifs[n.key as keyof typeof notifs]?'26px':'4px' }} />
                  </button>
                </div>
              ))}
              <button className="btn-primary flex items-center gap-2 px-6 py-2.5 text-sm font-semibold relative z-10">
                <Save size={14} className="relative z-10" /><span className="relative z-10">Save Preferences</span>
              </button>
            </div>
          )}

          {tab === 'security' && (
            <div className="float-card p-6 space-y-4">
              <h2 className="text-base font-bold mb-1" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>Security Settings</h2>
              <div className="space-y-3">
                {['Current Password','New Password','Confirm Password'].map(label=>(
                  <div key={label}>
                    <label className="text-xs font-semibold text-gray-mid uppercase tracking-widest mb-2 block">{label}</label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-mid/50" />
                      <input type="password" placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all"
                        style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', color:'white' }}
                        onFocus={e=>(e.currentTarget.style.borderColor='rgba(0,229,160,0.4)')}
                        onBlur={e=>(e.currentTarget.style.borderColor='rgba(255,255,255,0.08)')}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <button className="btn-primary flex items-center gap-2 px-6 py-2.5 text-sm font-semibold relative z-10">
                <Shield size={14} className="relative z-10" /><span className="relative z-10">Update Password</span>
              </button>
            </div>
          )}

          {tab === 'appearance' && (
            <div className="float-card p-6 space-y-4">
              <h2 className="text-base font-bold mb-1" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>Appearance</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { name:'Dark Futuristic', bg:'#060B18', acc:'#00E5A0', active:true },
                  { name:'Midnight Violet', bg:'#0D0820', acc:'#8B5CF6', active:false },
                  { name:'Ocean Depth',     bg:'#061218', acc:'#06B6D4', active:false },
                  { name:'Crimson Night',   bg:'#120608', acc:'#EF4444', active:false },
                ].map(theme=>(
                  <div key={theme.name} className="p-4 rounded-xl cursor-pointer transition-all hover:scale-[1.02] active:scale-100"
                    style={{ background:theme.bg, border:`2px solid ${theme.active?theme.acc:'rgba(255,255,255,0.08)'}`, boxShadow:theme.active?`0 0 20px ${theme.acc}30`:'' }}>
                    <div className="flex gap-1 mb-2">
                      <div className="w-8 h-1.5 rounded-full" style={{ background:theme.acc }} />
                      <div className="w-5 h-1.5 rounded-full opacity-40" style={{ background:theme.acc }} />
                    </div>
                    <p className="text-xs font-semibold" style={{ color:theme.active?theme.acc:'var(--gray-mid)' }}>{theme.name}</p>
                    {theme.active && <p className="text-[10px] text-gray-mid mt-0.5">Active</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
