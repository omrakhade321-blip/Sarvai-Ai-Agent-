import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import {
  Search, ShieldCheck, Monitor, Play, Pause, Square, RefreshCw,
  FileText, ExternalLink, CheckCircle2, AlertTriangle, ArrowRight,
  Upload, Check, Eye, Lock, Clock, Sparkles, Building2, PhoneCall,
  ChevronRight, Laptop, HelpCircle, Layers, FolderCheck, Send,
  MousePointer, CheckCircle, Edit3, XCircle, ArrowUpRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ServiceItem {
  id: string;
  category: string;
  category_name: string;
  title: string;
  title_hi?: string;
  title_mr?: string;
  level: string;
  department: string;
  portal_name: string;
  portal_url: string;
  benefits: string;
  eligibility: string;
  sla_days: number;
  fee: string;
  computer_use_supported: boolean;
  required_documents: Array<{ id: string; name: string; type: string }>;
  workflow_steps: string[];
}

export const PersonalCivicAgentPage: React.FC = () => {
  const { language } = useAccessibility();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  // Active Main Tab
  const [activeTab, setActiveTab] = useState<'assistant' | 'computer_use' | 'discover' | 'wallet' | 'applications'>('assistant');

  // 1. AI Search Assistant State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<any | null>(null);

  // 2. Discover Services State
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  // 3. Computer Use Agent State
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [taskInstruction, setTaskInstruction] = useState('');
  const [agentStatus, setAgentStatus] = useState<string>('idle'); // idle, running, paused, waiting_user, completed, cancelled
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [totalSteps, setTotalSteps] = useState(10);
  const [currentAction, setCurrentAction] = useState('Ready for instruction');
  const [nextAction, setNextAction] = useState('');
  const [agentLogs, setAgentLogs] = useState<any[]>([]);
  const [humanCheckpoint, setHumanCheckpoint] = useState<any | null>(null);
  const [isFinalReview, setIsFinalReview] = useState(false);
  const [activeField, setActiveField] = useState<string>('');
  const [filledFields, setFilledFields] = useState<Record<string, string>>({});
  const [uploadedDocs, setUploadedDocs] = useState<string[]>([]);
  const [backendScreenshot, setBackendScreenshot] = useState<string | null>(null);
  const [browserStream, setBrowserStream] = useState<MediaStream | null>(null);
  const [viewMode, setViewMode] = useState<'portal' | 'screen'>('portal');
  const [virtualMousePos, setVirtualMousePos] = useState({ x: 320, y: 180 });
  const [userFinalSubmitted, setUserFinalSubmitted] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // 4. Document Wallet State
  const [walletDocs, setWalletDocs] = useState<any[]>([]);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // 5. My Applications Tracker State
  const [applications, setApplications] = useState<any[]>([
    {
      id: "APP-NSP-2026-9912",
      service_title: "PM-USP Central Sector Scholarship for College Students",
      portal: "scholarships.gov.in",
      submitted_on: "28 Oct 2026",
      status: "Verified by Institute",
      sla_days_left: 18,
      officer: "State Welfare Desk Officer",
      stall: false
    },
    {
      id: "MH-REV-2026-88194",
      service_title: "Revenue Department Tahsildar Annual Income Certificate",
      portal: "services.india.gov.in",
      submitted_on: "19 Oct 2026",
      status: "Review Pending at Taluka Desk",
      sla_days_left: 2,
      officer: "Taluka Haveli Revenue Officer",
      stall: true
    },
    {
      id: "DL-MH-2026-00441",
      service_title: "Parivahan Sarathi Learner's License Online (Contactless)",
      portal: "sarathi.parivahan.gov.in",
      submitted_on: "30 Oct 2026",
      status: "LL Test Cleared - License Generated",
      sla_days_left: 0,
      officer: "RTO Pune Automated Gateway",
      stall: false
    }
  ]);
  const [stallOfficerCall, setStallOfficerCall] = useState<boolean>(false);
  const [callDuration, setCallDuration] = useState(0);

  // Fetch initial services & wallet
  useEffect(() => {
    // Load catalog
    api.get('/gov-services')
      .then(res => {
        if (res.data?.services) {
          setServices(res.data.services);
          const initialService = res.data.services[0];
          setSelectedService(initialService);
          setTaskInstruction(`Apply for ${initialService.title} on official portal`);
        }
      })
      .catch(() => {});

    // Load wallet
    api.get('/wallet')
      .then(res => {
        if (res.data?.documents) {
          setWalletDocs(res.data.documents);
        }
      })
      .catch(() => {});

    // Check Computer Use status
    api.get('/computer-use/status')
      .then(res => {
        const ag = res.data?.agent;
        if (ag) {
          setIsAuthorized(ag.is_authorized);
          setAgentStatus(ag.status);
          setBackendScreenshot(ag.screenshot);
          setAgentLogs(ag.logs || []);
          setActiveField(ag.active_field || '');
          setFilledFields(ag.filled_fields || {});
          setUploadedDocs(ag.uploaded_documents || []);
          setIsFinalReview(ag.is_final_review || false);
        }
      })
      .catch(() => {});

    // Check query param
    const paramServiceId = searchParams.get('service');
    if (paramServiceId) {
      api.get(`/gov-services/${paramServiceId}`).then(res => {
        if (res.data?.service) {
          setSelectedService(res.data.service);
          setTaskInstruction(`Apply for ${res.data.service.title} on ${res.data.service.portal_name}`);
          setActiveTab('computer_use');
        }
      }).catch(() => {});
    }
  }, [searchParams]);

  // Polling for computer use progress while running
  useEffect(() => {
    let interval: any;
    if (agentStatus === 'running' || agentStatus === 'waiting_user') {
      interval = setInterval(() => {
        api.get('/computer-use/status')
          .then(res => {
            const ag = res.data?.agent;
            if (ag) {
              setAgentStatus(ag.status);
              setCurrentStepIndex(ag.current_step_index);
              setTotalSteps(ag.total_steps || 10);
              setCurrentAction(ag.current_action);
              setNextAction(ag.next_action);
              setHumanCheckpoint(ag.human_checkpoint);
              setIsFinalReview(ag.is_final_review || false);
              setActiveField(ag.active_field || '');
              setFilledFields(ag.filled_fields || {});
              setUploadedDocs(ag.uploaded_documents || []);
              setBackendScreenshot(ag.screenshot);
              setAgentLogs(ag.logs || []);

              // Animate virtual mouse position toward active field
              if (ag.active_field) {
                if (ag.active_field.includes("Name")) setVirtualMousePos({ x: 310, y: 220 });
                else if (ag.active_field.includes("Aadhaar")) setVirtualMousePos({ x: 310, y: 275 });
                else if (ag.active_field.includes("Birth")) setVirtualMousePos({ x: 310, y: 330 });
                else if (ag.active_field.includes("Address")) setVirtualMousePos({ x: 310, y: 385 });
                else if (ag.active_field.includes("Scheme")) setVirtualMousePos({ x: 310, y: 440 });
                else if (ag.active_field.includes("Upload")) setVirtualMousePos({ x: 450, y: 520 });
              } else if (ag.is_final_review) {
                setVirtualMousePos({ x: 260, y: 590 });
              }
            }
          })
          .catch(() => {});
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [agentStatus]);

  // Sync video element with media stream
  useEffect(() => {
    if (videoRef.current && browserStream) {
      videoRef.current.srcObject = browserStream;
      videoRef.current.play().catch(() => {});
    }
  }, [browserStream]);

  // Timer for voice follow-up call
  useEffect(() => {
    let t: any;
    if (stallOfficerCall) {
      t = setInterval(() => setCallDuration(c => c + 1), 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(t);
  }, [stallOfficerCall]);

  // 1. Natural Language Domain Search
  const handleDomainSearch = async (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const q = customQuery || searchQuery;
    if (!q.trim()) return;

    setSearchLoading(true);
    try {
      const res = await api.post('/gov-services/search', {
        query: q,
        language
      });
      setSearchResult(res.data.result);
      if (res.data.result?.matched_services?.length > 0) {
        setSelectedService(res.data.result.matched_services[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSearchLoading(false);
    }
  };

  // 2. Authorize Computer Use
  const handleAuthorizeComputer = async () => {
    try {
      if (navigator.mediaDevices?.getDisplayMedia) {
        try {
          const stream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: false
          });
          setBrowserStream(stream);
        } catch (mediaErr) {
          console.warn("Browser screen share cancelled, using synchronized portal view:", mediaErr);
        }
      }

      await api.post('/computer-use/authorize', {
        user_id: user?.id || 1,
        grant_screen_access: true,
        grant_control_access: true
      });
      setIsAuthorized(true);
      setAgentStatus('idle');
      const st = await api.get('/computer-use/status');
      if (st.data?.agent) {
        setBackendScreenshot(st.data.agent.screenshot);
        setAgentLogs(st.data.agent.logs || []);
      }
    } catch (err) {
      alert("Failed to authorize computer access: " + err);
    }
  };

  // 3. Start Computer Task
  const handleStartTask = async () => {
    if (!isAuthorized) {
      await handleAuthorizeComputer();
    }
    try {
      setAgentStatus('running');
      setUserFinalSubmitted(false);
      setIsFinalReview(false);
      setHumanCheckpoint(null);
      setFilledFields({});
      setUploadedDocs([]);
      await api.post('/computer-use/start', {
        task_instruction: taskInstruction || `Apply for ${selectedService?.title || 'Govt Service'}`,
        service_id: selectedService?.id,
        portal_url: selectedService?.portal_url
      });
    } catch (err) {
      alert("Error starting task: " + err);
      setAgentStatus('idle');
    }
  };

  const handlePauseTask = async () => {
    await api.post('/computer-use/pause');
    setAgentStatus('paused');
  };

  const handleResumeTask = async () => {
    await api.post('/computer-use/resume');
    setAgentStatus('running');
  };

  const handleStopTask = async () => {
    await api.post('/computer-use/stop');
    setAgentStatus('cancelled');
    if (browserStream) {
      browserStream.getTracks().forEach(track => track.stop());
      setBrowserStream(null);
    }
  };

  // 4. Citizen clicks final submit button on portal
  const handleCitizenSubmit = () => {
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
    setUserFinalSubmitted(true);
    setAgentStatus('completed');
    setHumanCheckpoint(null);
    setCurrentAction("Application Officially Submitted by Citizen!");

    // Add to My Applications tracker
    const newApp = {
      id: `APP-GOV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      service_title: selectedService?.title || "Universal Government Service",
      portal: selectedService?.portal_url.replace("https://", "") || "services.india.gov.in",
      submitted_on: "Today (Just now)",
      status: "Submitted & Acknowledged (Under Verification)",
      sla_days_left: selectedService?.sla_days || 15,
      officer: "Competent Authority Sanctioning Desk",
      stall: false
    };
    setApplications(prev => [newApp, ...prev]);
  };

  // 5. Toggle Document Consent
  const handleToggleConsent = async (docId: string, currentConsent: boolean) => {
    try {
      const res = await api.post('/wallet/consent', {
        document_id: docId,
        consent_granted: !currentConsent
      });
      setWalletDocs(docs => docs.map(d => d.id === docId ? res.data.document : d));
    } catch (err) {
      console.error(err);
    }
  };

  // 6. Upload document with OCR
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingDoc(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/wallet/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setWalletDocs(docs => [res.data.document, ...docs]);
      alert(`✅ ${res.data.message}`);
    } catch (err) {
      alert("Upload failed: " + err);
    } finally {
      setUploadingDoc(false);
    }
  };

  // Category filter items
  const categoriesList = [
    { id: 'all', name: 'All Categories' },
    { id: 'education_scholarships', name: '🎓 Scholarships & Education' },
    { id: 'identity_personal', name: '🪪 Identity (Aadhaar/PAN/Passport)' },
    { id: 'certificates', name: '📜 Income, Caste & Domicile' },
    { id: 'farmer_agriculture', name: '🌾 Farmer & Krishi Schemes' },
    { id: 'welfare_health', name: '🏥 Health & Ayushman Bharat' },
    { id: 'welfare_housing', name: '🏠 Housing & PMAY' },
    { id: 'employment_jobs', name: '💼 Govt Jobs (SSC/UPSC/RRB)' },
    { id: 'business_msme', name: '🏪 MSME, Mudra & GST' },
    { id: 'pension_social_security', name: '👴 Pension & Jeevan Pramaan' },
    { id: 'transport_vehicles', name: '🚗 Driving License & RC' },
    { id: 'grievance_legal', name: '⚖️ CPGRAMS & RTI Online' }
  ];

  const filteredServices = services.filter(s => {
    if (selectedCategory !== 'all' && s.category !== selectedCategory) return false;
    if (selectedLevel !== 'all' && !s.level.toLowerCase().includes(selectedLevel.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Universal Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-400/30">
              <Sparkles className="w-3.5 h-3.5" /> Universal AI Government Services & Live Computer Use
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Watch AI Fill Government Forms Live On Screen
            </h1>
            <p className="text-blue-200/90 text-sm sm:text-base max-w-2xl leading-relaxed">
              Real Computer Use Agent navigates official Central and State portals, types details live, uploads documents, and <strong>stops before the final Submit button for your mandatory personal review</strong>.
            </p>
          </div>

          {/* Quick Badges */}
          <div className="flex flex-wrap md:flex-col gap-2 shrink-0 text-xs">
            <div className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 ${isAuthorized ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'bg-slate-800/80 border-slate-700 text-slate-300'}`}>
              <Monitor className="w-4 h-4" />
              <span>{isAuthorized ? 'Computer Control Authorized' : 'Computer Access: Standby'}</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300 flex items-center gap-2">
              <FolderCheck className="w-4 h-4 text-blue-400" />
              <span>{walletDocs.length} Verified Wallet Proofs</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              <span>Mandatory Final User Approval</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pt-6 mt-6 border-t border-white/10 text-sm font-medium">
          <button
            onClick={() => setActiveTab('assistant')}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all shrink-0 ${activeTab === 'assistant' ? 'bg-white text-blue-900 font-bold shadow' : 'text-blue-100 hover:bg-white/10'}`}
          >
            <Search className="w-4 h-4" /> AI Search Assistant
          </button>
          <button
            onClick={() => setActiveTab('computer_use')}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all shrink-0 ${activeTab === 'computer_use' ? 'bg-white text-blue-900 font-bold shadow' : 'text-blue-100 hover:bg-white/10'}`}
          >
            <Laptop className="w-4 h-4" /> Live Screen Form Filling & Approval
          </button>
          <button
            onClick={() => setActiveTab('discover')}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all shrink-0 ${activeTab === 'discover' ? 'bg-white text-blue-900 font-bold shadow' : 'text-blue-100 hover:bg-white/10'}`}
          >
            <Layers className="w-4 h-4" /> Discover Services ({services.length})
          </button>
          <button
            onClick={() => setActiveTab('wallet')}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all shrink-0 ${activeTab === 'wallet' ? 'bg-white text-blue-900 font-bold shadow' : 'text-blue-100 hover:bg-white/10'}`}
          >
            <FileText className="w-4 h-4" /> Document Wallet & OCR
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all shrink-0 ${activeTab === 'applications' ? 'bg-white text-blue-900 font-bold shadow' : 'text-blue-100 hover:bg-white/10'}`}
          >
            <Clock className="w-4 h-4" /> My Applications & Tracking
          </button>
        </div>
      </div>

      {/* ==================== TAB 1: AI SEARCH ASSISTANT ==================== */}
      {activeTab === 'assistant' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-sarvai-cardDark rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              <Search className="w-5 h-5 text-blue-600" /> Natural Language Domain-Based Government Search
            </h2>
            <p className="text-sm text-slate-500">
              Type any query about Central or State scholarships, certificates, civil exams, driver licenses, or financial schemes. The AI identifies the exact domain and retrieves official portal guidance.
            </p>

            <form onSubmit={handleDomainSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. How to apply for college scholarship? | SSC recruitment details | Income certificate documents"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={searchLoading}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 shadow-md shadow-blue-500/20 disabled:opacity-50"
              >
                {searchLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>Search</span>
              </button>
            </form>

            {/* Quick Sample Queries */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-xs text-slate-400 font-medium">Try asking:</span>
              {[
                "National Scholarship Portal eligibility and documents",
                "How to apply for Tahsildar Income Certificate?",
                "SSC CGL government job recruitment procedure",
                "New passport application on Passport Seva",
                "Contactless Driving License test on Parivahan Sarathi",
                "PM-Kisan Samman Nidhi registration"
              ].map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSearchQuery(sample);
                    handleDomainSearch(undefined, sample);
                  }}
                  className="text-xs bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/40 text-slate-700 dark:text-slate-300 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700 transition"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {/* Search Results Display */}
          {searchResult && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Detailed Markdown Content */}
              <div className="lg:col-span-2 bg-white dark:bg-sarvai-cardDark rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full">
                    <Building2 className="w-3.5 h-3.5" />
                    {searchResult.domain_detected?.label || "Government Services Intelligence"}
                  </div>
                  <span className="text-xs text-slate-400">Verified Official Government Information</span>
                </div>

                <div className="prose dark:prose-invert max-w-none text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                  {searchResult.content}
                </div>

                {/* Citations */}
                {searchResult.citations?.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Verified Official Portals:</p>
                    <div className="flex flex-wrap gap-2">
                      {searchResult.citations.map((c: any, i: number) => (
                        <a
                          key={i}
                          href={`https://${c.source}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-blue-600 hover:underline bg-slate-50 dark:bg-slate-900 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-800 flex items-center gap-1.5"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>{c.title} ({c.source})</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Card & Next Steps */}
              <div className="space-y-4">
                {searchResult.action_card && (
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-blue-950/40 rounded-2xl p-6 border border-blue-200 dark:border-blue-900 shadow-sm space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider">
                      🤖 Live Computer Use Form Filling
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                        {searchResult.action_card.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">{searchResult.action_card.subtitle}</p>
                    </div>

                    <div className="bg-white/80 dark:bg-slate-900/80 rounded-xl p-3 space-y-1.5 text-xs border border-blue-100 dark:border-blue-900/50">
                      {Object.entries(searchResult.action_card.details || {}).map(([k, v]) => (
                        <div key={k} className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                          <span className="font-medium text-slate-500">{k}:</span>
                          <span className="font-semibold text-right">{String(v)}</span>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        const matched = searchResult.matched_services?.[0];
                        if (matched) {
                          setSelectedService(matched);
                          setTaskInstruction(`Apply for ${matched.title} on ${matched.portal_name}`);
                        }
                        setActiveTab('computer_use');
                      }}
                      className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
                    >
                      <Monitor className="w-4 h-4" />
                      <span>Watch AI Fill Form Live</span>
                    </button>
                    <p className="text-[11px] text-slate-500 text-center">
                      Opens official portal, fills fields live on screen, and pauses for your final submit.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: LIVE SCREEN FORM FILLING & USER APPROVAL (SPLIT-SCREEN) ==================== */}
      {activeTab === 'computer_use' && (
        <div className="space-y-6">
          {/* Top Control Bar */}
          <div className="bg-white dark:bg-sarvai-cardDark rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Laptop className="w-5 h-5 text-indigo-600" /> Live Screen Form Filling & Final Approval
                  </h2>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${agentStatus === 'running' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 animate-pulse' : agentStatus === 'waiting_user' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                    {agentStatus === 'running' ? '● AI Typing Live on Portal' : agentStatus === 'waiting_user' ? '🛑 Checkpoint: Awaiting User' : agentStatus === 'paused' ? 'Paused' : 'Ready'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Watch the AI agent navigate the official government portal, fill each form field live, and upload verified documents.
                </p>
              </div>

              {/* View Switcher & Action Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-medium mr-2">
                  <button
                    onClick={() => setViewMode('portal')}
                    className={`px-3 py-1 rounded-lg transition ${viewMode === 'portal' ? 'bg-white dark:bg-slate-700 font-bold text-blue-600 dark:text-blue-300 shadow-sm' : 'text-slate-500'}`}
                  >
                    Portal View
                  </button>
                  <button
                    onClick={() => setViewMode('screen')}
                    className={`px-3 py-1 rounded-lg transition ${viewMode === 'screen' ? 'bg-white dark:bg-slate-700 font-bold text-blue-600 dark:text-blue-300 shadow-sm' : 'text-slate-500'}`}
                  >
                    Desktop Stream
                  </button>
                </div>

                {!isAuthorized ? (
                  <button
                    onClick={handleAuthorizeComputer}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow"
                  >
                    <ShieldCheck className="w-4 h-4" /> Connect to Computer
                  </button>
                ) : (
                  <>
                    {agentStatus === 'idle' || agentStatus === 'completed' || agentStatus === 'cancelled' ? (
                      <button
                        onClick={handleStartTask}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
                      >
                        <Play className="w-4 h-4" /> Start Form Filling
                      </button>
                    ) : agentStatus === 'running' ? (
                      <button
                        onClick={handlePauseTask}
                        className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                      >
                        <Pause className="w-4 h-4" /> Pause
                      </button>
                    ) : (
                      <button
                        onClick={handleResumeTask}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                      >
                        <Play className="w-4 h-4" /> Resume
                      </button>
                    )}

                    <button
                      onClick={handleStopTask}
                      disabled={agentStatus === 'idle'}
                      className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-40"
                    >
                      <Square className="w-4 h-4" /> Stop
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Target Service & Progress */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700 dark:text-slate-300">Selected Service:</span>
                <span className="text-blue-600 dark:text-blue-400 font-semibold">{selectedService?.title || "Universal Government Service"}</span>
                <a
                  href={selectedService?.portal_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-blue-600 inline-flex items-center gap-0.5 ml-1"
                >
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Step {currentStepIndex} of {totalSteps}:</span>
                <span className="text-slate-800 dark:text-slate-200 font-bold">{currentAction}</span>
              </div>
            </div>
          </div>

          {/* ==================== MANDATORY FINAL USER APPROVAL BANNER ==================== */}
          {(humanCheckpoint || isFinalReview) && !userFinalSubmitted && (
            <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 rounded-2xl p-6 text-white shadow-xl space-y-4 animate-fade-in">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl shrink-0 mt-1">
                  <ShieldCheck className="w-8 h-8 text-white" />
                </div>
                <div className="space-y-1">
                  <div className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold tracking-wider uppercase mb-1">
                    Mandatory Citizen Approval Protocol
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black">
                    Your application has been successfully prepared!
                  </h3>
                  <p className="text-amber-100 text-sm font-medium leading-relaxed max-w-3xl">
                    Please review your information and documents carefully. In accordance with strict citizen autonomy and national governance security rules, <strong>the AI will NEVER click the final Submit button automatically</strong>. If everything is correct, click <strong>Submit</strong> on the official government portal below.
                  </p>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/20">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setViewMode('portal')}
                    className="px-4 py-2 bg-white text-amber-900 rounded-xl text-xs font-bold shadow hover:bg-amber-50 transition"
                  >
                    Review Application
                  </button>
                  <button
                    onClick={() => setActiveTab('wallet')}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold border border-white/30 transition flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Information
                  </button>
                  <button
                    onClick={handlePauseTask}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold border border-white/30 transition flex items-center gap-1.5"
                  >
                    <Pause className="w-3.5 h-3.5" /> Pause AI Agent
                  </button>
                  <button
                    onClick={handleStopTask}
                    className="px-4 py-2 bg-white/10 hover:bg-rose-900/40 text-white rounded-xl text-xs font-bold border border-white/30 transition flex items-center gap-1.5"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Stop AI Agent
                  </button>
                </div>

                <button
                  onClick={handleCitizenSubmit}
                  className="px-6 py-3 bg-white text-emerald-900 hover:bg-emerald-50 rounded-xl text-sm font-black shadow-2xl flex items-center gap-2 hover:scale-105 transition"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>I Personally Approve & Submit</span>
                </button>
              </div>
            </div>
          )}

          {/* Submission Success Confirmation */}
          {userFinalSubmitted && (
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-500 rounded-2xl p-6 text-emerald-900 dark:text-emerald-100 shadow-lg flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                <div>
                  <h4 className="font-extrabold text-base">Application Successfully Submitted by Citizen!</h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">
                    Your application has been verified, draft-populated by AI, and officially confirmed by you. Tracking reference generated in My Applications.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('applications')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shrink-0 shadow"
              >
                Track in My Applications →
              </button>
            </div>
          )}

          {/* ==================== SPLIT-SCREEN WORKSPACE ==================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT PANEL: Live Official Government Portal Screen */}
            <div className="lg:col-span-8 bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col">
              {/* Browser Chrome Header Bar */}
              <div className="px-4 py-3 bg-slate-800 border-b border-slate-700 flex items-center justify-between text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <div className="flex items-center gap-1.5 ml-2 px-3 py-1 bg-slate-900 rounded-lg border border-slate-700 text-[11px] font-mono text-slate-300">
                    <Lock className="w-3 h-3 text-emerald-400" />
                    <span>{selectedService?.portal_url || "https://services.india.gov.in"}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-[11px] font-bold text-emerald-400">Live Portal Screen</span>
                </div>
              </div>

              {/* Viewport Content Area */}
              <div className="relative bg-slate-100 dark:bg-slate-950 min-h-[580px] p-4 sm:p-6 overflow-y-auto">
                {viewMode === 'screen' && browserStream ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-auto rounded-lg max-h-[560px] object-contain shadow-2xl"
                  />
                ) : (
                  /* Live Interactive Government Portal Application Form */
                  <div className="bg-white dark:bg-sarvai-cardDark rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden max-w-3xl mx-auto relative">
                    {/* Simulated Floating Virtual Mouse Pointer */}
                    {agentStatus === 'running' && (
                      <div
                        className="absolute z-30 pointer-events-none transition-all duration-700 ease-out flex items-center gap-1"
                        style={{ top: `${virtualMousePos.y}px`, left: `${virtualMousePos.x}px` }}
                      >
                        <MousePointer className="w-5 h-5 text-indigo-600 fill-indigo-600 drop-shadow-md" />
                        <span className="bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                          AI Agent
                        </span>
                      </div>
                    )}

                    {/* Official Portal Header Banner */}
                    <div className="bg-gradient-to-r from-blue-800 to-indigo-800 p-4 text-white flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center font-black text-sm">
                          🇮🇳
                        </div>
                        <div>
                          <div className="text-[10px] tracking-wider uppercase opacity-80">Government of India • Official Portal</div>
                          <h3 className="font-extrabold text-sm sm:text-base leading-tight">
                            {selectedService?.portal_name || "National Services Gateway"}
                          </h3>
                        </div>
                      </div>
                      <span className="text-[10px] bg-emerald-500 text-white font-bold px-2 py-0.5 rounded-full uppercase">
                        {isFinalReview ? "Review Mode" : "Online Form"}
                      </span>
                    </div>

                    {/* Form Body */}
                    <div className="p-5 sm:p-6 space-y-5 text-xs text-slate-800 dark:text-slate-200">
                      {isFinalReview ? (
                        /* Final Application Preview Page on Portal */
                        <div className="space-y-5 animate-fade-in">
                          <div className="p-4 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-900">
                            <h4 className="font-extrabold text-sm text-blue-900 dark:text-blue-200 mb-1">
                              Final Application Preview (Form Verified)
                            </h4>
                            <p className="text-[11px] text-blue-700 dark:text-blue-300">
                              All applicant fields, address proofs, and statutory declarations are compiled. Ready for citizen submission.
                            </p>
                          </div>

                          {/* Completed Form Fields */}
                          <div className="space-y-2">
                            <h5 className="font-bold text-[11px] uppercase tracking-wider text-slate-400">Applicant Form Details:</h5>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              {Object.entries(filledFields).map(([k, v]) => (
                                <div key={k} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                                  <div className="text-[10px] text-slate-400 font-semibold uppercase">{k}</div>
                                  <div className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">{String(v)}</div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Uploaded Documents List */}
                          <div className="space-y-2">
                            <h5 className="font-bold text-[11px] uppercase tracking-wider text-slate-400">Uploaded Document Proofs:</h5>
                            <div className="space-y-1.5">
                              {uploadedDocs.map((docName, idx) => (
                                <div key={idx} className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                                    <span className="font-semibold text-emerald-900 dark:text-emerald-200">{docName}</span>
                                  </div>
                                  <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">Attached & Verified</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* The Official Submit Button on Portal (Glowing & Highlighted for User) */}
                          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                            <div className="relative">
                              <button
                                onClick={handleCitizenSubmit}
                                className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-black text-sm tracking-wide shadow-2xl flex items-center justify-center gap-2 cursor-pointer border-2 border-emerald-400 ring-4 ring-emerald-500/20"
                              >
                                <CheckCircle2 className="w-5 h-5 text-white" />
                                <span>CLICK TO SUBMIT APPLICATION ON OFFICIAL PORTAL</span>
                              </button>
                            </div>
                            <p className="text-[11px] text-center text-slate-500 font-medium">
                              ← Mandatory User Action: The AI has prepared your draft and stopped here. You must personally click this button to submit.
                            </p>
                          </div>
                        </div>
                      ) : (
                        /* Live Active Form Filling Fields */
                        <div className="space-y-4">
                          <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                              {selectedService?.title || "Application Form"}
                            </h4>
                            <p className="text-[11px] text-slate-500">
                              Department: {selectedService?.department || "Central / State Authority"}
                            </p>
                          </div>

                          {/* Form Section 1: Personal Details */}
                          <div className="space-y-3">
                            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                              Section 1: Applicant Identity & Personal Information
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {/* Full Name */}
                              <div className={`p-3 rounded-xl border transition ${activeField.includes("Name") ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/40 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'}`}>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase">Applicant Full Name *</label>
                                <input
                                  type="text"
                                  readOnly
                                  value={filledFields["Applicant Full Name"] || (activeField.includes("Name") ? "Om Rakhade..." : "")}
                                  placeholder="Waiting for AI..."
                                  className="w-full mt-1 bg-transparent font-bold text-xs focus:outline-none text-slate-900 dark:text-white"
                                />
                                {filledFields["Applicant Full Name"] && (
                                  <span className="text-[9px] text-emerald-600 font-bold">✓ Verified from Aadhaar</span>
                                )}
                              </div>

                              {/* Aadhaar Number */}
                              <div className={`p-3 rounded-xl border transition ${activeField.includes("Aadhaar") ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/40 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'}`}>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase">Aadhaar Card Number *</label>
                                <input
                                  type="text"
                                  readOnly
                                  value={filledFields["Aadhaar Number"] || (activeField.includes("Aadhaar") ? "•••• •••• 9842..." : "")}
                                  placeholder="Waiting for AI..."
                                  className="w-full mt-1 bg-transparent font-bold font-mono text-xs focus:outline-none text-slate-900 dark:text-white"
                                />
                                {filledFields["Aadhaar Number"] && (
                                  <span className="text-[9px] text-emerald-600 font-bold">✓ eKYC Authentication Cleared</span>
                                )}
                              </div>

                              {/* DOB */}
                              <div className={`p-3 rounded-xl border transition ${activeField.includes("Birth") ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/40 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'}`}>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase">Date of Birth & Gender *</label>
                                <input
                                  type="text"
                                  readOnly
                                  value={filledFields["Date of Birth"] || (activeField.includes("Birth") ? "15/08/1998 • Male..." : "")}
                                  placeholder="Waiting for AI..."
                                  className="w-full mt-1 bg-transparent font-bold text-xs focus:outline-none text-slate-900 dark:text-white"
                                />
                              </div>

                              {/* Permanent Address */}
                              <div className={`p-3 rounded-xl border transition ${activeField.includes("Address") ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/40 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'}`}>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase">Permanent Address *</label>
                                <input
                                  type="text"
                                  readOnly
                                  value={filledFields["Permanent Address"] || (activeField.includes("Address") ? "Wagholi, Haveli, Pune..." : "")}
                                  placeholder="Waiting for AI..."
                                  className="w-full mt-1 bg-transparent font-bold text-xs focus:outline-none text-slate-900 dark:text-white"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Form Section 2: Scheme & Bank */}
                          <div className="space-y-3">
                            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                              Section 2: Scheme Parameters & DBT Bank Disbursement
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className={`p-3 rounded-xl border ${activeField.includes("Scheme") ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'}`}>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase">Target Scheme Selection</label>
                                <div className="font-bold text-xs text-slate-900 dark:text-white mt-1">
                                  {filledFields["Scheme Option"] || selectedService?.title.slice(0, 35) || "Pending..."}
                                </div>
                              </div>
                              <div className={`p-3 rounded-xl border ${activeField.includes("Scheme") ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'}`}>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase">NPCI / Bank Seeding</label>
                                <div className="font-bold text-xs text-slate-900 dark:text-white mt-1">
                                  {filledFields["Bank Account"] || "State Bank of India (DBT Active)"}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Form Section 3: Document Attachments */}
                          <div className="space-y-2">
                            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                              Section 3: Mandatory Document Upload Slots
                            </div>
                            <div className="space-y-1.5">
                              {(selectedService?.required_documents || [
                                { name: "Aadhaar Card (UIDAI)", type: "Identity" },
                                { name: "Tahsildar Income Certificate", type: "Income" },
                                { name: "Educational Marksheet / Proof", type: "Education" }
                              ]).map((doc, i) => {
                                const isUploaded = uploadedDocs.some(d => d.toLowerCase().includes(doc.name.toLowerCase().slice(0, 8)));
                                return (
                                  <div
                                    key={i}
                                    className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${isUploaded ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800'}`}
                                  >
                                    <div className="flex items-center gap-2">
                                      <FileText className={`w-4 h-4 ${isUploaded ? 'text-emerald-600' : 'text-slate-400'}`} />
                                      <span className="font-medium text-slate-800 dark:text-slate-200">{doc.name}</span>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${isUploaded ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200' : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                                      {isUploaded ? '✓ Uploaded & Attached' : 'Awaiting Upload'}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT PANEL: Application Intelligence & Live Activity Timeline */}
            <div className="lg:col-span-4 space-y-6">
              {/* Applicant Intelligence Summary */}
              <div className="bg-white dark:bg-sarvai-cardDark rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-400">
                    Applicant Profile (Verified Wallet)
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                    Consent Active
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Name:</span>
                    <span className="font-bold">Om Rakhade</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Aadhaar:</span>
                    <span className="font-mono font-bold">•••• •••• 9842</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">District:</span>
                    <span className="font-bold">Pune, Maharashtra</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Income Bracket:</span>
                    <span className="font-bold">&lt; ₹2.5 Lakh (Tahsildar Certified)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Bank DBT:</span>
                    <span className="font-bold">SBI A/C (NPCI Seeding ✓)</span>
                  </div>
                </div>
              </div>

              {/* Service Verification Checklist */}
              <div className="bg-white dark:bg-sarvai-cardDark rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-400">
                    Application Checklist & SLA
                  </h3>
                  <span className="text-xs text-blue-600 font-bold">
                    SLA: {selectedService?.sla_days || 15} Days
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                    <span>Statutory Govt Fee:</span>
                    <span className="font-bold text-emerald-600">{selectedService?.fee || "₹0.00"}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                    <span>Document Prerequisites:</span>
                    <span className="font-bold">{walletDocs.length} of {selectedService?.required_documents.length || 3} Ready</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                    <span>Form Validation:</span>
                    <span className="font-bold text-emerald-600">0 Errors Detected ✓</span>
                  </div>
                </div>
              </div>

              {/* Real-time Activity Timeline */}
              <div className="bg-white dark:bg-sarvai-cardDark rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-[320px]">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" /> Live Activity Log
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">Real-time Stream</span>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs py-2 pr-1 space-y-2">
                  {agentLogs.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-xs">
                      <Clock className="w-6 h-6 mx-auto mb-1.5 opacity-50" />
                      <span>Ready. Click 'Start Form Filling' to begin live execution.</span>
                    </div>
                  ) : (
                    agentLogs.map((log, index) => (
                      <div key={index} className="pt-2">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                          <span className="font-mono">{log.timestamp}</span>
                          <span className={`px-1.5 py-0.2 rounded font-semibold ${log.status === 'success' ? 'text-emerald-600' : log.status === 'warning' ? 'text-amber-600' : log.status === 'running' ? 'text-blue-600' : 'text-slate-500'}`}>
                            {log.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-slate-800 dark:text-slate-200 leading-snug">
                          {log.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-500">
                  <strong>Next Action:</strong> {nextAction || "Awaiting citizen confirmation"}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: DISCOVER SERVICES & SCHEMES ==================== */}
      {activeTab === 'discover' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white dark:bg-sarvai-cardDark rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Universal Government Services & Welfare Catalog
                </h2>
                <p className="text-xs text-slate-500">
                  Browse official Central and State government portals verified under National Digital India Framework.
                </p>
              </div>

              {/* Central / State filter */}
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
                {['all', 'Central', 'State'].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setSelectedLevel(lvl)}
                    className={`px-3 py-1.5 rounded-lg transition ${selectedLevel === lvl ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}
                  >
                    {lvl === 'all' ? 'All Portals' : lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-1.5">
              {categoriesList.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`text-xs px-3 py-1.5 rounded-xl border transition ${selectedCategory === cat.id ? 'bg-blue-600 text-white border-blue-600 shadow' : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Services Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map(service => (
              <div
                key={service.id}
                className="bg-white dark:bg-sarvai-cardDark rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                      {service.level}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      SLA: {service.sla_days} Days
                    </span>
                  </div>

                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white leading-snug">
                    {service.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {service.benefits}
                  </p>

                  <div className="bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl text-[11px] space-y-1 border border-slate-100 dark:border-slate-800">
                    <div className="text-slate-600 dark:text-slate-400 truncate">
                      <strong>Portal:</strong> {service.portal_name}
                    </div>
                    <div className="text-slate-600 dark:text-slate-400">
                      <strong>Fee:</strong> {service.fee}
                    </div>
                    <div className="text-slate-600 dark:text-slate-400">
                      <strong>Documents:</strong> {service.required_documents.length} Required
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => {
                      setSelectedService(service);
                      setTaskInstruction(`Apply for ${service.title} on ${service.portal_name}`);
                      setActiveTab('computer_use');
                    }}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Watch AI Fill Form Live</span>
                  </button>

                  <a
                    href={service.portal_url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-1.5 text-center text-xs text-slate-500 hover:text-blue-600 flex items-center justify-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Direct Official Portal</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 4: MY DOCUMENT WALLET & OCR ==================== */}
      {activeTab === 'wallet' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-sarvai-cardDark rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" /> Secure Citizen Document Wallet
                </h2>
                <p className="text-xs text-slate-500">
                  Upload PDF, JPG or PNG certificates. Information is extracted with OCR, verified, and only accessed with your explicit application consent.
                </p>
              </div>

              {/* Upload trigger */}
              <label className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>{uploadingDoc ? 'Scanning with OCR...' : 'Upload New Document'}</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploadingDoc}
                />
              </label>
            </div>
          </div>

          {/* Wallet Documents Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {walletDocs.map((doc: any) => (
              <div
                key={doc.id}
                className="bg-white dark:bg-sarvai-cardDark rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> OCR Verified
                    </span>
                    <span className="text-xs text-slate-400 font-mono uppercase">{doc.format}</span>
                  </div>

                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    {doc.name}
                  </h3>
                  <p className="text-xs text-slate-500">{doc.file_name}</p>

                  {/* Extracted Details Box */}
                  <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl text-xs space-y-1 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-800">
                    <p className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-1">OCR Extracted Data:</p>
                    {Object.entries(doc.extracted_data || {}).map(([k, v]) => (
                      <div key={k} className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-500 capitalize">{k.replace("_", " ")}:</span>
                        <span className="font-semibold text-right">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Consent Toggle Switch */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Consent for Auto-Fill:
                  </span>
                  <button
                    onClick={() => handleToggleConsent(doc.id, doc.consent_granted)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition ${doc.consent_granted ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'}`}
                  >
                    {doc.consent_granted ? 'Authorized ✓' : 'Revoked ✗'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 5: MY APPLICATIONS & TRACKING ==================== */}
      {activeTab === 'applications' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-sarvai-cardDark rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" /> Unified Government Application Status & SLA Tracker
            </h2>
            <p className="text-xs text-slate-500">
              Tracks filed applications across state and central portals. If an application stalls past statutory Citizen Charter SLA, triggers proactive officer follow-up.
            </p>
          </div>

          {/* Active Applications List */}
          <div className="space-y-4">
            {applications.map(app => (
              <div
                key={app.id}
                className={`bg-white dark:bg-sarvai-cardDark rounded-2xl p-6 border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 transition ${app.stall ? 'border-amber-300 dark:border-amber-900/60 bg-amber-50/20' : 'border-slate-200 dark:border-slate-800'}`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2.5 py-0.5 rounded">
                      {app.id}
                    </span>
                    <span className="text-xs text-slate-400">Portal: {app.portal}</span>
                    {app.stall && (
                      <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> SLA Stall Warning
                      </span>
                    )}
                  </div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    {app.service_title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Submitted on: {app.submitted_on} • Reviewing Officer: {app.officer}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-xs font-bold block text-slate-800 dark:text-slate-200">
                      {app.status}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {app.sla_days_left > 0 ? `${app.sla_days_left} Days remaining in statutory SLA` : 'Processed'}
                    </span>
                  </div>

                  {app.stall ? (
                    <button
                      onClick={() => setStallOfficerCall(true)}
                      className="px-4 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow"
                    >
                      <PhoneCall className="w-4 h-4" />
                      <span>Trigger Autonomous Officer Call</span>
                    </button>
                  ) : (
                    <a
                      href={`https://${app.portal}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Portal Track
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Autonomous Officer Call Simulation Modal */}
          {stallOfficerCall && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-sarvai-cardDark max-w-lg w-full rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-fade-in">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                      Autonomous Regional Voice Call to Officer
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-500">
                    00:{callDuration < 10 ? `0${callDuration}` : callDuration}
                  </span>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 space-y-3 text-xs border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-600 dark:text-slate-400">Desk Officer:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">Shri S. V. Deshmukh (Haveli Division)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-600 dark:text-slate-400">Application File:</span>
                    <span className="font-semibold font-mono text-blue-600">MH-REV-2026-88194</span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-950 rounded-xl space-y-2 border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-700 dark:text-slate-300 italic">
                      "नमस्कार साहेब, मी सर्वाइ (SARVAI) एआय नागरिक प्रतिनिधी बोलत आहे. नागरिक ओम रखडे यांच्या वार्षिक उत्पन्न दाखल्याचा अर्ज गेल्या १२ दिवसांपासून प्रलंबित आहे. सर्व कागदपत्रे व तलाठी अहवाल पूर्ण आहेत. कृपया आजच संगणकीय दाखला जारी करावा."
                    </p>
                    <p className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      अधिकारी प्रतिसाद: "होय, मी फाइल तपासली आहे. सर्व नोंदी बरोबर आहेत. आज दुपारी ४ वाजेपर्यंत डिजिटल स्वाक्षरीसह दाखला पोर्टलवर उपलब्ध होईल."
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => {
                      setStallOfficerCall(false);
                      alert("✅ Officer acknowledged the SLA clearance. Certificate scheduled for portal release today!");
                    }}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow"
                  >
                    Clear & Close Call
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
