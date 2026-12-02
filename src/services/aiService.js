import { GoogleGenAI } from '@google/genai';
import { addDays, toLocalDateStr } from '../utils/dateUtils';

const LOCAL_KEY_STORAGE = 'taskverse_user_gemini_key';

export function getSavedGeminiKey() {
  return import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem(LOCAL_KEY_STORAGE) || '';
}

export function saveUserGeminiKey(key) {
  if (!key) localStorage.removeItem(LOCAL_KEY_STORAGE);
  else localStorage.setItem(LOCAL_KEY_STORAGE, key.trim());
}

export function hasExternalAiConfigured() {
  return Boolean(import.meta.env.VITE_AI_PROXY_URL || getSavedGeminiKey());
}

function inferGoalDomain(text) {
  const lower = text.toLowerCase();
  if (/(java|python|javascript|react|coding|programming|dsa|algorithm|sql|web dev)/.test(lower)) return 'coding';
  if (/(exam|semester|test|study|biology|physics|math|chemistry|course|syllabus|revision)/.test(lower)) return 'exam';
  if (/(communicat|speak|presentation|interview|confidence|writing|social|english)/.test(lower)) return 'communication';
  if (/(project|app|build|launch|mvp|portfolio|capstone|startup|product)/.test(lower)) return 'project';
  if (/(fit|gym|run|workout|weight|yoga|marathon|health|diet|sleep)/.test(lower)) return 'health';
  if (/(save|budget|invest|finance|debt|money|income)/.test(lower)) return 'finance';
  return 'general';
}

function extractDaysFromGoal(text, explicitDays) {
  const match = text.match(/(\d+)\s*(day|days|week|weeks|month|months)/i);
  if (match) {
    const val = Number(match[1]);
    const unit = match[2].toLowerCase();
    if (unit.startsWith('week')) return Math.max(7, val * 7);
    if (unit.startsWith('month')) return Math.max(14, val * 30);
    return Math.max(3, Math.min(180, val));
  }
  return explicitDays || 30;
}

function extractTopicLabel(text) {
  const cleaned = text
    .replace(/i want to|i need to|help me|plan to|learn|prepare for|complete|improve my|in \d+ (days?|weeks?|months?)/gi, '')
    .trim();
  return cleaned.length > 2 ? cleaned.replace(/^\w/, (c) => c.toUpperCase()) : 'Your Goal';
}

