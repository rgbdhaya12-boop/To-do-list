import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Flag, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LIFE_AREA_MAP, PRIORITIES } from '../../utils/constants';
import { addDays, getMonthGrid, getWeekDays, parseLocalDate, toLocalDateStr } from '../../utils/dateUtils';

export default function CalendarTimelineView({ onOpenNewTaskForDate, onEditTask }) {
  const { tasks, goals, updateTask, pushToast } = useApp();

  const [viewMode, setViewMode] = useState('weekly'); // daily | weekly | monthly
  const [anchorDate, setAnchorDate] = useState(toLocalDateStr());
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  const today = toLocalDateStr();

  const shiftAnchor = (delta) => {
    if (viewMode === 'daily') setAnchorDate((d) => addDays(d, delta));
    else if (viewMode === 'weekly') setAnchorDate((d) => addDays(d, delta * 7));
    else {
      const p = parseLocalDate(anchorDate);
      p.setMonth(p.getMonth() + delta);
      setAnchorDate(toLocalDateStr(p));
    }
  };

  const milestonesByDate = useMemo(() => {
    const map = {};
    goals.forEach((g) => {
      (g.milestones || []).forEach((m) => {
        if (!m.targetDate) return;
        map[m.targetDate] = map[m.targetDate] || [];
        map[m.targetDate].push({ ...m, goalTitle: g.title });
      });
    });
    return map;
  }, [goals]);

  const handleDropOnDate = async (dateStr) => {
    if (!draggedTaskId) return;
    await updateTask(draggedTaskId, { dueDate: dateStr });
    setDraggedTaskId(null);
    pushToast('Rescheduled on Calendar', `Task moved to ${dateStr}.`, 'info');
  };

  const handleDropOnHour = async (hour) => {
    if (!draggedTaskId) return;
    await updateTask(draggedTaskId, {
      dueDate: anchorDate,
      scheduledHour: hour,
      dueTime: `${String(hour).padStart(2, '0')}:00`,
    });
    setDraggedTaskId(null);
    pushToast('Time Slot Updated', `Scheduled for ${anchorDate} at ${hour}:00.`, 'info');
  };

  const anchorParsed = parseLocalDate(anchorDate);
  const weekDays = useMemo(() => getWeekDays(anchorDate), [anchorDate]);
  const monthCells = useMemo(
    () => getMonthGrid(anchorParsed.getFullYear(), anchorParsed.getMonth()),
    [anchorParsed]
  );

  const headerLabel = (() => {
    if (viewMode === 'daily') {
      return anchorParsed.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    }
    if (viewMode === 'weekly') {
      return `Week of ${weekDays[0]} → ${weekDays[6]}`;
    }
    return anchorParsed.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  })();

  const upcomingDeadlines = useMemo(
    () =>
      tasks
        .filter((t) => t.status !== 'completed' && t.dueDate >= today)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 6),
    [tasks, today]
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Calendar & Goal Timeline
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Drag and drop tasks across days or hours. Goal milestones appear automatically as flags.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-cosmos-900 border border-slate-200 dark:border-indigo-500/15">
            {['daily', 'weekly', 'monthly'].map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                  viewMode === m ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button onClick={() => shiftAnchor(-1)} className="btn-secondary p-2">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => setAnchorDate(today)} className="btn-secondary py-2 px-3 text-xs">
              Today
            </button>
            <button onClick={() => shiftAnchor(1)} className="btn-secondary p-2">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Period Banner */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{headerLabel}</h2>
        <button onClick={() => onOpenNewTaskForDate(anchorDate)} className="btn-primary py-2 px-3 text-xs">
          <Plus className="w-4 h-4" /> Add on {anchorDate}
        </button>
      </div>

      {/* Views */}
      {viewMode === 'daily' && (
        <div className="glass-card rounded-3xl p-5 space-y-2">
          {(milestonesByDate[anchorDate] || []).map((m) => (
            <div key={m.id} className="rounded-xl bg-amber-500/15 border border-amber-500/30 px-3.5 py-2 text-xs font-semibold text-amber-500 flex items-center gap-2">
              <Flag className="w-4 h-4" /> Milestone: {m.title} ({m.goalTitle})
            </div>
          ))}
          {Array.from({ length: 15 }, (_, i) => i + 7).map((hour) => {
            const dayTasks = tasks.filter(
              (t) => t.dueDate === anchorDate && (t.scheduledHour === hour || (t.scheduledHour == null && Number((t.dueTime || '09:00').split(':')[0]) === hour))
            );
            return (
              <div
                key={hour}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOnHour(hour)}
                className="flex items-start gap-3 p-2.5 rounded-2xl border border-slate-200/70 dark:border-indigo-500/10 hover:border-cyan-400/40"
              >
                <span className="w-16 text-xs font-mono text-slate-400 pt-1">{String(hour).padStart(2, '0')}:00</span>
                <div className="flex-1 flex flex-wrap gap-2 min-h-[28px]">
                  {dayTasks.map((t) => (
                    <div
                      key={t.id}
                      draggable
                      onDragStart={() => setDraggedTaskId(t.id)}
                      onClick={() => onEditTask(t)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-xs font-semibold text-slate-900 dark:text-white cursor-grab"
                    >
                      {t.title} ({t.estimatedMinutes}m)
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === 'weekly' && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {weekDays.map((dateStr) => {
            const dayTasks = tasks.filter((t) => t.dueDate === dateStr);
            const dayMilestones = milestonesByDate[dateStr] || [];
            const isCurr = dateStr === today;
            const d = parseLocalDate(dateStr);

            return (
              <div
                key={dateStr}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOnDate(dateStr)}
                className={`glass-card rounded-2xl p-3 min-h-[240px] flex flex-col gap-2 ${
                  isCurr ? 'ring-2 ring-cyan-400/70' : ''
                }`}
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-indigo-500/15">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-slate-400">
                      {d.toLocaleDateString(undefined, { weekday: 'short' })}
                    </p>
                    <p className={`text-sm font-bold ${isCurr ? 'text-cyan-400' : 'text-slate-900 dark:text-white'}`}>
                      {d.getDate()} {d.toLocaleDateString(undefined, { month: 'short' })}
                    </p>
                  </div>
                  <button
                    onClick={() => onOpenNewTaskForDate(dateStr)}
                    className="p-1 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-indigo-500/10"
                    title="Add task on this date"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5 flex-1">
                  {dayMilestones.map((m) => (
                    <div key={m.id} className="px-2 py-1 rounded-lg bg-amber-500/15 text-amber-500 text-[10px] font-bold truncate">
                      🏁 {m.title}
                    </div>
                  ))}
                  {dayTasks.map((t) => {
                    const pri = PRIORITIES[t.priority] || PRIORITIES.medium;
                    return (
                      <div
                        key={t.id}
                        draggable
                        onDragStart={() => setDraggedTaskId(t.id)}
                        onClick={() => onEditTask(t)}
                        className={`p-2 rounded-xl border text-xs cursor-grab active:cursor-grabbing ${
                          t.status === 'completed'
                            ? 'opacity-55 line-through bg-slate-100 dark:bg-cosmos-950/40 border-slate-200 dark:border-indigo-500/10'
                            : 'bg-white dark:bg-cosmos-950/75 border-slate-200 dark:border-indigo-500/20 hover:border-cyan-400/50'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${pri.dot}`} />
                          <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">{t.title}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 mt-0.5 block">{t.estimatedMinutes}m</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === 'monthly' && (
        <div className="glass-card rounded-3xl p-4 overflow-x-auto">
          <div className="min-w-[680px]">
            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold uppercase text-slate-400">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {monthCells.map((cell) => {
                const dayTasks = tasks.filter((t) => t.dueDate === cell.dateStr);
                const dayMs = milestonesByDate[cell.dateStr] || [];
                const isCurr = cell.dateStr === today;
                return (
                  <div
                    key={cell.dateStr}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropOnDate(cell.dateStr)}
                    onClick={() => setAnchorDate(cell.dateStr)}
                    className={`rounded-2xl p-2 min-h-[96px] border transition-all cursor-pointer ${
                      cell.inCurrentMonth
                        ? 'bg-white/70 dark:bg-cosmos-950/60 border-slate-200/80 dark:border-indigo-500/15'
                        : 'opacity-40 bg-slate-100/40 dark:bg-cosmos-950/20 border-transparent'
                    } ${isCurr ? 'ring-2 ring-cyan-400' : ''}`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <span className={isCurr ? 'text-cyan-400' : 'text-slate-700 dark:text-slate-200'}>
                        {cell.dayNumber}
                      </span>
                      {dayMs.length > 0 && <span title="Goal milestone">🏁</span>}
                    </div>
                    <div className="space-y-1">
                      {dayTasks.slice(0, 2).map((t) => (
                        <div
                          key={t.id}
                          draggable
                          onDragStart={(e) => {
                            e.stopPropagation();
                            setDraggedTaskId(t.id);
                          }}
                          className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-[10px] font-medium text-indigo-600 dark:text-indigo-200 truncate"
                        >
                          {t.title}
                        </div>
                      ))}
                      {dayTasks.length > 2 && (
                        <span className="text-[10px] text-slate-400 block">+{dayTasks.length - 2} more</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Upcoming Deadlines */}
      <div className="glass-card rounded-3xl p-5">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-400" /> Upcoming Deadlines
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {upcomingDeadlines.map((t) => (
            <div
              key={t.id}
              onClick={() => onEditTask(t)}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-cosmos-950/60 border border-slate-200 dark:border-indigo-500/15 cursor-pointer hover:border-indigo-400/40"
            >
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{t.title}</p>
              <p className="text-xs text-slate-400 mt-1">
                {t.dueDate} • {LIFE_AREA_MAP[t.category]?.short} • {t.estimatedMinutes}m
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

