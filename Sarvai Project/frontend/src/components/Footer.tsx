import React from 'react';
import { Cpu, Heart, Shield, Lock, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white dark:bg-sarvai-cardDark border-t border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
                <Cpu className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-blue-700 to-purple-600 bg-clip-text text-transparent">
                SARVAI
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              "One Agent. Every Person. Every Need."
              <br />
              Universal Personal AI Agent Platform empowering 1.4 Billion Indian Citizens.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <Shield className="w-3.5 h-3.5 text-emerald-500" />
              <span>National Hackathon 2026 Submission</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Specialized Agents
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <li><Link to="/chat?agent=student" className="hover:text-blue-600">Student & Academic Mentor</Link></li>
              <li><Link to="/chat?agent=farmer" className="hover:text-blue-600">Farmer Krishi Mitra (Weather & Mandi)</Link></li>
              <li><Link to="/chat?agent=business" className="hover:text-blue-600">Business & Marketing Strategist</Link></li>
              <li><Link to="/chat?agent=senior" className="hover:text-blue-600">Senior Citizen Elder Companion</Link></li>
              <li><Link to="/chat?agent=citizen" className="hover:text-blue-600">Citizen Service & Grievances</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Platform Features
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <li><Link to="/demo" className="hover:text-blue-600 font-semibold text-blue-600 dark:text-blue-400">1-Click Hackathon Demo Mode</Link></li>
              <li><Link to="/documents" className="hover:text-blue-600">RAG Document Centre</Link></li>
              <li><Link to="/settings" className="hover:text-blue-600">User Memory & Consent</Link></li>
              <li><Link to="/settings" className="hover:text-blue-600">Google Gemini & OpenAI Integration</Link></li>
              <li><span className="text-slate-400">Multilingual (English, हिन्दी, मराठी)</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Privacy & Trust
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              All personal memories and uploaded documents require explicit citizen consent and can be erased with a single click.
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              <Lock className="w-3.5 h-3.5" />
              <span>Zero Unconsented Personal Data Retention</span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© 2026 SARVAI Platform. Built for Indian Citizens with Pride.</p>
          <p className="flex items-center gap-1">
            Engineered with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> by Senior AI Engineering Team
          </p>
        </div>
      </div>
    </footer>
  );
};

