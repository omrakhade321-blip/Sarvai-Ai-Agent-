import React, { createContext, useContext, useState, useEffect } from 'react';

type TextScale = 'normal' | 'large' | 'xlarge';
type Language = 'en' | 'hi' | 'mr';

interface AccessibilityContextType {
  textScale: TextScale;
  setTextScale: (scale: TextScale) => void;
  highContrast: boolean;
  setHighContrast: (val: boolean) => void;
  simpleMode: boolean;
  setSimpleMode: (val: boolean) => void;
  autoRead: boolean;
  setAutoRead: (val: boolean) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [textScale, setTextScale] = useState<TextScale>(() => (localStorage.getItem('sarvai_text_scale') as TextScale) || 'normal');
  const [highContrast, setHighContrast] = useState<boolean>(() => localStorage.getItem('sarvai_high_contrast') === 'true');
  const [simpleMode, setSimpleMode] = useState<boolean>(() => localStorage.getItem('sarvai_simple_mode') === 'true');
  const [autoRead, setAutoRead] = useState<boolean>(() => localStorage.getItem('sarvai_auto_read') === 'true');
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem('sarvai_language') as Language) || 'en');

  useEffect(() => {
    localStorage.setItem('sarvai_text_scale', textScale);
    const root = document.documentElement;
    root.classList.remove('text-scale-large', 'text-scale-xlarge');
    if (textScale === 'large') root.classList.add('text-scale-large');
    if (textScale === 'xlarge') root.classList.add('text-scale-xlarge');
  }, [textScale]);

  useEffect(() => {
    localStorage.setItem('sarvai_high_contrast', String(highContrast));
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem('sarvai_simple_mode', String(simpleMode));
  }, [simpleMode]);

  useEffect(() => {
    localStorage.setItem('sarvai_auto_read', String(autoRead));
  }, [autoRead]);

  useEffect(() => {
    localStorage.setItem('sarvai_language', language);
  }, [language]);

  return (
    <AccessibilityContext.Provider value={{
      textScale,
      setTextScale,
      highContrast,
      setHighContrast,
      simpleMode,
      setSimpleMode,
      autoRead,
      setAutoRead,
      language,
      setLanguage,
    }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error("useAccessibility must be used within AccessibilityProvider");
  return ctx;
};

