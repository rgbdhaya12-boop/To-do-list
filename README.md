# TASKVERSE — AI-Powered Smart Productivity Planner

TASKVERSE is a next-generation productivity companion built with **React.js**, **Tailwind CSS**, **Supabase** (with an instant Local Multi-User Vault fallback), and **Google Gemini AI** (`@google/genai`, `gemini-3.8-flash`).

Rather than acting as a passive checklist, TASKVERSE understands your goals, matches tasks to your current energy level, helps you recover guilt-free from missed deadlines, tracks your 6 life pillars, and connects daily action to your Future Self.

---

## Key Features

1. **Futuristic Responsive UI/UX**
   - Glassmorphic cosmic dark mode & crisp daylight light mode
   - Animated SVG progress rings, radar charts, and completion pulse bars
   - Responsive sidebar & mobile slide-over navigation

2. **AI Goal-to-Task Converter**
   - Enter any natural-language goal (e.g., *"I want to learn Java in 30 days"*, *"Prepare for semester exams"*, *"Complete a project in 15 days"*)
   - Generates milestones, weekly themes, daily tasks, time estimates, energy tags, and subtasks
   - Includes **Adjust Plan** to automatically rebalance missed goal tasks
   - Works out-of-the-box via the built-in Smart Goal Engine and upgrades seamlessly to **Gemini 3.8 Flash** when a Gemini API key or proxy URL is configured

3. **Smart Daily Planner**
   - **Top 3 Priorities** spotlight + one-click **Auto-Prioritize**
   - **Morning Planning** and **Evening Review** rituals with XP rewards
   - **Drag-and-drop hourly Time Blocking** (07:00 – 22:00) + mobile dropdown scheduling
   - Live estimated completion time & remaining workload indicator

4. **Productivity Energy Meter**
   - Switch between **High ⚡**, **Medium 🌤️**, and **Low 🌙** energy
   - Dynamically recommends deep-work vs quick-win tasks matching your state

5. **Gamification & Achievement System**
   - Earn XP for tasks, rituals, and focus sessions
   - Level-up progression, daily/longest streaks, Personal Productivity Score (0–100)
   - Weekly Challenges & unlockable badges (*Early Bird*, *Consistency King*, *Goal Crusher*, *Focus Master*, and more)

6. **Distraction-Free Focus Mode**
   - Pomodoro timer (25m focus / 5m break / 15m long break / custom durations)
   - Full-screen Zen Mode + Web Audio completion chime
   - Single-task spotlight with live subtask checklist & Focus Session History

7. **Smart Task Management**
   - Full CRUD with search, multi-facet filtering, and AI smart sorting
   - Priority, category, due date & time, estimated duration, reminders, recurring schedules (`daily`, `weekdays`, `weekly`, `monthly`), subtasks, and notes

8. **Life Balance Dashboard**
   - Interactive 6-pillar SVG Radar Chart (*Education, Career, Personal Development, Health & Fitness, Finance, Family & Personal Life*)
   - Detects neglected life areas and lets you create balancing tasks in one click

9. **Smart Recovery System**
   - Zero-guilt recovery for overdue tasks
   - Suggests realistic future dates respecting your healthy daily capacity cap so tomorrow is never overloaded

10. **Productivity Insights**
    - Daily, Weekly, and Monthly analytics: completed vs pending, average completion time, most productive day & time of day, focus hours, goal completion %, and period-over-period trends

11. **Calendar & Timeline**
    - Daily, Weekly, and Monthly views with drag-and-drop rescheduling and automatic Goal Milestone flags

12. **My Future Self**
    - Set targets across **30-Day**, **90-Day**, and **1-Year** horizons
    - Compare actual progress vs original planned pace and receive progress-aware motivational guidance

13. **Notifications**
    - In-app Notification Center + optional browser desktop reminders for deadlines, planning rituals, focus completions, milestones, and badges

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons
- **Backend / Auth / DB:** Supabase (`@supabase/supabase-js`) + built-in Local Multi-User Vault fallback
- **AI Integration:** Google Gemini API (`@google/genai` with `gemini-3.8-flash`) + optional Express proxy (`/server`)

---

## Installation & Running Locally

### Prerequisites
- **Node.js 18+** and **npm** installed on your machine

### 1. Install Frontend Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
If you leave `.env` unconfigured, TASKVERSE runs immediately in **Local Multi-User Vault Mode** (each user account gets isolated persistent storage in the browser, plus a 1-click Demo Account).

#### Enable Supabase Cloud Backend (Recommended for multi-device sync)
1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run the contents of `supabase/schema.sql`.
3. Add your project URL and anon key to `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

#### Enable Live Gemini AI (`gemini-3.8-flash`)
Option A — **In-App / Client Key:**
Add `VITE_GEMINI_API_KEY=your_key` to `.env`, or paste your key inside **Settings (gear icon)** in the app.

Option B — **Secure Backend Proxy (`/server`):**
```bash
cd server
npm install
# Create server/.env with GEMINI_API_KEY=your_key
npm start
```
Then set `VITE_AI_PROXY_URL=http://localhost:8787` in your root `.env`.

### 3. Start the Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Production Build
```bash
npm run build
npm run preview
```

---

## Project Structure

```
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
├── supabase/
│   └── schema.sql               # Postgres tables & strict Row Level Security policies
├── server/
│   ├── package.json
│   └── index.js                 # Optional Gemini 3.8 Flash Express proxy
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── context/
    │   └── AppContext.jsx       # Auth, workspace state, gamification & reminder engine
    ├── services/
    │   ├── supabaseClient.js
    │   ├── storageService.js    # Dual Supabase + Local Multi-User Vault persistence
    │   ├── aiService.js         # Gemini 3.8 Flash + Smart Goal Engine fallback
    │   └── seedData.js
    ├── utils/
    │   ├── constants.js
    │   ├── dateUtils.js
    │   └── gamification.js      # XP, levels, badges, smart priority & Smart Recovery
    └── components/
        ├── auth/AuthScreen.jsx
        ├── layout/Sidebar.jsx
        ├── layout/TopBar.jsx
        ├── ui/ProgressRing.jsx
        ├── ui/ToastContainer.jsx
        ├── dashboard/DashboardView.jsx
        ├── planner/AiGoalPlannerView.jsx
        ├── planner/SmartDailyPlannerView.jsx
        ├── tasks/TaskModal.jsx
        ├── tasks/TaskManagerView.jsx
        ├── focus/FocusModeView.jsx
        ├── recovery/SmartRecoveryView.jsx
        ├── calendar/CalendarTimelineView.jsx
        ├── balance/LifeBalanceView.jsx
        ├── insights/ProductivityInsightsView.jsx
        ├── gamification/GamificationView.jsx
        └── future/FutureSelfView.jsx
```

