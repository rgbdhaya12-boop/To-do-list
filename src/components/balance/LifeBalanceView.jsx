import React, { useMemo } from 'react';
import { Compass, AlertCircle, Plus, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LIFE_AREAS } from '../../utils/constants';
import { toLocalDateStr } from '../../utils/dateUtils';

export default function LifeBalanceView() {
  const { tasks, createTask } = useApp();

  const areaStats = useMemo(() => {
    const counts = LIFE_AREAS.map((area) => {
      const areaTasks = tasks.filter((t) => t.category === area.id);
      const completed = areaTasks.filter((t) => t.status === 'completed').length;
      const mins = areaTasks.reduce(
        (acc, t) => acc + (t.status === 'completed' ? t.actualMinutes || t.estimatedMinutes || 25 : (t.estimatedMinutes || 25) * 0.4),
        0
      );
      return {
        ...area,
        totalTasks: areaTasks.length,
        completedTasks: completed,
        weightedScore: Math.round(mins + completed * 15),
      };
    });

    const maxWeight = Math.max(40, ...counts.map((c) => c.weightedScore));
    const totalWeight = Math.max(1, counts.reduce((acc, c) => acc + c.weightedScore, 0));

    return counts.map((c) => ({
      ...c,
      radarRatio: Math.max(0.18, c.weightedScore / maxWeight),
      sharePct: Math.round((c.weightedScore / totalWeight) * 100),
      neglected: c.totalTasks === 0 || Math.round((c.weightedScore / totalWeight) * 100) < 10,
    }));
  }, [tasks]);

  const neglectedAreas = areaStats.filter((a) => a.neglected);

  // Build SVG Radar polygon coordinates
  const size = 300;
  const center = size / 2;
  const radius = 108;

  const pointsForRatio = (ratioList) =>
    ratioList
      .map((r, i) => {
        const angle = (Math.PI * 2 * i) / LIFE_AREAS.length - Math.PI / 2;
        const x = center + Math.cos(angle) * radius * r;
        const y = center + Math.sin(angle) * radius * r;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const handleQuickBalanceTask = async (area) => {
    await createTask({
      title: `${area.short} Reset: ${area.suggestion.replace(/\.$/, '')}`,
      description: area.suggestion,
      category: area.id,
      priority: 'medium',
      energyRequired: 'low',
      dueDate: toLocalDateStr(),
      dueTime: '18:00',
      estimatedMinutes: 25,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Compass className="w-7 h-7 text-cyan-400" />
          Life Balance Dashboard
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Measure attention across all 6 pillars of life so ambition never crowds out health, finance, or loved ones.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Radar Visualization */}
        <div className="lg:col-span-6 glass-card rounded-3xl p-6 flex flex-col items-center justify-center">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white mb-2 self-start">
            6-Pillar Attention Radar
          </h2>

          <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[320px] overflow-visible my-2">
            {/* Concentric Hex Grids */}
            {[0.25, 0.5, 0.75, 1].map((ring) => (
              <polygon
                key={ring}
                points={pointsForRatio(LIFE_AREAS.map(() => ring))}
                fill="none"
                stroke="rgba(148, 163, 184, 0.22)"
                strokeWidth="1"
              />
            ))}

            {/* Axes */}
            {LIFE_AREAS.map((area, i) => {
              const angle = (Math.PI * 2 * i) / LIFE_AREAS.length - Math.PI / 2;
              const x = center + Math.cos(angle) * radius;
              const y = center + Math.sin(angle) * radius;
              const lx = center + Math.cos(angle) * (radius + 26);
              const ly = center + Math.sin(angle) * (radius + 26);
              return (
                <g key={area.id}>
                  <line x1={center} y1={center} x2={x} y2={y} stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-slate-600 dark:fill-slate-300 text-[11px] font-semibold"
                  >
                    {area.short}
                  </text>
                </g>
              );
            })}

            {/* Data Polygon */}
            <polygon
              points={pointsForRatio(areaStats.map((a) => a.radarRatio))}
              fill="rgba(99, 102, 241, 0.28)"
              stroke="#06B6D4"
              strokeWidth="2.5"
              className="transition-all duration-700"
            />

            {/* Data Dots */}
            {areaStats.map((a, i) => {
              const angle = (Math.PI * 2 * i) / LIFE_AREAS.length - Math.PI / 2;
              const x = center + Math.cos(angle) * radius * a.radarRatio;
              const y = center + Math.sin(angle) * radius * a.radarRatio;
              return <circle key={a.id} cx={x} cy={y} r="4.5" fill={a.hex} stroke="#fff" strokeWidth="1.5" />;
            })}
          </svg>
        </div>

        {/* Distribution + Neglected Areas */}
        <div className="lg:col-span-6 space-y-6">
          <div className="glass-card rounded-3xl p-6 space-y-3.5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Attention Share by Pillar
            </h2>
            {areaStats.map((a) => (
              <div key={a.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{a.label}</span>
                  <span className="font-mono text-slate-400">
                    {a.sharePct}% • {a.completedTasks}/{a.totalTasks} done
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-cosmos-950 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(4, a.sharePct)}%`, backgroundColor: a.hex }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Neglected Area Advisor */}
          <div className="glass-card rounded-3xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {neglectedAreas.length > 0 ? (
                <>
                  <AlertCircle className="w-5 h-5 text-amber-400" />
                  Neglected Areas & Suggestions ({neglectedAreas.length})
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  All 6 Life Pillars Are Active!
                </>
              )}
            </h2>

            {neglectedAreas.length === 0 ? (
              <p className="text-xs text-slate-400">
                Wonderful harmony — every area of your life is receiving intentional attention.
              </p>
            ) : (
              neglectedAreas.map((area) => (
                <div
                  key={area.id}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-cosmos-950/60 border border-slate-200 dark:border-indigo-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className={`text-xs font-bold ${area.color}`}>{area.label} ({area.sharePct}%)</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{area.suggestion}</p>
                  </div>
                  <button
                    onClick={() => handleQuickBalanceTask(area)}
                    className="btn-secondary py-1.5 px-3 text-xs shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Task
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