function buildSmartFallbackPlan({ goalText, targetDays, dailyHours, lifeArea, startDate }) {
  const days = extractDaysFromGoal(goalText, targetDays);
  const domain = inferGoalDomain(goalText);
  const topic = extractTopicLabel(goalText);
  const baseMinutes = Math.max(25, Math.min(90, Math.round(dailyHours * 45)));

  const domainTemplates = {
    coding: {
      lifeArea: lifeArea || 'education',
      summary: `A structured ${days}-day coding roadmap for "${goalText}" balancing syntax fundamentals, hands-on drills, mini-projects, and code reviews.`,
      phases: [
        ['Environment Setup & Core Syntax', 'Variables, types, control flow & basic I/O drills', 'Write 5 small practice programs'],
        ['Object-Oriented Design & Data Structures', 'Classes, interfaces, collections & error handling', 'Build a CLI mini-project'],
        ['Real-World Problem Solving & Patterns', 'Algorithms, file/API handling & unit testing', 'Refactor and benchmark solutions'],
        ['Capstone Build & Mastery Review', 'Assemble end-to-end capstone project', 'Final mock interview & portfolio push'],
      ],
    },
    exam: {
      lifeArea: lifeArea || 'education',
      summary: `A calm, active-recall ${days}-day exam plan for "${goalText}" using spaced repetition, timed past papers, and targeted weak-spot recovery.`,
      phases: [
        ['Syllabus Audit & High-Weight Topics', 'Map all chapters and gather study materials', 'Summarize Core Unit 1–2 into flashcards'],
        ['Deep Concept Mastery & Practice Sets', 'Active recall drills on tough chapters', 'Solve 20 timed practice questions'],
        ['Past Papers & Error Log Analysis', 'Complete full timed mock exam', 'Fix top 5 recurring mistake patterns'],
        ['Final Rapid Revision & Calm Readiness', 'Quick-fire formula & concept review', 'Light recap + early sleep before exam'],
      ],
    },
    communication: {
      lifeArea: lifeArea || 'personal_dev',
      summary: `A practical ${days}-day communication accelerator focusing on clarity, active listening, vocal presence, and real-world speaking reps.`,
      phases: [
        ['Baseline Recording & Clarity Foundations', 'Record a 2-min self-intro and spot filler words', 'Practice structured 3-point explanations'],
        ['Active Listening & Conversational Flow', 'Summarize others’ points before replying', 'Run 10-min impromptu speaking prompts'],
        ['Storytelling & Persuasive Delivery', 'Craft 3 crisp personal/work stories', 'Practice pacing, pauses & body language'],
        ['Live Showcase & Feedback Loop', 'Deliver a 5-min presentation to a peer/mirror', 'Review progress vs Day 1 recording'],
      ],
    },
    project: {
      lifeArea: lifeArea || 'career',
      summary: `A milestone-driven ${days}-day execution blueprint for "${goalText}" moving from architecture to core build, testing, and launch.`,
      phases: [
        ['Scope Lock & Architecture Blueprint', 'Define MVP features, user flow & milestones', 'Set up repository and core scaffolding'],
        ['Core Feature Implementation Sprint', 'Build primary workflow & data layer', 'Connect UI components & state management'],
        ['Edge Cases, Polish & Testing', 'Verify forms, responsiveness & error states', 'Conduct end-to-end QA walkthrough'],
        ['Documentation & Launch Delivery', 'Write README, demo notes & final polish', 'Ship project and celebrate milestone'],
      ],
    },
    health: {
      lifeArea: lifeArea || 'health',
      summary: `A sustainable ${days}-day wellness plan for "${goalText}" emphasizing consistency, progressive overload, and recovery.`,
      phases: [
        ['Baseline & Gentle Routine Lock-In', 'Set realistic daily movement & hydration targets', 'Complete 3 starter sessions'],
        ['Progressive Momentum', 'Increase duration or intensity by 10–15%', 'Track energy & sleep quality'],
        ['Peak Consistency Week', 'Hit weekly movement & nutrition checklist', 'Mid-point measurement & adjust'],
        ['Habit Solidification', 'Lock sustainable long-term rhythm', 'Review wins and set next 30-day target'],
      ],
    },
    finance: {
      lifeArea: lifeArea || 'finance',
      summary: `A clear ${days}-day financial empowerment plan for "${goalText}" covering cashflow audit, automation, and target tracking.`,
      phases: [
        ['Financial Snapshot & Cashflow Audit', 'List income, fixed costs & subscriptions', 'Categorize last 30 days of spending'],
        ['Budget Guardrails & Automation', 'Set realistic category caps & auto-savings', 'Eliminate 2 unused recurring costs'],
        ['Debt/Investing Strategy Execution', 'Research or allocate surplus systematically', 'Build emergency buffer milestone'],
        ['Monthly Review & Future Projection', 'Compare actual vs target savings', 'Set next quarter financial milestone'],
      ],
    },
    general: {
      lifeArea: lifeArea || 'personal_dev',
      summary: `An adaptive ${days}-day action plan for "${goalText}" structured into focused milestones and energy-matched daily steps.`,
      phases: [
        [`Clarify Scope for ${topic}`, 'Break objective into measurable outcomes', 'Complete first 30-min momentum action'],
        ['Core Execution & Skill Reps', 'Execute daily deep-work blocks', 'Review early progress & adjust pace'],
        ['Mid-Point Checkpoint & Refinement', 'Tackle highest-impact bottleneck', 'Consolidate lessons learned'],
        ['Final Delivery & Reflection', 'Complete final deliverable & celebrate win', 'Capture takeaways for your Future Self'],
      ],
    },
  };

  const tpl = domainTemplates[domain];
  const weekCount = Math.max(1, Math.min(6, Math.ceil(days / 7)));
  const weeklyPlan = Array.from({ length: weekCount }, (_, idx) => {
    const phase = tpl.phases[Math.min(idx, tpl.phases.length - 1)];
    return {
      week: idx + 1,
      theme: phase[0],
      focus: `${phase[1]}. Target outcome: ${phase[2]}.`,
    };
  });

  const milestones = tpl.phases.map((phase, idx) => {
    const dayOffset = Math.max(1, Math.round(((idx + 1) / tpl.phases.length) * days));
    return {
      id: `ms-${Date.now()}-${idx}`,
      title: phase[0],
      description: phase[2],
      dayOffset,
      targetDate: addDays(startDate, dayOffset),
      completed: false,
    };
  });

  // Generate 10 to 14 evenly spaced tasks across the timeframe
  const taskCount = Math.max(6, Math.min(14, Math.round(days * 0.45)));
  const tasks = [];
  for (let i = 0; i < taskCount; i++) {
    const dayOffset = Math.min(days - 1, Math.floor((i / taskCount) * days));
    const phaseIdx = Math.min(tpl.phases.length - 1, Math.floor((i / taskCount) * tpl.phases.length));
    const phase = tpl.phases[phaseIdx];
    const stepNames = [
      `${phase[0]} — Kickoff & Setup`,
      `${phase[1]}`,
      `${phase[2]}`,
      `Deep Practice & Review: ${phase[0]}`,
    ];
    const taskTitle = stepNames[i % stepNames.length];
    const energy = i % 3 === 0 ? 'high' : i % 3 === 1 ? 'medium' : 'low';
    const priority = i === 0 || i === taskCount - 1 || i % 4 === 0 ? 'high' : 'medium';

    tasks.push({
      title: taskTitle,
      description: `Part of "${goalText}" (Week ${Math.floor(dayOffset / 7) + 1}: ${phase[0]}).`,
      dayOffset,
      dueDate: addDays(startDate, dayOffset),
      dueTime: energy === 'high' ? '09:30' : energy === 'medium' ? '14:00' : '18:30',
      estimatedMinutes: energy === 'low' ? Math.max(20, Math.round(baseMinutes * 0.6)) : baseMinutes,
      priority,
      energyRequired: energy,
      category: tpl.lifeArea,
      subtasks: [
        { id: `sub-${i}-1`, title: `Prepare materials for ${phase[0].toLowerCase()}`, done: false },
        { id: `sub-${i}-2`, title: 'Complete core practice & log takeaway', done: false },
      ],
    });
  }

  return {
    goalTitle: goalText.trim().replace(/^\w/, (c) => c.toUpperCase()),
    summary: tpl.summary,
    lifeArea: tpl.lifeArea,
    targetDays: days,
    milestones,
    weeklyPlan,
    tasks,
    source: 'smart-local-engine',
  };
}

