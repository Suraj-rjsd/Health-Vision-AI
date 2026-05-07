import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { HeartPulse, LogOut, Menu, MoonStar, Search, SunMedium, X } from 'lucide-react';
import useAuth from '../hooks/useAuth';

const pageMeta = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Track AI health insights, utilization, and risk posture.' },
  '/reports': { title: 'Upload Report', subtitle: 'Send new files through your AI-assisted healthcare workflow.' },
  '/analysis': { title: 'Analysis', subtitle: 'Launch specialized imaging and diagnostic models.' },
  '/history': { title: 'History', subtitle: 'Review processed reports, risk levels, and care status.' },
  '/chatbot': { title: 'AI Chat', subtitle: 'Collaborate with your clinical copilot in real time.' },
  '/profile': { title: 'Profile', subtitle: 'Manage identity, account stats, and security settings.' },
  '/settings': { title: 'Settings', subtitle: 'Tune theme, notifications, and dashboard preferences.' },
};

const Navbar = ({ onToggleSidebar, isDarkMode, onToggleTheme }) => {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLanding = location.pathname === '/';
  const featuresHref = isLanding ? '#features' : '/#features';
  const howItWorksHref = isLanding ? '#how-it-works' : '/#how-it-works';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!isLanding && isAuthenticated) {
    const meta = pageMeta[location.pathname] || pageMeta['/dashboard'];

    return (
      <nav className="fixed left-0 right-0 top-0 z-30 border-b border-white/40 bg-white/60 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/50 lg:left-72">
        <div className="flex min-h-[88px] items-center justify-between gap-4 px-4 py-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={onToggleSidebar} className="rounded-2xl p-3 text-slate-500 transition hover:bg-white/70 hover:text-slate-900 lg:hidden dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white">
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xl font-semibold text-slate-900 dark:text-white">{meta.title}</p>
              <p className="truncate text-sm text-slate-500 dark:text-slate-400">{meta.subtitle}</p>
            </div>
          </div>

          <div className="hidden flex-1 justify-center xl:flex">
            <div className="flex w-full max-w-md items-center gap-3 rounded-2xl border border-slate-200 bg-white/75 px-4 py-3 shadow-soft-xs dark:border-white/10 dark:bg-slate-900/80">
              <Search className="h-4 w-4 text-slate-400" />
              <span className="text-sm text-slate-400">Search reports, findings, or symptoms</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onToggleTheme}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white/80 text-slate-600 transition hover:border-primary-200 hover:text-primary-600 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-primary-500/40"
              aria-label="Toggle theme"
            >
              {isDarkMode ? <SunMedium className="h-4.5 w-4.5" /> : <MoonStar className="h-4.5 w-4.5" />}
            </button>
            <Link
              to="/profile"
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-600 transition hover:border-primary-200 hover:bg-white dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-200"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-teal-400 text-xs font-semibold text-white shadow-soft-sm">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="hidden text-left sm:block">
                <p className="font-semibold text-slate-800 dark:text-white">{user?.name?.split(' ')[0]}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500">Care workspace</p>
              </div>
            </Link>
            <button
              onClick={handleLogout}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white/80 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-400 dark:hover:border-red-500/30 dark:hover:bg-red-500/10"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-white/40 bg-white/80 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/75">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 lg:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-teal-400 shadow-glow-blue transition-transform group-hover:scale-105">
            <HeartPulse className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold text-slate-900 dark:text-white">HealthVision <span className="gradient-text">AI</span></span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <a href={featuresHref} className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">Features</a>
          <a href={howItWorksHref} className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">How It Works</a>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={onToggleTheme}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white/80 text-slate-600 transition hover:border-primary-200 hover:text-primary-600 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-300"
          >
            {isDarkMode ? <SunMedium className="h-4.5 w-4.5" /> : <MoonStar className="h-4.5 w-4.5" />}
          </button>
          <Link to="/login" className="rounded-2xl px-4 py-3 text-sm font-semibold text-slate-600 transition hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-300">Log in</Link>
          <Link to="/register" className="btn-primary !px-5">Get Started</Link>
        </div>

        <button onClick={() => setMobileOpen((prev) => !prev)} className="rounded-2xl p-3 text-slate-500 hover:bg-slate-50 md:hidden dark:text-slate-400 dark:hover:bg-white/5">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-slate-200 bg-white/90 md:hidden dark:border-white/10 dark:bg-slate-950/90"
          >
            <div className="space-y-2 p-4">
              <a href={featuresHref} className="block rounded-2xl px-4 py-3 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5">Features</a>
              <a href={howItWorksHref} className="block rounded-2xl px-4 py-3 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5">How It Works</a>
              <button
                onClick={onToggleTheme}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5"
              >
                {isDarkMode ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
                {isDarkMode ? 'Light mode' : 'Dark mode'}
              </button>
              <hr className="border-slate-100 dark:border-white/10" />
              <Link to="/login" className="block rounded-2xl px-4 py-3 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5">Log in</Link>
              <Link to="/register" className="btn-primary w-full text-center !text-sm">Get Started</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
