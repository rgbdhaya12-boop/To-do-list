export const LIFE_AREAS = [
  {
    id: 'education',
    label: 'Education',
    short: 'Education',
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/15 border-cyan-500/30',
    hex: '#06B6D4',
    suggestion: 'Schedule a 25-minute focused study or skill-building block.',
  },
  {
    id: 'career',
    label: 'Career',
    short: 'Career',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/15 border-indigo-500/30',
    hex: '#6366F1',
    suggestion: 'Advance one high-leverage project deliverable or portfolio piece.',
  },
  {
    id: 'personal_dev',
    label: 'Personal Development',
    short: 'Growth',
    color: 'text-violet-400',
    bg: 'bg-violet-500/15 border-violet-500/30',
    hex: '#8B5CF6',
    suggestion: 'Invest 20 minutes in reading, journaling, or communication practice.',
  },
  {
    id: 'health',
    label: 'Health & Fitness',
    short: 'Health',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/15 border-emerald-500/30',
    hex: '#10B981',
    suggestion: 'Take a 30-minute walk, workout, or mindful hydration reset.',
  },
  {
    id: 'finance',
    label: 'Finance',
    short: 'Finance',
    color: 'text-amber-400',
    bg: 'bg-amber-500/15 border-amber-500/30',
    hex: '#F59E0B',
    suggestion: 'Spend 15 minutes reviewing your budget, savings goal, or expenses.',
  },
  {
    id: 'family',
    label: 'Family & Personal Life',
    short: 'Family',
    color: 'text-rose-400',
    bg: 'bg-rose-500/15 border-rose-500/30',
    hex: '#F43F5E',
    suggestion: 'Call a loved one or block uninterrupted quality personal time.',
  },
];

export const LIFE_AREA_MAP = Object.fromEntries(LIFE_AREAS.map((a) => [a.id, a]));

export const PRIORITIES = {
  urgent: {
    id: 'urgent',
    label: 'Urgent',
    weight: 4,
    xp: 45,
    badge: 'bg-rose-500/15 text-rose-500 dark:text-rose-300 border-rose-500/30',
    dot: 'bg-rose-500',
  },
  high: {
    id: 'high',
    label: 'High',
    weight: 3,
    xp: 35,
    badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
    dot: 'bg-amber-500',
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    weight: 2,
    xp: 25,
    badge: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/30',
    dot: 'bg-indigo-500',
  },
  low: {
    id: 'low',
    label: 'Low',
    weight: 1,
    xp: 15,
    badge: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
    dot: 'bg-slate-400',
  },
};

export const ENERGY_LEVELS = {
  high: {
    id: 'high',
    label: 'High Energy',
    emoji: '⚡',
    subtitle: 'Peak cognitive power — tackle deep work & high-priority tasks.',
    pill: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
    glow: 'from-emerald-500/20 to-cyan-500/20',
  },
  medium: {
    id: 'medium',
    label: 'Medium Energy',
    emoji: '🌤️',
    subtitle: 'Steady flow — ideal for structured tasks, reviews & momentum.',
    pill: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
    glow: 'from-amber-500/20 to-indigo-500/20',
  },
  low: {
    id: 'low',
    label: 'Low Energy',
    emoji: '🌙',
    subtitle: 'Gentle mode — focus on quick wins, light admin & recovery.',
    pill: 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30',
    glow: 'from-violet-500/20 to-slate-500/20',
  },
};

export const RECURRING_OPTIONS = [
  { id: 'none', label: 'Does not repeat' },
  { id: 'daily', label: 'Daily' },
  { id: 'weekdays', label: 'Weekdays (Mon–Fri)' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

export const REMINDER_OPTIONS = [
  { id: 'none', label: 'No reminder' },
  { id: 'at_time', label: 'At due time' },
  { id: '15m_before', label: '15 minutes before' },
  { id: '1h_before', label: '1 hour before' },
  { id: '1d_before', label: '1 day before' },
];

export const BADGE_DEFINITIONS = [
  {
    id: 'first_spark',
    title: 'First Spark',
    description: 'Complete your first task in TASKVERSE.',
    xpBonus: 25,
    icon: 'Sparkles',
    gradient: 'from-indigo-500 to-cyan-500',
  },
  {
    id: 'early_bird',
    title: 'Early Bird',
    description: 'Complete morning planning and finish a morning task.',
    xpBonus: 50,
    icon: 'Sunrise',
    gradient: 'from-amber-400 to-orange-500',
  },
  {
    id: 'focus_master',
    title: 'Focus Master',
    description: 'Complete 3 distraction-free Focus Mode sessions.',
    xpBonus: 75,
    icon: 'Target',
    gradient: 'from-cyan-500 to-blue-600',
  },
  {
    id: 'consistency_king',
    title: 'Consistency King',
    description: 'Maintain a 7-day productivity streak.',
    xpBonus: 120,
    icon: 'Flame',
    gradient: 'from-rose-500 to-amber-500',
  },
  {
    id: 'goal_crusher',
    title: 'Goal Crusher',
    description: 'Complete a full AI-planned major goal.',
    xpBonus: 150,
    icon: 'Trophy',
    gradient: 'from-violet-500 to-fuchsia-500',
  },
  {
    id: 'life_harmonizer',
    title: 'Life Harmonizer',
    description: 'Complete tasks across 4 or more life areas.',
    xpBonus: 80,
    icon: 'Compass',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    id: 'deep_worker',
    title: 'Deep Worker',
    description: 'Log at least 120 minutes of Focus Mode sessions.',
    xpBonus: 90,
    icon: 'Brain',
    gradient: 'from-indigo-600 to-violet-600',
  },
  {
    id: 'recovery_phoenix',
    title: 'Recovery Phoenix',
    description: 'Use Smart Recovery to gently reschedule overdue tasks.',
    xpBonus: 40,
    icon: 'RefreshCw',
    gradient: 'from-teal-400 to-emerald-500',
  },
];

export const WEEKLY_CHALLENGES = [
  {
    id: 'wc_tasks_10',
    title: 'Momentum Sprint',
    description: 'Complete 10 tasks this week',
    target: 10,
    metric: 'weeklyTasksCompleted',
    xpReward: 100,
  },
  {
    id: 'wc_focus_3',
    title: 'Deep Focus Trio',
    description: 'Complete 3 Focus Mode sessions this week',
    target: 3,
    metric: 'weeklyFocusSessions',
    xpReward: 80,
  },
  {
    id: 'wc_balance_4',
    title: 'Whole-Life Harmony',
    description: 'Complete tasks in at least 4 life areas',
    target: 4,
    metric: 'activeLifeAreas',
    xpReward: 90,
  },
];

export const LEVEL_TITLES = [
  'Initiator',
  'Navigator',
  'Momentum Builder',
  'Focus Apprentice',
  'Flow Architect',
  'Goal Strategist',
  'Consistency Keeper',
  'Quantum Planner',
  'Visionary Master',
  'Taskverse Legend',
];

export const GOAL_EXAMPLES = [
  'I want to learn Java in 30 days',
  'I want to prepare for my semester exams',
  'I want to improve my communication skills',
  'I want to complete a project in 15 days',
];

