import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { WeatherWidget } from '../components/WeatherWidget';
import { MandiTicker } from '../components/MandiTicker';
import {
  MessageSquare, Sparkles, ArrowRight, Clock, Plus,
  GraduationCap, Sprout, Briefcase, HeartHandshake,
  Compass, Landmark, HeartPulse, ShieldCheck, Bell, Calendar
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [quickQuery, setQuickQuery] = useState('');

  useEffect(() => {
    // Fetch conversations
    api.get('/chat/conversations')
      .then(res => setConversations(res.data.slice(0, 5)))
      .catch(e => console.warn(e));

    // Fetch reminders
    api.get('/reminders/')
      .then(res => setReminders(res.data.slice(0, 3)))
      .catch(e => console.warn(e));

    // Fetch notifications
    api.get('/reminders/notifications')
      .then(res => setNotifications(res.data.slice(0, 3)))
      .catch(e => console.warn(e));
  }, []);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    navigate(`/chat?q=${encodeURIComponent(quickQuery)}`);
  };

  const agents = [
    { key: 'student', title: 'Student Mentor', icon: GraduationCap, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' },
    { key: 'farmer', title: 'Krishi Mitra', icon: Sprout, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' },
    { key: 'business', title: 'Business Strategy', icon: Briefcase, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60' },
    { key: 'senior', title: 'Senior Companion', icon: HeartHandshake, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60' },
    { key: 'career', title: 'Career Coach', icon: Compass, color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60' },
    { key: 'citizen', title: 'Citizen Services', icon: Landmark, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60' },
    { key: 'health', title: 'Health & Wellness', icon: HeartPulse, color: 'text-red-600 bg-red-50 dark:bg-red-950/60' },
    { key: 'women_family', title: 'Women & Family', icon: ShieldCheck, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/60' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold mb-3 border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Universal AI Platform Active</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Namaste, {user?.full_name || 'Citizen'}! 🙏
          </h1>
          <p className="mt-2 text-sm text-blue-100">
            How can SARVAI assist you today? Ask any academic, farming, business, or governance question.
          </p>

          <form onSubmit={handleQuickSubmit} className="mt-5 flex items-center bg-white dark:bg-slate-800 rounded-2xl p-1.5 shadow-lg border border-white/20">
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Ask anything (e.g. check wheat rust, write a grievance, build a study plan)..."
              className="w-full px-4 py-2 text-sm text-slate-900 dark:text-white bg-transparent focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shrink-0"
            >
              <span>Ask AI</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Live Data Widgets: Weather & Mandi */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <WeatherWidget initialCity={user?.location || 'Pune'} />
        </div>
        <div className="lg:col-span-2">
          <MandiTicker />
        </div>
      </div>

      {/* 8 Specialized Agents Launchpad */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Specialized Citizen AI Agents
          </h2>
          <Link to="/agents" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
            View All Capabilities →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {agents.map((ag) => {
            const Icon = ag.icon;
            return (
              <Link
                key={ag.key}
                to={`/chat?agent=${ag.key}`}
                className="glass-panel p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 transition-all hover:shadow-sm flex items-center gap-3 group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${ag.color} group-hover:scale-105 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="truncate">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                    {ag.title}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">Launch Agent</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity: Conversations & Reminders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Conversations */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Recent Conversations
              </h3>
            </div>
            <Link
              to="/chat"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Chat</span>
            </Link>
          </div>

          {conversations.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400">
              No recent conversations. Start asking SARVAI anything!
            </div>
          ) : (
            <div className="space-y-2">
              {conversations.map((c) => (
                <Link
                  key={c.id}
                  to={`/chat/${c.id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-slate-750 transition-colors border border-slate-100 dark:border-slate-700/50"
                >
                  <div className="truncate mr-2">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {c.title}
                    </div>
                    <div className="text-[10px] text-slate-400 capitalize">
                      Agent: {c.agent_type}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Reminders & Notifications */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Smart Reminders & Alerts
              </h3>
            </div>
            <Link
              to="/reminders"
              className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline"
            >
              Manage →
            </Link>
          </div>

          {reminders.length === 0 && notifications.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400">
              No pending reminders.
            </div>
          ) : (
            <div className="space-y-2">
              {reminders.map((r) => (
                <div
                  key={r.id}
                  className="flex items-start justify-between p-3 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {r.title}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {r.description}
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 uppercase">
                    {r.category}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

