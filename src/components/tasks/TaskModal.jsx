import React, { useEffect, useState } from 'react';
import { X, Plus, Trash2, CheckSquare, Square } from 'lucide-react';
import {
  ENERGY_LEVELS,
  LIFE_AREAS,
  PRIORITIES,
  RECURRING_OPTIONS,
  REMINDER_OPTIONS,
} from '../../utils/constants';
import { toLocalDateStr } from '../../utils/dateUtils';
import { useApp } from '../../context/AppContext';

export default function TaskModal({ open, onClose, initialTask = null, defaultDate = null }) {
  const { createTask, updateTask, goals } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('personal_dev');
  const [priority, setPriority] = useState('medium');
  const [energyRequired, setEnergyRequired] = useState('medium');
  const [dueDate, setDueDate] = useState(defaultDate || toLocalDateStr());
  const [dueTime, setDueTime] = useState('09:30');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [reminder, setReminder] = useState('15m_before');
  const [recurring, setRecurring] = useState('none');
  const [goalId, setGoalId] = useState('');
  const [isTopPriority, setIsTopPriority] = useState(false);
  const [notes, setNotes] = useState('');
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setCategory(initialTask.category || 'personal_dev');
      setPriority(initialTask.priority || 'medium');
      setEnergyRequired(initialTask.energyRequired || 'medium');
      setDueDate(initialTask.dueDate || toLocalDateStr());
      setDueTime(initialTask.dueTime || '09:30');
      setEstimatedMinutes(initialTask.estimatedMinutes || 30);
      setReminder(initialTask.reminder || 'none');
      setRecurring(initialTask.recurring || 'none');
      setGoalId(initialTask.goalId || '');
      setIsTopPriority(Boolean(initialTask.isTopPriority));
      setNotes(initialTask.notes || '');
      setSubtasks(initialTask.subtasks || []);
    } else {
      setTitle('');
      setDescription('');
      setCategory('personal_dev');
      setPriority('medium');
      setEnergyRequired('medium');
      setDueDate(defaultDate || toLocalDateStr());
      setDueTime('09:30');
      setEstimatedMinutes(30);
      setReminder('15m_before');
      setRecurring('none');
      setGoalId('');
      setIsTopPriority(false);
      setNotes('');
      setSubtasks([]);
    }
    setNewSubtask('');
    setError('');
  }, [open, initialTask, defaultDate]);

  if (!open) return null;

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title: newSubtask.trim(), done: false },
    ]);
    setNewSubtask('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setError('Task title must be at least 2 characters.');
      return;
    }
    if (Number(estimatedMinutes) < 5 || Number(estimatedMinutes) > 480) {
      setError('Estimated duration should be between 5 and 480 minutes.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      energyRequired,
      dueDate,
      dueTime,
      estimatedMinutes: Number(estimatedMinutes),
      reminder,
      recurring,
      goalId: goalId || null,
      isTopPriority,
      notes: notes.trim(),
      subtasks,
    };

    if (initialTask) {
      await updateTask(initialTask.id, payload);
    } else {
      await createTask(payload);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm overflow-y-auto">
      <div className="glass-card rounded-3xl max-w-2xl w-full p-6 my-8 animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-indigo-500/15">
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {initialTask ? 'Edit Smart Task' : 'Create Smart Task'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Task Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Practice Java Collections for 45 mins"
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does completing this task look like?"
              className="input-field resize-none"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Life Area
              </label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
                {LIFE_AREAS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Priority
              </label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input-field">
                {Object.values(PRIORITIES).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Energy Needed
              </label>
              <select value={energyRequired} onChange={(e) => setEnergyRequired(e.target.value)} className="input-field">
                {Object.values(ENERGY_LEVELS).map((el) => (
                  <option key={el.id} value={el.id}>
                    {el.emoji} {el.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Due Date
              </label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="input-field" />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Due Time
              </label>
              <input type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} className="input-field" />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Est. Minutes
              </label>
              <input
                type="number"
                min={5}
                max={480}
                step={5}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Reminder
              </label>
              <select value={reminder} onChange={(e) => setReminder(e.target.value)} className="input-field">
                {REMINDER_OPTIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Recurring
              </label>
              <select value={recurring} onChange={(e) => setRecurring(e.target.value)} className="input-field">
                {RECURRING_OPTIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Linked Goal
              </label>
              <select value={goalId} onChange={(e) => setGoalId(e.target.value)} className="input-field">
                <option value="">No linked goal</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Subtasks */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Subtasks ({subtasks.length})
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                placeholder="Add a smaller step..."
                className="input-field flex-1"
              />
              <button type="button" onClick={handleAddSubtask} className="btn-secondary shrink-0">
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            {subtasks.length > 0 && (
              <div className="mt-2 space-y-1.5 max-h-32 overflow-y-auto">
                {subtasks.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-cosmos-950/60 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setSubtasks((prev) => prev.map((x) => (x.id === st.id ? { ...x, done: !x.done } : x)))
                      }
                      className="flex items-center gap-2 text-left text-slate-700 dark:text-slate-200"
                    >
                      {st.done ? <CheckSquare className="w-4 h-4 text-emerald-500" /> : <Square className="w-4 h-4 text-slate-400" />}
                      <span className={st.done ? 'line-through opacity-60' : ''}>{st.title}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubtasks((prev) => prev.filter((x) => x.id !== st.id))}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Links, study notes, or reminders..."
              className="input-field resize-none"
            />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isTopPriority}
              onChange={(e) => setIsTopPriority(e.target.checked)}
              className="w-4 h-4 rounded accent-indigo-600"
            />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Pin to Today&apos;s Top 3 Priorities
            </span>
          </label>

          {error ? (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-500">
              {error}
            </div>
          ) : null}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-indigo-500/15">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {initialTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

