import React, { useMemo, useState } from 'react';
import { Rocket, Plus, Trophy, Sparkles, Trash2, TrendingUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BADGE_DEFINITIONS, LIFE_AREA_MAP, LIFE_AREAS } from '../../utils/constants';
import ProgressRing from '../ui/ProgressRing';

const HORIZONS = [
  { id: '30d', label: '30-Day Horizon', badge: 'Short Sprint' },
  { id: '90d', label: '90-Day Horizon', badge: 'Quarter Transformation' },
  { id: '1y', label: '1-Year Horizon', badge: 'Long-Term North Star' },
];

export default function FutureSelfView() {
  const {
    futureSelfTargets,
    goals,
    tasks,
    profile,
    productivityScore,
    upsertFutureTarget,
    deleteFutureTarget,
  } = useApp();

  const [horizon, setHorizon] = useState('30d');
  const [title, setTitle] = useState('');
  const [visionNote, setVisionNote] = useState('');
  const [lifeArea, setLifeArea] = useState('personal_dev');
  const [targetMetric, setTargetMetric] = useState('');
  const [linkedGoalId, setLinkedGoalId] = useState('');
  const [error, setError] = useState('');

  const completedTasksCount = tasks.filter((t) => t.status === 'completed').length;
  const unlockedBadges = BADGE_DEFINITIONS.filter((b) => (profile?.unlockedBadges || []).includes(b.id));

  // Personalized motivational message based on actual progress
  const motivationalMessage = useMemo(() => {
    const streak = profile?.streakDays || 0;
    if (streak >= 7) {
      return `Your ${streak}-day consistency streak proves your Future Self is already taking shape. Keep protecting your daily deep-work rhythm.`;
    }
    if (completedTasksCount >= 5) {
      return `You've completed ${completedTasksCount} meaningful actions with a ${productivityScore}/100 Productivity Score. Small daily compounding beats occasional bursts.`;
    }
    return 'Every major transformation starts with one clear 30-day promise. Pick one target below and take a single 20-minute step today.';
  }, [profile?.streakDays, completedTasksCount, productivityScore]);

  const handleAddTarget = async (e) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Please enter a clear Future Self target (at least 3 characters).');
      return;
    }
    setError('');
    await upsertFutureTarget({
      horizon,
      title: title.trim(),
      visionNote: visionNote.trim(),
      lifeArea,
      targetMetric: targetMetric.trim() || 'Consistent weekly milestones',
      progress: 0,
      plannedPace: 20,
      linkedGoalId: linkedGoalId || null,
    });
    setTitle('');
    setVisionNote('');
    setTargetMetric('');
    setLinkedGoalId('');
  };

  const goalMap = useMemo(() => Object.fromEntries(goals.map((g) => [g.id, g])), [goals]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Message */}
      <div className="glass-card rounded-3xl p-6 bg-gradient-to-br from-violet-500/15 via-indigo-500/10 to-cyan-500/15">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <Rocket className="w-4 h-4" /> My Future Self Sanctuary
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Design Who You Are Becoming
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              &ldquo;{motivationalMessage}&rdquo;
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <ProgressRing progress={productivityScore} size={86} color="#06B6D4" sublabel="Alignment" />
          </div>
        </div>
      </div>

      {/* Add New Future Target */}
      <div className="glass-card rounded-3xl p-6">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">
          Set a 30-Day, 90-Day, or 1-Year Target
        </h2>

        <form onSubmit={handleAddTarget} className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {HORIZONS.map((h) => (
              <button
                type="button"
                key={h.id}
                onClick={() => setHorizon(h.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  horizon === h.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-cosmos-950/60 text-slate-600 dark:text-slate-300'
                }`}
              >
                {h.label}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Become fluent in Java & build 2 real apps"
              className="input-field"
              required
            />
            <input
              type="text"
              value={targetMetric}
              onChange={(e) => setTargetMetric(e.target.value)}
              placeholder="Measurable target (e.g., 40 hours practiced)"
              className="input-field"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <select value={lifeArea} onChange={(e) => setLifeArea(e.target.value)} className="input-field">
              {LIFE_AREAS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>

            <select value={linkedGoalId} onChange={(e) => setLinkedGoalId(e.target.value)} className="input-field">
              <option value="">Optional: Auto-sync progress with an AI Goal</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  Sync with: {g.title} ({g.progress}%)
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={2}
            value={visionNote}
            onChange={(e) => setVisionNote(e.target.value)}
            placeholder="Write a note to your Future Self about why this target matters..."
            className="input-field resize-none"
          />

          {error && <p className="text-xs text-rose-500">{error}</p>}

          <div className="flex justify-end">
            <button type="submit" className="btn-primary">
              <Plus className="w-4 h-4" /> Commit Future Target
            </button>
          </div>
        </form>
      </div>

      {/* Horizon Cards: Actual Progress vs Original Plan */}
      <div className="grid lg:grid-cols-3 gap-6">
        {HORIZONS.map((h) => {
          const items = futureSelfTargets.filter((t) => t.horizon === h.id);
          return (
            <div key={h.id} className="glass-card rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-indigo-500/15">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">{h.badge}</span>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{h.label}</h3>
                </div>
                <span className="text-xs font-mono text-slate-400">{items.length} target(s)</span>
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No {h.id} targets set yet.</p>
              ) : (
                <div className="space-y-3.5">
                  {items.map((item) => {
                    const linkedGoal = item.linkedGoalId ? goalMap[item.linkedGoalId] : null;
                    const actualProgress = linkedGoal ? linkedGoal.progress : item.progress;
                    const delta = actualProgress - (item.plannedPace || 25);
                    const area = LIFE_AREA_MAP[item.lifeArea];

                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl bg-slate-50 dark:bg-cosmos-950/60 border border-slate-200 dark:border-indigo-500/15 p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            {area && <span className={`text-[10px] font-bold ${area.color}`}>{area.label}</span>}
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h4>
                          </div>
                          <button
                            onClick={() => deleteFutureTarget(item.id)}
                            className="text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {item.visionNote && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 italic">&ldquo;{item.visionNote}&rdquo;</p>
                        )}

                        {item.targetMetric && (
                          <p className="text-[11px] text-indigo-400 font-medium">Target: {item.targetMetric}</p>
                        )}

                        {/* Actual vs Planned Pace Comparison */}
                        <div className="space-y-1.5 pt-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-500 dark:text-slate-400">
                              Actual: <strong className="text-cyan-400">{actualProgress}%</strong> vs Planned:{' '}
                              <strong>{item.plannedPace}%</strong>
                            </span>
                            <span className={delta >= 0 ? 'text-emerald-500 font-semibold' : 'text-amber-500 font-semibold'}>
                              {delta >= 0 ? `+${delta}% ahead` : `${delta}% behind`}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200 dark:bg-cosmos-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                              style={{ width: `${actualProgress}%` }}
                            />
                          </div>

                          {!linkedGoal && (
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={actualProgress}
                              onChange={(e) =>
                                upsertFutureTarget({ ...item, progress: Number(e.target.value) })
                              }
                              className="w-full accent-cyan-400 cursor-pointer"
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Achievements Showcase */}
      <div className="glass-card rounded-3xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" /> Milestones & Achievements Earned
          </h2>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> {completedTasksCount} total tasks finished
          </span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {unlockedBadges.length === 0 ? (
            <p className="text-xs text-slate-400">Complete your first task to unlock your first milestone badge!</p>
          ) : (
            unlockedBadges.map((b) => (
              <div
                key={b.id}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 text-xs font-semibold text-slate-800 dark:text-slate-100"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                {b.title}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

