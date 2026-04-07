'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Package, Users, BarChart3, GitBranch,
  Settings, LogOut, Bell, Search, ChevronRight, Zap, X, Menu, CreditCard, ClipboardList,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const navItems = [
  { href: '/app/dashboard',    label: 'Dashboard',    icon: LayoutDashboard, color: '#00E5A0' },
  { href: '/app/applications', label: 'Applications', icon: Package,          color: '#6366F1' },
  { href: '/app/users',        label: 'Users',        icon: Users,            color: '#EC4899' },
  { href: '/app/payments',     label: 'Payments',     icon: CreditCard,       color: '#F59E0B' },
  { href: '/app/analytics',    label: 'Analytics',    icon: BarChart3,        color: '#8B5CF6' },
  { href: '/app/scm',          label: 'SCM',          icon: GitBranch,        color: '#3B82F6' },
  { href: '/app/audit-logs',   label: 'Audit Logs',   icon: ClipboardList,    color: '#00C4FF' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname  = usePathname();
  const router    = useRouter();
  const [mobileOpen,  setMobileOpen]  = useState(false);
  const [collapsed,   setCollapsed]   = useState(false);
  const [isMobile,    setIsMobile]    = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [user, setUser] = useState<{ name: string; avatar: string; email: string } | null>(null);

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      setIsMobile(w < 768);
      if (w >= 768) setMobileOpen(false);
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  useEffect(() => {
    // Load user from localStorage
    const stored = localStorage.getItem('subtrack_user');
    if (stored) setUser(JSON.parse(stored));
    // Fetch unread notification count
    supabase.from('notifications').select('id', { count: 'exact' })
      .eq('is_read', false)
      .then(({ count }) => setUnreadCount(count ?? 0));
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('subtrack_user');
    router.push('/login');
  };

  const sidebarW   = collapsed ? 72 : 248;
  const pageLabel  = navItems.find(n => n.href === pathname)?.label ?? '';

  const SidebarContent = ({ forMobile = false }: { forMobile?: boolean }) => (
    <div className="flex flex-col h-full relative">
      <div className="absolute top-0 left-0 right-0 h-px z-10"
        style={{ background: 'linear-gradient(90deg,transparent,rgba(0,229,160,.4),transparent)' }} />

      {/* Logo */}
      <div className="flex items-center gap-3 h-16 px-4 flex-shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-dark text-sm z-10 relative"
            style={{ background: 'linear-gradient(135deg,#00E5A0,#00C4FF)', boxShadow: '0 0 18px rgba(0,229,160,.35)' }}>
            S
          </div>
          <div className="absolute inset-[-4px] rounded-[14px] border border-teal/20 animate-spin-slow"
            style={{ borderStyle: 'dashed' }} />
        </div>
        {(!collapsed || forMobile) && (
          <>
            <span className="font-bold text-base tracking-tight flex-1 min-w-0"
              style={{ fontFamily: "'Space Grotesk',sans-serif" }}>
              Sub<span style={{ color: '#00E5A0' }}>Track</span>
            </span>
            {forMobile ? (
              <button onClick={() => setMobileOpen(false)}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-mid hover:text-white transition"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <X size={14} />
              </button>
            ) : (
              <button onClick={() => setCollapsed(true)}
                className="w-6 h-6 flex items-center justify-center rounded-md transition"
                style={{ color: 'var(--gray-mid)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <ChevronRight size={11} style={{ transform: 'rotate(180deg)' }} />
              </button>
            )}
          </>
        )}
        {collapsed && !forMobile && (
          <button onClick={() => setCollapsed(false)}
            className="w-6 h-6 flex items-center justify-center rounded-md transition ml-auto"
            style={{ color: 'var(--gray-mid)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <ChevronRight size={11} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 group relative overflow-hidden"
                style={{
                  background: isActive ? `${item.color}12` : 'transparent',
                  border: isActive ? `1px solid ${item.color}25` : '1px solid transparent',
                }}
                title={collapsed && !forMobile ? item.label : undefined}>
                {isActive && (
                  <div className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full"
                    style={{ background: item.color }} />
                )}
                <div className="w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
                  style={{
                    background: isActive ? `${item.color}15` : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${isActive ? item.color + '28' : 'rgba(255,255,255,0.07)'}`,
                  }}>
                  <Icon size={16} style={{ color: isActive ? item.color : 'var(--gray-mid)' }} />
                </div>
                {(!collapsed || forMobile) && (
                  <span className="text-sm font-medium transition-colors duration-200 truncate"
                    style={{ color: isActive ? item.color : 'var(--gray-mid)' }}>
                    {item.label}
                  </span>
                )}
              </div>
            </Link>
          );
        })}

        <div className="pt-2 mt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <Link href="/app/settings">
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 group"
              style={{ border: '1px solid transparent' }}
              title={collapsed && !forMobile ? 'Settings' : undefined}>
              <div className="w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <Settings size={15} className="text-gray-mid group-hover:text-white group-hover:rotate-45 transition-all duration-300" />
              </div>
              {(!collapsed || forMobile) && (
                <span className="text-sm font-medium text-gray-mid group-hover:text-white transition-colors">Settings</span>
              )}
            </div>
          </Link>
        </div>
      </nav>

      {/* User profile */}
      <div className="p-2 flex-shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/[0.02] transition-colors cursor-pointer">
          <div className="relative flex-shrink-0">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-[11px]"
              style={{ background: 'linear-gradient(135deg,rgba(0,229,160,.18),rgba(99,102,241,.18))', border: '1px solid rgba(0,229,160,.25)', color: '#00E5A0' }}>
              {user?.avatar ?? 'DK'}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2"
              style={{ background: '#00E5A0', borderColor: 'var(--dark)' }} />
          </div>
          {(!collapsed || forMobile) && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate leading-tight">{user?.name ?? 'Dhanush T'}</p>
                <p className="text-[10px] text-gray-mid">Administrator</p>
              </div>
              <button onClick={handleLogout}
                className="w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg transition hover:bg-red-500/10 hover:text-red-400"
                style={{ color: 'var(--gray-mid)', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <LogOut size={12} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-dark text-white overflow-hidden grid-bg relative">
      {/* Ambient glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-[0.07] blur-3xl"
          style={{ background: 'radial-gradient(circle,#00E5A0,transparent)' }} />
        <div className="absolute -bottom-32 right-1/3 w-72 h-72 rounded-full opacity-[0.05] blur-3xl"
          style={{ background: 'radial-gradient(circle,#7C3AED,transparent)' }} />
      </div>

      {/* Desktop Sidebar */}
      {!isMobile && (
        <aside className="relative flex-shrink-0 flex flex-col h-full transition-all duration-300"
          style={{
            width: sidebarW,
            background: 'rgba(6,11,24,0.92)',
            backdropFilter: 'blur(24px) saturate(180%)',
            WebkitBackdropFilter: 'blur(24px) saturate(180%)',
            borderRight: '1px solid rgba(255,255,255,0.06)',
          }}>
          <SidebarContent forMobile={false} />
        </aside>
      )}

      {/* Mobile Drawer */}
      {isMobile && (
        <>
          {mobileOpen && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={() => setMobileOpen(false)} />
          )}
          <aside className="fixed inset-y-0 left-0 z-50 w-[260px] flex flex-col transition-transform duration-300"
            style={{
              background: 'rgba(6,11,24,0.97)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              borderRight: '1px solid rgba(255,255,255,0.07)',
              transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)',
            }}>
            <SidebarContent forMobile={true} />
          </aside>
        </>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top bar */}
        <header className="h-14 flex-shrink-0 flex items-center justify-between px-4 sm:px-6 gap-3"
          style={{
            background: 'rgba(6,11,24,0.80)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
          }}>
          <div className="flex items-center gap-3 flex-shrink-0">
            {isMobile && (
              <button onClick={() => setMobileOpen(true)}
                className="w-8 h-8 flex items-center justify-center rounded-lg transition"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', color: 'var(--gray-mid)' }}>
                <Menu size={16} />
              </button>
            )}
            <div className="flex items-center gap-1.5 text-sm">
              <span className="text-gray-mid/50 hidden sm:inline text-xs">SubTrack</span>
              <ChevronRight size={12} className="text-gray-mid/30 hidden sm:inline" />
              <span className="text-white font-semibold text-sm" style={{ fontFamily: "'Space Grotesk',sans-serif" }}>
                {pageLabel}
              </span>
            </div>
          </div>

          <div className="hidden md:flex flex-1 max-w-sm mx-6">
            <div className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <Search size={13} className="text-gray-mid/50 flex-shrink-0" />
              <input type="text" placeholder="Search..." className="bg-transparent border-none outline-none w-full text-sm placeholder:text-gray-mid/40 text-white" />
              <kbd className="text-[10px] px-1 py-0.5 rounded text-gray-mid/40 font-mono flex-shrink-0"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>⌘K</kbd>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Notification bell */}
            <Link href="/app/notifications">
              <button className="relative w-8 h-8 flex items-center justify-center rounded-xl transition hover:scale-105"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', color: 'var(--gray-mid)' }}>
                <Bell size={15} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold"
                    style={{ background: 'linear-gradient(135deg,#00E5A0,#00C4FF)', color: 'var(--dark)' }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            </Link>

            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl"
              style={{ background: 'rgba(0,229,160,0.08)', border: '1px solid rgba(0,229,160,0.15)' }}>
              <Zap size={11} style={{ color: '#00E5A0' }} />
              <span style={{ color: '#00E5A0', fontSize: '11px', fontWeight: 600 }}>AI Active</span>
              <div className="pulse-dot" style={{ width: '5px', height: '5px' }} />
            </div>

            <div className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-[11px] cursor-pointer transition hover:scale-105"
              style={{ background: 'linear-gradient(135deg,rgba(0,229,160,.22),rgba(99,102,241,.22))', border: '1px solid rgba(0,229,160,.28)', color: '#00E5A0' }}>
              {user?.avatar ?? 'DK'}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
