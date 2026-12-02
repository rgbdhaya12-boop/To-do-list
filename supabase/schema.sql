-- TASKVERSE Supabase Schema with Row-Level Security (RLS)
-- Run this in your Supabase SQL Editor to enable cloud sync & multi-user persistence.

create extension if not exists "uuid-ossp";

-- 1. User Profiles & Gamification State
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default 'Explorer',
  avatar_color text default '#6366F1',
  xp integer not null default 0,
  level integer not null default 1,
  streak_days integer not null default 0,
  longest_streak integer not null default 0,
  last_active_date date,
  energy_level text not null default 'medium' check (energy_level in ('high', 'medium', 'low')),
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  unlocked_badges jsonb not null default '[]'::jsonb,
  weekly_challenge_progress jsonb not null default '{}'::jsonb,
  morning_planning_done_date date,
  evening_review_done_date date,
  settings jsonb not null default '{"focusMinutes":25,"shortBreakMinutes":5,"longBreakMinutes":15,"dailyCapacityMinutes":240,"notificationsEnabled":true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. AI Goals & Milestones
create table if not exists public.goals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text default '',
  life_area text not null default 'personal_dev',
  target_days integer not null default 30,
  start_date date not null default current_date,
  target_date date not null,
  daily_hours numeric(4,2) default 1.5,
  milestones jsonb not null default '[]'::jsonb,
  weekly_plan jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  created_at timestamptz not null default now()
);

-- 3. Smart Tasks
create table if not exists public.tasks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid references public.goals(id) on delete set null,
  title text not null,
  description text default '',
  category text not null default 'personal_dev',
  priority text not null default 'medium' check (priority in ('urgent', 'high', 'medium', 'low')),
  energy_required text not null default 'medium' check (energy_required in ('high', 'medium', 'low')),
  due_date date not null default current_date,
  due_time text default '09:00',
  scheduled_hour integer check (scheduled_hour >= 0 and scheduled_hour <= 23),
  estimated_minutes integer not null default 30,
  actual_minutes integer not null default 0,
  reminder text not null default 'none',
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'completed')),
  is_top_priority boolean not null default false,
  recurring text not null default 'none' check (recurring in ('none', 'daily', 'weekdays', 'weekly', 'monthly')),
  subtasks jsonb not null default '[]'::jsonb,
  notes text default '',
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. Focus Sessions
create table if not exists public.focus_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  task_title text not null default 'Deep Focus',
  mode text not null default 'focus' check (mode in ('focus', 'short_break', 'long_break', 'custom')),
  duration_minutes integer not null,
  xp_earned integer not null default 0,
  completed_at timestamptz not null default now()
);

-- 5. Future Self Targets (30d, 90d, 1y)
create table if not exists public.future_self_targets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  horizon text not null check (horizon in ('30d', '90d', '1y')),
  title text not null,
  vision_note text default '',
  life_area text not null default 'personal_dev',
  target_metric text default '',
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  planned_pace integer not null default 0,
  linked_goal_id uuid references public.goals(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 6. In-App Notifications
create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.tasks enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.future_self_targets enable row level security;
alter table public.notifications enable row level security;

-- RLS Policies (strict per-user isolation)
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own goals" on public.goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own tasks" on public.tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own focus sessions" on public.focus_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own future self targets" on public.future_self_targets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own notifications" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

