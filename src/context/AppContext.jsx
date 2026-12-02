import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { storageService } from '../services/storageService';
import { addDays, getNextRecurringDate, isOverdue, toLocalDateStr } from '../utils/dateUtils';
import {
  calculateLevel,
  calculateProductivityScore,
  calculateTaskXp,
  computeSmartPriorityScore,
  evaluateUnlockedBadges,
} from '../utils/gamification';
import { adjustGoalPlanForMissedTasks } from '../services/aiService';

const AppContext = createContext(null);

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);

  const [profile, setProfile] = useState(null);
  const [goals, setGoals] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [focusSessions, setFocusSessions] = useState([]);
  const [futureSelfTargets, setFutureSelfTargets] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [activeView, setActiveView] = useState('dashboard');
  const [focusTaskId, setFocusTaskId] = useState(null);
  const [toasts, setToasts] = useState([]);

  const reminderFiredRef = useRef(new Set());

  const pushToast = useCallback((title, message = '', tone = 'info') => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, title, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addNotification = useCallback((type, title, message, alsoToast = false) => {
    const notif = {
      id: makeId('notif'),
      type,
      title,
      message,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev].slice(0, 40));

    if (alsoToast) pushToast(title, message, 'info');

    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted' &&
      profile?.settings?.notificationsEnabled !== false
    ) {
      try {
        new Notification(`TASKVERSE: ${title}`, { body: message });
      } catch {
        // Ignore browser notification restrictions
      }
    }
  }, [profile?.settings?.notificationsEnabled, pushToast]);

  // Apply theme class to <html>
  useEffect(() => {
    const theme = profile?.theme || 'dark';
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [profile?.theme]);

  // Initial session check
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const sessionUser = await storageService.getCurrentSession();
        if (mounted && sessionUser) {
          setUser(sessionUser);
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Load workspace whenever user changes
  useEffect(() => {
    if (!user) {
      setProfile(null);
      setGoals([]);
      setTasks([]);
      setFocusSessions([]);
      setFutureSelfTargets([]);
      setNotifications([]);
      return;
    }

    let mounted = true;
    setWorkspaceLoading(true);
    (async () => {
      try {
        const ws = await storageService.loadWorkspace(user);
        if (!mounted) return;
        setProfile(ws.profile);
        setGoals(ws.goals || []);
        setTasks(ws.tasks || []);
        setFocusSessions(ws.focusSessions || []);
        setFutureSelfTargets(ws.futureSelfTargets || []);
        setNotifications(ws.notifications || []);
      } catch (err) {
        pushToast('Workspace Error', err.message || 'Could not load your workspace.', 'error');
      } finally {
        if (mounted) setWorkspaceLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [user, pushToast]);

  // Persist workspace to local vault / profile sync whenever core state updates
  useEffect(() => {
    if (!user || !profile || workspaceLoading) return;
    const timer = setTimeout(() => {
      storageService
        .saveWorkspace(user.id, {
          profile,
          goals,
          tasks,
          focusSessions,
          futureSelfTargets,
          notifications,
        })
        .catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [user, profile, goals, tasks, focusSessions, futureSelfTargets, notifications, workspaceLoading]);

  // Periodic deadline & planning reminder checker
  useEffect(() => {
    if (!user || !profile) return;
    const checkReminders = () => {
      const now = new Date();
      const today = toLocalDateStr(now);
      const nowMins = now.getHours() * 60 + now.getMinutes();

      tasks.forEach((t) => {
        if (t.status === 'completed' || t.dueDate !== today || t.reminder === 'none' || !t.dueTime) return;
        const [h, m] = t.dueTime.split(':').map(Number);
        const dueMins = h * 60 + m;
        const offsetMap = { at_time: 0, '15m_before': 15, '1h_before': 60, '1d_before': 1440 };
        const triggerAt = dueMins - (offsetMap[t.reminder] ?? 0);
        const key = `${t.id}-${today}-${t.reminder}`;
        if (nowMins >= triggerAt && nowMins <= dueMins + 15 && !reminderFiredRef.current.has(key)) {
          reminderFiredRef.current.add(key);
          addNotification('deadline', 'Task Reminder', `"${t.title}" is scheduled for ${t.dueTime}.`, true);
        }
      });
    };

    checkReminders();
    const interval = setInterval(checkReminders, 60000);
    return () => clearInterval(interval);
  }, [user, profile, tasks, addNotification]);

  // Evaluate goal progress automatically from linked tasks
  const goalsWithProgress = useMemo(() => {
    return goals.map((g) => {
      const linked = tasks.filter((t) => t.goalId === g.id);
      const done = linked.filter((t) => t.status === 'completed').length;
      const computedProgress =
        linked.length > 0 ? Math.round((done / linked.length) * 100) : g.progress || 0;
      const status = linked.length > 0 && done === linked.length ? 'completed' : g.status || 'active';
      return {
        ...g,
        totalTasks: linked.length,
        completedTasks: done,
        progress: computedProgress,
        status,
      };
    });
  }, [goals, tasks]);

  const awardXpAndBadges = useCallback(
    (xpGain, { usedRecovery = false, nextTasks = tasks, nextGoals = goalsWithProgress, nextSessions = focusSessions, nextProfileOverrides = {} } = {}) => {
      setProfile((prev) => {
        if (!prev) return prev;
        const today = toLocalDateStr();
        const yesterday = addDays(today, -1);

        let streakDays = prev.streakDays || 0;
        if (xpGain > 0 && prev.lastActiveDate !== today) {
          streakDays = prev.lastActiveDate === yesterday ? streakDays + 1 : 1;
        }
        const longestStreak = Math.max(prev.longestStreak || 0, streakDays);

        const candidateProfile = {
          ...prev,
          ...nextProfileOverrides,
          streakDays,
          longestStreak,
          lastActiveDate: xpGain > 0 ? today : prev.lastActiveDate,
        };

        const unlocked = evaluateUnlockedBadges({
          tasks: nextTasks,
          goals: nextGoals,
          focusSessions: nextSessions,
          profile: candidateProfile,
          usedRecovery,
        });

        const badgeBonusXp = unlocked.reduce((s, b) => s + b.xpBonus, 0);
        const totalNewXp = (prev.xp || 0) + xpGain + badgeBonusXp;
        const oldLvl = calculateLevel(prev.xp || 0).level;
        const newLvl = calculateLevel(totalNewXp).level;

        if (unlocked.length > 0) {
          unlocked.forEach((b) => {
            addNotification('badge', `Badge Unlocked: ${b.title}!`, `${b.description} (+${b.xpBonus} XP)`, true);
          });
        }
        if (newLvl > oldLvl) {
          addNotification('level', `Level Up! Level ${newLvl}`, `You reached ${calculateLevel(totalNewXp).title}!`, true);
        }

        return {
          ...candidateProfile,
          xp: totalNewXp,
          level: newLvl,
          unlockedBadges: [...new Set([...(prev.unlockedBadges || []), ...unlocked.map((b) => b.id)])],
        };
      });
    },
    [tasks, goalsWithProgress, focusSessions, addNotification]
  );

  // ---------- Auth Actions ----------
  const signUp = async (payload) => {
    const u = await storageService.signUp(payload);
    setUser(u);
    pushToast('Welcome to TASKVERSE!', 'Your personalized workspace is ready.', 'success');
  };

  const signIn = async (payload) => {
    const u = await storageService.signIn(payload);
    setUser(u);
    pushToast('Welcome back!', `Signed in as ${u.fullName}.`, 'success');
  };

  const signInDemo = async () => {
    const u = await storageService.signInDemo();
    setUser(u);
    pushToast('Demo Workspace Active', 'Explore every AI, focus & gamification feature.', 'success');
  };

  const signOut = async () => {
    await storageService.signOut();
    setUser(null);
    setActiveView('dashboard');
  };

  // ---------- Profile & Settings Actions ----------
  const toggleTheme = () => {
    setProfile((prev) => (prev ? { ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' } : prev));
  };

  const setEnergyLevel = (energyLevel) => {
    setProfile((prev) => (prev ? { ...prev, energyLevel } : prev));
    pushToast('Energy Meter Updated', `Tasks are now tuned for ${energyLevel} energy.`, 'info');
  };

  const updateSettings = (partial) => {
    setProfile((prev) =>
      prev ? { ...prev, settings: { ...prev.settings, ...partial } } : prev
    );
    pushToast('Settings Saved', 'Your preferences have been updated.', 'success');
  };

  const completeMorningPlanning = (selectedTopIds = [], chosenEnergy) => {
    const today = toLocalDateStr();
    const nextTasks = tasks.map((t) =>
      t.dueDate === today ? { ...t, isTopPriority: selectedTopIds.includes(t.id) } : t
    );
    setTasks(nextTasks);
    if (user) storageService.upsertTasks(user.id, nextTasks.filter((t) => t.dueDate === today)).catch(() => {});

    const alreadyDone = profile?.morningPlanningDoneDate === today;
    awardXpAndBadges(alreadyDone ? 0 : 25, {
      nextTasks,
      nextProfileOverrides: {
        energyLevel: chosenEnergy || profile?.energyLevel || 'medium',
        morningPlanningDoneDate: today,
      },
    });
    pushToast('Morning Plan Locked', alreadyDone ? 'Top 3 priorities updated.' : '+25 XP earned for intentional planning!', 'success');
  };

  const completeEveningReview = (reflectionNote = '') => {
    const today = toLocalDateStr();
    const alreadyDone = profile?.eveningReviewDoneDate === today;
    awardXpAndBadges(alreadyDone ? 0 : 30, {
      nextProfileOverrides: {
        eveningReviewDoneDate: today,
        lastEveningReflection: reflectionNote,
      },
    });
    pushToast('Evening Review Complete', alreadyDone ? 'Reflection updated.' : '+30 XP earned! Rest well.', 'success');
  };

  // ---------- Task CRUD ----------
  const createTask = async (taskInput) => {
    const newTask = {
      id: makeId('task'),
      goalId: taskInput.goalId || null,
      title: taskInput.title.trim(),
      description: taskInput.description || '',
      category: taskInput.category || 'personal_dev',
      priority: taskInput.priority || 'medium',
      energyRequired: taskInput.energyRequired || 'medium',
      dueDate: taskInput.dueDate || toLocalDateStr(),
      dueTime: taskInput.dueTime || '09:00',
      scheduledHour: taskInput.scheduledHour ?? null,
      estimatedMinutes: Number(taskInput.estimatedMinutes) || 30,
      actualMinutes: 0,
      reminder: taskInput.reminder || 'none',
      status: 'todo',
      isTopPriority: Boolean(taskInput.isTopPriority),
      recurring: taskInput.recurring || 'none',
      subtasks: taskInput.subtasks || [],
      notes: taskInput.notes || '',
      completedAt: null,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
    if (user) await storageService.upsertTask(user.id, newTask).catch(() => {});
    pushToast('Task Created', `"${newTask.title}" added to your planner.`, 'success');
    return newTask;
  };

  const updateTask = async (taskId, patch) => {
    let updated = null;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        updated = { ...t, ...patch };
        return updated;
      })
    );
    if (user && updated) await storageService.upsertTask(user.id, updated).catch(() => {});
  };

  const deleteTask = async (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    if (user) await storageService.deleteTask(user.id, taskId).catch(() => {});
    pushToast('Task Removed', '', 'info');
  };

  const toggleTaskComplete = async (taskId) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    const becomingComplete = target.status !== 'completed';
    const updatedTarget = {
      ...target,
      status: becomingComplete ? 'completed' : 'todo',
      completedAt: becomingComplete ? new Date().toISOString() : null,
    };

    const extras = [];
    if (becomingComplete && target.recurring && target.recurring !== 'none') {
      const nextDate = getNextRecurringDate(target.dueDate, target.recurring);
      extras.push({
        ...target,
        id: makeId('task'),
        dueDate: nextDate,
        status: 'todo',
        completedAt: null,
        actualMinutes: 0,
        subtasks: (target.subtasks || []).map((s) => ({ ...s, done: false })),
        createdAt: new Date().toISOString(),
      });
    }

    const nextTasks = [...extras, ...tasks.map((t) => (t.id === taskId ? updatedTarget : t))];
    setTasks(nextTasks);

    if (user) {
      storageService.upsertTasks(user.id, [updatedTarget, ...extras]).catch(() => {});
    }

    if (becomingComplete) {
      const xp = calculateTaskXp(target);
      awardXpAndBadges(xp, { nextTasks });
      pushToast('Task Completed!', `+${xp} XP earned${extras.length ? ' • Next recurring date scheduled' : ''}.`, 'success');

      if (target.goalId) {
        const goal = goals.find((g) => g.id === target.goalId);
        const goalTasksAfter = nextTasks.filter((t) => t.goalId === target.goalId);
        const doneCount = goalTasksAfter.filter((t) => t.status === 'completed').length;
        if (goal && goalTasksAfter.length > 0 && doneCount === goalTasksAfter.length) {
          addNotification('milestone', 'Major Goal Completed!', `You completed 100% of "${goal.title}"!`, true);
        }
      }
    }
  };

  const toggleSubtask = async (taskId, subtaskId) => {
    let updated = null;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        updated = {
          ...t,
          subtasks: (t.subtasks || []).map((s) => (s.id === subtaskId ? { ...s, done: !s.done } : s)),
        };
        return updated;
      })
    );
    if (user && updated) await storageService.upsertTask(user.id, updated).catch(() => {});
  };

  // ---------- AI Goal Creation & Adjustment ----------
  const commitGeneratedGoal = async (plan) => {
    const today = toLocalDateStr();
    const goalId = makeId('goal');
    const newGoal = {
      id: goalId,
      title: plan.goalTitle,
      description: plan.summary,
      lifeArea: plan.lifeArea || 'personal_dev',
      targetDays: plan.targetDays || 30,
      startDate: today,
      targetDate: addDays(today, plan.targetDays || 30),
      dailyHours: plan.dailyHours || 1.5,
      milestones: plan.milestones || [],
      weeklyPlan: plan.weeklyPlan || [],
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    const newTasks = (plan.tasks || []).map((t, idx) => ({
      id: makeId(`gt-${idx}`),
      goalId,
      title: t.title,
      description: t.description || '',
      category: t.category || newGoal.lifeArea,
      priority: t.priority || 'medium',
      energyRequired: t.energyRequired || 'medium',
      dueDate: t.dueDate || addDays(today, t.dayOffset || idx),
      dueTime: t.dueTime || '09:30',
      scheduledHour: null,
      estimatedMinutes: t.estimatedMinutes || 35,
      actualMinutes: 0,
      reminder: '15m_before',
      status: 'todo',
      isTopPriority: idx === 0,
      recurring: 'none',
      subtasks: t.subtasks || [],
      notes: '',
      completedAt: null,
      createdAt: new Date().toISOString(),
    }));

    setGoals((prev) => [newGoal, ...prev]);
    setTasks((prev) => [...newTasks, ...prev]);

    if (user) {
      storageService.upsertGoal(user.id, newGoal).catch(() => {});
      storageService.upsertTasks(user.id, newTasks).catch(() => {});
    }

    addNotification('milestone', 'AI Goal Blueprint Committed', `"${newGoal.title}" created with ${newTasks.length} scheduled tasks.`, true);
    return newGoal;
  };

  const rebalanceGoal = async (goalId) => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return null;
    const goalTasks = tasks.filter((t) => t.goalId === goalId);
    const result = adjustGoalPlanForMissedTasks(goal, goalTasks, profile?.settings?.dailyCapacityMinutes || 210);
    if (result.adjustedTasks.length === 0) {
      pushToast('Already On Track', result.summary, 'info');
      return result;
    }

    const adjustedMap = new Map(result.adjustedTasks.map((t) => [t.id, t]));
    setTasks((prev) => prev.map((t) => adjustedMap.get(t.id) || t));
    setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...g, targetDate: result.newTargetDate } : g)));

    if (user) {
      storageService.upsertTasks(user.id, result.adjustedTasks).catch(() => {});
    }
    pushToast('Goal Plan Adjusted', result.summary, 'success');
    return result;
  };

  const deleteGoal = async (goalId) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
    setTasks((prev) => prev.map((t) => (t.goalId === goalId ? { ...t, goalId: null } : t)));
    if (user) await storageService.deleteGoal(user.id, goalId).catch(() => {});
    pushToast('Goal Deleted', 'Associated tasks were kept in your task list.', 'info');
  };

  // ---------- Focus Mode ----------
  const recordFocusSession = async ({ taskId, taskTitle, mode, durationMinutes }) => {
    const xpEarned = mode === 'focus' || mode === 'custom' ? Math.max(15, Math.round(durationMinutes * 1.4)) : 5;
    const session = {
      id: makeId('fs'),
      taskId: taskId || null,
      taskTitle: taskTitle || 'Deep Focus Session',
      mode,
      durationMinutes,
      xpEarned,
      completedAt: new Date().toISOString(),
    };

    const nextSessions = [session, ...focusSessions];
    setFocusSessions(nextSessions);

    let nextTasks = tasks;
    if (taskId && (mode === 'focus' || mode === 'custom')) {
      nextTasks = tasks.map((t) =>
        t.id === taskId ? { ...t, actualMinutes: (t.actualMinutes || 0) + durationMinutes } : t
      );
      setTasks(nextTasks);
      const changed = nextTasks.find((t) => t.id === taskId);
      if (user && changed) storageService.upsertTask(user.id, changed).catch(() => {});
    }

    if (user) storageService.insertFocusSession(user.id, session).catch(() => {});

    awardXpAndBadges(xpEarned, { nextSessions, nextTasks });
    addNotification('focus', 'Focus Session Complete!', `${durationMinutes}m logged on "${session.taskTitle}" (+${xpEarned} XP).`, true);
  };

  // ---------- Smart Recovery ----------
  const applySmartRecovery = async (suggestions = []) => {
    if (suggestions.length === 0) return;
    const map = new Map(suggestions.map((s) => [s.taskId, s.suggestedDate]));
    const updatedTasks = [];

    const nextTasks = tasks.map((t) => {
      if (!map.has(t.id)) return t;
      const upd = { ...t, dueDate: map.get(t.id), scheduledHour: null };
      updatedTasks.push(upd);
      return upd;
    });

    setTasks(nextTasks);
    if (user) storageService.upsertTasks(user.id, updatedTasks).catch(() => {});
    awardXpAndBadges(20, { usedRecovery: true, nextTasks });
    pushToast('Schedule Recovered!', `${updatedTasks.length} task(s) gently rebalanced without overload.`, 'success');
  };

  // ---------- Future Self Targets ----------
  const upsertFutureTarget = async (targetInput) => {
    const item = {
      id: targetInput.id || makeId('future'),
      horizon: targetInput.horizon || '30d',
      title: targetInput.title.trim(),
      visionNote: targetInput.visionNote || '',
      lifeArea: targetInput.lifeArea || 'personal_dev',
      targetMetric: targetInput.targetMetric || '',
      progress: Number(targetInput.progress) || 0,
      plannedPace: Number(targetInput.plannedPace) || 25,
      linkedGoalId: targetInput.linkedGoalId || null,
      createdAt: targetInput.createdAt || new Date().toISOString(),
    };

    setFutureSelfTargets((prev) => {
      const exists = prev.some((x) => x.id === item.id);
      return exists ? prev.map((x) => (x.id === item.id ? item : x)) : [...prev, item];
    });
    if (user) storageService.upsertFutureTarget(user.id, item).catch(() => {});
    pushToast('Future Self Updated', `"${item.title}" saved.`, 'success');
  };

  const deleteFutureTarget = async (id) => {
    setFutureSelfTargets((prev) => prev.filter((x) => x.id !== id));
    if (user) storageService.deleteFutureTarget(user.id, id).catch(() => {});
  };

  // ---------- Notifications ----------
  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // ---------- Derived Metrics ----------
  const overdueTasks = useMemo(() => tasks.filter(isOverdue), [tasks]);

  const energyRecommendedTasks = useMemo(() => {
    const energy = profile?.energyLevel || 'medium';
    return tasks
      .filter((t) => t.status !== 'completed')
      .map((t) => ({ ...t, smartScore: computeSmartPriorityScore(t, energy) }))
      .sort((a, b) => b.smartScore - a.smartScore);
  }, [tasks, profile?.energyLevel]);

  const productivityScore = useMemo(
    () => calculateProductivityScore({ tasks, focusSessions, profile: profile || {}, goals: goalsWithProgress }),
    [tasks, focusSessions, profile, goalsWithProgress]
  );

  const levelInfo = useMemo(() => calculateLevel(profile?.xp || 0), [profile?.xp]);

  const startFocusOnTask = (taskId) => {
    setFocusTaskId(taskId);
    setActiveView('focus');
  };

  const value = {
    user,
    authLoading,
    workspaceLoading,
    backendMode: storageService.getBackendMode(),
    profile,
    goals: goalsWithProgress,
    tasks,
    focusSessions,
    futureSelfTargets,
    notifications,
    overdueTasks,
    energyRecommendedTasks,
    productivityScore,
    levelInfo,
    activeView,
    setActiveView,
    focusTaskId,
    setFocusTaskId,
    startFocusOnTask,
    toasts,
    pushToast,
    dismissToast,
    signUp,
    signIn,
    signInDemo,
    signOut,
    toggleTheme,
    setEnergyLevel,
    updateSettings,
    completeMorningPlanning,
    completeEveningReview,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    toggleSubtask,
    commitGeneratedGoal,
    rebalanceGoal,
    deleteGoal,
    recordFocusSession,
    applySmartRecovery,
    upsertFutureTarget,
    deleteFutureTarget,
    addNotification,
    markAllNotificationsRead,
    clearNotifications,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
