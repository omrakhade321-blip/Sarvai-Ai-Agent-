import React from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { Volume2, VolumeX, Eye, Sparkles, ZoomIn, Globe } from 'lucide-react';

export const AccessibilityBar: React.FC = () => {
  const {
    textScale,
    setTextScale,
    highContrast,
    setHighContrast,
    simpleMode,
    setSimpleMode,
    autoRead,
    setAutoRead,
    language,
    setLanguage
  } = useAccessibility();

  return (
    <div className="bg-slate-900 text-white text-xs px-4 py-2 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-inner">
      <div className="flex items-center gap-2 font-medium">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span className="text-slate-300">Citizen Accessibility Toolbar:</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Language Quick Switch */}
        <div className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded border border-slate-700">
          <Globe className="w-3.5 h-3.5 text-blue-400" />
          <button
            onClick={() => setLanguage('en')}
            className={`px-1.5 py-0.5 rounded ${language === 'en' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-300 hover:text-white'}`}
          >
            English
          </button>
          <span className="text-slate-600">|</span>
          <button
            onClick={() => setLanguage('hi')}
            className={`px-1.5 py-0.5 rounded ${language === 'hi' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-300 hover:text-white'}`}
          >
            हिन्दी
          </button>
          <span className="text-slate-600">|</span>
          <button
            onClick={() => setLanguage('mr')}
            className={`px-1.5 py-0.5 rounded ${language === 'mr' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-300 hover:text-white'}`}
          >
            मराठी
          </button>
        </div>

        {/* Text Size Controls */}
        <div className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded border border-slate-700">
          <ZoomIn className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-400 mr-1">Text:</span>
          <button
            onClick={() => setTextScale('normal')}
            className={`px-1.5 py-0.5 rounded ${textScale === 'normal' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-300 hover:text-white'}`}
            title="Normal Text Size"
          >
            A
          </button>
          <button
            onClick={() => setTextScale('large')}
            className={`px-1.5 py-0.5 rounded ${textScale === 'large' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-300 hover:text-white'}`}
            title="Large Text Size"
          >
            A+
          </button>
          <button
            onClick={() => setTextScale('xlarge')}
            className={`px-1.5 py-0.5 rounded ${textScale === 'xlarge' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-300 hover:text-white'}`}
            title="Extra Large Text Size for Seniors"
          >
            A++
          </button>
        </div>

        {/* High Contrast Toggle */}
        <button
          onClick={() => setHighContrast(!highContrast)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded border transition-colors ${
            highContrast ? 'bg-yellow-400 text-black border-yellow-300 font-bold' : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>High Contrast</span>
        </button>

        {/* Simple Mode Toggle */}
        <button
          onClick={() => setSimpleMode(!simpleMode)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded border transition-colors ${
            simpleMode ? 'bg-emerald-600 text-white border-emerald-500 font-bold' : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
          }`}
          title="Simplified plain language without technical jargon"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Simple Language</span>
        </button>

        {/* Voice Auto-Reader */}
        <button
          onClick={() => setAutoRead(!autoRead)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded border transition-colors ${
            autoRead ? 'bg-rose-600 text-white border-rose-500 font-bold' : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
          }`}
          title="Automatically speak AI answers aloud"
        >
          {autoRead ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>Voice Reader: {autoRead ? 'ON' : 'OFF'}</span>
        </button>
      </div>
    </div>
  );
};

