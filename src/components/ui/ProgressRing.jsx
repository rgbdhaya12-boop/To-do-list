import React from 'react';

export default function ProgressRing({
  progress = 0,
  size = 88,
  strokeWidth = 8,
  color = '#6366F1',
  trackColor = 'rgba(148,163,184,0.18)',
  label,
  sublabel,
}) {
  const clamped = Math.max(0, Math.min(100, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-base font-bold leading-none text-slate-900 dark:text-white">
          {label ?? `${clamped}%`}
        </span>
        {sublabel ? (
          <span className="mt-0.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">{sublabel}</span>
        ) : null}
      </div>
    </div>
  );
}

