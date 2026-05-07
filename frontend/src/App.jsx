import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import useAuth from './hooks/useAuth';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ECGAnalysis from './pages/ECGAnalysis';
import XrayAnalysis from './pages/XrayAnalysis';
import MRIAnalysis from './pages/MRIAnalysis';
import HeartRisk from './pages/HeartRisk';
import DiabetesRisk from './pages/DiabetesRisk';
import Chatbot from './pages/Chatbot';
import ChatHistory from './pages/ChatHistory';
import UploadedReports from './pages/UploadedReports';
import MedicalBrief from './pages/MedicalBrief';
import Profile from './pages/Profile';
import AnalysisHub from './pages/AnalysisHub';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';

const AppLayout = () => {
  const { isAuthenticated, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const stored = localStorage.getItem('healthvision-theme');
    if (stored) return stored === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem('healthvision-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const publicPages = ['/', '/login', '/register'];
  const isPublicPage = publicPages.includes(location.pathname);

  const toastStyle = useMemo(
    () => ({
      background: isDarkMode ? '#0F172A' : '#FFFFFF',
      color: isDarkMode ? '#E2E8F0' : '#1E293B',
      borderRadius: '16px',
      border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.08)' : '#E2E8F0'}`,
      boxShadow: '0 18px 40px rgba(15, 23, 42, 0.16)',
      fontSize: '14px',
    }),
    [isDarkMode],
  );

  if (loading && !isPublicPage) {
    return <div className="flex min-h-screen items-center justify-center text-slate-500 dark:text-slate-300">Loading workspace...</div>;
  }

  if (isPublicPage) {
    return (
      <>
        <Navbar isDarkMode={isDarkMode} onToggleTheme={() => setIsDarkMode((prev) => !prev)} />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />} />
        </Routes>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: toastStyle,
            success: { iconTheme: { primary: '#22C55E', secondary: '#fff' } },
            error: { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
          }}
        />
      </>
    );
  }

  return (
    <div className="app-shell">
      <ProtectedRoute>
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="relative min-h-screen lg:pl-72">
          <Navbar
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            isDarkMode={isDarkMode}
            onToggleTheme={() => setIsDarkMode((prev) => !prev)}
          />
          <main className="min-h-screen px-4 pb-8 pt-28 lg:px-8">
            <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-72 bg-gradient-to-b from-primary-100/30 to-transparent dark:from-primary-500/10" />
            <div className="relative z-10">
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/analysis" element={<AnalysisHub />} />
                <Route path="/ecg" element={<ECGAnalysis />} />
                <Route path="/xray" element={<XrayAnalysis />} />
                <Route path="/mri" element={<MRIAnalysis />} />
                <Route path="/heart" element={<HeartRisk />} />
                <Route path="/diabetes" element={<DiabetesRisk />} />
                <Route path="/chatbot" element={<Chatbot />} />
                <Route path="/history" element={<ChatHistory />} />
                <Route path="/reports" element={<UploadedReports />} />
                <Route path="/brief" element={<MedicalBrief />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </main>
        </div>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: toastStyle,
            success: { iconTheme: { primary: '#22C55E', secondary: '#fff' } },
            error: { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
          }}
        />
      </ProtectedRoute>
    </div>
  );
};

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  </AuthProvider>
);

export default App;
