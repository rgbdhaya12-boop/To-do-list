import React, { useMemo, useState } from 'react';
import {
  Sunrise,
  Moon,
  Sparkles,
  Clock,
  Star,
  CheckCircle2,
  Circle,
  GripVertical,
  Target,
  X,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ENERGY_LEVELS, PRIORITIES } from '../../utils/constants';
import { toLocalDateStr } from '../../utils/dateUtils';
import { computeSmartPriorityScore } from '../../utils/gamification';

const HOURS = Array.from({ length: 16 }, (_, i) => i + 7); // 07:00 to 22:00

function formatHour(h) {
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${suffix}`;
}

export default function SmartDailyPlannerView() {
  const {
    profile,
    tasks,
    overdueTasks,
    toggleTaskComplete,
    updateTask,
    completeMorningPlanning,
    completeEveningReview,
    startFocusOnTask,
    setActiveView,
    pushToast,
  } = useApp();

  const today = toLocalDateStr();
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [morningOpen, setMorningOpen] = useState(false);
  const [eveningOpen, setEveningOpen] = useState(false);

  const [selectedTopIds, setSelectedTopIds] = useState([]);
  const [morningEnergy, setMorningEnergy] = useState(profile?.energyLevel || 'medium');
  const [eveningNote, setEveningNote] = useState(profile?.lastEveningReflection || '');

  const todayTasks = useMemo(() => {
    const energy = profile?.energyLevel || 'medium';
    return tasks
      .filter((t) => t.dueDate === today)
      .sort((a, b) => computeSmartPriorityScore(b, energy) - computeSmartPriorityScore(a, energy));
  }, [tasks, today, profile?.energyLevel]);

  const top3Tasks = useMemo(() => todayTasks.filter((t) => t.isTopPriority).slice(0, 3), [todayTasks]);
  const unscheduledTasks = useMemo(
    () => todayTasks.filter((t) => t.scheduledHour === null || t.scheduledHour === undefined),
    [todayTasks]
  );

  const totalRemainingMins = useMemo(
    () =>
      todayTasks
        .filter((t) => t.status !== 'completed')
        .reduce((acc, t) => acc + (t.estimatedMinutes || 30), 0),
    [todayTasks]
  );

  const estimatedFinishTime = useMemo(() => {
    const d = new Date(Date.now() + totalRemainingMins * 60000);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }, [totalRemainingMins]);

  const handleAutoPrioritize = async () => {
    const energy = profile?.energyLevel || 'medium';
    const pending = todayTasks.filter((t) => t.status !== 'completed');
    const ranked = [...pending].sort(
      (a, b) => computeSmartPriorityScore(b, energy) - computeSmartPriorityScore(a, energy)
    );
    const topIds = new Set(ranked.slice(0, 3).map((t) => t.id));
    await Promise.all(
      pending.map((t) => updateTask(t.id, { isTopPriority: topIds.has(t.id) }))
    );
    pushToast('Auto-Prioritized!', 'Top 3 priorities selected based on urgency, energy & goals.', 'success');
  };

  const handleDropOnHour = async (hour) => {
    if (!draggedTaskId) return;
    await updateTask(draggedTaskId, { scheduledHour: hour, dueTime: `${String(hour).padStart(2, '0')}:00` });
    setDraggedTaskId(null);
    pushToast('Time Block Scheduled', `Task moved to ${formatHour(hour)}.`, 'info');
  };

  const handleDropOnTop3 = async () => {
    if (!draggedTaskId) return;
    await updateTask(draggedTaskId, { isTopPriority: true });
    setDraggedTaskId(null);
  };

  const openMorningModal = () => {
    setSelectedTopIds(top3Tasks.map((t) => t.id));
    setMorningEnergy(profile?.energyLevel || 'medium');
    setMorningOpen(true);
  };

  const togglePickTop = (id) => {
    setSelectedTopIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const submitMorning = (e) => {
    e.preventDefault();
    completeMorningPlanning(selectedTopIds, morningEnergy);
    setMorningOpen(false);
  };

  const submitEvening = (e) => {
    e.preventDefault();
    completeEveningReview(eveningNote);
    setEveningOpen(false);
  };

  const todayCompletedCount = todayTasks.filter((t) => t.status === 'completed').length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Smart Daily Planner
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Drag tasks into hourly time blocks, lock your Top 3 priorities, and run Morning & Evening rituals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button onClick={openMorningModal} className="btn-secondary text-xs sm:text-sm">
            <Sunrise className="w-4 h-4 text-amber-400" />
            Morning Planning
          </button>
          <button onClick={() => setEveningOpen(true)} className="btn-secondary text-xs sm:text-sm">
            <Moon className="w-4 h-4 text-violet-400" />
            Evening Review
          </button>
          <button onClick={handleAutoPrioritize} className="btn-primary text-xs sm:text-sm">
            <Sparkles className="w-4 h-4" />
            Auto-Prioritize
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Today&apos;s Load</p>
          <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">
            {todayCompletedCount}/{todayTasks.length} Tasks
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Remaining Time</p>
          <p className="text-xl font-bold text-cyan-500 mt-1">{totalRemainingMins} mins</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Est. Finish Time</p>
          <p className="text-xl font-bold text-indigo-400 mt-1">{estimatedFinishTime}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Ritual Status</p>
          <p className="text-sm font-semibold text-emerald-500 mt-1.5">
            {profile?.morningPlanningDoneDate === today ? '✓ Morning Planned' : 'Morning Pending'}
          </p>
        </div>
      </div>

      {/* Top 3 Priorities Drop Zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDropOnTop3}
        className="glass-card rounded-3xl p-5 border-amber-500/25"
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            Top 3 Priorities (Drag or star tasks here)
          </h2>
          <span className="text-xs text-slate-400">{top3Tasks.length}/3 locked</span>
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          {[0, 1, 2].map((slot) => {
            const task = top3Tasks[slot];
            if (!task) {
              return (
                <div
                  key={slot}
                  className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-indigo-500/20 p-4 flex items-center justify-center text-xs text-slate-400"
                >
                  Priority Slot #{slot + 1}
                </div>
              );
            }
            return (
              <div
                key={task.id}
                draggable
                onDragStart={() => setDraggedTaskId(task.id)}
                className="rounded-2xl bg-gradient-to-br from-amber-500/10 to-indigo-500/10 border border-amber-500/30 p-3.5 flex items-start justify-between gap-2 cursor-grab active:cursor-grabbing"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <button onClick={() => toggleTaskComplete(task.id)} className="mt-0.5 text-slate-400 hover:text-emerald-500">
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold truncate ${task.status === 'completed' ? 'line-through opacity-60' : 'text-slate-900 dark:text-white'}`}>
                      {task.title}
                    </p>
                    <span className="text-[11px] text-slate-400">{task.estimatedMinutes}m • {task.energyRequired} energy</span>
                  </div>
                </div>
                <button
                  onClick={() => updateTask(task.id, { isTopPriority: false })}
                  className="text-slate-400 hover:text-rose-500 text-xs"
                  title="Unpin"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Split: Unscheduled Backlog + Hourly Time Blocks */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Today's Backlog */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            if (draggedTaskId) {
              updateTask(draggedTaskId, { scheduledHour: null });
              setDraggedTaskId(null);
            }
          }}
          className="lg:col-span-5 glass-card rounded-3xl p-5 space-y-3 h-fit"
        >
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Today&apos;s Flexible Queue ({unscheduledTasks.length})
          </h2>
          <p className="text-xs text-slate-400">
            Drag any task onto an hour block on the right, or pick an hour directly.
          </p>

          <div className="space-y-2.5">
            {unscheduledTasks.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">All today&apos;s tasks are time-blocked!</p>
            ) : (
              unscheduledTasks.map((t) => (
                <div
                  key={t.id}
                  draggable
                  onDragStart={() => setDraggedTaskId(t.id)}
                  className="rounded-2xl bg-slate-50 dark:bg-cosmos-950/60 border border-slate-200 dark:border-indigo-500/15 p-3 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing hover:border-indigo-400/50 transition-all"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                    <button onClick={() => toggleTaskComplete(t.id)} className="text-slate-400 hover:text-emerald-500 shrink-0">
                      {t.status === 'completed' ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4" />}
                    </button>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium truncate ${t.status === 'completed' ? 'line-through opacity-60' : 'text-slate-900 dark:text-white'}`}>
                        {t.title}
                      </p>
                      <span className="text-[11px] text-slate-400">
                        {PRIORITIES[t.priority]?.label} • {t.estimatedMinutes}m
                      </span>
                    </div>
                  </div>

                  {/* Mobile-friendly hour assigner */}
                  <select
                    value=""
                    onChange={(e) => {
                      const hr = Number(e.target.value);
                      if (!Number.isNaN(hr)) updateTask(t.id, { scheduledHour: hr, dueTime: `${String(hr).padStart(2, '0')}:00` });
                    }}
                    className="rounded-lg bg-white dark:bg-cosmos-900 border border-slate-200 dark:border-indigo-500/20 text-[11px] px-2 py-1 text-slate-600 dark:text-slate-300"
                    aria-label="Schedule hour"
                  >
                    <option value="">Block...</option>
                    {HOURS.map((h) => (
                      <option key={h} value={h}>
                        {formatHour(h)}
                      </option>
                    ))}
                  </select>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Hourly Time-Blocking Timeline */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-5">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            Time-Blocked Schedule
          </h2>

          <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
            {HOURS.map((hour) => {
              const slotTasks = todayTasks.filter((t) => t.scheduledHour === hour);
              return (
                <div
                  key={hour}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropOnHour(hour)}
                  className={`flex items-stretch gap-3 rounded-2xl p-2.5 border transition-all ${
                    slotTasks.length > 0
                      ? 'bg-indigo-500/5 border-indigo-500/25'
                      : 'border-slate-200/60 dark:border-indigo-500/10 hover:border-cyan-400/40'
                  }`}
                >
                  <div className="w-20 shrink-0 text-xs font-mono font-semibold text-slate-400 pt-1">
                    {formatHour(hour)}
                  </div>
                  <div className="flex-1 space-y-1.5 min-h-[28px]">
                    {slotTasks.length === 0 ? (
                      <p className="text-[11px] text-slate-400/70 pt-1">Drop task here to schedule</p>
                    ) : (
                      slotTasks.map((t) => (
                        <div
                          key={t.id}
                          draggable
                          onDragStart={() => setDraggedTaskId(t.id)}
                          className="rounded-xl bg-white dark:bg-cosmos-900 border border-indigo-500/25 px-3 py-2 flex items-center justify-between gap-2 cursor-grab shadow-sm"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <button onClick={() => toggleTaskComplete(t.id)} className="text-slate-400 hover:text-emerald-500">
                              {t.status === 'completed' ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <Circle className="w-4 h-4" />
                              )}
                            </button>
                            <span className={`text-xs sm:text-sm font-semibold truncate ${t.status === 'completed' ? 'line-through opacity-60' : 'text-slate-900 dark:text-white'}`}>
                              {t.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[11px] text-slate-400">{t.estimatedMinutes}m</span>
                            <button
                              onClick={() => startFocusOnTask(t.id)}
                              className="p-1 text-cyan-500 hover:bg-cyan-500/10 rounded-lg"
                              title="Start Focus Mode"
                            >
                              <Target className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => updateTask(t.id, { scheduledHour: null })}
                              className="p-1 text-slate-400 hover:text-rose-500 rounded-lg"
                              title="Unschedule"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Morning Planning Modal */}
      {morningOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <div className="glass-card rounded-3xl max-w-lg w-full p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sunrise className="w-5 h-5 text-amber-400" /> Morning Planning Ritual
              </h3>
              <button onClick={() => setMorningOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={submitMorning} className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  1. How is your energy this morning?
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {Object.values(ENERGY_LEVELS).map((el) => (
                    <button
                      type="button"
                      key={el.id}
                      onClick={() => setMorningEnergy(el.id)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold ${
                        morningEnergy === el.id
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-slate-100 dark:bg-cosmos-950/70 border-slate-200 dark:border-indigo-500/20 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {el.emoji} {el.id.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  2. Confirm your Top 3 Priorities ({selectedTopIds.length}/3)
                </p>
                <div className="max-h-52 overflow-y-auto space-y-1.5">
                  {todayTasks.filter((t) => t.status !== 'completed').map((t) => {
                    const picked = selectedTopIds.includes(t.id);
                    return (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() => togglePickTop(t.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-between ${
                          picked
                            ? 'bg-amber-500/15 border-amber-500/40 text-slate-900 dark:text-white'
                            : 'bg-slate-50 dark:bg-cosmos-950/50 border-slate-200 dark:border-indigo-500/10 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <span className="truncate">{t.title}</span>
                        <span>{picked ? '★ Top 3' : 'Select'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setMorningOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Lock Morning Plan (+25 XP)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Evening Review Modal */}
      {eveningOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <div className="glass-card rounded-3xl max-w-lg w-full p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Moon className="w-5 h-5 text-violet-400" /> Evening Reflection & Review
              </h3>
              <button onClick={() => setEveningOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={submitEvening} className="space-y-4">
              <div className="rounded-2xl bg-slate-100 dark:bg-cosmos-950/60 p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">Today&apos;s Wins</p>
                  <p className="text-lg font-bold text-emerald-500">{todayCompletedCount} tasks completed</p>
                </div>
                {overdueTasks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setEveningOpen(false);
                      setActiveView('recovery');
                    }}
                    className="btn-secondary text-xs"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Recover {overdueTasks.length} unfinished
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  What went well today? Any lesson for tomorrow?
                </label>
                <textarea
                  rows={3}
                  value={eveningNote}
                  onChange={(e) => setEveningNote(e.target.value)}
                  placeholder="Write a brief reflection..."
                  className="input-field resize-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEveningOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Complete Review (+30 XP)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

