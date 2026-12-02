import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = process.env.PORT || 8787;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, geminiConfigured: Boolean(ai) });
});

app.post('/api/ai/plan-goal', async (req, res) => {
  if (!ai) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the proxy server.' });
  }
  try {
    const { goalText, targetDays = 30, dailyHours = 1.5, lifeArea = 'personal_dev', startDate } = req.body;
    if (!goalText || typeof goalText !== 'string') {
      return res.status(400).json({ error: 'goalText is required.' });
    }

    const prompt = `You are TASKVERSE AI, an empathetic, practical productivity architect.
Break down this user goal into an actionable, realistic step-by-step plan.
Goal: "${goalText}"
Timeframe: ${targetDays} days starting ${startDate || new Date().toISOString().slice(0, 10)}
Daily available time: ${dailyHours} hours
Life area: ${lifeArea}

Return ONLY valid JSON with this exact schema:
{
  "goalTitle": "Concise empowering title",
  "summary": "2-sentence strategy overview",
  "lifeArea": "${lifeArea}",
  "milestones": [
    { "id": "m1", "title": "Milestone title", "dayOffset": 7, "description": "What success looks like" }
  ],
  "weeklyPlan": [
    { "week": 1, "theme": "Week theme", "focus": "Key outcomes for this week" }
  ],
  "tasks": [
    {
      "title": "Actionable specific task",
      "description": "Clear concrete steps",
      "dayOffset": 0,
      "dueTime": "09:00",
      "estimatedMinutes": 45,
      "priority": "high",
      "energyRequired": "high",
      "category": "${lifeArea}",
      "subtasks": ["Step 1", "Step 2"]
    }
  ]
}
Generate 3 to 5 milestones, weekly themes covering the timeframe, and 8 to 16 well-paced daily tasks spread across the timeframe without overloading any single day. Priority must be one of urgent|high|medium|low. energyRequired must be one of high|medium|low.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-3.8-flash',
      input: prompt,
      store: false,
    });

    const raw = (interaction.output_text || '').trim();
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(502).json({ error: 'Invalid AI response format.' });
    }
    const parsed = JSON.parse(jsonMatch[0]);
    return res.json(parsed);
  } catch (err) {
    console.error('AI plan error:', err);
    return res.status(500).json({ error: err.message || 'AI planning failed.' });
  }
});

app.listen(PORT, () => {
  console.log(`TASKVERSE AI Proxy listening on http://localhost:${PORT}`);
});

