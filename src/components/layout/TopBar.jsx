import React, { useState } from 'react';
import {
  Menu,
  Plus,
  Bell,
  Sun,
  Moon,
  Settings,
  CheckCheck,
  Trash2,
  KeyRound,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ENERGY_LEVELS } from '../../utils/constants';
import { getSavedGeminiKey, saveUserGeminiKey } from '../../services/aiService';

export default function TopBar({ onOpenMobileMenu, onOpenQuickTask }) {
  const {
    profile,
    toggleTheme,
    setEnergyLevel,
    notifications,
    markAllNotificationsRead,
    clearNotifications,
    updateSettings,
    pushToast,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [geminiInput, setGeminiInput] = useState(getSavedGeminiKey());
  const [dailyCap, setDailyCap] = useState(profile?.settings?.dailyCapacityMinutes || 210);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const currentEnergy = profile?.energyLevel || 'medium';

  const requestBrowserNotifications = async () => {
    if (!('Notification' in window)) {
      pushToast('Not Supported', 'Your browser does not support desktop notifications.', 'error');
      return;
    }
    const perm = await Notification.requestPermission();
    updateSettings({ notificationsEnabled: perm === 'granted' });
  };

  const saveSettingsModal = (e) => {
    e.preventDefault();
    saveUserGeminiKey(geminiInput);
    updateSettings({ dailyCapacityMinutes: Math.max(60, Math.min(600, Number(dailyCap) || 210)) });
    setSettingsOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-cosmos-950/75 backdrop-blur-xl border-b border-slate-200/80 dark:border-indigo-500/15 px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-3">
          {/* Left: Mobile Menu + Energy Meter Quick Switcher */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onOpenMobileMenu}
              className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-cosmos-900 text-slate-600 dark:text-slate-300"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Energy Meter Pill Bar */}
            <div className="hidden sm:flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-cosmos-900 border border-slate-200/80 dark:border-indigo-500/15">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-2">
                Energy:
              </span>
              {Object.values(ENERGY_LEVELS).map((lvl) => {
                const active = currentEnergy === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    onClick={() => setEnergyLevel(lvl.id)}
                    title={lvl.subtitle}
                    className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 ${
                      active
                        ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                    }`}
                  >
                    <span>{lvl.emoji}</span>
                    <span className="hidden md:inline">{lvl.id.charAt(0).toUpperCase() + lvl.id.slice(1)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Quick Add, Notifications, Theme, Settings */}
          <div className="flex items-center gap-2">
            <button onClick={onOpenQuickTask} className="btn-primary py-2 px-3.5 text-xs sm:text-sm">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Task</span>
            </button>

            {/* Notification Center */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2.5 rounded-xl bg-slate-100 dark:bg-cosmos-900 border border-slate-200/80 dark:border-indigo-500/15 text-slate-600 dark:text-slate-300 hover:border-indigo-400/50 transition-all"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 z-50 glass-card rounded-2xl p-4 shadow-2xl animate-fade-in">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-indigo-500/15">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">Notifications</h3>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={markAllNotificationsRead}
                          className="text-xs text-indigo-500 hover:underline flex items-center gap-1"
                        >
                          <CheckCheck className="w-3.5 h-3.5" /> Read all
                        </button>
                        <button
                          onClick={clearNotifications}
                          className="text-xs text-slate-400 hover:text-rose-500"
                          title="Clear all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-200/60 dark:divide-indigo-500/10 mt-1">
                      {notifications.length === 0 ? (
                        <p className="py-8 text-center text-xs text-slate-400">All caught up! Zero noise.</p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className={`py-3 ${n.isRead ? 'opacity-65' : ''}`}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                                {!n.isRead && <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 mr-1.5" />}
                                {n.title}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-cosmos-900 border border-slate-200/80 dark:border-indigo-500/15 text-slate-600 dark:text-slate-300 hover:border-indigo-400/50 transition-all"
              aria-label="Toggle light or dark mode"
              title="Toggle theme"
            >
              {profile?.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            {/* Settings */}
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-cosmos-900 border border-slate-200/80 dark:border-indigo-500/15 text-slate-600 dark:text-slate-300 hover:border-indigo-400/50 transition-all"
              aria-label="Workspace settings"
              title="Settings & AI Key"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Settings Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="glass-card rounded-3xl max-w-md w-full p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Workspace & AI Settings
              </h3>
              <button onClick={() => setSettingsOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveSettingsModal} className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                  Optional Gemini API Key
                </label>
                <input
                  type="password"
                  value={geminiInput}
                  onChange={(e) => setGeminiInput(e.target.value)}
                  placeholder="AIza... (optional — smart offline planner works without it)"
                  className="input-field"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Enables live Gemini 3.8 Flash goal generation directly or via proxy.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Healthy Daily Capacity (minutes)
                </label>
                <input
                  type="number"
                  min={60}
                  max={600}
                  step={15}
                  value={dailyCap}
                  onChange={(e) => setDailyCap(e.target.value)}
                  className="input-field"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Used by Smart Recovery & Plan Rebalance to prevent tomorrow from getting overloaded.
                </p>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-100 dark:bg-cosmos-950/60 p-3">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">Desktop Reminders</p>
                  <p className="text-xs text-slate-400">Receive task deadline & focus alerts</p>
                </div>
                <button type="button" onClick={requestBrowserNotifications} className="btn-secondary py-1.5 px-3 text-xs">
                  Enable
                </button>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setSettingsOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
