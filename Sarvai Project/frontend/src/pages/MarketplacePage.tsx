import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import {
  Cpu, GraduationCap, Sprout, Briefcase, HeartHandshake,
  Compass, Landmark, HeartPulse, ShieldCheck, ArrowRight, CheckCircle2,
  Sparkles, Search
} from 'lucide-react';

const ICON_MAP: Record<string, any> = {
  Cpu, GraduationCap, Sprout, Briefcase, HeartHandshake,
  Compass, Landmark, HeartPulse, ShieldCheck
};

export const MarketplacePage: React.FC = () => {
  const [agents, setAgents] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/agents/')
      .then(res => setAgents(res.data.agents || []))
      .catch(e => console.warn(e))
      .finally(() => setLoading(false));
  }, []);

  const filtered = agents.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.description.toLowerCase().includes(search.toLowerCase()) ||
    a.capabilities.some((c: string) => c.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Universal Citizen AI Ecosystem</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          Agent Marketplace & Ecosystem
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Discover specialized AI agents crafted for students, farmers, shopkeepers, senior citizens, and general governance.
        </p>

        {/* Search */}
        <div className="mt-6 max-w-md mx-auto relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search agents by capability or keyword..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((agent) => {
          const Icon = ICON_MAP[agent.icon] || Cpu;
          return (
            <div
              key={agent.key}
              className="glass-panel rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-all hover:shadow-lg flex flex-col justify-between group"
            >
              <div>
                {/* Header: Icon, Category & Active Status */}
                <div className="flex items-start justify-between gap-3 mb-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>Live AI</span>
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                      {agent.category}
                    </span>
                  </div>
                </div>

                {/* Agent Name & Title */}
                <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">
                  {agent.name}
                </h3>
                <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5 mb-2">
                  {agent.title}
                </div>

                {/* Concise Realistic Description */}
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 mb-3.5">
                  {agent.description}
                </p>

                {/* Realistic Key Capabilities (Compact Tags) */}
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {agent.capabilities.map((cap: string, cIdx: number) => (
                    <span
                      key={cIdx}
                      className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/60"
                    >
                      <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                      <span>{cap}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom: Specs & CTA */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>Languages: EN • HI • MR</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">Latency: ~0.8s</span>
                </div>

                <Link
                  to={`/chat?agent=${agent.key}`}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <span>Chat with Agent</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

