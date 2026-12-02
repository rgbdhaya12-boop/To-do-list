import React, { useMemo, useState } from 'react';
import { BarChart3, Clock, CheckCircle2, TrendingUp, Calendar, Timer, Target } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { addDays, getTimeOfDayBucket, toLocalDateStr } from '../../utils/dateUtils';
import ProgressRing from '../ui/ProgressRing';

export default function ProductivityInsightsView() {
  const { tasks, focusSessions, goals } = useApp();
  const [period, setPeriod] = useState('weekly'); // daily | weekly | monthly

  const today = toLocalDateStr();
  const windowDays = period === 'daily' ? 1 : period === 'weekly' ? 7 : 30;
  const startDate = addDays(today, -(windowDays - 1));
  const prevStartDate = addDays(startDate, -windowDays);

  const report = useMemo(() => {
    const inPeriod = (isoOrDate) => {
      if (!isoOrDate) return false;
      const d = isoOrDate.length === 10 ? isoOrDate : toLocalDateStr(isoOrDate);
      return d >= startDate && d <= today;
    };
    const inPrevPeriod = (isoOrDate) => {
      if (!isoOrDate) return false;
      const d = isoOrDate.length === 10 ? isoOrDate : toLocalDateStr(isoOrDate);
      return d >= prevStartDate && d < startDate;
    };

    const completedPeriod = tasks.filter((t) => t.status === 'completed' && inPeriod(t.completedAt || t.dueDate));
    const completedPrev = tasks.filter((t) => t.status === 'completed' && inPrevPeriod(t.completedAt || t.dueDate));
    const pendingTasks = tasks.filter((t) => t.status !== 'completed');

    const avgMinutes =
      completedPeriod.length > 0
        ? Math.round(
            completedPeriod.reduce((s, t) => s + (t.actualMinutes || t.estimatedMinutes || 30), 0) /
              completedPeriod.length
          )
        : 0;

    // Most productive day of week (all completed history)
    const allCompleted = tasks.filter((t) => t.status === 'completed');
    const byDay = {};
    const byBucket = { Morning: 0, Afternoon: 0, Evening: 0, Night: 0 };

    allCompleted.forEach((t) => {
      const ref = t.completedAt || `${t.dueDate}T10:00:00`;
      const dayName = new Date(ref).toLocaleDateString(undefined, { weekday: 'long' });
      byDay[dayName] = (byDay[dayName] || 0) + 1;
      const bucket = getTimeOfDayBucket(ref);
      byBucket[bucket] = (byBucket[bucket] || 0) + 1;
    });

    const mostProductiveDay =
      Object.entries(byDay).sort((a, b) => b[1] - a[1])[0]?.[0] || 'No data yet';
    const mostProductiveTime =
      Object.entries(byBucket).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Morning';

    const periodFocusMins = focusSessions
      .filter((s) => (s.mode === 'focus' || s.mode === 'custom') && inPeriod(s.completedAt))
      .reduce((acc, s) => acc + (s.durationMinutes || 0), 0);

    const goalAvgPct =
      goals.length > 0
        ? Math.round(goals.reduce((s, g) => s + (g.progress || 0), 0) / goals.length)
        : 0;

    const trendDelta =
      completedPrev.length === 0
        ? completedPeriod.length > 0
          ? 100
          : 0
        : Math.round(((completedPeriod.length - completedPrev.length) / completedPrev.length) * 100);

    // Build chart series
    const buckets = period === 'daily' ? 6 : period === 'weekly' ? 7 : 10;
    const stepDays = period === 'monthly' ? 3 : 1;
    const chartPoints = Array.from({ length: buckets }, (_, i) => {
      if (period === 'daily') {
        const label = ['6–9a', '9–12p', '12–3p', '3–6p', '6–9p', '9p+'][i];
        const count = completedPeriod.filter((t) => {
          const hr = t.completedAt ? new Date(t.completedAt).getHours() : 10;
          return hr >= 6 + i * 3 && hr < 9 + i * 3;
        }).length;
        return { label, count };
      }
      const dStart = addDays(startDate, i * stepDays);
      const dEnd = addDays(dStart, stepDays - 1);
      const count = tasks.filter((t) => {
        if (t.status !== 'completed') return false;
        const d = toLocalDateStr(t.completedAt || t.dueDate);
        return d >= dStart && d <= dEnd;
      }).length;
      const label = new Date(`${dStart}T12:00:00`).toLocaleDateString(undefined, {
        month: period === 'monthly' ? 'short' : undefined,
        day: 'numeric',
      });
      return { label, count };
    });

    return {
      completedCount: completedPeriod.length,
      pendingCount: pendingTasks.length,
      avgMinutes,
      mostProductiveDay,
      mostProductiveTime,
      focusHours: (periodFocusMins / 60).toFixed(1),
      goalAvgPct,
      trendDelta,
      chartPoints,
    };
  }, [tasks, focusSessions, goals, period, startDate, prevStartDate, today]);

  const maxChart = Math.max(3, ...report.chartPoints.map((p) => p.count));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <BarChart3 className="w-7 h-7 text-indigo-400" />
            Productivity Insights
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Understand your peak hours, focus velocity, and improvement trends across time.
          </p>
        </div>

        <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-cosmos-900 border border-slate-200 dark:border-indigo-500/15 self-start">
          {['daily', 'weekly', 'monthly'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                period === p ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tasks Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">{report.completedCount}</p>
          <p className={`text-xs mt-1 font-semibold ${report.trendDelta >= 0 ? 'text-emerald-500' : 'text-amber-500'}`}>
            {report.trendDelta >= 0 ? `+${report.trendDelta}%` : `${report.trendDelta}%`} vs previous {period}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tasks Pending</span>
            <Calendar className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">{report.pendingCount}</p>
          <p className="text-xs text-slate-400 mt-1">Active across workspace</p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Avg Completion Time</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">{report.avgMinutes}m</p>
          <p className="text-xs text-slate-400 mt-1">Per completed task</p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Focus Hours</span>
            <Timer className="w-4 h-4 text-violet-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">{report.focusHours}h</p>
          <p className="text-xs text-slate-400 mt-1">Deep distraction-free time</p>
        </div>
      </div>

      {/* Charts & Peak Habits */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              Productivity Trend ({period})
            </h2>
          </div>

          <div className="grid gap-3 items-end h-52 pt-4" style={{ gridTemplateColumns: `repeat(${report.chartPoints.length}, minmax(0, 1fr))` }}>
            {report.chartPoints.map((pt, idx) => {
              const hPct = Math.max(10, Math.round((pt.count / maxChart) * 100));
              return (
                <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-mono font-semibold text-cyan-400">{pt.count}</span>
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      className="w-full max-w-[38px] rounded-t-xl bg-gradient-to-t from-indigo-600 via-violet-500 to-cyan-400 transition-all duration-500"
                      style={{ height: `${hPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 truncate max-w-full">{pt.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="glass-card rounded-3xl p-6 flex items-center gap-4">
            <ProgressRing progress={report.goalAvgPct} color="#8B5CF6" sublabel="Goals" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Goal Completion</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{report.goalAvgPct}% Average</p>
              <p className="text-xs text-slate-400">Across {goals.length} active roadmap(s)</p>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-400" /> Peak Performance DNA
            </h3>
            <div className="rounded-2xl bg-slate-50 dark:bg-cosmos-950/60 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Most Productive Day</p>
              <p className="text-lg font-bold text-indigo-400 mt-0.5">{report.mostProductiveDay}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-cosmos-950/60 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Most Productive Time</p>
              <p className="text-lg font-bold text-cyan-400 mt-0.5">{report.mostProductiveTime}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

