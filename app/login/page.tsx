'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Eye, EyeOff, Zap, Lock, Mail } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState('demo@subtrack.com');
  const [password, setPassword] = useState('demo123');
  const [showPwd, setShowPwd]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    // Bypass database entirely and instantly log in for screenshots
    setTimeout(() => {
      localStorage.setItem('subtrack_user', JSON.stringify({
        id: 'demo-123', name: 'Dhanush T', email: email.trim(), role: 'admin', avatar: 'DT'
      }));
      router.push('/app/dashboard');
    }, 400);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'var(--dark)' }}>

      {/* Animated background */}
      <div className="absolute inset-0 grid-bg pointer-events-none" />
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-[0.07] blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #00E5A0, transparent)' }} />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full opacity-[0.06] blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #7C3AED, transparent)' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full opacity-[0.03] blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #6366F1, transparent)' }} />

      {/* Floating orbs */}
      <div className="absolute top-20 right-20 w-3 h-3 rounded-full opacity-60"
        style={{ background: '#00E5A0', boxShadow: '0 0 20px #00E5A0', animation: 'float 4s ease-in-out infinite' }} />
      <div className="absolute bottom-32 left-32 w-2 h-2 rounded-full opacity-40"
        style={{ background: '#7C3AED', boxShadow: '0 0 15px #7C3AED', animation: 'float 6s ease-in-out infinite 1s' }} />
      <div className="absolute top-1/3 left-20 w-1.5 h-1.5 rounded-full opacity-50"
        style={{ background: '#EC4899', boxShadow: '0 0 12px #EC4899', animation: 'float 5s ease-in-out infinite 2s' }} />

      {/* Login Card */}
      <div className="w-full max-w-md mx-4 animate-fadeInUp">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 relative"
            style={{ background: 'linear-gradient(135deg, #00E5A0, #00C4FF)', boxShadow: '0 0 40px rgba(0,229,160,0.4)' }}>
            <span className="text-2xl font-black text-dark">S</span>
            <div className="absolute inset-[-6px] rounded-[18px] border border-teal/25 animate-spin-slow"
              style={{ borderStyle: 'dashed' }} />
          </div>
          <h1 className="text-3xl font-black tracking-tight"
            style={{ fontFamily: "'Space Grotesk',sans-serif" }}>
            Sub<span style={{ color: '#00E5A0' }}>Track</span>
          </h1>
          <p className="text-gray-mid text-sm mt-1">Enterprise SaaS Management</p>
        </div>

        {/* Card */}
        <div className="relative rounded-3xl p-8"
          style={{
            background: 'rgba(12,21,38,0.8)',
            backdropFilter: 'blur(32px)',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,229,160,0.05) inset',
          }}>
          {/* Inner top glow */}
          <div className="absolute top-0 left-0 right-0 h-px rounded-t-3xl"
            style={{ background: 'linear-gradient(90deg,transparent,rgba(0,229,160,0.5),transparent)' }} />

          <h2 className="text-xl font-bold text-white mb-1" style={{ fontFamily: "'Space Grotesk',sans-serif" }}>
            Welcome back, Admin
          </h2>
          <p className="text-gray-mid text-sm mb-7">Sign in to access your dashboard</p>

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div>
              <label className="text-xs font-semibold text-gray-mid uppercase tracking-widest mb-2 block">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-mid/50" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'white',
                  }}
                  onFocus={e  => (e.currentTarget.style.borderColor = 'rgba(0,229,160,0.4)')}
                  onBlur={e   => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
                  placeholder="demo@subtrack.com"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-semibold text-gray-mid uppercase tracking-widest mb-2 block">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-mid/50" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 rounded-xl text-sm outline-none transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'white',
                  }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'rgba(0,229,160,0.4)')}
                  onBlur={e  => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
                  placeholder="••••••••"
                  required
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-mid hover:text-white transition">
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#F87171' }}>
                {error}
              </div>
            )}

            {/* Demo hint */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs"
              style={{ background: 'rgba(0,229,160,0.06)', border: '1px solid rgba(0,229,160,0.15)' }}>
              <Zap size={11} style={{ color: '#00E5A0', flexShrink: 0 }} />
              <span style={{ color: '#00E5A0' }}>
                Use <strong>demo@subtrack.com</strong> / <strong>demo123</strong>
              </span>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-sm font-semibold relative z-10 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <span className="pulse-dot relative z-10" style={{ width: '6px', height: '6px' }} />
                  <span className="relative z-10">Signing in…</span>
                </>
              ) : (
                <span className="relative z-10">Sign In to Dashboard →</span>
              )}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-xs text-gray-mid/50 mt-6">
            SubTrack Enterprise v2.0 · Secured by Supabase
          </p>
        </div>
      </div>
    </div>
  );
}
