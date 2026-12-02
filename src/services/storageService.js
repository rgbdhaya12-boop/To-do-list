import { isSupabaseConfigured, supabase } from './supabaseClient';
import { createStarterWorkspace } from './seedData';

const USERS_INDEX_KEY = 'taskverse_local_users_v1';
const SESSION_KEY = 'taskverse_local_session_v1';
const VAULT_PREFIX = 'taskverse_vault_v1_';

async function hashPassword(password, salt) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder().encode(`${salt}:${password}`);
    const digest = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `${salt}:${password}`;
}

function readLocalUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_INDEX_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  localStorage.setItem(USERS_INDEX_KEY, JSON.stringify(users));
}

function readLocalVault(userId) {
  try {
    const raw = localStorage.getItem(`${VAULT_PREFIX}${userId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalVault(userId, data) {
  localStorage.setItem(`${VAULT_PREFIX}${userId}`, JSON.stringify(data));
}

// ---------- Mappers between camelCase UI state and snake_case Supabase ----------
function toDbProfile(p) {
  return {
    id: p.id,
    email: p.email,
    full_name: p.fullName,
    xp: p.xp,
    level: p.level,
    streak_days: p.streakDays,
    longest_streak: p.longestStreak,
    last_active_date: p.lastActiveDate,
    energy_level: p.energyLevel,
    theme: p.theme,
    unlocked_badges: p.unlockedBadges,
    morning_planning_done_date: p.morningPlanningDoneDate,
    evening_review_done_date: p.eveningReviewDoneDate,
    settings: p.settings,
    updated_at: new Date().toISOString(),
  };
}

function fromDbProfile(row) {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    xp: row.xp ?? 0,
    level: row.level ?? 1,
    streakDays: row.streak_days ?? 0,
    longestStreak: row.longest_streak ?? 0,
    lastActiveDate: row.last_active_date,
    energyLevel: row.energy_level || 'medium',
    theme: row.theme || 'dark',
    unlockedBadges: row.unlocked_badges || [],
    morningPlanningDoneDate: row.morning_planning_done_date,
    eveningReviewDoneDate: row.evening_review_done_date,
    settings: row.settings || {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      dailyCapacityMinutes: 210,
      notificationsEnabled: true,
    },
  };
}

function fromDbTask(row) {
  return {
    id: row.id,
    goalId: row.goal_id,
    title: row.title,
    description: row.description || '',
    category: row.category || 'personal_dev',
    priority: row.priority || 'medium',
    energyRequired: row.energy_required || 'medium',
    dueDate: row.due_date,
    dueTime: row.due_time || '09:00',
    scheduledHour: row.scheduled_hour,
    estimatedMinutes: row.estimated_minutes ?? 30,
    actualMinutes: row.actual_minutes ?? 0,
    reminder: row.reminder || 'none',
    status: row.status || 'todo',
    isTopPriority: Boolean(row.is_top_priority),
    recurring: row.recurring || 'none',
    subtasks: row.subtasks || [],
    notes: row.notes || '',
    completedAt: row.completed_at,
    createdAt: row.created_at,
  };
}

function toDbTask(t, userId) {
  return {
    id: t.id,
    user_id: userId,
    goal_id: t.goalId || null,
    title: t.title,
    description: t.description || '',
    category: t.category || 'personal_dev',
    priority: t.priority || 'medium',
    energy_required: t.energyRequired || 'medium',
    due_date: t.dueDate,
    due_time: t.dueTime || '09:00',
    scheduled_hour: t.scheduledHour ?? null,
    estimated_minutes: t.estimatedMinutes ?? 30,
    actual_minutes: t.actualMinutes ?? 0,
    reminder: t.reminder || 'none',
    status: t.status || 'todo',
    is_top_priority: Boolean(t.isTopPriority),
    recurring: t.recurring || 'none',
    subtasks: t.subtasks || [],
    notes: t.notes || '',
    completed_at: t.completedAt || null,
  };
}

function fromDbGoal(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    lifeArea: row.life_area || 'personal_dev',
    targetDays: row.target_days || 30,
    startDate: row.start_date,
    targetDate: row.target_date,
    dailyHours: Number(row.daily_hours || 1.5),
    milestones: row.milestones || [],
    weeklyPlan: row.weekly_plan || [],
    status: row.status || 'active',
    createdAt: row.created_at,
  };
}

function toDbGoal(g, userId) {
  return {
    id: g.id,
    user_id: userId,
    title: g.title,
    description: g.description || '',
    life_area: g.lifeArea || 'personal_dev',
    target_days: g.targetDays || 30,
    start_date: g.startDate,
    target_date: g.targetDate,
    daily_hours: g.dailyHours || 1.5,
    milestones: g.milestones || [],
    weekly_plan: g.weeklyPlan || [],
    status: g.status || 'active',
  };
}

// ---------- Public Storage API ----------
export const storageService = {
  getBackendMode() {
    return isSupabaseConfigured ? 'supabase' : 'local';
  },

  async getCurrentSession() {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session?.user) return null;
      const u = data.session.user;
      return {
        id: u.id,
        email: u.email,
        fullName: u.user_metadata?.full_name || u.email?.split('@')[0] || 'Explorer',
      };
    }

    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async signUp({ email, password, fullName }) {
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { full_name: fullName.trim() } },
      });
      if (error) throw new Error(error.message);
      if (!data.user) throw new Error('Account created — please verify your email to continue.');
      return {
        id: data.user.id,
        email: cleanEmail,
        fullName: fullName.trim(),
      };
    }

    const users = readLocalUsers();
    if (users.some((u) => u.email === cleanEmail)) {
      throw new Error('An account with this email already exists. Please sign in.');
    }
    const id = `user-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;
    const salt = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const passwordHash = await hashPassword(password, salt);

    const newUser = { id, email: cleanEmail, fullName: fullName.trim(), salt, passwordHash };
    writeLocalUsers([...users, newUser]);

    const starter = createStarterWorkspace(newUser);
    writeLocalVault(id, starter);

    const sessionUser = { id, email: cleanEmail, fullName: newUser.fullName };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  },

  async signIn({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) throw new Error(error.message);
      return {
        id: data.user.id,
        email: data.user.email,
        fullName: data.user.user_metadata?.full_name || cleanEmail.split('@')[0],
      };
    }

    const users = readLocalUsers();
    const found = users.find((u) => u.email === cleanEmail);
    if (!found) throw new Error('Invalid email or password.');
    const checkHash = await hashPassword(password, found.salt);
    if (checkHash !== found.passwordHash) throw new Error('Invalid email or password.');

    const sessionUser = { id: found.id, email: found.email, fullName: found.fullName };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  },

  async signInDemo() {
    if (isSupabaseConfigured) {
      throw new Error('Demo quick-login is for Local Vault mode. Please sign up with your email.');
    }
    const demoEmail = 'alex@taskverse.app';
    const users = readLocalUsers();
    let demoUser = users.find((u) => u.email === demoEmail);
    if (!demoUser) {
      return this.signUp({
        email: demoEmail,
        password: 'TaskverseDemo#2026',
        fullName: 'Alex Nova',
      });
    }
    const sessionUser = { id: demoUser.id, email: demoUser.email, fullName: demoUser.fullName };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    if (!readLocalVault(demoUser.id)) {
      writeLocalVault(demoUser.id, createStarterWorkspace(sessionUser));
    }
    return sessionUser;
  },

  async signOut() {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
      return;
    }
    localStorage.removeItem(SESSION_KEY);
  },

  async loadWorkspace(user) {
    if (isSupabaseConfigured && supabase) {
      const [profRes, goalsRes, tasksRes, focusRes, futureRes, notifRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('goals').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('tasks').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('focus_sessions').select('*').eq('user_id', user.id).order('completed_at', { ascending: false }),
        supabase.from('future_self_targets').select('*').eq('user_id', user.id).order('created_at', { ascending: true }),
        supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(30),
      ]);

      if (!profRes.data) {
        const starter = createStarterWorkspace(user);
        await supabase.from('profiles').insert(toDbProfile(starter.profile));
        await Promise.all([
          supabase.from('goals').insert(starter.goals.map((g) => toDbGoal(g, user.id))),
          supabase.from('tasks').insert(starter.tasks.map((t) => toDbTask(t, user.id))),
          supabase.from('focus_sessions').insert(
            starter.focusSessions.map((f) => ({
              id: f.id,
              user_id: user.id,
              task_id: f.taskId,
              task_title: f.taskTitle,
              mode: f.mode,
              duration_minutes: f.durationMinutes,
              xp_earned: f.xpEarned,
              completed_at: f.completedAt,
            }))
          ),
          supabase.from('future_self_targets').insert(
            starter.futureSelfTargets.map((ft) => ({
              id: ft.id,
              user_id: user.id,
              horizon: ft.horizon,
              title: ft.title,
              vision_note: ft.visionNote,
              life_area: ft.lifeArea,
              target_metric: ft.targetMetric,
              progress: ft.progress,
              planned_pace: ft.plannedPace,
              linked_goal_id: ft.linkedGoalId,
            }))
          ),
        ]);
        return starter;
      }

      return {
        profile: fromDbProfile(profRes.data),
        goals: (goalsRes.data || []).map(fromDbGoal),
        tasks: (tasksRes.data || []).map(fromDbTask),
        focusSessions: (focusRes.data || []).map((f) => ({
          id: f.id,
          taskId: f.task_id,
          taskTitle: f.task_title,
          mode: f.mode,
          durationMinutes: f.duration_minutes,
          xpEarned: f.xp_earned,
          completedAt: f.completed_at,
        })),
        futureSelfTargets: (futureRes.data || []).map((ft) => ({
          id: ft.id,
          horizon: ft.horizon,
          title: ft.title,
          visionNote: ft.vision_note,
          lifeArea: ft.life_area,
          targetMetric: ft.target_metric,
          progress: ft.progress,
          plannedPace: ft.planned_pace,
          linkedGoalId: ft.linked_goal_id,
          createdAt: ft.created_at,
        })),
        notifications: (notifRes.data || []).map((n) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          message: n.message,
          isRead: n.is_read,
          createdAt: n.created_at,
        })),
      };
    }

    let vault = readLocalVault(user.id);
    if (!vault) {
      vault = createStarterWorkspace(user);
      writeLocalVault(user.id, vault);
    }
    return vault;
  },

  async saveWorkspace(userId, state) {
    if (isSupabaseConfigured && supabase) {
      // Targeted upserts happen per mutation; profile sync helper here
      await supabase.from('profiles').upsert(toDbProfile(state.profile));
      return;
    }
    writeLocalVault(userId, state);
  },

  async upsertTask(userId, task) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('tasks').upsert(toDbTask(task, userId));
      if (error) throw new Error(error.message);
    }
  },

  async upsertTasks(userId, tasks) {
    if (isSupabaseConfigured && supabase && tasks.length > 0) {
      const { error } = await supabase.from('tasks').upsert(tasks.map((t) => toDbTask(t, userId)));
      if (error) throw new Error(error.message);
    }
  },

  async deleteTask(userId, taskId) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('tasks').delete().eq('id', taskId).eq('user_id', userId);
      if (error) throw new Error(error.message);
    }
  },

  async upsertGoal(userId, goal) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('goals').upsert(toDbGoal(goal, userId));
      if (error) throw new Error(error.message);
    }
  },

  async deleteGoal(userId, goalId) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('goals').delete().eq('id', goalId).eq('user_id', userId);
      if (error) throw new Error(error.message);
    }
  },

  async insertFocusSession(userId, session) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('focus_sessions').insert({
        id: session.id,
        user_id: userId,
        task_id: session.taskId || null,
        task_title: session.taskTitle,
        mode: session.mode,
        duration_minutes: session.durationMinutes,
        xp_earned: session.xpEarned,
        completed_at: session.completedAt,
      });
      if (error) throw new Error(error.message);
    }
  },

  async upsertFutureTarget(userId, target) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('future_self_targets').upsert({
        id: target.id,
        user_id: userId,
        horizon: target.horizon,
        title: target.title,
        vision_note: target.visionNote,
        life_area: target.lifeArea,
        target_metric: target.targetMetric,
        progress: target.progress,
        planned_pace: target.plannedPace,
        linked_goal_id: target.linkedGoalId || null,
      });
      if (error) throw new Error(error.message);
    }
  },

  async deleteFutureTarget(userId, targetId) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('future_self_targets').delete().eq('id', targetId).eq('user_id', userId);
      if (error) throw new Error(error.message);
    }
  },

  async syncNotifications(userId, notifications) {
    if (isSupabaseConfigured && supabase && notifications.length > 0) {
      await supabase.from('notifications').upsert(
        notifications.slice(0, 25).map((n) => ({
          id: n.id,
          user_id: userId,
          type: n.type,
          title: n.title,
          message: n.message,
          is_read: Boolean(n.isRead),
          created_at: n.createdAt,
        }))
      );
    }
  },
};
