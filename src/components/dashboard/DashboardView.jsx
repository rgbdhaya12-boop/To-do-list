import React, { useMemo } from 'react';
import {
  Sparkles,
  Zap,
  Target,
  CheckCircle2,
  Circle,
  ArrowRight,
  RefreshCw,
  Sunrise,
  Moon,
  Clock,
  Flame,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ENERGY_LEVELS, LIFE_AREA_MAP, LIFE_AREAS, PRIORITIES } from '../../utils/constants';
import { addDays, toLocalDateStr } from '../../utils/dateUtils';
import ProgressRing from '../ui/ProgressRing';

export default function DashboardView({ onOpenNewTask }) {
  const {
    user,
    profile,
    tasks,
    goals,
    focusSessions,
    overdueTasks,
    energyRecommendedTasks,
    productivityScore,
    levelInfo,
    setEnergyLevel,
    toggleTaskComplete,
    setActiveView,
    startFocusOnTask,
  } = useApp();

  const today = toLocalDateStr();
  const todayTasks = useMemo(() => tasks.filter((t) => t.dueDate === today), [tasks, today]);
  const todayDone = todayTasks.filter((t) => t.status === 'completed').length;
  const todayPct = todayTasks.length > 0 ? Math.round((todayDone / todayTasks.length) * 100) : 0;

  const top3 = useMemo(() => {
    const pinned = todayTasks.filter((t) => t.isTopPriority && t.status !== 'completed');
    if (pinned.length >= 3) return pinned.slice(0, 3);
    const others = todayTasks.filter((t) => !t.isTopPriority && t.status !== 'completed');
    return [...pinned, ...others].slice(0, 3);
  }, [todayTasks]);

  const currentEnergy = profile?.energyLevel || 'medium';
  const energyMeta = ENERGY_LEVELS[currentEnergy];

  const energyMatches = useMemo(() => {
    return energyRecommendedTasks
      .filter((t) => {
        if (currentEnergy === 'low') return t.energyRequired === 'low' || (t.estimatedMinutes || 30) <= 25;
        if (currentEnergy === 'high') return t.energyRequired === 'high' || t.priority === 'urgent' || t.priority === 'high';
        return true;
      })
      .slice(0, 4);
  }, [energyRecommendedTasks, currentEnergy]);

  const weeklyFocusMins = useMemo(() => {
    const weekAgo = addDays(today, -6);
    return focusSessions
      .filter((s) => (s.mode === 'focus' || s.mode === 'custom') && toLocalDateStr(s.completedAt) >= weekAgo)
      .reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
  }, [focusSessions, today]);

  // 7-day completion sparkline
  const weekBars = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const dateStr = addDays(today, i - 6);
      const count = tasks.filter(
        (t) => t.status === 'completed' && t.completedAt && toLocalDateStr(t.completedAt) === dateStr
      ).length;
      const dayLabel = new Date(`${dateStr}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
      return { dateStr, dayLabel, count };
    });
  }, [tasks, today]);

  const maxBar = Math.max(3, ...weekBars.map((b) => b.count));

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Greeting + Ritual CTAs */}
      <div className="glass-card rounded-3xl p-6 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-500 dark:text-cyan-400">
              <Sparkles className="w-3.5 h-3.5" />
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
            <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {greeting}, {user?.fullName?.split(' ')[0] || 'Explorer'}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              You have <strong className="text-slate-800 dark:text-white">{todayTasks.length - todayDone}</strong> tasks
              remaining today and a <strong className="text-amber-500">{profile?.streakDays || 0}-day streak</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button onClick={() => setActiveView('daily-planner')} className="btn-secondary text-xs sm:text-sm">
              <Sunrise className="w-4 h-4 text-amber-400" />
              Morning Plan
            </button>
            <button onClick={() => setActiveView('ai-planner')} className="btn-primary text-xs sm:text-sm">
              <Sparkles className="w-4 h-4" />
              AI Goal-to-Task
            </button>
            <button onClick={onOpenNewTask} className="btn-secondary text-xs sm:text-sm">
              + Quick Task
            </button>
          </div>
        </div>
      </div>

      {/* Gentle Smart Recovery Alert (if overdue tasks exist) */}
      {overdueTasks.length > 0 && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-indigo-500/15 border border-amber-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-500 shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {overdueTasks.length} unfinished task{overdueTasks.length > 1 ? 's' : ''} ready for Smart Recovery
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Zero guilt — let TASKVERSE rebalance them gently across upcoming days without overloading tomorrow.
              </p>
            </div>
          </div>
          <button onClick={() => setActiveView('recovery')} className="btn-secondary shrink-0 text-xs">
            Recover Schedule <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4 Animated Progress Ring KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="glass-card-hover rounded-2xl p-4 flex items-center gap-4">
          <ProgressRing progress={todayPct} color="#06B6D4" sublabel="Today" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Daily Execution</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {todayDone}/{todayTasks.length} Done
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Keep steady momentum</p>
          </div>
        </div>

        <div className="glass-card-hover rounded-2xl p-4 flex items-center gap-4">
          <ProgressRing progress={productivityScore} color="#6366F1" sublabel="Score" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Productivity Score</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{productivityScore}/100</p>
            <p className="text-xs text-emerald-500 font-medium inline-flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Balanced & active
            </p>
          </div>
        </div>

        <div className="glass-card-hover rounded-2xl p-4 flex items-center gap-4">
          <ProgressRing progress={levelInfo.progressPct} color="#8B5CF6" label={`Lv.${levelInfo.level}`} sublabel="Rank" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{levelInfo.title}</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{levelInfo.totalXp} XP</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-500" /> {profile?.streakDays || 0} day streak
            </p>
          </div>
        </div>

        <div className="glass-card-hover rounded-2xl p-4 flex items-center gap-4">
          <ProgressRing
            progress={Math.min(100, Math.round((weeklyFocusMins / 180) * 100))}
            color="#10B981"
            label={`${(weeklyFocusMins / 60).toFixed(1)}h`}
            sublabel="Focus"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Weekly Focus</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{weeklyFocusMins} mins</p>
            <button onClick={() => setActiveView('focus')} className="text-xs text-cyan-500 hover:underline font-medium">
              Launch Focus Timer →
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Energy Meter Recommendations + Top 3 Priorities */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Productivity Energy Meter */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-emerald-400" />
                Productivity Energy Meter
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{energyMeta.subtitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 mb-5">
            {Object.values(ENERGY_LEVELS).map((lvl) => {
              const active = currentEnergy === lvl.id;
              return (
                <button
                  key={lvl.id}
                  onClick={() => setEnergyLevel(lvl.id)}
                  className={`rounded-2xl p-3 border text-left transition-all ${
                    active
                      ? `bg-gradient-to-br ${lvl.glow} border-indigo-500/50 shadow-md`
                      : 'bg-slate-50 dark:bg-cosmos-950/60 border-slate-200 dark:border-indigo-500/15 hover:border-indigo-400/40'
                  }`}
                >
                  <div className="text-lg">{lvl.emoji}</div>
                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {lvl.id.charAt(0).toUpperCase() + lvl.id.slice(1)}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            Recommended For Your Current Energy
          </p>
          <div className="space-y-2.5">
            {energyMatches.length === 0 ? (
              <p className="text-sm text-slate-400 py-4 text-center">All caught up! Add a task or generate a goal plan.</p>
            ) : (
              energyMatches.map((t) => {
                const pri = PRIORITIES[t.priority] || PRIORITIES.medium;
                const area = LIFE_AREA_MAP[t.category];
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50/90 dark:bg-cosmos-950/60 border border-slate-200/70 dark:border-indigo-500/10 hover:border-indigo-400/40 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() => toggleTaskComplete(t.id)}
                        className="text-slate-400 hover:text-emerald-500 shrink-0"
                      >
                        <Circle className="w-5 h-5" />
                      </button>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{t.title}</p>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className={`px-1.5 py-0.5 rounded border ${pri.badge}`}>{pri.label}</span>
                          {area && <span className={area.color}>{area.short}</span>}
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {t.estimatedMinutes}m
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => startFocusOnTask(t.id)}
                      className="btn-secondary py-1.5 px-3 text-xs shrink-0"
                    >
                      <Target className="w-3.5 h-3.5 text-cyan-400" /> Focus
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Top 3 Priorities + Weekly Activity Chart */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Today&apos;s Top 3 Priorities
              </h2>
              <button onClick={() => setActiveView('daily-planner')} className="text-xs font-semibold text-indigo-500 hover:underline">
                Open Planner →
              </button>
            </div>

            <div className="space-y-2.5">
              {top3.length === 0 ? (
                <p className="text-sm text-slate-400 py-4 text-center">No pending priorities for today yet.</p>
              ) : (
                top3.map((t, idx) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-cosmos-950/60 border border-slate-200/70 dark:border-indigo-500/15"
                  >
                    <span className="w-6 h-6 rounded-lg bg-indigo-600/20 text-indigo-500 dark:text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <button onClick={() => toggleTaskComplete(t.id)} className="text-slate-400 hover:text-emerald-500 shrink-0">
                      {t.status === 'completed' ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4" />}
                    </button>
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate flex-1">{t.title}</span>
                    <span className="text-[11px] font-mono text-slate-400">{t.estimatedMinutes}m</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 7-Day Completion Momentum */}
          <div className="glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">7-Day Completion Pulse</h2>
              <button onClick={() => setActiveView('insights')} className="text-xs font-semibold text-cyan-500 hover:underline">
                Full Insights →
              </button>
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
              {weekBars.map((bar) => {
                const heightPct = Math.max(12, Math.round((bar.count / maxBar) * 100));
                const isCurrent = bar.dateStr === today;
                return (
                  <div key={bar.dateStr} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] font-mono text-slate-400">{bar.count}</span>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-lg transition-all duration-500 ${
                          isCurrent
                            ? 'bg-gradient-to-t from-indigo-600 to-cyan-400'
                            : 'bg-indigo-500/30 dark:bg-indigo-500/25'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className={`text-[10px] font-medium ${isCurrent ? 'text-cyan-400 font-bold' : 'text-slate-400'}`}>
                      {bar.dayLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Active Goals & Life Balance Preview */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Active AI Goals</h2>
            <button onClick={() => setActiveView('ai-planner')} className="text-xs font-semibold text-indigo-500 hover:underline">
              Create Goal →
            </button>
          </div>
          {goals.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">No active goals yet. Try the AI Goal-to-Task Converter!</p>
          ) : (
            <div className="space-y-3">
              {goals.slice(0, 3).map((g) => (
                <div key={g.id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-cosmos-950/60 border border-slate-200/70 dark:border-indigo-500/15">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{g.title}</p>
                    <span className="text-xs font-mono font-bold text-cyan-500">{g.progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-cosmos-800 mt-2 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                      style={{ width: `${g.progress}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    {g.completedTasks}/{g.totalTasks} tasks complete • Target {g.targetDate}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Life Balance Snapshot</h2>
            <button onClick={() => setActiveView('balance')} className="text-xs font-semibold text-cyan-500 hover:underline">
              Explore Pillars →
            </button>
          </div>
          <div className="space-y-2.5">
            {LIFE_AREAS.map((area) => {
              const count = tasks.filter((t) => t.category === area.id).length;
              const pct = tasks.length > 0 ? Math.min(100, Math.round((count / Math.max(1, tasks.length)) * 220)) : 0;
              return (
                <div key={area.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-200">{area.label}</span>
                    <span className="text-slate-400">{count} tasks</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-cosmos-950 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(6, pct)}%`, backgroundColor: area.hex }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Evening Review Quick Prompt */}
      <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Moon className="w-5 h-5 text-violet-400 shrink-0" />
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            End your day mindfully with the <strong>Evening Review</strong> to celebrate wins & earn +30 XP.
          </p>
        </div>
        <button onClick={() => setActiveView('daily-planner')} className="btn-secondary text-xs shrink-0">
          Open Evening Review
        </button>
      </div>
    </div>
  );
}

