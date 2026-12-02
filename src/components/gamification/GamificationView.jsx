import React, { useMemo } from 'react';
import {
  Trophy,
  Flame,
  Sparkles,
  Sunrise,
  Target,
  Compass,
  Brain,
  RefreshCw,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BADGE_DEFINITIONS, WEEKLY_CHALLENGES } from '../../utils/constants';
import { addDays, toLocalDateStr } from '../../utils/dateUtils';
import ProgressRing from '../ui/ProgressRing';

const ICON_MAP = {
  Sparkles,
  Sunrise,
  Target,
  Flame,
  Trophy,
  Compass,
  Brain,
  RefreshCw,
};

export default function GamificationView() {
  const { profile, tasks, focusSessions, levelInfo, productivityScore } = useApp();

  const unlockedSet = useMemo(() => new Set(profile?.unlockedBadges || []), [profile?.unlockedBadges]);
  const today = toLocalDateStr();
  const weekStart = addDays(today, -6);

  const challengeMetrics = useMemo(() => {
    const weeklyTasksCompleted = tasks.filter(
      (t) => t.status === 'completed' && toLocalDateStr(t.completedAt || t.dueDate) >= weekStart
    ).length;

    const weeklyFocusSessions = focusSessions.filter(
      (s) => (s.mode === 'focus' || s.mode === 'custom') && toLocalDateStr(s.completedAt) >= weekStart
    ).length;

    const activeLifeAreas = new Set(tasks.filter((t) => t.status === 'completed').map((t) => t.category)).size;

    return { weeklyTasksCompleted, weeklyFocusSessions, activeLifeAreas };
  }, [tasks, focusSessions, weekStart]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Trophy className="w-7 h-7 text-amber-400" />
          Gamification & Achievement Vault
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Every completed task, focus sprint, and recovery builds XP, streaks, and lasting mastery.
        </p>
      </div>

      {/* Level & Score Banner */}
      <div className="glass-card rounded-3xl p-6 bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-cyan-500/15">
        <div className="grid md:grid-cols-3 gap-6 items-center">
          <div className="flex items-center gap-4">
            <ProgressRing
              progress={levelInfo.progressPct}
              size={96}
              color="#6366F1"
              label={`Lv.${levelInfo.level}`}
              sublabel="Level"
            />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">Current Rank</span>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">{levelInfo.title}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-300 mt-1">
                {levelInfo.currentLevelXp}/{levelInfo.neededForNext} XP to Level {levelInfo.level + 1}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-around rounded-2xl bg-white/60 dark:bg-cosmos-950/60 p-4 border border-slate-200/70 dark:border-indigo-500/15">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-amber-500 font-bold text-2xl">
                <Flame className="w-6 h-6" /> {profile?.streakDays || 0}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Current Streak</p>
            </div>
            <div className="h-10 w-px bg-slate-200 dark:bg-indigo-500/20" />
            <div className="text-center">
              <p className="text-2xl font-bold text-indigo-400">{profile?.longestStreak || 0}</p>
              <p className="text-xs text-slate-400 mt-0.5">Best Streak</p>
            </div>
          </div>

          <div className="flex items-center gap-4 justify-start md:justify-end">
            <ProgressRing progress={productivityScore} size={88} color="#10B981" sublabel="Score" />
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">Productivity Score</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{productivityScore} / 100</p>
              <p className="text-xs text-emerald-500">{unlockedSet.size}/{BADGE_DEFINITIONS.length} Badges</p>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Challenges */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Weekly Challenges</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {WEEKLY_CHALLENGES.map((ch) => {
            const val = challengeMetrics[ch.metric] || 0;
            const pct = Math.min(100, Math.round((val / ch.target) * 100));
            const done = val >= ch.target;
            return (
              <div
                key={ch.id}
                className={`rounded-2xl p-4 border ${
                  done
                    ? 'bg-emerald-500/10 border-emerald-500/35'
                    : 'bg-slate-50 dark:bg-cosmos-950/60 border-slate-200 dark:border-indigo-500/15'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ch.title}</h3>
                  <span className="text-xs font-mono font-bold text-amber-500">+{ch.xpReward} XP</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{ch.description}</p>
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] font-semibold mb-1">
                    <span className={done ? 'text-emerald-500' : 'text-slate-400'}>
                      {done ? 'Completed!' : `${val} / ${ch.target}`}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-cosmos-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        done ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-cyan-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievement Badges Grid */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Achievement Badges ({unlockedSet.size} / {BADGE_DEFINITIONS.length} Unlocked)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = unlockedSet.has(badge.id);
            const Icon = ICON_MAP[badge.icon] || Trophy;
            return (
              <div
                key={badge.id}
                className={`glass-card rounded-2xl p-5 flex flex-col justify-between transition-all ${
                  unlocked ? 'border-indigo-500/35 shadow-glow' : 'opacity-60 grayscale-[40%]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${badge.gradient} flex items-center justify-center text-white shadow-md`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-500">
                        <CheckCircle2 className="w-4 h-4" /> Unlocked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                        <Lock className="w-3.5 h-3.5" /> Locked
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{badge.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{badge.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-indigo-500/10 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Reward</span>
                  <span className="font-mono font-bold text-amber-500">+{badge.xpBonus} XP</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

