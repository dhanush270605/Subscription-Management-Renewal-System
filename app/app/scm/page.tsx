'use client';

import { useState, useMemo, useEffect } from 'react';
import { GitBranch, GitCommit, AlertCircle, CheckCircle, Clock, X, GitPullRequest, Laptop, Bug, Zap, ChevronRight, Search, Filter, Loader2, Plus } from 'lucide-react';
import { commits as initialCommits, pipelines as initialPipelines, issues as initialIssues } from '@/lib/dummyData';
import { formatDuration } from '@/lib/utils-custom';
import { auditService, SCMActivityType } from '@/lib/auditService';

type SCMEvent = 
  | { type: 'commit'; data: any; date: string }
  | { type: 'pipeline'; data: any; date: string }
  | { type: 'issue'; data: any; date: string }
  | { type: 'pull-request'; data: any; date: string };

export default function SCMActivityPage() {
  const [filter, setFilter] = useState<'all' | 'commit' | 'pipeline' | 'issue' | 'pull-request'>('all');
  const [search, setSearch] = useState('');
  const [sessionActivities, setSessionActivities] = useState<any[]>([]);
  const [isCreatingPR, setIsCreatingPR] = useState(false);

  const fetchActivities = () => {
    setSessionActivities(auditService.getSCMActivities());
  };

  useEffect(() => {
    fetchActivities();
    window.addEventListener('scm-activity-updated', fetchActivities);
    return () => window.removeEventListener('scm-activity-updated', fetchActivities);
  }, []);

  const timelineEvents = useMemo(() => {
    const events: SCMEvent[] = [
      ...initialCommits.map(c => ({ type: 'commit' as const, data: c, date: c.timestamp })),
      ...initialPipelines.map(p => ({ type: 'pipeline' as const, data: p, date: p.timestamp })),
      ...initialIssues.map(i => ({ type: 'issue' as const, data: i, date: i.createdAt })),
      ...sessionActivities.map(a => ({ type: a.type as any, data: a.data, date: a.timestamp })),
    ];

    return events
      .filter(e => filter === 'all' || e.type === filter)
      .filter(e => {
        const s = search.toLowerCase();
        const title = e.type === 'commit' ? e.data.message : 
                      e.type === 'pipeline' ? e.data.name : 
                      e.type === 'issue' ? e.data.title : 
                      e.type === 'pull-request' ? e.data.title : '';
        const meta = e.type === 'commit' ? e.data.author : 
                      e.type === 'pipeline' ? e.data.branch : 
                      e.type === 'issue' ? e.data.assignee : 
                      e.type === 'pull-request' ? e.data.author : '';
        
        return title?.toLowerCase().includes(s) || meta?.toLowerCase().includes(s);
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [filter, search, sessionActivities]);

  const handleCreatePR = () => {
    setIsCreatingPR(true);
    setTimeout(() => {
      const authors = ['Alex Chen', 'Sarah Johnson', 'Marcus Lee', 'David Kim', 'Lisa Wang'];
      const author  = authors[Math.floor(Math.random() * authors.length)];
      const newPR   = {
        title: `PR-${Math.floor(Math.random()*1000)}: Refactor Core API`,
        author,
        repository: 'subtrack-core',
        status: 'open',
        timestamp: new Date().toISOString().replace('T', ' ').substr(0, 19)
      };
      auditService.logSCMActivity('pull-request', newPR, author);
      setIsCreatingPR(false);
    }, 1000);
  };

  const getEventIcon = (type: SCMEvent['type'], status?: string) => {
    switch (type) {
      case 'commit': return <GitCommit size={18} className="text-teal" />;
      case 'pipeline': 
        if (status === 'success') return <CheckCircle size={18} className="text-teal" />;
        if (status === 'failed') return <X size={18} className="text-red-400" />;
        return <Loader2 size={18} className="text-blue-400 animate-spin" />;
      case 'issue': return <Bug size={18} className="text-amber" />;
      case 'pull-request': return <GitPullRequest size={18} className="text-violet" />;
      default: return <Zap size={18} className="text-gray-400" />;
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto animate-fadeInUp">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="heading-lg">Lifecycle Tracking</h1>
          <p className="text-gray-mid mt-1 Body-sm">End-to-end traceability of development and deployment cycles</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal/10 border border-teal/20 text-teal text-xs font-bold">
            <Zap size={14} className="animate-pulse" />
            Auto-Sync Active
          </div>
          <button onClick={handleCreatePR} disabled={isCreatingPR} className="btn-primary flex items-center gap-2 group min-w-[170px] justify-center">
            {isCreatingPR ? <Loader2 size={16} className="animate-spin relative z-10" /> : <><GitPullRequest size={16} className="relative z-10" /><span className="relative z-10">New Pull Request</span></>}
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-mid" />
          <input 
            type="text" 
            placeholder="Filter lifecycle events..." 
            className="w-full pl-10 pr-4 py-3 rounded-xl glass border-white/5 focus:border-teal/30 focus:bg-white/[0.02] outline-none transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/5 overflow-x-auto no-scrollbar">
          {(['all', 'commit', 'pipeline', 'issue', 'pull-request'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-4 py-2 rounded-lg text-[10px] font-bold capitalize transition-all whitespace-nowrap ${
                filter === t ? 'bg-teal text-dark shadow-lg shadow-teal/20' : 'text-gray-mid hover:text-white'
              }`}
            >
              {t === 'all' ? 'All Events' : `${t.replace('-', ' ')}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        <div className="absolute left-[27px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-teal/30 via-teal/10 to-transparent" />

        <div className="space-y-6">
          {timelineEvents.map((event, idx) => (
            <div key={idx} className="relative pl-14 group animate-fadeInUp" style={{ animationDelay: `${idx * 50}ms` }}>
              {/* Dot */}
              <div className="absolute left-0 w-14 h-14 flex items-center justify-center z-10">
                <div className={`w-3.5 h-3.5 rounded-full border-4 border-dark group-hover:scale-125 transition-all duration-300 ${
                  event.type === 'commit' ? 'bg-teal' : event.type === 'pipeline' ? 'bg-blue-400' : event.type === 'issue' ? 'bg-amber' : 'bg-violet'
                }`} />
              </div>

              <div className="float-card p-5 group-hover:border-teal/30 transition-all cursor-default">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 ${
                      event.type === 'commit' ? 'bg-teal/10 text-teal border border-teal/20' : 
                      event.type === 'pipeline' ? 'bg-blue-400/10 text-blue-400 border border-blue-400/20' : 
                      event.type === 'issue' ? 'bg-amber/10 text-amber border border-amber/20' : 
                      'bg-violet/10 text-violet border border-violet/20'
                    }`}>
                      {getEventIcon(event.type, (event.data as any).status)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-mid/60 whitespace-nowrap">
                          {event.type.replace('-', ' ')} • {event.date}
                        </span>
                        {event.type === 'pipeline' && (
                          <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold border ${
                            (event.data as any).status === 'success' ? 'bg-teal/10 text-teal border-teal/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
                          }`}>
                            {(event.data as any).status.toUpperCase()}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-white group-hover:text-teal transition-colors truncate max-w-[500px]">
                        {event.type === 'commit' ? event.data.message : 
                         event.type === 'pipeline' ? event.data.name : 
                         event.type === 'issue' ? event.data.title : 
                         event.data.title}
                      </h3>
                      <p className="text-[11px] text-gray-mid mt-1">
                        {event.type === 'commit' ? `By ${event.data.author} in ${event.data.repository}` : 
                         event.type === 'pipeline' ? `On branch ${event.data.branch} • ${event.data.stages} stages` : 
                         event.type === 'issue' ? `Assigned to ${event.data.assignee}` : 
                         `Authored by ${event.data.author} in ${event.data.repository}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 md:text-right flex-shrink-0">
                    <div className="hidden sm:block">
                      <p className="text-[10px] text-gray-mid/40 font-bold uppercase tracking-widest mb-1.5 text-right">Identifier</p>
                      <div className="flex items-center gap-2 justify-end">
                         <span className="text-[10px] font-mono font-bold text-white bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                            {event.type === 'commit' ? event.data.hash.substring(0, 7) : 
                             event.type === 'pipeline' ? formatDuration((event.data as any).duration) : 
                             event.type === 'issue' ? (event.data as any).priority.toUpperCase() : 
                             `PR-${event.data.title.split('-')[1].split(':')[0]}`}
                         </span>
                      </div>
                    </div>
                    <button className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors">
                      <ChevronRight size={16} className="text-gray-mid group-hover:text-white" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
