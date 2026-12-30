import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Cpu, ArrowRight, Sparkles, GraduationCap, Sprout, Briefcase,
  HeartHandshake, Compass, Landmark, HeartPulse, ShieldCheck,
  Globe, Volume2, Shield, Users, CheckCircle2, Mic, MessageSquare
} from 'lucide-react';
import { SpeechHandler } from '../services/speech';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [demoPrompt, setDemoPrompt] = useState('');
  const [isPlayingAudio, setIsPlayingAudio] = useState<string | null>(null);

  const agents = [
    {
      key: 'student',
      title: 'Student & Academic Mentor',
      marathi: 'विद्यार्थी मार्गदर्शक',
      icon: GraduationCap,
      color: 'from-blue-600 to-indigo-600',
      desc: 'Explains complex STEM concepts, builds 7-day study timetables, and finds verified scholarships.',
      sampleVoice: 'Welcome student! I can break down your physics concepts and build a balanced daily study schedule.'
    },
    {
      key: 'farmer',
      title: 'Farmer & Krishi Mitra',
      marathi: 'बळीराजा व कृषी सल्लागार',
      icon: Sprout,
      color: 'from-emerald-600 to-teal-600',
      desc: 'Crop disease diagnosis, live APMC Mandi rates, real-time agricultural weather, and PM-Kisan support.',
      sampleVoice: 'Namaskar! I can check your local agricultural weather, pest remedies, and today\'s onion and wheat Mandi prices.'
    },
    {
      key: 'business',
      title: 'Business & Marketing Strategist',
      marathi: 'व्यापार व विक्री सल्लागार',
      icon: Briefcase,
      color: 'from-amber-600 to-orange-600',
      desc: 'High-converting WhatsApp marketing copy, sales CSV margin analysis, and Mudra loan assistance.',
      sampleVoice: 'Boost your business! I create festive promotional messages and analyze your monthly sales data.'
    },
    {
      key: 'senior',
      title: 'Senior Citizen Elder Companion',
      marathi: 'ज्येष्ठ नागरिक मित्र',
      icon: HeartHandshake,
      color: 'from-rose-600 to-pink-600',
      desc: 'Voice-first guidance, Jeevan Pramaan life certificate, pension schemes, and emergency contact shortcuts.',
      sampleVoice: 'Pranam! I provide large-text, simple voice guidance for your pension and medicine reminders.'
    },
    {
      key: 'career',
      title: 'Youth & Career Coach',
      marathi: 'युवा करिअर मार्गदर्शक',
      icon: Compass,
      color: 'from-cyan-600 to-blue-600',
      desc: 'ATS-friendly resume bullets, STAR interview practice, and government internship pathways.',
      sampleVoice: 'Looking for jobs? I will optimize your resume and build a 6-month career roadmap.'
    },
    {
      key: 'citizen',
      title: 'Citizen Service & Governance',
      marathi: 'नागरिक सेवा सहाय्यक',
      icon: Landmark,
      color: 'from-blue-700 to-violet-700',
      desc: 'Public grievance drafting (CPGRAMS), RTI applications, and essential document checklists.',
      sampleVoice: 'Need civic help? I draft formal complaint letters to municipal authorities and navigate government schemes.'
    },
    {
      key: 'health',
      title: 'Health Information & Wellness',
      marathi: 'आरोग्य माहिती मार्गदर्शक',
      icon: HeartPulse,
      color: 'from-red-600 to-rose-600',
      desc: 'Demystifies lab parameters, prepares questions for doctors, and lists emergency helplines.',
      sampleVoice: 'Stay healthy! I explain medical terminology and prepare you for your doctor visits.'
    },
    {
      key: 'women_family',
      title: 'Women & Family Welfare',
      marathi: 'महिला व कुटुंब कल्याण',
      icon: ShieldCheck,
      color: 'from-purple-600 to-fuchsia-600',
      desc: 'Sukanya Samriddhi Yojana, SHG microcredit, maternal nutrition, and 24/7 safety helplines.',
      sampleVoice: 'Supporting families! Discover women empowerment schemes and verified welfare resources.'
    }
  ];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoPrompt.trim()) return;
    navigate(`/chat?q=${encodeURIComponent(demoPrompt)}`);
  };

  const playVoiceSample = (key: string, text: string) => {
    if (isPlayingAudio === key) {
      SpeechHandler.stopSpeaking();
      setIsPlayingAudio(null);
    } else {
      setIsPlayingAudio(key);
      SpeechHandler.speak(text, 'en', () => setIsPlayingAudio(null));
    }
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 sm:pt-20 pb-16">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 via-purple-500/5 to-transparent pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-6 shadow-sm">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>National Hackathon 2026 • Universal AI Agent Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            One AI for Every Citizen
            <br />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              SARVAI (सर्वाइ)
            </span>
          </h1>

          <p className="mt-5 text-xl sm:text-2xl text-slate-600 dark:text-slate-300 font-medium max-w-3xl mx-auto">
            "One Agent. Every Person. Every Need."
          </p>

          <p className="mt-3 text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Empowering students, farmers, shopkeepers, senior citizens, and youth with an intelligent Central Orchestrator that automatically routes every query to the most capable specialized AI agent in English, हिन्दी, and मराठी.
          </p>

          {/* Interactive Universal Query Bar */}
          <div className="mt-8 max-w-2xl mx-auto">
            <form onSubmit={handleQuickSearch} className="relative flex items-center shadow-lg rounded-2xl bg-white dark:bg-slate-800 p-2 border border-slate-200 dark:border-slate-700">
              <input
                type="text"
                value={demoPrompt}
                onChange={(e) => setDemoPrompt(e.target.value)}
                placeholder="Ask anything: crop advice, study plans, marketing copy, pension help..."
                className="w-full bg-transparent px-4 py-3 text-sm focus:outline-none text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm hover:opacity-95 transition-opacity shadow-md"
              >
                <span>Orchestrate</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs text-slate-500">
              <span className="font-medium text-slate-600 dark:text-slate-400">Popular queries:</span>
              <button onClick={() => setDemoPrompt("How to treat wheat rust in Maharashtra?")} className="hover:text-blue-600 underline">Wheat crop advice</button>
              <span>•</span>
              <button onClick={() => setDemoPrompt("Create a 7-day Class 12 Physics study plan")} className="hover:text-blue-600 underline">Study timetable</button>
              <span>•</span>
              <button onClick={() => setDemoPrompt("Diwali festival WhatsApp ad copy for my shop")} className="hover:text-blue-600 underline">Shop marketing</button>
              <span>•</span>
              <button onClick={() => setDemoPrompt("How to submit Jeevan Pramaan life certificate?")} className="hover:text-blue-600 underline">Pension certificate</button>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/civic-agent"
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:scale-105 transition-all"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-200" />
              <span>Launch Personal Civic Agent</span>
            </Link>
            <Link
              to="/demo"
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-bold text-sm shadow-lg shadow-blue-500/25 hover:shadow-xl hover:scale-105 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Launch Hackathon Demo (1-Click)</span>
            </Link>
            <Link
              to="/register"
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-sm border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-sm"
            >
              <span>Citizen Registration</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Personal Civic Agent Highlight Banner */}
          <div className="mt-8 max-w-3xl mx-auto p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-blue-500/10 to-purple-500/10 border border-emerald-500/30 text-left flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Autonomous Government Service Delivery
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Personal Civic Agent: Voice Intake → Computer Use Form Fill → Desk Call on Stalls
                </div>
              </div>
            </div>
            <Link
              to="/civic-agent"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0 shadow-sm flex items-center gap-1.5"
            >
              <span>Explore Flow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 8 Specialized Agents Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            8 Specialized AI Agents Under One Roof
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            SARVAI's Central Orchestrator automatically selects the right agent based on conversational intent, or you can converse with them directly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {agents.map((agent) => {
            const Icon = agent.icon;
            const isPlaying = isPlayingAudio === agent.key;
            return (
              <div
                key={agent.key}
                className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-all hover:shadow-md flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${agent.color} flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <button
                      onClick={() => playVoiceSample(agent.key, agent.sampleVoice)}
                      className={`p-2 rounded-lg text-xs font-medium border flex items-center gap-1 transition-colors ${
                        isPlaying
                          ? 'bg-rose-100 dark:bg-rose-950 text-rose-600 border-rose-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-blue-600'
                      }`}
                      title="Listen to Agent Voice"
                    >
                      <Volume2 className={`w-3.5 h-3.5 ${isPlaying ? 'animate-bounce' : ''}`} />
                      <span>{isPlaying ? 'Playing...' : 'Voice'}</span>
                    </button>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 dark:text-white mb-0.5">
                    {agent.title}
                  </h3>
                  <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 mb-2">
                    {agent.marathi}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                    {agent.desc}
                  </p>
                </div>

                <Link
                  to={`/chat?agent=${agent.key}`}
                  className="w-full text-center py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Chat with Agent</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Architectural Pillars / Features */}
      <section className="bg-slate-100/70 dark:bg-slate-900/40 py-16 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Designed for National Scale & Trust
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Built on production-grade agent orchestration, privacy-by-design, and real-time civic data sources.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-600 mb-4">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                Central Orchestration Engine
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Queries are not hardcoded. The Central Orchestrator detects intent, coordinates specialized knowledge bases, formats sources and citations, and suggests proactive follow-up actions.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950 flex items-center justify-center text-purple-600 mb-4">
                <Globe className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                Multilingual & Accessible
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Full native support for English, हिन्दी (Hindi), and मराठी (Marathi). Features high contrast mode, large text scaling up to 130%, and full hands-free Speech-to-Text and Voice synthesis.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                Consented Memory & Privacy
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                The platform respects citizen data autonomy. Any detected preferences or facts are displayed with an explicit consent opt-in banner, and can be reviewed or deleted with 1-click in Settings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 rounded-3xl p-8 sm:p-12 text-white shadow-xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold">1.4B+</div>
              <div className="text-xs sm:text-sm text-blue-200 mt-1">Citizens Targeted</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold">8</div>
              <div className="text-xs sm:text-sm text-blue-200 mt-1">Specialized Agents</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold">3</div>
              <div className="text-xs sm:text-sm text-blue-200 mt-1">Initial Indian Languages</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold">100%</div>
              <div className="text-xs sm:text-sm text-blue-200 mt-1">Consent-driven Memory</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

