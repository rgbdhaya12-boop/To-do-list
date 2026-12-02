import React, { useState } from 'react';
import { Sparkles, ShieldCheck, Zap, Compass, Brain, ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AuthScreen() {
  const { signIn, signUp, signInDemo, backendMode } = useApp();
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (mode === 'signup' && fullName.trim().length < 2) {
      return 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validate();
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        await signUp({ email, password, fullName });
      } else {
        await signIn({ email, password });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setLoading(true);
    try {
      await signInDemo();
    } catch (err) {
      setError(err.message || 'Could not launch demo workspace.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-cosmos-950 mesh-bg flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-5xl w-full grid lg:grid-cols-2 gap-6 items-stretch">
        {/* Left Futuristic Showcase */}
        <div className="glass-card rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />

          <div>
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-500 dark:text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Next-Generation Productivity Companion
            </div>

            <h1 className="mt-6 font-display text-4xl sm:text-5xl font-bold tracking-tight bg-gradient-to-r from-indigo-500 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
              TASKVERSE
            </h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300 text-base leading-relaxed">
              Turn big ambitions into calm, energy-matched daily execution. Powered by AI goal planning, guilt-free Smart Recovery, and whole-life balance.
            </p>
          </div>

          <div className="mt-8 grid sm:grid-cols-2 gap-3.5">
            {[
              { icon: Brain, title: 'AI Goal Architect', desc: 'Convert natural goals into daily & weekly plans.' },
              { icon: Zap, title: 'Energy Meter', desc: 'Match tasks to High, Medium, or Low energy.' },
              { icon: Compass, title: 'Life Balance', desc: 'Track all 6 pillars & rescue neglected areas.' },
              { icon: ShieldCheck, title: 'Smart Recovery', desc: 'Reschedule missed tasks with zero guilt.' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-white/60 dark:bg-cosmos-950/60 border border-slate-200/70 dark:border-indigo-500/15 p-3.5"
              >
                <item.icon className="w-5 h-5 text-indigo-500 dark:text-cyan-400 mb-2" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200/70 dark:border-indigo-500/15 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Storage Mode:{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {backendMode === 'supabase' ? 'Supabase Cloud Auth & Postgres' : 'Local Multi-User Vault'}
              </strong>
            </span>
            <span className="font-mono text-[11px] text-emerald-500">● Ready</span>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="glass-card rounded-3xl p-8 flex flex-col justify-center">
          <div className="flex items-center gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-cosmos-950/80 border border-slate-200 dark:border-indigo-500/15 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError('');
              }}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${
                mode === 'signin'
                  ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${
                mode === 'signup'
                  ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {mode === 'signin' ? 'Welcome back, Explorer' : 'Start your TASKVERSE journey'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">
            {mode === 'signin'
              ? 'Sign in to access your isolated goals, tasks, streaks & insights.'
              : 'Each account gets private persistent storage for goals, focus logs & Future Self targets.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Nova"
                  className="input-field"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="input-field pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error ? (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs font-medium text-rose-500 dark:text-rose-300">
                {error}
              </div>
            ) : null}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  {mode === 'signin' ? 'Enter Workspace' : 'Create My Account'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {backendMode === 'local' && (
            <div className="mt-5 pt-5 border-t border-slate-200/80 dark:border-indigo-500/15">
              <button
                type="button"
                onClick={handleDemo}
                disabled={loading}
                className="btn-secondary w-full justify-center"
              >
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Instant Launch Demo Account (Alex Nova)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

