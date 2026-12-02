import { addDays, toLocalDateStr } from '../utils/dateUtils';

function uuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function createStarterWorkspace(user) {
  const today = toLocalDateStr();
  const yesterday = addDays(today, -1);
  const twoDaysAgo = addDays(today, -2);

  const starterGoalId = uuid();
  const task1Id = uuid();
  const task2Id = uuid();
  const task3Id = uuid();
  const task4Id = uuid();
  const task5Id = uuid();
  const task6Id = uuid();
  const task7Id = uuid();
  const task8Id = uuid();

  const goals = [
    {
      id: starterGoalId,
      title: 'Master Core Systems & Deep Focus Habit',
      description: 'Build unstoppable momentum across learning, career execution, and daily reflection.',
      lifeArea: 'education',
      targetDays: 30,
      startDate: addDays(today, -4),
      targetDate: addDays(today, 26),
      dailyHours: 1.5,
      status: 'active',
      progress: 40,
      milestones: [
        { id: 'ms-1', title: 'Foundation & Setup Complete', dayOffset: 5, targetDate: addDays(today, 1), completed: true },
        { id: 'ms-2', title: 'Core Practice Sprint (Week 2)', dayOffset: 14, targetDate: addDays(today, 10), completed: false },
        { id: 'ms-3', title: 'Capstone Review & Mastery', dayOffset: 30, targetDate: addDays(today, 26), completed: false },
      ],
      weeklyPlan: [
        { week: 1, theme: 'Core Fundamentals & Daily Rhythm', focus: 'Establish morning top-3 habit and complete core exercises.' },
        { week: 2, theme: 'Applied Problem Solving', focus: 'Build mini deliverables and run 3+ deep focus sessions.' },
        { week: 3, theme: 'Integration & Speed', focus: 'Connect concepts into real-world workflows.' },
        { week: 4, theme: 'Final Polish & Synthesis', focus: 'Review weak spots and ship final milestone.' },
      ],
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    },
  ];

  const tasks = [
    {
      id: task1Id,
      goalId: starterGoalId,
      title: 'Complete 45-min Deep Work Sprint on Core Module',
      description: 'Focus without notifications on your primary learning or project objective.',
      category: 'education',
      priority: 'high',
      energyRequired: 'high',
      dueDate: today,
      dueTime: '09:30',
      scheduledHour: 9,
      estimatedMinutes: 45,
      actualMinutes: 0,
      reminder: '15m_before',
      status: 'todo',
      isTopPriority: true,
      recurring: 'none',
      subtasks: [
        { id: 'st-1', title: 'Outline key concepts to cover', done: true },
        { id: 'st-2', title: 'Run 1 Pomodoro session', done: false },
        { id: 'st-3', title: 'Write 3-line summary note', done: false },
      ],
      notes: 'Best tackled right after morning planning while energy is high.',
      completedAt: null,
      createdAt: new Date().toISOString(),
    },
    {
      id: task2Id,
      goalId: null,
      title: 'Review Career Roadmap & Update Weekly Portfolio Item',
      description: 'Polish one key deliverable or resume bullet point.',
      category: 'career',
      priority: 'high',
      energyRequired: 'medium',
      dueDate: today,
      dueTime: '14:00',
      scheduledHour: 14,
      estimatedMinutes: 35,
      actualMinutes: 0,
      reminder: 'at_time',
      status: 'todo',
      isTopPriority: true,
      recurring: 'none',
      subtasks: [
        { id: 'st-4', title: 'Pick top achievement from this week', done: false },
        { id: 'st-5', title: 'Document measurable impact', done: false },
      ],
      notes: '',
      completedAt: null,
      createdAt: new Date().toISOString(),
    },
    {
      id: task3Id,
      goalId: null,
      title: '25-Minute Brisk Walk & Mobility Reset',
      description: 'Step away from screens to recharge physical and mental energy.',
      category: 'health',
      priority: 'medium',
      energyRequired: 'low',
      dueDate: today,
      dueTime: '17:30',
      scheduledHour: 17,
      estimatedMinutes: 25,
      actualMinutes: 0,
      reminder: '15m_before',
      status: 'todo',
      isTopPriority: true,
      recurring: 'daily',
      subtasks: [],
      notes: 'Low-effort win that boosts evening clarity.',
      completedAt: null,
      createdAt: new Date().toISOString(),
    },
    {
      id: task4Id,
      goalId: null,
      title: 'Quick 10-Min Expense & Savings Check-In',
      description: 'Log recent transactions and verify weekly spending target.',
      category: 'finance',
      priority: 'low',
      energyRequired: 'low',
      dueDate: today,
      dueTime: '19:00',
      scheduledHour: null,
      estimatedMinutes: 15,
      actualMinutes: 0,
      reminder: 'none',
      status: 'todo',
      isTopPriority: false,
      recurring: 'weekly',
      subtasks: [],
      notes: '',
      completedAt: null,
      createdAt: new Date().toISOString(),
    },
    {
      id: task5Id,
      goalId: starterGoalId,
      title: 'Read 15 Pages on Communication & Storytelling',
      description: 'Extract 2 actionable frameworks to apply in conversations.',
      category: 'personal_dev',
      priority: 'medium',
      energyRequired: 'low',
      dueDate: yesterday,
      dueTime: '20:00',
      scheduledHour: null,
      estimatedMinutes: 20,
      actualMinutes: 0,
      reminder: 'none',
      status: 'todo',
      isTopPriority: false,
      recurring: 'none',
      subtasks: [],
      notes: 'Overdue from yesterday — try Smart Recovery to reschedule gently!',
      completedAt: null,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: task6Id,
      goalId: starterGoalId,
      title: 'Define 30-Day Skill Milestones & Study Schedule',
      description: 'Initial planning session completed.',
      category: 'education',
      priority: 'high',
      energyRequired: 'medium',
      dueDate: twoDaysAgo,
      dueTime: '10:00',
      scheduledHour: 10,
      estimatedMinutes: 30,
      actualMinutes: 30,
      reminder: 'none',
      status: 'completed',
      isTopPriority: false,
      recurring: 'none',
      subtasks: [],
      notes: '',
      completedAt: new Date(Date.now() - 2 * 86400000 + 36000000).toISOString(),
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      id: task7Id,
      goalId: null,
      title: 'Evening Gratitude & Family Call',
      description: 'Check in with family and share highlights of the week.',
      category: 'family',
      priority: 'medium',
      energyRequired: 'low',
      dueDate: yesterday,
      dueTime: '19:30',
      scheduledHour: 19,
      estimatedMinutes: 20,
      actualMinutes: 25,
      reminder: 'none',
      status: 'completed',
      isTopPriority: false,
      recurring: 'none',
      subtasks: [],
      notes: '',
      completedAt: new Date(Date.now() - 86400000 + 70000000).toISOString(),
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: task8Id,
      goalId: starterGoalId,
      title: 'Practice Problem Set & Timed Quiz',
      description: 'Test retention without notes for 30 minutes.',
      category: 'education',
      priority: 'high',
      energyRequired: 'high',
      dueDate: addDays(today, 1),
      dueTime: '10:00',
      scheduledHour: 10,
      estimatedMinutes: 40,
      actualMinutes: 0,
      reminder: '1h_before',
      status: 'todo',
      isTopPriority: false,
      recurring: 'none',
      subtasks: [],
      notes: '',
      completedAt: null,
      createdAt: new Date().toISOString(),
    },
  ];

  const focusSessions = [
    {
      id: uuid(),
      taskId: task6Id,
      taskTitle: 'Define 30-Day Skill Milestones & Study Schedule',
      mode: 'focus',
      durationMinutes: 25,
      xpEarned: 35,
      completedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: uuid(),
      taskId: task7Id,
      taskTitle: 'Deep Reading & Reflection',
      mode: 'focus',
      durationMinutes: 25,
      xpEarned: 35,
      completedAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  const futureSelfTargets = [
    {
      id: uuid(),
      horizon: '30d',
      title: 'Ship My Core Skill Project & Maintain 14-Day Streak',
      visionNote: 'In 30 days, I want to look back proud of showing up daily with calm, deliberate focus.',
      lifeArea: 'education',
      targetMetric: '30 hours of focused learning',
      progress: 38,
      plannedPace: 35,
      linkedGoalId: starterGoalId,
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    },
    {
      id: uuid(),
      horizon: '90d',
      title: 'Speak Confidently & Lead a Key Initiative at Work/School',
      visionNote: 'Clear communicator, reliable executor, zero burnout.',
      lifeArea: 'career',
      targetMetric: '3 completed major milestones',
      progress: 24,
      plannedPace: 25,
      linkedGoalId: null,
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    },
    {
      id: uuid(),
      horizon: '1y',
      title: 'Harmonized Life: Strong Health, Savings Buffer & Career Mastery',
      visionNote: 'A year from now, my habits run on autopilot and every life area gets intentional care.',
      lifeArea: 'health',
      targetMetric: 'Balanced 80+ Productivity Score',
      progress: 18,
      plannedPace: 15,
      linkedGoalId: null,
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    },
  ];

  const notifications = [
    {
      id: uuid(),
      type: 'planning',
      title: 'Morning Planning Ready',
      message: `Welcome ${user.fullName}! Pick your energy level and confirm your Top 3 priorities for today.`,
      isRead: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: uuid(),
      type: 'recovery',
      title: 'Gentle Recovery Available',
      message: 'You have 1 unfinished task from yesterday. Reschedule it cleanly without overloading today.',
      isRead: false,
      createdAt: new Date().toISOString(),
    },
  ];

  const profile = {
    id: user.id,
    email: user.email,
    fullName: user.fullName || 'Explorer',
    xp: 145,
    level: 2,
    streakDays: 3,
    longestStreak: 3,
    lastActiveDate: today,
    energyLevel: 'high',
    theme: 'dark',
    unlockedBadges: ['first_spark'],
    morningPlanningDoneDate: null,
    eveningReviewDoneDate: null,
    settings: {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      dailyCapacityMinutes: 210,
      notificationsEnabled: true,
    },
  };

  return {
    profile,
    goals,
    tasks,
    focusSessions,
    futureSelfTargets,
    notifications,
  };
}
