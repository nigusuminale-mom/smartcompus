import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Home,
  Users,
  Globe,
  MessageSquare,
  BookOpen,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Bookmark,
  Settings,
  ShieldCheck,
  Sun,
  Moon,
  LogOut,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useI18n } from '../../context/I18nContext';
import { networkApi, profileApi } from '../../api/services';

export function AppShell() {
  const { user, logout, isAdminOrMod } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const { lang, setLang, t } = useI18n();
  const navigate = useNavigate();

  const { data: suggestions = [] } = useQuery({
    queryKey: ['discover-sidebar'],
    queryFn: () => profileApi.discover(4),
  });

  const navItems = [
    { to: '/', label: t('home'), icon: Home },
    { to: '/network', label: t('network'), icon: Users },
    { to: '/communities', label: t('communities'), icon: Globe },
    { to: '/messages', label: t('messages'), icon: MessageSquare },
    { to: '/resources', label: t('resources'), icon: BookOpen, badge: 'P2' },
    { to: '/courses', label: t('courses'), icon: GraduationCap, badge: 'P3' },
    { to: '/opportunities', label: t('opportunities'), icon: Briefcase, badge: 'P2' },
    { to: '/projects', label: t('projects'), icon: FolderGit2, badge: 'P2' },
    { to: '/bookmarks', label: t('bookmarks'), icon: Bookmark },
    { to: '/settings', label: t('settings'), icon: Settings },
  ];

  const handleQuickConnect = async (targetUserId: string) => {
    try {
      await networkApi.request(targetUserId);
      navigate('/network');
    } catch {
      navigate(`/profile/${targetUserId}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center text-white font-bold shadow-sm">
              SC
            </div>
            <div>
              <div className="font-bold text-sm sm:text-base tracking-tight text-blue-700 dark:text-blue-400">
                SmartCampus Ethiopia
              </div>
              <div className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400">
                {t('slogan')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'en' ? 'am' : 'en')}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {lang === 'en' ? 'አማርኛ' : 'English'}
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
            <button
              onClick={() => navigate(`/profile/${user?.id}`)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold"
            >
              {user?.fullName}
            </button>
            <button
              onClick={logout}
              className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main 3-Column Desktop Layout */}
      <div className="max-w-7xl mx-auto px-4 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20 lg:pb-8">
        {/* Left Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <nav className="sticky top-20 space-y-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 shadow-sm">
            {navItems.map(({ to, label, icon: Icon, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  {label}
                </span>
                {badge && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300 font-semibold">
                    {badge}
                  </span>
                )}
              </NavLink>
            ))}

            {isAdminOrMod && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-teal-600 text-white'
                      : 'text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40'
                  }`
                }
              >
                <ShieldCheck className="w-4 h-4" />
                {t('admin')}
              </NavLink>
            )}
          </nav>
        </aside>

        {/* Center Content */}
        <main className="lg:col-span-6 space-y-5">
          <Outlet />
        </main>

        {/* Right Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center gap-2 font-semibold text-sm mb-3 text-slate-800 dark:text-slate-200">
              <Sparkles className="w-4 h-4 text-teal-600" />
              {t('suggestedSeniors')}
            </div>
            <div className="space-y-3">
              {suggestions.length === 0 ? (
                <p className="text-xs text-slate-500">Complete your university & department profile to see tailored senior recommendations.</p>
              ) : (
                suggestions.map((s) => (
                  <div key={s.userId} className="flex items-start justify-between gap-2 pb-3 border-b last:border-b-0 last:pb-0 border-slate-100 dark:border-slate-800">
                    <div className="min-w-0 cursor-pointer" onClick={() => navigate(`/profile/${s.userId}`)}>
                      <p className="text-sm font-semibold truncate hover:text-blue-600">{s.fullName}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {s.universityShortCode || 'Ethiopia'} · {s.departmentName || 'Computing'} · Yr {s.academicYear}
                      </p>
                      {s.matchReason && (
                        <p className="text-[11px] text-teal-600 dark:text-teal-400 mt-0.5 truncate">{s.matchReason}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleQuickConnect(s.userId)}
                      className="shrink-0 p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100"
                      title={t('connect')}
                    >
                      <UserPlus className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <h3 className="font-semibold text-sm mb-2.5">{t('trendingTopics')}</h3>
            <div className="flex flex-wrap gap-1.5">
              {['#BahirDarIT', '#EthiopianDevs', '#CyberSecurityET', '#FreshmanGuide', '#AIinEthiopia', '#JavaSpringBoot'].map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-teal-600 rounded-2xl p-4 text-white shadow-sm">
            <h3 className="font-semibold text-sm mb-1">{t('upcomingOpportunities')}</h3>
            <p className="text-xs text-blue-100 mb-3">
              Discover Ethiopian tech internships, hackathons, and scholarships in Phase 2 Opportunity Hub.
            </p>
            <button
              onClick={() => navigate('/opportunities')}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 transition"
            >
              Preview Hub →
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex justify-around py-2">
        {[
          { to: '/', label: t('home'), icon: Home },
          { to: '/network', label: t('network'), icon: Users },
          { to: '/communities', label: t('communities'), icon: Globe },
          { to: '/messages', label: t('messages'), icon: MessageSquare },
        ].map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 text-[11px] font-medium ${
                isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
