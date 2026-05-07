import { useEffect, useState } from 'react';
import { BarChart3, FileText, Lock, MessageCircle, Save, ShieldAlert, Trash2, UploadCloud, User } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import { changePassword, deleteAccount, updateProfile } from '../services/authService';
import { getAnalyses } from '../services/analysisService';
import { getSessions } from '../services/chatService';
import { getBriefs, getReports } from '../services/reportService';
import { formatDate, getInitials } from '../utils/helpers';

const statConfig = [
  { key: 'analyses', icon: BarChart3, label: 'Analyses' },
  { key: 'chats', icon: MessageCircle, label: 'Chats' },
  { key: 'reports', icon: UploadCloud, label: 'Reports' },
  { key: 'briefs', icon: FileText, label: 'Briefs' },
];

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [changingPw, setChangingPw] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deletePw, setDeletePw] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [stats, setStats] = useState({ analyses: 0, chats: 0, reports: 0, briefs: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [analyses, chats, reports, briefs] = await Promise.all([
          getAnalyses().catch(() => ({ total: 0 })),
          getSessions().catch(() => ({ sessions: [] })),
          getReports().catch(() => ({ reports: [] })),
          getBriefs().catch(() => ({ briefs: [] })),
        ]);

        setStats({
          analyses: analyses.total || analyses.analyses?.length || 0,
          chats: chats.sessions?.length || 0,
          reports: reports.reports?.length || 0,
          briefs: briefs.briefs?.length || 0,
        });
      } catch {
        toast.error('Failed to load profile stats');
      }
    };

    fetchStats();
  }, []);

  const handleUpdateName = async () => {
    if (!name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }
    setSaving(true);
    try {
      const data = await updateProfile({ name: name.trim() });
      updateUser(data.user);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPw || !newPw) {
      toast.error('Fill in both password fields');
      return;
    }
    if (newPw.length < 6) {
      toast.error('New password must be 6+ characters');
      return;
    }
    setChangingPw(true);
    try {
      await changePassword({ currentPassword: currentPw, newPassword: newPw });
      toast.success('Password changed');
      setCurrentPw('');
      setNewPw('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPw(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePw) {
      toast.error('Enter your password');
      return;
    }
    setDeleting(true);
    try {
      await deleteAccount(deletePw);
      toast.success('Account deleted');
      logout();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete account');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 md:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-[2rem] bg-gradient-to-br from-primary-500 to-teal-400 text-2xl font-bold text-white shadow-glow-blue">
              {getInitials(user?.name)}
            </div>
            <div>
              <p className="section-title mb-2">Profile</p>
              <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">{user?.name}</h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
              <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">Member since {formatDate(user?.createdAt)}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {statConfig.map((item) => (
              <div key={item.key} className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 text-center dark:border-white/10 dark:bg-white/5">
                <item.icon className="mx-auto h-5 w-5 text-primary-500" />
                <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{stats[item.key]}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1fr,0.9fr]">
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-50 text-primary-500 dark:bg-primary-500/10 dark:text-primary-300">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Account details</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Update your name and keep the workspace personalized.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Display name</label>
              <input type="text" value={name} onChange={(event) => setName(event.target.value)} className="input-field" />
            </div>
            <button onClick={handleUpdateName} disabled={saving} className="btn-primary">
              {saving ? <LoadingSpinner size="sm" /> : <><Save className="h-4 w-4" /> Save changes</>}
            </button>
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 dark:bg-white/5 dark:text-slate-200">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Security</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Rotate your password without leaving the dashboard.</p>
            </div>
          </div>

          <div className="space-y-4">
            <input type="password" value={currentPw} onChange={(event) => setCurrentPw(event.target.value)} placeholder="Current password" className="input-field" />
            <input type="password" value={newPw} onChange={(event) => setNewPw(event.target.value)} placeholder="New password" className="input-field" />
            <button onClick={handleChangePassword} disabled={changingPw} className="btn-secondary">
              {changingPw ? <LoadingSpinner size="sm" /> : 'Change password'}
            </button>
          </div>
        </Card>
      </div>

      <Card className="border-red-100 p-6 dark:border-red-500/20">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-danger dark:bg-danger/10">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Danger zone</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Delete your account permanently if you no longer need the workspace.</p>
          </div>
        </div>

        {!showDelete ? (
          <button onClick={() => setShowDelete(true)} className="inline-flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-danger transition hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10">
            <Trash2 className="h-4 w-4" />
            Delete account
          </button>
        ) : (
          <div className="space-y-4">
            <input
              type="password"
              value={deletePw}
              onChange={(event) => setDeletePw(event.target.value)}
              placeholder="Enter password to confirm"
              className="input-field"
            />
            <div className="flex flex-wrap gap-3">
              <button onClick={() => { setShowDelete(false); setDeletePw(''); }} className="btn-secondary">Cancel</button>
              <button onClick={handleDeleteAccount} disabled={deleting} className="btn-primary !bg-danger hover:!bg-red-600">
                {deleting ? <LoadingSpinner size="sm" /> : 'Confirm delete'}
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Profile;
