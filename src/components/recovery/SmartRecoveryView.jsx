import React, { useEffect, useState } from 'react';
import { RefreshCw, HeartHandshake, Calendar, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PRIORITIES } from '../../utils/constants';
import { formatReadableDate } from '../../utils/dateUtils';
import { buildSmartRecoveryPlan } from '../../utils/gamification';

export default function SmartRecoveryView() {
  const { overdueTasks, tasks, profile, applySmartRecovery, toggleTaskComplete, setActiveView } = useApp();

  const [plan, setPlan] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());

  useEffect(() => {
    const generated = buildSmartRecoveryPlan(
      overdueTasks,
      tasks,
      profile?.settings?.dailyCapacityMinutes || 210
    );
    setPlan(generated);
    setSelectedIds(new Set(generated.map((g) => g.taskId)));
  }, [overdueTasks, tasks, profile?.settings?.dailyCapacityMinutes]);

  const toggleInclude = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const updateSuggestedDate = (taskId, newDate) => {
    setPlan((prev) =>
      prev.map((item) => (item.taskId === taskId ? { ...item, suggestedDate: newDate } : item))
    );
  };

  const handleApply = async () => {
    const chosen = plan.filter((p) => selectedIds.has(p.taskId));
    await applySmartRecovery(chosen);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Empathetic Header */}
      <div className="glass-card rounded-3xl p-6 bg-gradient-to-br from-emerald-500/10 via-indigo-500/10 to-cyan-500/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-emerald-500/15 text-emerald-400 shrink-0">
              <HeartHandshake className="w-7 h-7" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Smart Recovery System
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
                Missing a deadline doesn&apos;t mean failure — it&apos;s data. Let&apos;s gently recalibrate your unfinished tasks across upcoming days without overloading tomorrow.
              </p>
            </div>
          </div>

          {plan.length > 0 && (
            <button
              onClick={handleApply}
              disabled={selectedIds.size === 0}
              className="btn-primary shrink-0"
            >
              <RefreshCw className="w-4 h-4" />
              Reschedule {selectedIds.size} Task{selectedIds.size === 1 ? '' : 's'}
            </button>
          )}
        </div>
      </div>

      {overdueTasks.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Your Schedule Is Completely Clear!
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Zero overdue tasks right now. Keep pacing yourself sustainably or jump into your Daily Planner.
          </p>
          <button onClick={() => setActiveView('daily-planner')} className="btn-secondary mt-2">
            Go to Daily Planner
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Recommended Burnout-Free Recovery Plan ({plan.length})
            </h2>
            <span className="text-xs text-slate-400">
              Daily Cap: {profile?.settings?.dailyCapacityMinutes || 210} mins/day
            </span>
          </div>

          <div className="space-y-3">
            {plan.map((item) => {
              const pri = PRIORITIES[item.priority] || PRIORITIES.medium;
              const included = selectedIds.has(item.taskId);
              const isImportant = item.priority === 'urgent' || item.priority === 'high';

              return (
                <div
                  key={item.taskId}
                  className={`glass-card rounded-2xl p-4 transition-all ${
                    included ? 'border-cyan-500/35' : 'opacity-60'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={included}
                        onChange={() => toggleInclude(item.taskId)}
                        className="mt-1 w-4 h-4 accent-indigo-600 rounded"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                            {item.title}
                          </h3>
                          <span className={`px-2 py-0.5 rounded-lg border text-[11px] font-semibold ${pri.badge}`}>
                            {pri.label}
                          </span>
                          {isImportant && (
                            <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-500 text-[11px] font-bold">
                              Important Unfinished
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.reason}</p>
                        <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                          <span>Was due: {formatReadableDate(item.originalDate)}</span>
                          <ArrowRight className="w-3 h-3" />
                          <span className="text-cyan-400 font-semibold">
                            Suggested: {formatReadableDate(item.suggestedDate)}
                          </span>
                          <span>• {item.estimatedMinutes}m</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <input
                          type="date"
                          value={item.suggestedDate}
                          onChange={(e) => updateSuggestedDate(item.taskId, e.target.value)}
                          className="input-field py-1.5 px-2.5 text-xs w-auto"
                        />
                      </div>
                      <button
                        onClick={() => toggleTaskComplete(item.taskId)}
                        className="btn-secondary py-1.5 px-3 text-xs text-emerald-500"
                      >
                        Already Done
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

