import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { SpeechHandler } from '../services/speech';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import {
  Send, Mic, MicOff, Volume2, VolumeX, Paperclip, Sparkles,
  Bot, User as UserIcon, ThumbsUp, ThumbsDown, Bookmark, ExternalLink,
  ChevronDown, Plus, Trash2, CheckCircle2, AlertCircle, FileText, RefreshCw,
  ShoppingCart, Calendar, Zap, CheckCircle, ArrowRight, Clock
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ChatMessage {
  id?: number;
  sender: 'user' | 'assistant';
  content: string;
  agent_type: string;
  agent_name?: string;
  routed_by_orchestrator?: boolean;
  citations?: any[];
  follow_ups?: string[];
  memories_detected?: any[];
  action_card?: {
    action_type: string;
    title: string;
    subtitle?: string;
    item_name?: string;
    details?: Record<string, any>;
    button_text?: string;
    status?: 'pending' | 'executing' | 'confirmed';
    confirmation?: string;
    action_id?: string;
  };
}

export const UniversalChatPage: React.FC = () => {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { language, autoRead, setLanguage } = useAccessibility();
  const { user } = useAuth();

  const [conversations, setConversations] = useState<any[]>([]);
  const [currentConvId, setCurrentConvId] = useState<number | null>(
    conversationId ? parseInt(conversationId) : null
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<string>(
    searchParams.get('agent') || 'orchestrator'
  );
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgIdx, setSpeakingMsgIdx] = useState<number | null>(null);

  // Document attachment selection
  const [availableDocs, setAvailableDocs] = useState<any[]>([]);
  const [selectedDocs, setSelectedDocs] = useState<number[]>([]);
  const [showDocPicker, setShowDocPicker] = useState(false);

  // Memory detection banner
  const [pendingMemory, setPendingMemory] = useState<any | null>(null);
  const [memorySaved, setMemorySaved] = useState(false);

  // Feedback modal
  const [feedbackMsgId, setFeedbackMsgId] = useState<number | null>(null);
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Agent Automation Workflows State
  const [showAutomationModal, setShowAutomationModal] = useState(false);
  const [automationTasks, setAutomationTasks] = useState<any[]>([]);
  const [executingTaskId, setExecutingTaskId] = useState<string | null>(null);
  const [automationAlert, setAutomationAlert] = useState<string | null>(null);

  const loadAutomationTasks = async () => {
    try {
      const res = await api.get('/automation/tasks');
      setAutomationTasks(res.data.tasks || []);
    } catch (e) {
      console.warn("Could not load automation tasks:", e);
    }
  };

  const handleTriggerAutomation = async (taskId: string) => {
    setExecutingTaskId(taskId);
    try {
      const res = await api.post(`/automation/tasks/${taskId}/execute`);
      setAutomationAlert(res.data.result?.summary || 'Autonomous task executed successfully!');
      confetti({ particleCount: 60, spread: 50, origin: { y: 0.6 } });
      loadAutomationTasks();
      setTimeout(() => setAutomationAlert(null), 5000);
    } catch (e) {
      console.error(e);
    } finally {
      setExecutingTaskId(null);
    }
  };

  // Autonomous Action Execution State
  const [executingCardIndex, setExecutingCardIndex] = useState<number | null>(null);

  const handleExecuteAction = async (msgIdx: number, card: any) => {
    if (card?.action_type === 'government_service' && card?.service_id) {
      navigate(`/civic-agent?service=${card.service_id}`);
      return;
    }
    setExecutingCardIndex(msgIdx);
    try {
      const res = await api.post('/chat/action/execute', {
        action_type: card.action_type || 'task',
        action_title: card.title || 'Task Execution',
        item_name: card.item_name,
        details: card.details
      });

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      setMessages(prev => {
        const next = [...prev];
        if (next[msgIdx] && next[msgIdx].action_card) {
          next[msgIdx] = {
            ...next[msgIdx],
            action_card: {
              ...next[msgIdx].action_card!,
              status: 'confirmed',
              confirmation: res.data.message,
              action_id: res.data.action_id
            }
          };
        }
        return next;
      });
    } catch (e) {
      console.error('Failed to execute action:', e);
    } finally {
      setExecutingCardIndex(null);
    }
  };

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load conversations list with deduplication so each question displays only once in history
  const loadConversations = async () => {
    try {
      const res = await api.get('/chat/conversations');
      const seenTitles = new Set<string>();
      const uniqueConvs = (res.data || []).filter((c: any) => {
        const key = (c.title || '').trim().toLowerCase();
        if (!key || seenTitles.has(key)) return false;
        seenTitles.add(key);
        return true;
      });
      setConversations(uniqueConvs);
    } catch (e) {
      console.warn("Could not load conversations:", e);
    }
  };

  // Load available documents for attachment
  useEffect(() => {
    api.get('/documents/')
      .then(res => setAvailableDocs(res.data))
      .catch(() => {});
    loadConversations();
  }, []);

  // Load specific conversation history
  useEffect(() => {
    if (conversationId) {
      const id = parseInt(conversationId);
      setCurrentConvId(id);
      api.get(`/chat/conversations/${id}`)
        .then(res => {
          setMessages(res.data.messages || []);
          if (res.data.agent_type) {
            setSelectedAgent(res.data.agent_type);
          }
        })
        .catch(e => console.warn(e));
    } else {
      // Check query param 'q'
      const initialQuery = searchParams.get('q');
      if (initialQuery) {
        handleSendMessage(initialQuery);
      }
    }
  }, [conversationId]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isSending) return;

    setInputMessage('');
    setIsSending(true);

    // Optimistic user message
    const tempUserMsg: ChatMessage = {
      sender: 'user',
      content: text,
      agent_type: selectedAgent
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const payload: any = {
        message: text,
        conversation_id: currentConvId,
        forced_agent: selectedAgent === 'orchestrator' ? null : selectedAgent,
        language: language,
        attachments: selectedDocs.length > 0 ? selectedDocs : null
      };

      const res = await api.post('/chat/message', payload);
      const assistantMsg: ChatMessage = {
        id: res.data.message_id,
        sender: 'assistant',
        content: res.data.content,
        agent_type: res.data.agent_type,
        agent_name: res.data.agent_name,
        routed_by_orchestrator: res.data.routed_by_orchestrator,
        citations: res.data.citations,
        follow_ups: res.data.follow_ups,
        memories_detected: res.data.memories_detected,
        action_card: res.data.action_card
      };

      setMessages(prev => [...prev, assistantMsg]);

      // Update current conversation
      if (!currentConvId && res.data.conversation_id) {
        setCurrentConvId(res.data.conversation_id);
        navigate(`/chat/${res.data.conversation_id}`, { replace: true });
        loadConversations();
      }

      // Check if memory detected
      if (res.data.memories_detected && res.data.memories_detected.length > 0) {
        setPendingMemory(res.data.memories_detected[0]);
        setMemorySaved(false);
      }

      // Auto read aloud if enabled in Accessibility settings
      if (autoRead) {
        SpeechHandler.speak(res.data.content, language);
      }
    } catch (e: any) {
      const errorMsg: ChatMessage = {
        sender: 'assistant',
        content: `Error communicating with AI: ${e.response?.data?.detail || e.message}`,
        agent_type: 'orchestrator'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
      setSelectedDocs([]); // Clear attachments after send
    }
  };

  const handleStartListening = () => {
    if (isListening) {
      SpeechHandler.stopListening();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    SpeechHandler.startListening(
      language,
      (transcript) => {
        setInputMessage(transcript);
      },
      (err) => {
        console.warn("Speech recognition error:", err);
        setIsListening(false);
      },
      () => {
        setIsListening(false);
      }
    );
  };

  const toggleSpeak = (idx: number, text: string) => {
    if (speakingMsgIdx === idx) {
      SpeechHandler.stopSpeaking();
      setSpeakingMsgIdx(null);
    } else {
      setSpeakingMsgIdx(idx);
      SpeechHandler.speak(text, language, () => setSpeakingMsgIdx(null));
    }
  };

  const handleSaveMemory = async () => {
    if (!pendingMemory) return;
    try {
      await api.post('/users/memories', {
        category: pendingMemory.category || 'general',
        key: pendingMemory.key,
        value: pendingMemory.value,
        consent_granted: true
      });
      setMemorySaved(true);
      setTimeout(() => setPendingMemory(null), 2500);
    } catch (e) {
      console.warn("Failed to save memory:", e);
    }
  };

  const handleFeedbackSubmit = async () => {
    if (!feedbackMsgId) return;
    try {
      await api.post('/chat/feedback', {
        message_id: feedbackMsgId,
        rating: feedbackRating,
        comments: feedbackComment
      });
      setFeedbackSubmitted(true);
      setTimeout(() => {
        setFeedbackMsgId(null);
        setFeedbackSubmitted(false);
        setFeedbackComment('');
      }, 1500);
    } catch (e) {
      console.warn(e);
    }
  };

  const startNewChat = () => {
    setCurrentConvId(null);
    setMessages([]);
    navigate('/chat');
  };

  return (
    <div className="flex-1 min-h-0 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex gap-5 overflow-hidden">
      {/* Sidebar: Conversation History */}
      <div className="hidden md:flex flex-col w-64 glass-panel rounded-3xl border border-slate-200 dark:border-slate-800 p-4 shrink-0 overflow-hidden shadow-sm">
        <button
          onClick={startNewChat}
          className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors mb-4"
        >
          <Plus className="w-4 h-4" />
          <span>New Conversation</span>
        </button>

        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-1">
          Recent Chats
        </div>

        <div className="space-y-1.5 overflow-y-auto flex-1 pr-1">
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => navigate(`/chat/${c.id}`)}
              className={`w-full text-left p-2.5 rounded-xl text-xs font-medium transition-colors truncate flex items-center justify-between ${
                currentConvId === c.id
                  ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-200 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="truncate">{c.title}</span>
            </button>
          ))}
          {conversations.length === 0 && (
            <div className="text-center py-8 text-xs text-slate-400">
              No conversations yet.
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col glass-panel rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        {/* Chat Header */}
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>SARVAI Central Orchestrator</span>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <div className="text-[10px] text-slate-500">
                Automatic Intent Routing & Verification
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Manual Agent Selector Dropdown */}
            <div className="flex items-center gap-1.5 text-xs bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-slate-400 text-[11px]">Routing:</span>
              <select
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
                className="bg-transparent font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer text-xs"
              >
                <option value="orchestrator">🤖 Auto-Orchestrate (Central Router)</option>
                <option value="student">🎓 Student & Academic</option>
                <option value="farmer">🌾 Farmer Krishi Mitra</option>
                <option value="business">💼 Business & Marketing</option>
                <option value="senior">🧓 Senior Citizen</option>
                <option value="career">🚀 Youth & Career</option>
                <option value="citizen">🏛️ Citizen Services</option>
                <option value="health">❤️ Health & Wellness</option>
                <option value="women_family">🛡️ Women & Family</option>
              </select>
            </div>

            {/* Agent Automations Trigger Button */}
            <button
              onClick={() => {
                setShowAutomationModal(true);
                loadAutomationTasks();
              }}
              className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 hover:from-amber-500/20 hover:to-orange-500/20 border border-amber-300 dark:border-amber-700/60 text-amber-700 dark:text-amber-400 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="View & Trigger AI Agent Background Automation Jobs"
            >
              <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span className="hidden sm:inline">Automations</span>
            </button>

            {/* Language Switcher */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              className="bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="mr">मराठी</option>
            </select>
          </div>
        </div>

        {/* Guest Mode Indicator Banner */}
        {!user && (
          <div className="bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-teal-500/10 border-b border-blue-200/60 dark:border-blue-900/40 px-5 py-2 flex flex-wrap items-center justify-between text-xs gap-2">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span><strong>Guest Citizen Mode:</strong> You can ask questions, switch agents, and use voice AI immediately.</span>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-blue-600 dark:text-blue-400 font-bold hover:underline">Sign In</Link>
              <span className="text-slate-400">or</span>
              <Link to="/register" className="text-purple-600 dark:text-purple-400 font-bold hover:underline">Register</Link>
              <span className="text-slate-500">to save conversations</span>
            </div>
          </div>
        )}

        {/* Consented Memory Detection Banner */}
        {pendingMemory && (
          <div className="bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-teal-600/10 border-b border-blue-200 dark:border-blue-800 px-5 py-2.5 flex items-center justify-between text-xs transition-all">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span className="text-slate-800 dark:text-slate-200">
                SARVAI noticed: <strong>"{pendingMemory.key}: {pendingMemory.value}"</strong>. Remember for future personalized advice?
              </span>
            </div>
            <div className="flex items-center gap-2">
              {memorySaved ? (
                <span className="text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
                </span>
              ) : (
                <>
                  <button
                    onClick={handleSaveMemory}
                    className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px]"
                  >
                    Save to Memory
                  </button>
                  <button
                    onClick={() => setPendingMemory(null)}
                    className="px-2 py-1 text-slate-500 hover:text-slate-700 text-[11px]"
                  >
                    Dismiss
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                <Bot className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                  Universal AI Citizen Assistant
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Ask in English, हिन्दी, or मराठी. Attach documents, use voice mic, or test our specialized agents.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-left w-full text-xs">
                <button
                  onClick={() => handleSendMessage("How to control yellow rust on wheat in Maharashtra?")}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-800/40 hover:border-blue-400 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  🌾 Wheat crop disease & weather
                </button>
                <button
                  onClick={() => handleSendMessage("Create a 7-day study timetable for Class 12 Physics.")}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-800/40 hover:border-blue-400 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  🎓 Class 12 study plan
                </button>
                <button
                  onClick={() => handleSendMessage("Draft a formal complaint letter to municipal commissioner for water supply.")}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-800/40 hover:border-blue-400 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  🏛️ Water complaint letter
                </button>
                <button
                  onClick={() => handleSendMessage("How to submit Jeevan Pramaan life certificate from home?")}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-800/40 hover:border-blue-400 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  🧓 Pension life certificate
                </button>
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isAssistant = msg.sender === 'assistant';
              const isSpeaking = speakingMsgIdx === idx;

              return (
                <div
                  key={idx}
                  className={`flex gap-3 ${isAssistant ? 'justify-start' : 'justify-end'}`}
                >
                  {isAssistant && (
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-sm">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[85%] rounded-2xl p-4 space-y-2 shadow-sm ${
                    isAssistant
                      ? 'bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 text-slate-900 dark:text-slate-100'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                  }`}>
                    {/* Header for assistant message */}
                    {isAssistant && (
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700/60 pb-1.5 text-[11px]">
                        <div className="flex items-center gap-1.5 font-bold text-blue-700 dark:text-blue-400">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{msg.agent_name || 'SARVAI Assistant'}</span>
                          {msg.routed_by_orchestrator && (
                            <span className="text-[10px] text-slate-400 font-normal">
                              (Auto-routed)
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => toggleSpeak(idx, msg.content)}
                            className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors"
                            title="Read Aloud (TTS)"
                          >
                            {isSpeaking ? (
                              <VolumeX className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                          {msg.id && (
                            <button
                              onClick={() => setFeedbackMsgId(msg.id!)}
                              className="p-1 text-slate-400 hover:text-emerald-600 rounded transition-colors"
                              title="Rate Response"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Content */}
                    <div className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed font-sans">
                      {msg.content}
                    </div>

                    {/* Autonomous Action & Task Fulfillment Card */}
                    {isAssistant && msg.action_card && (
                      <div className="mt-3.5 p-4 rounded-xl bg-gradient-to-br from-blue-50/90 via-indigo-50/70 to-purple-50/80 dark:from-slate-900/90 dark:via-indigo-950/40 dark:to-slate-900/90 border border-blue-200/90 dark:border-blue-700/60 shadow-md">
                        <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-blue-100 dark:border-slate-800">
                          <div className="flex items-center gap-2">
                            <span className="p-1.5 rounded-lg bg-blue-600 text-white shadow-sm">
                              {msg.action_card.action_type === 'order' ? (
                                <ShoppingCart className="w-4 h-4" />
                              ) : msg.action_card.action_type === 'booking' ? (
                                <Calendar className="w-4 h-4" />
                              ) : (
                                <Zap className="w-4 h-4" />
                              )}
                            </span>
                            <div>
                              <div className="text-[10px] font-black uppercase tracking-wider text-blue-700 dark:text-blue-400">
                                Autonomous Agent Action Fulfillment
                              </div>
                              <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                                {msg.action_card.title}
                              </h4>
                            </div>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            msg.action_card.status === 'confirmed'
                              ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700'
                              : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700'
                          }`}>
                            {msg.action_card.status === 'confirmed' ? 'Fulfilled ✓' : 'Ready to Execute'}
                          </span>
                        </div>

                        {msg.action_card.subtitle && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 mb-2.5">
                            {msg.action_card.subtitle}
                          </p>
                        )}

                        {/* Details Grid */}
                        {msg.action_card.details && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 my-2.5">
                            {Object.entries(msg.action_card.details).map(([key, val]) => (
                              <div key={key} className="p-2 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/60 text-[11px]">
                                <div className="text-[10px] text-slate-400 uppercase font-semibold">{key}</div>
                                <div className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{String(val)}</div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Card Execution Button / Confirmed Notice */}
                        <div className="mt-3 pt-2 border-t border-blue-100 dark:border-slate-800 flex items-center justify-between gap-3">
                          {msg.action_card.status === 'confirmed' ? (
                            <div className="w-full p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                                <div>
                                  <div className="font-bold">{msg.action_card.confirmation || 'Task executed successfully!'}</div>
                                  {msg.action_card.action_id && (
                                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                                      Official Tracking Reference: <strong className="font-mono">{msg.action_card.action_id}</strong>
                                    </div>
                                  )}
                                </div>
                              </div>
                              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900 px-2 py-0.5 rounded">
                                Confirmed
                              </span>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleExecuteAction(idx, msg.action_card)}
                              disabled={executingCardIndex === idx}
                              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                            >
                              {executingCardIndex === idx ? (
                                <>
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                  <span>Autonomous Processing...</span>
                                </>
                              ) : (
                                <>
                                  <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
                                  <span>{msg.action_card.button_text || 'Confirm & Execute Task'}</span>
                                  <ArrowRight className="w-4 h-4" />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Sources and Citations */}
                    {isAssistant && msg.citations && msg.citations.length > 0 && (
                      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700/60">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                          Sources & Verified Citations:
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {msg.citations.map((c, cIdx) => (
                            <div
                              key={cIdx}
                              className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-750 text-[11px]"
                            >
                              <div className="font-semibold text-blue-700 dark:text-blue-400 flex items-center justify-between">
                                <span className="truncate">{c.title}</span>
                                <ExternalLink className="w-3 h-3 shrink-0 ml-1 opacity-70" />
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                {c.source}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Proactive Follow-up prompt chips */}
                    {isAssistant && msg.follow_ups && msg.follow_ups.length > 0 && (
                      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700/60">
                        <div className="text-[10px] font-semibold text-slate-400 mb-1.5">
                          Suggested Next Steps:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.follow_ups.map((chip, chipIdx) => (
                            <button
                              key={chipIdx}
                              onClick={() => handleSendMessage(chip)}
                              className="px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-[11px] font-medium hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors text-left"
                            >
                              + {chip}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {!isAssistant && (
                    <div className="w-8 h-8 rounded-xl bg-slate-700 text-white flex items-center justify-center shrink-0 mt-1 shadow-sm">
                      <UserIcon className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar & Controls */}
        <div className="shrink-0 p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
          {/* Selected Attachments Badge */}
          {selectedDocs.length > 0 && (
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] text-slate-400">Attached Documents:</span>
              {selectedDocs.map((docId) => {
                const doc = availableDocs.find(d => d.id === docId);
                return (
                  <span
                    key={docId}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-semibold"
                  >
                    <FileText className="w-3 h-3" />
                    <span className="truncate max-w-[120px]">{doc?.filename || 'File'}</span>
                    <button onClick={() => setSelectedDocs(prev => prev.filter(id => id !== docId))}>×</button>
                  </span>
                );
              })}
            </div>
          )}

          <div className="relative flex items-center gap-2">
            {/* Attachment Button */}
            <button
              onClick={() => setShowDocPicker(!showDocPicker)}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              title="Attach Document for RAG Context"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            {/* Voice Mic Button */}
            <button
              onClick={handleStartListening}
              className={`p-2.5 rounded-xl border transition-colors ${
                isListening
                  ? 'bg-rose-600 text-white border-rose-500 animate-pulse'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              title={isListening ? 'Listening (Click to stop)' : 'Speak Query (Mic)'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* Text Input */}
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={isListening ? 'Listening to voice...' : 'Type your question in English, हिन्दी, or मराठी...'}
              className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {/* Send Button */}
            <button
              onClick={() => handleSendMessage()}
              disabled={isSending || !inputMessage.trim()}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          {/* Document Picker Popover */}
          {showDocPicker && (
            <div className="absolute bottom-20 left-6 z-30 w-72 glass-panel p-3 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl space-y-2">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                <span>Select Document Context:</span>
                <button onClick={() => setShowDocPicker(false)} className="text-slate-400 hover:text-slate-600">×</button>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {availableDocs.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => {
                      if (!selectedDocs.includes(doc.id)) setSelectedDocs(prev => [...prev, doc.id]);
                      setShowDocPicker(false);
                    }}
                    className="w-full text-left p-1.5 rounded-lg text-xs hover:bg-blue-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 truncate flex items-center gap-2"
                  >
                    <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span className="truncate">{doc.filename}</span>
                  </button>
                ))}
                {availableDocs.length === 0 && (
                  <div className="text-center py-3 text-xs text-slate-400">
                    No documents uploaded. Go to Document Centre.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Agent Automations Modal */}
      {showAutomationModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-2xl w-full p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-amber-500 text-white shadow-md">
                  <Zap className="w-5 h-5 fill-white" />
                </span>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    Autonomous AI Agent Automations
                  </h3>
                  <p className="text-xs text-slate-500">
                    Proactive background workflows executing on your behalf across Indian civic domains.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAutomationModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg text-xs"
              >
                ✕
              </button>
            </div>

            {automationAlert && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{automationAlert}</span>
              </div>
            )}

            <div className="overflow-y-auto flex-1 space-y-3 pr-1">
              {automationTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-750 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                        {task.agent_name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {task.schedule}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {task.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {task.description}
                    </p>
                    <div className="text-[10px] text-slate-400">
                      Last Trigger: {task.last_run} • Executions: {task.execution_count}
                    </div>
                  </div>

                  <button
                    onClick={() => handleTriggerAutomation(task.id)}
                    disabled={executingTaskId === task.id}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 shadow-sm transition-all cursor-pointer"
                  >
                    {executingTaskId === task.id ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Running...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-3.5 h-3.5 fill-white" />
                        <span>Run Now</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setShowAutomationModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Response Rating Modal */}
      {feedbackMsgId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel max-w-sm w-full p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Rate AI Response
            </h3>
            <p className="text-xs text-slate-500">
              Help SARVAI improve accuracy for citizens across India.
            </p>

            <div className="flex justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFeedbackRating(star)}
                  className={`text-2xl transition-transform hover:scale-125 ${
                    star <= feedbackRating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              value={feedbackComment}
              onChange={(e) => setFeedbackComment(e.target.value)}
              placeholder="Optional comments (e.g. clear explanation, accurate rates)..."
              rows={2}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
            />

            <div className="flex gap-2">
              <button
                onClick={handleFeedbackSubmit}
                disabled={feedbackSubmitted}
                className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
              >
                {feedbackSubmitted ? 'Thank you!' : 'Submit Feedback'}
              </button>
              <button
                onClick={() => setFeedbackMsgId(null)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
