import React from 'react';
import {
  LayoutDashboard,
  Sparkles,
  CalendarClock,
  CheckSquare,
  Timer,
  Compass,
  BarChart3,
  CalendarDays,
  RefreshCw,
  Trophy,
  Rocket,
  LogOut,
  X,
  Flame,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const NAV_GROUPS = [
  {
    label: 'Command Center',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'ai-planner', label: 'AI Goal Planner', icon: Sparkles, badge: 'AI' },
      { id: 'daily-planner', label: 'Smart Daily Planner', icon: CalendarClock },
    ],
  },
  {
    label: 'Execution',
    items: [
      { id: 'tasks', label: 'Smart Tasks', icon: CheckSquare },
      { id: 'focus', label: 'Focus Mode', icon: Timer },
      { id: 'calendar', label: 'Calendar & Timeline', icon: CalendarDays },
      { id: 'recovery', label: 'Smart Recovery', icon: RefreshCw, countKey: 'overdue' },
    ],
  },
  {
    label: 'Growth & Balance',
    items: [
      { id: 'balance', label: 'Life Balance', icon: Compass },
      { id: 'insights', label: 'Productivity Insights', icon: BarChart3 },
      { id: 'gamification', label: 'XP & Achievements', icon: Trophy },
      { id: 'future-self', label: 'My Future Self', icon: Rocket },
    ],
  },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const {
    user,
    profile,
    levelInfo,
    overdueTasks,
    activeView,
    setActiveView,
    signOut,
  } = useApp();

  const handleNav = (id) => {
    setActiveView(id);
    if (onClose) onClose();
  };

  const content = (
    <div className="flex flex-col h-full bg-white/95 dark:bg-cosmos-900/95 backdrop-blur-xl border-r border-slate-200/80 dark:border-indigo-500/15">
      {/* Brand */}
      <div className="px-5 py-5 flex items-center justify-between border-b border-slate-200/70 dark:border-indigo-500/15">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 flex items-center justify-center shadow-glow">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-white block leading-none">
              TASKVERSE
            </span>
            <span className="text-[10px] font-medium uppercase tracking-widest text-indigo-500 dark:text-cyan-400">
              AI Companion
            </span>
          </div>
        </div>
        {mobileOpen && (
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Personalized Level & Streak Card */}
      <div className="px-4 py-4">
        <div className="rounded-2xl bg-gradient-to-br from-indigo-500/10 via-violet-500/10 to-cyan-500/10 border border-indigo-500/20 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white font-bold flex items-center justify-center text-sm shrink-0">
                {(user?.fullName || 'E').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {user?.fullName || 'Explorer'}
                </p>
                <p className="text-[11px] text-indigo-600 dark:text-indigo-300 font-medium truncate">
                  Lv.{levelInfo.level} • {levelInfo.title}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 text-xs font-bold shrink-0">
              <Flame className="w-3.5 h-3.5" />
              {profile?.streakDays || 0}d
            </div>
          </div>

          <div className="mt-3">
            <div className="flex justify-between text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              <span>{levelInfo.totalXp} XP</span>
              <span>{levelInfo.progressPct}% to Lv.{levelInfo.level + 1}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-cosmos-950 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                const overdueCount = item.countKey === 'overdue' ? overdueTasks.length : 0;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                      active
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-cosmos-800/70'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400 dark:text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                          active ? 'bg-white/20 text-white' : 'bg-cyan-500/15 text-cyan-500'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {overdueCount > 0 && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                          active ? 'bg-white text-indigo-600' : 'bg-rose-500 text-white'
                        }`}
                      >
                        {overdueCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Sign Out */}
      <div className="p-3 border-t border-slate-200/70 dark:border-indigo-500/15">
        <button
          onClick={signOut}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-64 xl:w-72 shrink-0 h-screen sticky top-0">{content}</aside>

      {/* Mobile slide-over */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />
          <div className="relative w-72 max-w-[85vw] h-full z-10 animate-fade-in">{content}</div>
        </div>
      )}
    </>
  );
}
