import { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  ClipboardList,
  FolderKanban,
  Layers,
  Lock,
  LogOut,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../../api/client';
import { useSite } from '../../context/SiteContext';
import SeoHead from '../../components/SeoHead';
import AdminEnquiriesTab from './AdminEnquiriesTab';
import AdminProjectsTab from './AdminProjectsTab';
import AdminCatalogTab from './AdminCatalogTab';
import AdminCapabilitiesTab from './AdminCapabilitiesTab';
import AdminCareersTab from './AdminCareersTab';
import AdminSettingsTab from './AdminSettingsTab';

const TABS = [
  { id: 'enquiries', label: 'Tender & Business Enquiries', icon: ClipboardList },
  { id: 'projects', label: 'Project Case Studies & Photos', icon: FolderKanban },
  { id: 'catalog', label: 'Expertise & Materials', icon: Layers },
  { id: 'capabilities', label: 'Capabilities, Fleet & References', icon: ShieldCheck },
  { id: 'careers', label: 'Careers & Resumes', icon: Briefcase },
  { id: 'settings', label: 'Branding, Profile PDF & Credentials', icon: Settings },
];

export default function AdminPage() {
  const { adminUser, authChecked, loginAdmin, logoutAdmin, refreshSettings } = useSite();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('enquiries');
  const [stats, setStats] = useState({
    completed_projects: 0,
    ongoing_projects: 0,
    new_enquiries: 0,
    job_applications: 0,
  });

  const loadStats = useCallback(async () => {
    if (!adminUser) return;
    try {
      const data = await api.getAdminStats();
      setStats(data);
    } catch {
      // Ignore transient error
    }
  }, [adminUser]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    try {
      await loginAdmin(username, password);
      setUsername('');
      setPassword('');
    } catch (err) {
      setLoginError(err.message || 'Invalid credentials.');
    } finally {
      setLoggingIn(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-[#F4F6F8]">
        <p className="text-sm font-semibold text-slate-600">Verifying administrator session...</p>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <>
        <SeoHead title="Admin Login" path="/admin/" />
        <section className="min-h-[75vh] bg-[#F4F6F8] flex items-center justify-center px-4 py-16">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-sm p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-11 w-11 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-heading text-xl font-extrabold text-[#0B1F3A]">
                  Administrator Sign In
                </h1>
                <p className="text-xs text-slate-500">
                  ANUJ CONSTRUCTION Operations Portal
                </p>
              </div>
            </div>

            {loginError && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-800 text-xs p-3 rounded-sm">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full bg-[#0B1F3A] hover:bg-[#153159] disabled:opacity-60 text-white font-bold text-sm py-3 rounded-sm transition-colors cursor-pointer"
              >
                {loggingIn ? 'Authenticating...' : 'Sign In to Dashboard'}
              </button>
            </form>
          </div>
        </section>
      </>
    );
  }

  const statCards = [
    { label: 'Completed Projects', value: stats.completed_projects, color: 'border-emerald-500' },
    { label: 'Ongoing Projects', value: stats.ongoing_projects, color: 'border-[#F59E0B]' },
    { label: 'New Enquiries', value: stats.new_enquiries, color: 'border-[#0B1F3A]' },
    { label: 'Job Applications', value: stats.job_applications, color: 'border-indigo-600' },
  ];

  return (
    <>
      <SeoHead title="Admin Dashboard" path="/admin/" />

      <div className="bg-[#0B1F3A] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Building2 className="h-6 w-6 text-[#F59E0B]" />
            <div>
              <h1 className="font-heading text-xl font-extrabold">
                ANUJ CONSTRUCTION — Admin Dashboard
              </h1>
              <p className="text-xs text-slate-300">
                Signed in as <strong>{adminUser.username}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/django-admin/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-white/25 hover:border-white text-xs font-semibold px-3.5 py-2 rounded-sm"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Django Admin</span>
            </a>
            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-xs font-semibold px-3.5 py-2 rounded-sm cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <section className="py-8 bg-[#F4F6F8] min-h-[75vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* KPI Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((card) => (
              <div
                key={card.label}
                className={`bg-white border border-slate-200 border-l-4 ${card.color} rounded-sm p-5 shadow-xs`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-[#0B1F3A]'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-[#F59E0B]' : 'text-slate-500'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Tab Panel */}
          {activeTab === 'enquiries' && <AdminEnquiriesTab onStatsChange={loadStats} />}
          {activeTab === 'projects' && <AdminProjectsTab onStatsChange={loadStats} />}
          {activeTab === 'catalog' && <AdminCatalogTab />}
          {activeTab === 'capabilities' && <AdminCapabilitiesTab />}
          {activeTab === 'careers' && <AdminCareersTab onStatsChange={loadStats} />}
          {activeTab === 'settings' && (
            <AdminSettingsTab onSettingsSaved={refreshSettings} />
          )}
        </div>
      </section>
    </>
  );
}

