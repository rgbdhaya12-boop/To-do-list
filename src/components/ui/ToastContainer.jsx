import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const Icon =
          t.tone === 'success' ? CheckCircle2 : t.tone === 'error' ? AlertTriangle : Info;
        const accent =
          t.tone === 'success'
            ? 'border-emerald-500/40 text-emerald-500'
            : t.tone === 'error'
              ? 'border-rose-500/40 text-rose-500'
              : 'border-indigo-500/40 text-indigo-400';

        return (
          <div
            key={t.id}
            className={`pointer-events-auto animate-slide-up glass-card rounded-2xl p-3.5 shadow-xl border ${accent} flex items-start gap-3`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.title}</p>
              {t.message ? (
                <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5">{t.message}</p>
              ) : null}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

