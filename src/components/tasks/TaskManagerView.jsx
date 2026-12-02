import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Edit3,
  Trash2,
  Target,
  Repeat,
  ChevronDown,
  ChevronUp,
  Star,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ENERGY_LEVELS, LIFE_AREA_MAP, LIFE_AREAS, PRIORITIES } from '../../utils/constants';
import { formatReadableDate, formatTime12h, isOverdue } from '../../utils/dateUtils';
import { computeSmartPriorityScore } from '../../utils/gamification';

export default function TaskManagerView({ onOpenNewTask, onEditTask }) {
  const {
    tasks,
    goals,
    profile,
    toggleTaskComplete,
    toggleSubtask,
    updateTask,
    deleteTask,
    startFocusOnTask,
  } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('active'); // all | active | completed | overdue
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [energyFilter, setEnergyFilter] = useState('all');
  const [sortBy, setSortBy] = useState('smart'); // smart | due | priority | duration | newest
  const [expandedId, setExpandedId] = useState(null);

  const goalMap = useMemo(() => Object.fromEntries(goals.map((g) => [g.id, g])), [goals]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (statusFilter === 'active' && t.status === 'completed') return false;
      if (statusFilter === 'completed' && t.status !== 'completed') return false;
      if (statusFilter === 'overdue' && !isOverdue(t)) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (energyFilter !== 'all' && t.energyRequired !== energyFilter) return false;
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !(t.description || '').toLowerCase().includes(q) &&
        !(t.notes || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const userEnergy = profile?.energyLevel || 'medium';
    return [...list].sort((a, b) => {
      if (a.status === 'completed' && b.status !== 'completed') return 1;
      if (b.status === 'completed' && a.status !== 'completed') return -1;
      if (sortBy === 'smart') return computeSmartPriorityScore(b, userEnergy) - computeSmartPriorityScore(a, userEnergy);
      if (sortBy === 'due') return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
      if (sortBy === 'priority') return (PRIORITIES[b.priority]?.weight || 0) - (PRIORITIES[a.priority]?.weight || 0);
      if (sortBy === 'duration') return (a.estimatedMinutes || 0) - (b.estimatedMinutes || 0);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tasks, search, statusFilter, categoryFilter, priorityFilter, energyFilter, sortBy, profile?.energyLevel]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Smart Task Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Search, filter, sort by AI priority, manage subtasks, or launch directly into Focus Mode.
          </p>
        </div>
        <button onClick={onOpenNewTask} className="btn-primary self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          Add Smart Task
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="glass-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks, descriptions, or notes..."
              className="input-field pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {['active', 'all', 'overdue', 'completed'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
                  statusFilter === st
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-cosmos-950/60 text-slate-600 dark:text-slate-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input-field py-2 text-xs">
            <option value="all">All Life Areas</option>
            {LIFE_AREAS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>

          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="input-field py-2 text-xs">
            <option value="all">All Priorities</option>
            {Object.values(PRIORITIES).map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} Priority
              </option>
            ))}
          </select>

          <select value={energyFilter} onChange={(e) => setEnergyFilter(e.target.value)} className="input-field py-2 text-xs">
            <option value="all">All Energy Levels</option>
            {Object.values(ENERGY_LEVELS).map((el) => (
              <option key={el.id} value={el.id}>
                {el.emoji} {el.label}
              </option>
            ))}
          </select>

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input-field py-2 text-xs">
            <option value="smart">Sort: AI Smart Priority</option>
            <option value="due">Sort: Due Date</option>
            <option value="priority">Sort: Priority Level</option>
            <option value="duration">Sort: Shortest Duration</option>
            <option value="newest">Sort: Newest First</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="glass-card rounded-3xl p-10 text-center">
            <p className="text-base font-semibold text-slate-700 dark:text-slate-200">No tasks match your filters</p>
            <p className="text-xs text-slate-400 mt-1">Create a new task or adjust your filter criteria.</p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const area = LIFE_AREA_MAP[task.category];
            const pri = PRIORITIES[task.priority] || PRIORITIES.medium;
            const energy = ENERGY_LEVELS[task.energyRequired] || ENERGY_LEVELS.medium;
            const overdue = isOverdue(task);
            const completedSubtasks = (task.subtasks || []).filter((s) => s.done).length;
            const expanded = expandedId === task.id;
            const linkedGoal = task.goalId ? goalMap[task.goalId] : null;

            return (
              <div
                key={task.id}
                className={`glass-card-hover rounded-2xl p-4 ${
                  task.status === 'completed' ? 'opacity-65' : ''
                } ${overdue ? 'border-rose-500/35' : ''}`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    className="mt-0.5 text-slate-400 hover:text-emerald-500 transition-colors shrink-0"
                    aria-label="Toggle task completion"
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-sm sm:text-base font-semibold text-slate-900 dark:text-white ${
                          task.status === 'completed' ? 'line-through text-slate-400' : ''
                        }`}
                      >
                        {task.title}
                      </h3>
                      {task.isTopPriority && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-500 border border-amber-500/30">
                          <Star className="w-3 h-3 fill-amber-500" /> Top 3
                        </span>
                      )}
                      {overdue && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-500 border border-rose-500/30">
                          Overdue
                        </span>
                      )}
                    </div>

                    {task.description ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{task.description}</p>
                    ) : null}

                    {/* Meta Pills */}
                    <div className="flex flex-wrap items-center gap-2 mt-2.5 text-[11px]">
                      <span className={`px-2 py-0.5 rounded-lg border font-medium ${pri.badge}`}>
                        {pri.label}
                      </span>
                      {area && (
                        <span className={`px-2 py-0.5 rounded-lg border font-medium ${area.bg} ${area.color}`}>
                          {area.short}
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded-lg border font-medium ${energy.pill}`}>
                        {energy.emoji} {task.energyRequired}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <Clock className="w-3 h-3" />
                        {formatReadableDate(task.dueDate)} {task.dueTime ? `• ${formatTime12h(task.dueTime)}` : ''} •{' '}
                        {task.estimatedMinutes}m
                      </span>
                      {task.recurring !== 'none' && (
                        <span className="inline-flex items-center gap-1 text-cyan-500 font-medium">
                          <Repeat className="w-3 h-3" /> {task.recurring}
                        </span>
                      )}
                      {linkedGoal && (
                        <span className="px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-400 font-medium truncate max-w-[180px]">
                          Goal: {linkedGoal.title}
                        </span>
                      )}
                    </div>

                    {/* Subtasks summary / expandable details */}
                    {((task.subtasks && task.subtasks.length > 0) || task.notes) && (
                      <div className="mt-2.5">
                        <button
                          onClick={() => setExpandedId(expanded ? null : task.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-500 hover:underline"
                        >
                          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          {task.subtasks?.length > 0
                            ? `Subtasks (${completedSubtasks}/${task.subtasks.length})`
                            : 'View Notes'}
                        </button>

                        {expanded && (
                          <div className="mt-2.5 pl-3 border-l-2 border-indigo-500/30 space-y-2">
                            {task.subtasks?.map((st) => (
                              <label key={st.id} className="flex items-center gap-2 text-xs cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={st.done}
                                  onChange={() => toggleSubtask(task.id, st.id)}
                                  className="accent-indigo-600 rounded"
                                />
                                <span className={st.done ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}>
                                  {st.title}
                                </span>
                              </label>
                            ))}
                            {task.notes && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-cosmos-950/60 rounded-xl p-2.5">
                                {task.notes}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Quick Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    {task.status !== 'completed' && (
                      <>
                        <button
                          onClick={() => updateTask(task.id, { isTopPriority: !task.isTopPriority })}
                          title={task.isTopPriority ? 'Remove from Top 3' : 'Pin to Top 3'}
                          className={`p-2 rounded-xl transition-colors ${
                            task.isTopPriority
                              ? 'text-amber-500 bg-amber-500/10'
                              : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-cosmos-800'
                          }`}
                        >
                          <Star className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => startFocusOnTask(task.id)}
                          title="Focus on this task"
                          className="p-2 rounded-xl text-cyan-500 hover:bg-cyan-500/10 transition-colors"
                        >
                          <Target className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => onEditTask(task)}
                      title="Edit task"
                      className="p-2 rounded-xl text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-cosmos-800 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      title="Delete task"
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

