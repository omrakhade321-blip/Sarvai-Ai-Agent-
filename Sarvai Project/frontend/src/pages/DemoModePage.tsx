import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  PlayCircle, Sparkles, GraduationCap, Sprout, Briefcase,
  HeartHandshake, Compass, Landmark, ArrowRight, CheckCircle2,
  Cpu, Zap, RefreshCw, MessageSquare
} from 'lucide-react';
import { api } from '../services/api';

const SCENARIOS = [
  {
    id: 'student',
    title: '1. Academic Preparation (Student Scenario)',
    citizen: 'Priya Sharma (Class 12 STEM)',
    prompt: 'Can you explain Newton\'s 3rd law with a cricket example and make me a 7-day study plan?',
    expectedAgent: 'Student & Academic Agent (student)',
    icon: GraduationCap,
    badgeColor: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950 border-indigo-200',
    details: 'Demonstrates concept breakdown using real-life analogy, active recall study timetables, and NCERT citations.'
  },
  {
    id: 'farmer',
    title: '2. Crop Care & Market Rates (Farmer Scenario)',
    citizen: 'Ramesh Patil (Nashik Farmer)',
    prompt: 'माझ्या कांदा पिकावर बारीक किडींचा प्रादुर्भाव दिसत आहे आणि पाने पिवळी पडत आहेत. काय उपाय करावा आणि आजचा लासलगाव बाजारभाव काय आहे?',
    expectedAgent: 'Farmer Krishi Mitra (farmer)',
    icon: Sprout,
    badgeColor: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950 border-emerald-200',
    details: 'Demonstrates Marathi language comprehension, thrips diagnosis, live weather forecast, and Lasalgaon APMC rates.'
  },
  {
    id: 'shopkeeper',
    title: '3. Local Retail Growth (Shopkeeper Scenario)',
    citizen: 'Anand Verma (General Store Owner)',
    prompt: 'Create a festive Diwali WhatsApp marketing broadcast message for my retail store with 25% discount offers and explain Mudra loan.',
    expectedAgent: 'Business & Marketing Agent (business)',
    icon: Briefcase,
    badgeColor: 'text-amber-600 bg-amber-50 dark:bg-amber-950 border-amber-200',
    details: 'Demonstrates high-converting WhatsApp promotional copy, emoji formatting, and MSME Mudra financing guidance.'
  },
  {
    id: 'senior',
    title: '4. Pension & Life Certificate (Senior Citizen Scenario)',
    citizen: 'Shantabai Joshi (Age 68)',
    prompt: 'How can I submit my Jeevan Pramaan digital life certificate from home using facial recognition on phone? Also what is Elderline number?',
    expectedAgent: 'Senior Citizen Companion (senior)',
    icon: HeartHandshake,
    badgeColor: 'text-rose-600 bg-rose-50 dark:bg-rose-950 border-rose-200',
    details: 'Demonstrates gentle, step-by-step guidance for Face RD app, Jeevan Pramaan portal, and verified Elderline (14567) helpline.'
  },
  {
    id: 'career',
    title: '5. Tech Career Roadmap (Youth Job Seeker Scenario)',
    citizen: 'Rahul Deshmukh (Recent Graduate)',
    prompt: 'Provide a structured 6-month roadmap to become a Full Stack Web Developer in 2026 and format an ATS-friendly resume bullet.',
    expectedAgent: 'Youth & Career Coach (career)',
    icon: Compass,
    badgeColor: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950 border-cyan-200',
    details: 'Demonstrates month-by-month tech stack milestones, project suggestions, and XYZ formula ATS resume bullet formatting.'
  },
  {
    id: 'citizen',
    title: '6. Municipal Grievance Drafting (Citizen Service Scenario)',
    citizen: 'Sunita Mehra (Resident)',
    prompt: 'Draft a formal complaint letter to the Municipal Commissioner regarding contaminated drinking water supply and road potholes in our ward.',
    expectedAgent: 'Citizen Service Agent (citizen)',
    icon: Landmark,
    badgeColor: 'text-blue-600 bg-blue-50 dark:bg-blue-950 border-blue-200',
    details: 'Demonstrates formal civic letter drafting with proper address headers, reference subjects, and CPGRAMS escalation tips.'
  }
];