export async function generateGoalPlan({ goalText, targetDays = 30, dailyHours = 1.5, lifeArea = 'personal_dev', startDate = toLocalDateStr() }) {
  const proxyUrl = import.meta.env.VITE_AI_PROXY_URL;
  const apiKey = getSavedGeminiKey();

  // 1. Try secure backend proxy if configured
  if (proxyUrl) {
    try {
      const res = await fetch(`${proxyUrl.replace(/\/$/, '')}/api/ai/plan-goal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goalText, targetDays, dailyHours, lifeArea, startDate }),
      });
      if (res.ok) {
        const data = await res.json();
        return normalizeAiPlan(data, { goalText, targetDays, lifeArea, startDate, source: 'gemini-proxy' });
      }
    } catch {
      // Fall through cleanly
    }
  }

  // 2. Try direct Gemini SDK (@google/genai) with gemini-3.8-flash if API key is available
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are TASKVERSE AI, a personal productivity architect.
Break down this goal into a realistic, step-by-step plan:
Goal: "${goalText}"
Timeframe: ${targetDays} days starting ${startDate}
Daily available time: ${dailyHours} hours
Life area: ${lifeArea}

Return ONLY valid JSON:
{
  "goalTitle": "Empowering concise title",
  "summary": "2-sentence overview",
  "lifeArea": "${lifeArea}",
  "milestones": [{"title": "...", "dayOffset": 7, "description": "..."}],
  "weeklyPlan": [{"week": 1, "theme": "...", "focus": "..."}],
  "tasks": [{
    "title": "...",
    "description": "...",
    "dayOffset": 0,
    "dueTime": "09:30",
    "estimatedMinutes": 40,
    "priority": "high",
    "energyRequired": "high",
    "category": "${lifeArea}",
    "subtasks": ["step 1", "step 2"]
  }]
}
Include 3-5 milestones, weekly plan items, and 8-14 well-paced tasks. priority: urgent|high|medium|low. energyRequired: high|medium|low.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-3.8-flash',
        input: prompt,
        store: false,
      });

      const raw = (interaction.output_text || '').trim();
      const match = raw.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]);
        return normalizeAiPlan(parsed, { goalText, targetDays, lifeArea, startDate, source: 'gemini-3.8-flash' });
      }
    } catch (err) {
      console.warn('Gemini direct call fell back to Smart Goal Engine:', err?.message);
    }
  }

  // 3. Deterministic, domain-aware Smart Goal Architect fallback (always works offline/instantly)
  await new Promise((r) => setTimeout(r, 550));
  return buildSmartFallbackPlan({ goalText, targetDays, dailyHours, lifeArea, startDate });
}

function normalizeAiPlan(raw, { goalText, targetDays, lifeArea, startDate, source }) {
  const days = extractDaysFromGoal(goalText, targetDays);
  const milestones = (raw.milestones || []).map((m, idx) => {
    const offset = Math.max(1, Math.min(days, Number(m.dayOffset) || (idx + 1) * 7));
    return {
      id: m.id || `ms-${Date.now()}-${idx}`,
      title: m.title || `Milestone ${idx + 1}`,
      description: m.description || '',
      dayOffset: offset,
      targetDate: addDays(startDate, offset),
      completed: false,
    };
  });

  const tasks = (raw.tasks || []).map((t, idx) => {
    const offset = Math.max(0, Math.min(days, Number(t.dayOffset) || idx));
    const subtasks = Array.isArray(t.subtasks)
      ? t.subtasks.map((s, sIdx) =>
          typeof s === 'string'
            ? { id: `sub-${Date.now()}-${idx}-${sIdx}`, title: s, done: false }
            : { id: s.id || `sub-${idx}-${sIdx}`, title: s.title || String(s), done: Boolean(s.done) }
        )
      : [];

    return {
      title: t.title || `Goal step ${idx + 1}`,
      description: t.description || '',
      dayOffset: offset,
      dueDate: addDays(startDate, offset),
      dueTime: t.dueTime || '09:30',
      estimatedMinutes: Math.max(10, Math.min(180, Number(t.estimatedMinutes) || 35)),
      priority: ['urgent', 'high', 'medium', 'low'].includes(t.priority) ? t.priority : 'medium',
      energyRequired: ['high', 'medium', 'low'].includes(t.energyRequired) ? t.energyRequired : 'medium',
      category: t.category || raw.lifeArea || lifeArea,
      subtasks,
    };
  });

  return {
    goalTitle: raw.goalTitle || goalText,
    summary: raw.summary || 'Custom AI-generated action plan.',
    lifeArea: raw.lifeArea || lifeArea,
    targetDays: days,
    milestones,
    weeklyPlan: raw.weeklyPlan || [],
    tasks,
    source,
  };
}

export function adjustGoalPlanForMissedTasks(goal, goalTasks, dailyCapacityMinutes = 180) {
  const today = toLocalDateStr();
  const incomplete = goalTasks
    .filter((t) => t.status !== 'completed')
    .sort((a, b) => (a.dueDate || today).localeCompare(b.dueDate || today));

  const overdueCount = incomplete.filter((t) => t.dueDate < today).length;
  if (overdueCount === 0) return { adjustedTasks: [], newTargetDate: goal.targetDate, summary: 'Your plan is already on track!' };

  let cursorOffset = 0;
  let dayMinutes = 0;
  const adjustedTasks = [];

  for (const task of incomplete) {
    const mins = task.estimatedMinutes || 30;
    if (dayMinutes + mins > dailyCapacityMinutes && dayMinutes > 0) {
      cursorOffset += 1;
      dayMinutes = 0;
    }
    const newDate = addDays(today, cursorOffset);
    dayMinutes += mins;
    if (newDate !== task.dueDate) {
      adjustedTasks.push({ ...task, dueDate: newDate });
    } else {
      adjustedTasks.push(task);
    }
  }

  const lastDate = adjustedTasks.reduce((max, t) => (t.dueDate > max ? t.dueDate : max), goal.targetDate);
  return {
    adjustedTasks,
    newTargetDate: lastDate,
    summary: `Rebalanced ${overdueCount} missed task(s) smoothly across the next ${cursorOffset + 1} day(s) without overloading any single day.`,
  };
}

