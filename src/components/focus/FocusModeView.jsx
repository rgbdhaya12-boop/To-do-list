import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Settings2,
  Clock,
  Sparkles,
  CheckSquare,
  Square,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ProgressRing from '../ui/ProgressRing';

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.08, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.6);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

export default function FocusModeView() {
  const {
    tasks,
    focusSessions,
    focusTaskId,
    setFocusTaskId,
    recordFocusSession,
    toggleSubtask,
    toggleTaskComplete,
    profile,
    updateSettings,
  } = useApp();

  const activeTasks = useMemo(() => tasks.filter((t) => t.status !== 'completed'), [tasks]);
  const selectedTask = useMemo(
    () => activeTasks.find((t) => t.id === focusTaskId) || activeTasks[0] || null,
    [activeTasks, focusTaskId]
  );

  const [mode, setMode] = useState('focus'); // focus | short_break | long_break | custom
  const [customMinutes, setCustomMinutes] = useState(40);
  const [zenMode, setZenMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  const durations = useMemo(
    () => ({
      focus: profile?.settings?.focusMinutes || 25,
      short_break: profile?.settings?.shortBreakMinutes || 5,
      long_break: profile?.settings?.longBreakMinutes || 15,
      custom: Math.max(1, Math.min(180, Number(customMinutes) || 40)),
    }),
    [profile?.settings, customMinutes]
  );

  const totalSeconds = durations[mode] * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [running, setRunning] = useState(false);
  const completedLockRef = useRef(false);

  // Sync timer when mode or durations change while paused
  useEffect(() => {
    if (!running) {
      setSecondsLeft(durations[mode] * 60);
      completedLockRef.current = false;
    }
  }, [mode, durations, running]);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          if (!completedLockRef.current) {
            completedLockRef.current = true;
            if (soundEnabled) playGentleChime();
            recordFocusSession({
              taskId: selectedTask?.id || null,
              taskTitle: selectedTask?.title || 'Deep Focus',
              mode,
              durationMinutes: durations[mode],
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, soundEnabled, recordFocusSession, selectedTask, mode, durations]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const elapsedPct = totalSeconds > 0 ? Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100) : 0;

  const handleLogEarly = () => {
    const elapsedMins = Math.max(1, Math.round((totalSeconds - secondsLeft) / 60));
    setRunning(false);
    recordFocusSession({
      taskId: selectedTask?.id || null,
      taskTitle: selectedTask?.title || 'Deep Focus',
      mode,
      durationMinutes: elapsedMins,
    });
    setSecondsLeft(totalSeconds);
  };

  return (
    <div
      className={`${
        zenMode
          ? 'fixed inset-0 z-50 bg-slate-950 text-white p-6 sm:p-10 overflow-y-auto'
          : 'space-y-6 animate-fade-in'
      }`}
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className={`font-display text-2xl sm:text-3xl font-bold ${zenMode ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
              Distraction-Free Focus Mode
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Lock onto one single task, track exact minutes invested, and earn Focus Master XP.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled((s) => !s)}
              className={`btn-secondary py-2 px-3 text-xs ${soundEnabled ? 'text-cyan-400' : 'opacity-60'}`}
              title="Toggle chime"
            >
              <Volume2 className="w-4 h-4" />
              {soundEnabled ? 'Chime On' : 'Muted'}
            </button>
            <button
              onClick={() => setShowSettings((s) => !s)}
              className="btn-secondary py-2 px-3 text-xs"
            >
              <Settings2 className="w-4 h-4" /> Timer Settings
            </button>
            <button
              onClick={() => setZenMode((z) => !z)}
              className="btn-primary py-2 px-3.5 text-xs"
            >
              {zenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              {zenMode ? 'Exit Zen' : 'Full Zen'}
            </button>
          </div>
        </div>

        {/* Custom Timer Settings Drawer */}
        {showSettings && (
          <div className="glass-card rounded-2xl p-4 grid sm:grid-cols-4 gap-3 animate-slide-up">
            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Focus (min)</label>
              <input
                type="number"
                min={5}
                max={120}
                value={profile?.settings?.focusMinutes || 25}
                onChange={(e) => updateSettings({ focusMinutes: Math.max(5, Number(e.target.value) || 25) })}
                className="input-field py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Short Break (min)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={profile?.settings?.shortBreakMinutes || 5}
                onChange={(e) => updateSettings({ shortBreakMinutes: Math.max(1, Number(e.target.value) || 5) })}
                className="input-field py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Long Break (min)</label>
              <input
                type="number"
                min={5}
                max={60}
                value={profile?.settings?.longBreakMinutes || 15}
                onChange={(e) => updateSettings({ longBreakMinutes: Math.max(5, Number(e.target.value) || 15) })}
                className="input-field py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Custom Timer (min)</label>
              <input
                type="number"
                min={1}
                max={180}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                className="input-field py-2 text-xs"
              />
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Timer Console */}
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-cyan-500/5 pointer-events-none" />

            {/* Mode Tabs */}
            <div className="flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl bg-slate-100 dark:bg-cosmos-950/80 border border-slate-200 dark:border-indigo-500/15 mb-8 relative z-10">
              {[
                { id: 'focus', label: `Focus (${durations.focus}m)` },
                { id: 'short_break', label: `Break (${durations.short_break}m)` },
                { id: 'long_break', label: `Long Break (${durations.long_break}m)` },
                { id: 'custom', label: `Custom (${durations.custom}m)` },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setRunning(false);
                    setMode(m.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    mode === m.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Countdown Ring */}
            <div className="relative z-10">
              <ProgressRing
                progress={elapsedPct}
                size={230}
                strokeWidth={12}
                color={mode === 'focus' || mode === 'custom' ? '#06B6D4' : '#10B981'}
                label={<span className="font-mono text-4xl sm:text-5xl tracking-tight">{mins}:{secs}</span>}
                sublabel={running ? 'In Deep Flow' : 'Ready'}
              />
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-8 relative z-10">
              <button
                onClick={() => setRunning((r) => !r)}
                className="btn-primary px-7 py-3 text-base"
              >
                {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                {running ? 'Pause' : 'Start Session'}
              </button>
              <button
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(durations[mode] * 60);
                }}
                className="btn-secondary py-3 px-4"
                title="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              {secondsLeft < totalSeconds && (
                <button onClick={handleLogEarly} className="btn-secondary py-3 px-4 text-xs text-emerald-500">
                  <CheckCircle2 className="w-4 h-4" /> Complete & Log
                </button>
              )}
            </div>
          </div>

          {/* Right: Single-Task Spotlight + History */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" /> Active Focus Task
                </h2>
                {selectedTask && (
                  <span className="text-xs font-mono text-cyan-500">
                    {selectedTask.actualMinutes || 0}m logged
                  </span>
                )}
              </div>

              <select
                value={selectedTask?.id || ''}
                onChange={(e) => setFocusTaskId(e.target.value)}
                className="input-field text-sm"
              >
                {activeTasks.length === 0 ? (
                  <option value="">Free Deep Work (No pending tasks)</option>
                ) : (
                  activeTasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.estimatedMinutes}m)
                    </option>
                  ))
                )}
              </select>

              {selectedTask && (
                <div className="rounded-2xl bg-slate-50 dark:bg-cosmos-950/60 border border-slate-200 dark:border-indigo-500/15 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{selectedTask.title}</h3>
                      {selectedTask.description && (
                        <p className="text-xs text-slate-400 mt-1">{selectedTask.description}</p>
                      )}
                    </div>
                    <button
                      onClick={() => toggleTaskComplete(selectedTask.id)}
                      className="btn-secondary py-1.5 px-2.5 text-xs text-emerald-500 shrink-0"
                    >
                      Mark Done
                    </button>
                  </div>

                  {selectedTask.subtasks?.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-indigo-500/15">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Subtask Checklist
                      </p>
                      {selectedTask.subtasks.map((st) => (
                        <button
                          key={st.id}
                          onClick={() => toggleSubtask(selectedTask.id, st.id)}
                          className="w-full flex items-center gap-2 text-left text-xs py-1 text-slate-700 dark:text-slate-200"
                        >
                          {st.done ? (
                            <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <span className={st.done ? 'line-through opacity-55' : ''}>{st.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Focus Session History */}
            <div className="glass-card rounded-3xl p-6">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-400" /> Focus Session History
              </h2>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {focusSessions.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">Complete your first session to build focus logs.</p>
                ) : (
                  focusSessions.slice(0, 12).map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-cosmos-950/60 border border-slate-200/70 dark:border-indigo-500/10 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">{s.taskTitle}</p>
                        <p className="text-[11px] text-slate-400">
                          {new Date(s.completedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono font-bold text-cyan-500">{s.durationMinutes}m</span>
                        <span className="block text-[10px] text-emerald-500">+{s.xpEarned} XP</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