export const DemoModePage: React.FC = () => {
  const navigate = useNavigate();
  const [activeScenario, setActiveScenario] = useState<any>(SCENARIOS[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [orchestratorStep, setOrchestratorStep] = useState<string | null>(null);
  const [demoResponse, setDemoResponse] = useState<any | null>(null);

  const handleRunScenario = async (sc: any) => {
    setActiveScenario(sc);
    setIsRunning(true);
    setDemoResponse(null);

    // Orchestrator Simulation Visual Steps
    setOrchestratorStep('1. Ingesting query & extracting citizen language/context...');
    await new Promise(r => setTimeout(r, 600));

    setOrchestratorStep('2. Analyzing conversational intent & matching specialized agent ontology...');
    await new Promise(r => setTimeout(r, 700));

    setOrchestratorStep(`3. Routing execution to ${sc.expectedAgent}...`);
    await new Promise(r => setTimeout(r, 600));

    setOrchestratorStep('4. Collecting response, verifying citations, and synthesizing follow-ups...');

    try {
      const res = await api.post('/chat/message', {
        message: sc.prompt,
        forced_agent: null, // Let Central Orchestrator detect automatically!
        language: sc.id === 'farmer' ? 'mr' : 'en'
      });

      setDemoResponse(res.data);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });
    } catch (e: any) {
      console.warn(e);
    } finally {
      setIsRunning(false);
      setOrchestratorStep(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-teal-600/10 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-bold mb-3 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Interactive Hackathon Demo Showcase</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          Experience Live Central AI Orchestration
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Run realistic citizen scenarios across student, farmer, shopkeeper, senior citizen, career, and governance domains with 1-click.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scenarios Selector List */}
        <div className="glass-panel p-5 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <PlayCircle className="w-4 h-4 text-blue-600" />
              <span>Select Hackathon Scenario</span>
            </h3>
          </div>

          <div className="space-y-2">
            {SCENARIOS.map((sc) => {
              const Icon = sc.icon;
              const isSelected = activeScenario.id === sc.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => { setActiveScenario(sc); setDemoResponse(null); }}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 shadow-sm'
                      : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-300 shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {sc.title}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      Citizen Persona: {sc.citizen}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Scenario Runner & Orchestration Pipeline */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700/60 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  {activeScenario.title}
                </h3>
                <span className="text-xs text-slate-500">Citizen Persona: {activeScenario.citizen}</span>
              </div>
              <button
                onClick={() => handleRunScenario(activeScenario)}
                disabled={isRunning}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all shrink-0 disabled:opacity-50"
              >
                {isRunning ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Orchestrating...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5 text-amber-300" />
                    <span>Run Scenario (Live)</span>
                  </>
                )}
              </button>
            </div>

            {/* Prompt preview */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                User Input Message:
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 italic">
                "{activeScenario.prompt}"
              </p>
            </div>

            {/* Orchestration Details */}
            <div className="p-3.5 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/60 text-xs text-blue-900 dark:text-blue-300 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-blue-600" />
                <span>Orchestrator Routing Target:</span>
                <span className="font-semibold text-blue-700 dark:text-blue-200 underline">
                  {activeScenario.expectedAgent}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                {activeScenario.details}
              </p>
            </div>

            {/* Live Progress Visualizer */}
            {orchestratorStep && (
              <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-xs font-semibold text-purple-700 dark:text-purple-300 flex items-center gap-2 animate-pulse">
                <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                <span>{orchestratorStep}</span>
              </div>
            )}

            {/* Response Display */}
            {demoResponse && (
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-4 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700/60 pb-2">
                  <div className="flex items-center gap-2 font-bold text-xs text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Handled by: {demoResponse.agent_name}</span>
                    {demoResponse.routed_by_orchestrator && (
                      <span className="text-[10px] text-slate-400 font-normal">
                        (Central Orchestrator Auto-Routing Confirmed)
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => navigate(`/chat/${demoResponse.conversation_id}`)}
                    className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <span>Open in Universal Chat</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {demoResponse.content}
                </div>

                {demoResponse.citations && demoResponse.citations.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-700/60">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Citations:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {demoResponse.citations.map((c: any, i: number) => (
                        <div key={i} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px]">
                          <div className="font-semibold text-blue-600">{c.title}</div>
                          <div className="text-slate-500 text-[10px]">{c.source}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

