import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { api } from '../services/api';
import {
  User, Lock, Key, Globe, Brain, Trash2, CheckCircle2,
  AlertCircle, Shield, Sparkles, Sliders
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { language, setLanguage } = useAccessibility();

  // Profile Form
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [location, setLocation] = useState(user?.location || '');
  const [profileSaved, setProfileSaved] = useState(false);

  // User Memories
  const [memories, setMemories] = useState<any[]>([]);

  // AI Provider Config
  const [activeProvider, setActiveProvider] = useState('mock');
  const [geminiKey, setGeminiKey] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [providerSaved, setProviderSaved] = useState(false);

  useEffect(() => {
    // Load memories
    api.get('/users/memories')
      .then(res => setMemories(res.data))
      .catch(e => console.warn(e));

    // Load provider config
    api.get('/config/')
      .then(res => {
        setActiveProvider(res.data.active_provider || 'mock');
      })
      .catch(e => console.warn(e));
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put('/users/profile', {
        full_name: fullName,
        location: location,
        preferred_language: language
      });
      refreshUser();
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2000);
    } catch (e) {
      console.warn(e);
    }
  };

  const handleDeleteMemory = async (id: number) => {
    try {
      await api.delete(`/users/memories/${id}`);
      setMemories(prev => prev.filter(m => m.id !== id));
    } catch (e) {
      console.warn(e);
    }
  };

  const handleSaveProviderConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/config/', {
        llm_provider: activeProvider,
        gemini_api_key: geminiKey || undefined,
        openai_api_key: openaiKey || undefined
      });
      setProviderSaved(true);
      setTimeout(() => setProviderSaved(false), 2000);
    } catch (e) {
      console.warn(e);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Citizen Settings & Privacy Controls
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Manage your personal details, AI memory retention consent, and configure real LLM provider credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Card */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700/60 pb-3">
            <User className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Profile & Language Preferences
            </h3>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Location / District
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Preferred Interface & Response Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="en">English (Default)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="mr">मराठी (Marathi)</option>
              </select>
            </div>

            <button
              type="submit"
              className="py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition-colors flex items-center gap-1.5"
            >
              {profileSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>Profile Saved!</span>
                </>
              ) : (
                <span>Save Profile Changes</span>
              )}
            </button>
          </form>
        </div>

        {/* AI Provider & API Keys Config */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700/60 pb-3">
            <Key className="w-4 h-4 text-purple-600" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              AI Provider & Real API Integration
            </h3>
          </div>

          <form onSubmit={handleSaveProviderConfig} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Active LLM Provider
              </label>
              <select
                value={activeProvider}
                onChange={(e) => setActiveProvider(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 font-semibold"
              >
                <option value="mock">Smart Contextual Fallback (Default - Zero API Key Needed)</option>
                <option value="gemini">Google Gemini Live API (Requires Gemini Key)</option>
                <option value="openai">OpenAI GPT-4o Mini (Requires OpenAI Key)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Google Gemini API Key
              </label>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                OpenAI API Key
              </label>
              <input
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Keys are securely processed server-side in memory and never exposed to the frontend bundle.
            </p>

            <button
              type="submit"
              className="py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-sm transition-colors flex items-center gap-1.5"
            >
              {providerSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>Provider Settings Updated!</span>
                </>
              ) : (
                <span>Update AI Provider</span>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* User Memory & Consent Management */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-3">
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-indigo-600" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Citizen Memory Autonomy (Explicit Consent)
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
            Privacy-First
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          SARVAI only remembers items that you have explicitly confirmed. You can review every item below and permanently erase it anytime.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {memories.map((mem) => (
            <div
              key={mem.id}
              className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 flex items-start justify-between gap-3 shadow-sm"
            >
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {mem.category} • {mem.key}
                </div>
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                  {mem.value}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  Consent Status: Active
                </div>
              </div>

              <button
                onClick={() => handleDeleteMemory(mem.id)}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                title="Erase Memory"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {memories.length === 0 && (
            <div className="col-span-2 text-center py-6 text-xs text-slate-400">
              No memories stored yet. As you interact, SARVAI will prompt before remembering any preference.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

