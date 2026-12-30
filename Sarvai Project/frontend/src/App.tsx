import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AccessibilityBar } from './components/AccessibilityBar';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { UniversalChatPage } from './pages/UniversalChatPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { DocumentCentrePage } from './pages/DocumentCentrePage';
import { RemindersPage } from './pages/RemindersPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { DemoModePage } from './pages/DemoModePage';
import { PersonalCivicAgentPage } from './pages/PersonalCivicAgentPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading SARVAI session...</div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export const AppContent: React.FC = () => {
  const location = useLocation();
  const isChatPage = location.pathname.startsWith('/chat');

  return (
    <div className={`flex flex-col bg-slate-50 dark:bg-sarvai-bgDark text-slate-900 dark:text-slate-100 ${isChatPage ? 'h-screen overflow-hidden' : 'min-h-screen'}`}>
      <div className="shrink-0">
        <AccessibilityBar />
        <Navbar />
      </div>
      <main className={`flex-1 ${isChatPage ? 'flex flex-col overflow-hidden min-h-0' : ''}`}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/chat" element={<UniversalChatPage />} />
          <Route path="/chat/:conversationId" element={<UniversalChatPage />} />
          <Route path="/agents" element={<MarketplacePage />} />
          <Route path="/civic-agent" element={<PersonalCivicAgentPage />} />
          <Route path="/demo" element={<DemoModePage />} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/documents" element={<ProtectedRoute><DocumentCentrePage /></ProtectedRoute>} />
          <Route path="/reminders" element={<ProtectedRoute><RemindersPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminDashboardPage /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isChatPage && <Footer />}
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AccessibilityProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </AuthProvider>
      </AccessibilityProvider>
    </ThemeProvider>
  );
}
