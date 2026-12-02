import React, { useState } from 'react';
import {
  Sparkles,
  Loader2,
  Calendar,
  Clock,
  CheckCircle2,
  Trash2,
  RefreshCw,
  Layers,
  Flag,
  Wand2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GOAL_EXAMPLES, LIFE_AREA_MAP, LIFE_AREAS, PRIORITIES } from '../../utils/constants';
import { generateGoalPlan, hasExternalAiConfigured } from '../../services/aiService';
import { isOverdue } from '../../utils/dateUtils';

export default function AiGoalPlannerView() {
  const { goals, tasks, commitGeneratedGoal, rebalanceGoal, deleteGoal, pushToast } = useApp();

  const [goalText, setGoalText] = useState('');
  const [targetDays, setTargetDays] = useState(30);
  const [dailyHours, setDailyHours] = useState(1.5);
  const [lifeArea, setLifeArea] = useState('education');
  const [generating, setGenerating] = useState(false);
  const [draftPlan, setDraftPlan] = useState(null);
  const [error, setError] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (goalText.trim().length < 5) {
      setError('Please describe your goal in a few words (e.g., "I want to learn Java in 30 days").');
      return;
    }
    setError('');
    setGenerating(true);
    try {
      const plan = await generateGoalPlan({
        goalText: goalText.trim(),
        targetDays: Number(targetDays) || 30,
        dailyHours: Number(dailyHours) || 1.5,
        lifeArea,
      });
      setDraftPlan({ ...plan, dailyHours: Number(dailyHours) || 1.5 });
      pushToast('Blueprint Generated!', `${plan.tasks.length} actionable tasks & milestones ready to review.`, 'success');
    } catch (err) {
      setError(err.message || 'Could not generate goal plan.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCommitDraft = async () => {
    if (!draftPlan) return;
    await commitGeneratedGoal(draftPlan);
    setDraftPlan(null);
    setGoalText('');
  };

  const removeDraftTask = (idx) => {
    setDraftPlan((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Sparkles className="w-7 h-7 text-cyan-400" />
            AI Goal-to-Task Converter
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Describe any big goal in natural language — AI decomposes it into milestones, weekly themes, deadlines & time estimates.
          </p>
        </div>
        <span className="self-start sm:self-auto px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-500 dark:text-cyan-300 border border-indigo-500/30">
          {hasExternalAiConfigured() ? 'Gemini 3.8 Flash Connected' : 'Smart Goal Engine Active'}
        </span>
      </div>

      {/* Goal Input Card */}
      <div className="glass-card rounded-3xl p-6">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              What do you want to achieve?
            </label>
            <textarea
              rows={2}
              value={goalText}
              onChange={(e) => setGoalText(e.target.value)}
              placeholder="e.g., I want to learn Java in 30 days and build a portfolio project..."
              className="input-field text-base resize-none"
            />
          </div>

          {/* Example Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Try an example:</span>
            {GOAL_EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setGoalText(ex)}
                className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-cosmos-950/70 border border-slate-200 dark:border-indigo-500/20 text-slate-600 dark:text-slate-300 hover:border-cyan-400/60 hover:text-cyan-400 transition-all"
              >
                {ex}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Target Timeframe (Days)
              </label>
              <input
                type="number"
                min={3}
                max={180}
                value={targetDays}
                onChange={(e) => setTargetDays(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Daily Focus Capacity (Hours)
              </label>
              <input
                type="number"
                min={0.5}
                max={10}
                step={0.5}
                value={dailyHours}
                onChange={(e) => setDailyHours(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Primary Life Area
              </label>
              <select value={lifeArea} onChange={(e) => setLifeArea(e.target.value)} className="input-field">
                {LIFE_AREAS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-500">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <button type="submit" disabled={generating} className="btn-primary px-6 py-3">
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Architecting Your Plan...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  Generate AI Action Plan
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Draft Blueprint Review */}
      {draftPlan && (
        <div className="glass-card rounded-3xl p-6 border-2 border-cyan-500/40 space-y-5 animate-slide-up">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-indigo-500/15">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-500">
                Generated Blueprint • {draftPlan.targetDays} Days
              </span>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {draftPlan.goalTitle}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{draftPlan.summary}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={() => setDraftPlan(null)} className="btn-secondary text-xs">
                Discard
              </button>
              <button onClick={handleCommitDraft} className="btn-primary text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4" />
                Commit Plan ({draftPlan.tasks.length} Tasks)
              </button>
            </div>
          </div>

          {/* Weekly Action Plan */}
          {draftPlan.weeklyPlan?.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-400" /> Weekly Action Plan
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {draftPlan.weeklyPlan.map((w) => (
                  <div
                    key={w.week}
                    className="rounded-2xl bg-slate-50 dark:bg-cosmos-950/60 border border-slate-200 dark:border-indigo-500/15 p-3.5"
                  >
                    <span className="text-[11px] font-bold text-indigo-500">Week {w.week}</span>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{w.theme}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{w.focus}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Milestones */}
          {draftPlan.milestones?.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5 text-amber-400" /> Milestones
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {draftPlan.milestones.map((m) => (
                  <div
                    key={m.id}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs"
                  >
                    <span className="font-bold text-amber-500">Day {m.dayOffset}:</span>{' '}
                    <span className="font-semibold text-slate-800 dark:text-slate-100">{m.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Generated Tasks Preview */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Generated Daily Tasks ({draftPlan.tasks.length})
            </h3>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {draftPlan.tasks.map((t, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-cosmos-950/60 border border-slate-200/80 dark:border-indigo-500/15"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{t.title}</p>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {t.dueDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {t.estimatedMinutes}m
                      </span>
                      <span className={`px-1.5 py-0.5 rounded border ${PRIORITIES[t.priority]?.badge}`}>
                        {t.priority}
                      </span>
                      <span>⚡ {t.energyRequired}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeDraftTask(idx)}
                    className="text-slate-400 hover:text-rose-500 p-1.5 shrink-0"
                    title="Remove from draft"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Active Goals List */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Your Active Goal Roadmaps ({goals.length})
        </h2>

        {goals.length === 0 ? (
          <div className="glass-card rounded-3xl p-8 text-center">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              No goals yet. Enter a goal above and let TASKVERSE generate your step-by-step roadmap!
            </p>
          </div>
        ) : (
          goals.map((goal) => {
            const area = LIFE_AREA_MAP[goal.lifeArea];
            const goalTasks = tasks.filter((t) => t.goalId === goal.id);
            const missedCount = goalTasks.filter(isOverdue).length;

            return (
              <div key={goal.id} className="glass-card rounded-3xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {area && (
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${area.bg} ${area.color}`}>
                          {area.label}
                        </span>
                      )}
                      <span className="text-xs text-slate-400">
                        {goal.startDate} → {goal.targetDate}
                      </span>
                      {missedCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-500 border border-amber-500/30">
                          {missedCount} missed task{missedCount > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-1.5">
                      {goal.title}
                    </h3>
                    {goal.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{goal.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {missedCount > 0 && (
                      <button
                        onClick={() => rebalanceGoal(goal.id)}
                        className="btn-secondary py-2 px-3 text-xs border-amber-500/30 text-amber-500"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Adjust Plan
                      </button>
                    )}
                    <button
                      onClick={() => deleteGoal(goal.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                      title="Delete goal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-500 dark:text-slate-400">
                      {goal.completedTasks}/{goal.totalTasks} tasks completed
                    </span>
                    <span className="text-cyan-500 font-mono">{goal.progress}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-cosmos-950 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 transition-all duration-500"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                </div>

                {/* Milestones */}
                {goal.milestones?.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {goal.milestones.map((m) => (
                      <span
                        key={m.id}
                        className="px-2.5 py-1 rounded-xl text-[11px] bg-slate-100 dark:bg-cosmos-950/70 border border-slate-200 dark:border-indigo-500/15 text-slate-600 dark:text-slate-300"
                      >
                        🏁 {m.title} ({m.targetDate})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

