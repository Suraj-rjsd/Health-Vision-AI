import { NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Brain,
  Droplets,
  FileText,
  HeartPulse,
  History,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Scan,
  Settings,
  Sparkles,
  UploadCloud,
  User,
  X,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { getInitials } from '../utils/helpers';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/reports', icon: UploadCloud, label: 'Upload Report' },
  { to: '/analysis', icon: Sparkles, label: 'Analysis' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/chatbot', icon: MessageCircle, label: 'AI Chat' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const analysisItems = [
  { to: '/xray', icon: Scan, label: 'X-ray' },
  { to: '/mri', icon: Brain, label: 'MRI / CT' },
  { to: '/ecg', icon: Activity, label: 'ECG' },
  { to: '/heart', icon: HeartPulse, label: 'Heart Risk' },
  { to: '/diabetes', icon: Droplets, label: 'Blood Test' },
  { to: '/brief', icon: FileText, label: 'Medical Brief' },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    onClose();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-200/70 px-5 pb-5 pt-6 dark:border-white/10">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-teal-400 text-white shadow-glow-blue">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">HealthVision AI</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Clinical intelligence workspace</p>
          </div>
        </div>

        <div className="glass-card flex items-center gap-3 p-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 text-sm font-bold text-white shadow-soft-sm">
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
        <div>
          <p className="section-title mb-3 px-2">Workspace</p>
          <nav className="space-y-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <item.icon className="h-[18px] w-[18px]" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div>
          <p className="section-title mb-3 px-2">Specialized Models</p>
          <div className="space-y-1.5">
            {analysisItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <item.icon className="h-[18px] w-[18px]" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200/70 px-4 py-5 dark:border-white/10">
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
        >
          <LogOut className="h-[18px] w-[18px]" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-white/40 bg-white/60 backdrop-blur-2xl lg:flex lg:flex-col dark:border-white/10 dark:bg-slate-950/65">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 top-0 z-50 w-72 border-r border-white/40 bg-white/90 shadow-soft-xl backdrop-blur-2xl lg:hidden dark:border-white/10 dark:bg-slate-950/90"
            >
              <div className="flex items-center justify-between border-b border-slate-200/70 p-4 dark:border-white/10">
                <span className="font-semibold text-slate-900 dark:text-white">Workspace</span>
                <button onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5">
                  <X className="h-5 w-5" />
                </button>
              </div>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
