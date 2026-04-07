'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Zap, BarChart3, Lock, Globe, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Landing() {
  const [hoveredFeature, setHoveredFeature] = useState<string | null>(null);

  return (
    <main className="min-h-screen bg-dark text-white overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-dark/80 backdrop-blur-md border-b border-white/10 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
          <div className="font-serif text-2xl font-bold text-teal">SubTrack</div>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="outline" className="border-white/20 hover:border-teal/50">
                Sign In
              </Button>
            </Link>
            <Link href="/login">
              <Button className="bg-teal text-dark hover:bg-teal/90">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Gradient background effect */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-20 left-1/2 -translate-x-1/2 w-96 h-96 bg-teal/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl"></div>
          </div>

          <div className="relative z-10 text-center mb-16">
            <div className="inline-block mb-6 px-4 py-2 bg-teal/10 border border-teal/30 rounded-full">
              <span className="text-teal text-sm font-medium flex items-center gap-2">
                <Sparkles size={16} />
                AI-Powered Subscription Intelligence
              </span>
            </div>

            <h1 className="heading-xl mb-6 text-balance">
              Master Your SaaS Subscriptions
            </h1>

            <p className="text-xl text-gray-mid max-w-2xl mx-auto mb-8 text-balance">
              Take complete control of your software subscriptions. Track spending, identify waste, and optimize costs with intelligent insights.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/login">
                <Button size="lg" className="bg-teal text-dark hover:bg-teal/90 gap-2">
                  Start Free Trial <ArrowRight size={20} />
                </Button>
              </Link>
              <button className="px-8 py-3 border border-white/20 rounded-lg hover:border-teal/50 transition-all duration-300 hover:bg-teal/5">
                Watch Demo
              </button>
            </div>

            {/* Stats */}
            <div className="mt-16 grid grid-cols-3 gap-8 text-center max-w-3xl mx-auto">
              <div className="glass p-6 rounded-xl">
                <div className="count-up mb-2">92%</div>
                <p className="body-sm">Discover Hidden Costs</p>
              </div>
              <div className="glass p-6 rounded-xl">
                <div className="count-up mb-2">$847k</div>
                <p className="body-sm">Average Savings Found</p>
              </div>
              <div className="glass p-6 rounded-xl">
                <div className="count-up mb-2">15min</div>
                <p className="body-sm">Quick Setup Time</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="heading-lg mb-4">Powerful Features</h2>
            <p className="text-gray-mid text-lg">Everything you need to manage subscriptions like a pro</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                id: 'tracking',
                icon: BarChart3,
                title: 'Real-Time Tracking',
                description: 'Monitor all subscriptions in one place with live cost updates and analytics'
              },
              {
                id: 'intelligence',
                icon: Zap,
                title: 'AI Intelligence',
                description: 'Get smart recommendations to reduce waste and optimize your tech spend'
              },
              {
                id: 'security',
                icon: Lock,
                title: 'Enterprise Security',
                description: 'Bank-grade encryption and compliance with industry standards'
              },
              {
                id: 'integration',
                icon: Globe,
                title: 'Multi-Provider Support',
                description: 'Integrate with all major SaaS providers and payment platforms'
              },
              {
                id: 'insights',
                icon: BarChart3,
                title: 'Advanced Insights',
                description: 'Detailed analytics and custom reports for data-driven decisions'
              },
              {
                id: 'automation',
                icon: Zap,
                title: 'Smart Automation',
                description: 'Automated alerts, renewal reminders, and cost optimization'
              }
            ].map(feature => {
              const IconComponent = feature.icon;
              return (
                <div
                  key={feature.id}
                  className="glass-hover p-8 rounded-xl cursor-pointer group"
                  onMouseEnter={() => setHoveredFeature(feature.id)}
                  onMouseLeave={() => setHoveredFeature(null)}
                >
                  <div className="text-teal mb-4 group-hover:scale-110 transition-transform">
                    <IconComponent size={32} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="body-sm">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="heading-lg mb-4">How It Works</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Connect', desc: 'Link your SaaS accounts and payment methods' },
              { step: '02', title: 'Analyze', desc: 'AI analyzes all subscriptions and spending patterns' },
              { step: '03', title: 'Optimize', desc: 'Get personalized recommendations for savings' },
              { step: '04', title: 'Track', desc: 'Monitor and manage everything from one dashboard' }
            ].map((item, idx) => (
              <div key={idx} className="relative">
                <div className="glass p-6 rounded-xl text-center">
                  <div className="text-3xl font-bold text-teal mb-4">{item.step}</div>
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="body-sm">{item.desc}</p>
                </div>
                {idx < 3 && <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-teal to-transparent"></div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="heading-lg mb-4">Simple, Transparent Pricing</h2>
            <p className="text-gray-mid">No hidden fees. Cancel anytime.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="glass p-8 rounded-xl">
              <h3 className="text-xl font-semibold mb-2">Starter</h3>
              <div className="text-3xl font-bold text-teal mb-6">$29<span className="text-sm text-gray-mid">/month</span></div>
              <ul className="space-y-4 mb-8">
                {['Up to 50 subscriptions', 'Basic analytics', 'Email support'].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <CheckCircle2 size={20} className="text-teal flex-shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <Button className="w-full border border-white/20 hover:border-teal/50">Get Started</Button>
            </div>

            <div className="glass-hover p-8 rounded-xl border border-teal/30">
              <div className="inline-block px-3 py-1 bg-teal/10 text-teal text-xs font-semibold rounded-full mb-4">POPULAR</div>
              <h3 className="text-xl font-semibold mb-2">Professional</h3>
              <div className="text-3xl font-bold text-teal mb-6">$79<span className="text-sm text-gray-mid">/month</span></div>
              <ul className="space-y-4 mb-8">
                {['Unlimited subscriptions', 'Advanced analytics', 'Priority support', 'Custom reports'].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <CheckCircle2 size={20} className="text-teal flex-shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <Button className="w-full bg-teal text-dark hover:bg-teal/90">Start Free Trial</Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-4xl mx-auto text-center glass p-12 rounded-xl border border-teal/30">
          <h2 className="heading-lg mb-4">Ready to Take Control?</h2>
          <p className="text-gray-mid mb-8">Start your free 14-day trial. No credit card required.</p>
          <Link href="/login">
            <Button size="lg" className="bg-teal text-dark hover:bg-teal/90 gap-2">
              Get Started Now <ArrowRight size={20} />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex justify-between items-center text-sm text-gray-mid">
          <div>© 2026 SubTrack. All rights reserved.</div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-teal transition">Privacy</a>
            <a href="#" className="hover:text-teal transition">Terms</a>
            <a href="#" className="hover:text-teal transition">Contact</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
