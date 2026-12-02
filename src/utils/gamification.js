import { BADGE_DEFINITIONS, LEVEL_TITLES, PRIORITIES } from './constants';
import { addDays, diffDays, toLocalDateStr } from './dateUtils';

export function xpForLevel(level) {
  if (level <= 1) return 0;
  return Math.round(120 * Math.pow(level - 1, 1.45));
}

export function calculateLevel(totalXp = 0) {
  let level = 1;
  while (totalXp >= xpForLevel(level + 1) && level < 50) {
    level += 1;
  }
  const currentFloor = xpForLevel(level);
  const nextFloor = xpForLevel(level + 1);
  const span = Math.max(1, nextFloor - currentFloor);
  const progressPct = Math.min(100, Math.round(((totalXp - currentFloor) / span) * 100));
  const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

  return {
    level,
    title,
    totalXp,
    currentLevelXp: totalXp - currentFloor,
    neededForNext: nextFloor - currentFloor,
    progressPct,
  };
}

export function calculateTaskXp(task) {
  const base = PRIORITIES[task?.priority]?.xp || 20;
  const durationBonus = Math.min(35, Math.round((task?.estimatedMinutes || 25) / 10) * 3);
  return base + durationBonus;
}

export function computeSmartPriorityScore(task, userEnergy = 'medium') {
  if (!task || task.status === 'completed') return -1;
  const today = toLocalDateStr();
  let score = (PRIORITIES[task.priority]?.weight || 2) * 25;

  if (task.isTopPriority) score += 40;
  if (task.goalId) score += 12;

  if (task.dueDate) {
    const daysLeft = diffDays(today, task.dueDate);
    if (daysLeft < 0) score += 45;
    else if (daysLeft === 0) score += 35;
    else if (daysLeft === 1) score += 20;
    else if (daysLeft <= 3) score += 10;
  }

  // Energy match boost
  if (task.energyRequired === userEnergy) score += 30;
  else if (userEnergy === 'low' && (task.estimatedMinutes || 30) <= 20) score += 22;
  else if (userEnergy === 'high' && (task.priority === 'urgent' || task.priority === 'high')) score += 18;

  return score;
}

export function calculateProductivityScore({ tasks = [], focusSessions = [], profile = {}, goals = [] }) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const completionRate = total > 0 ? completed / total : 0.6;

  const streakScore = Math.min(1, (profile.streakDays || 0) / 7);
  const focusMins = focusSessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
  const focusScore = Math.min(1, focusMins / 180);

  const completedCategories = new Set(
    tasks.filter((t) => t.status === 'completed').map((t) => t.category)
  );
  const balanceScore = Math.min(1, completedCategories.size / 4);

  const activeGoalsProgress =
    goals.length > 0
      ? goals.reduce((acc, g) => acc + (g.progress || 0), 0) / (goals.length * 100)
      : 0.5;

  const composite = Math.round(
    completionRate * 35 + streakScore * 25 + focusScore * 20 + balanceScore * 10 + activeGoalsProgress * 10
  );
  return Math.max(10, Math.min(100, composite));
}

export function evaluateUnlockedBadges({ tasks = [], goals = [], focusSessions = [], profile = {}, usedRecovery = false }) {
  const already = new Set(profile.unlockedBadges || []);
  const newlyUnlocked = [];

  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const focusOnlySessions = focusSessions.filter((s) => s.mode === 'focus' || s.mode === 'custom');
  const totalFocusMinutes = focusOnlySessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
  const completedAreas = new Set(completedTasks.map((t) => t.category));
  const morningTaskCompleted = completedTasks.some((t) => {
    if (!t.completedAt) return false;
    return new Date(t.completedAt).getHours() < 12;
  });

  const checks = {
    first_spark: completedTasks.length >= 1,
    early_bird: Boolean(profile.morningPlanningDoneDate) && morningTaskCompleted,
    focus_master: focusOnlySessions.length >= 3,
    consistency_king: (profile.streakDays || 0) >= 7 || (profile.longestStreak || 0) >= 7,
    goal_crusher: goals.some((g) => g.status === 'completed' || g.progress >= 100),
    life_harmonizer: completedAreas.size >= 4,
    deep_worker: totalFocusMinutes >= 120,
    recovery_phoenix: usedRecovery || already.has('recovery_phoenix'),
  };

  for (const badge of BADGE_DEFINITIONS) {
    if (!already.has(badge.id) && checks[badge.id]) {
      newlyUnlocked.push(badge);
    }
  }
  return newlyUnlocked;
}

export function buildSmartRecoveryPlan(overdueTasks = [], allTasks = [], dailyCapacityMinutes = 210) {
  const today = toLocalDateStr();
  const activeFuture = allTasks.filter((t) => t.status !== 'completed' && t.dueDate >= today);

  // Track scheduled minutes per future date
  const loadByDate = {};
  for (const t of activeFuture) {
    loadByDate[t.dueDate] = (loadByDate[t.dueDate] || 0) + (t.estimatedMinutes || 30);
  }

  // Sort overdue by priority & importance first so critical tasks recover sooner
  const sorted = [...overdueTasks].sort(
    (a, b) => (PRIORITIES[b.priority]?.weight || 2) - (PRIORITIES[a.priority]?.weight || 2)
  );

  const suggestions = [];
  for (const task of sorted) {
    const mins = task.estimatedMinutes || 30;
    let offset = 0;
    let chosenDate = today;

    // Look ahead up to 14 days to avoid overloading any single day
    while (offset < 14) {
      const candidate = addDays(today, offset);
      const currentLoad = loadByDate[candidate] || 0;
      if (currentLoad + mins <= dailyCapacityMinutes || offset === 13) {
        chosenDate = candidate;
        loadByDate[candidate] = currentLoad + mins;
        break;
      }
      offset += 1;
    }

    suggestions.push({
      taskId: task.id,
      title: task.title,
      priority: task.priority,
      estimatedMinutes: mins,
      originalDate: task.dueDate,
      suggestedDate: chosenDate,
      reason:
        chosenDate === today
          ? 'Fits comfortably into today without exceeding your healthy focus cap.'
          : `Placed on ${chosenDate} to keep tomorrow balanced and burnout-free.`,
    });
  }

  return suggestions;
}

