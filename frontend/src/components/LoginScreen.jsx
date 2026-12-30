import React, { useState } from 'react';
import { Layers, BookOpen, Sun, Moon, ArrowRight, AlertCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { apiFetch } from '../api/client';

export function LoginScreen({ onLoginSuccess, onOpenGuide }) {
  const { theme, toggleTheme } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });
      localStorage.setItem('qc_prepress_auth', JSON.stringify(res));
      onLoginSuccess(res.user);
    } catch (err) {
      setError(err.message || 'Username atau Password salah.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-5" style={{ background: 'var(--bg-body)' }}>
      <div className="glass-panel w-full max-w-md rounded-3xl p-7 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] font-bold text-sm text-navy dark:text-blue-400">
            <Layers className="w-4 h-4" />
            <span>PrepressQC</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-strong)] hover:border-blue-500 hover:text-blue-500 transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Panduan</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              title="Ganti Tema Light / Dark"
              className="p-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-strong)] hover:border-blue-500 hover:text-blue-500 transition"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-strong)]">
            Masuk ke PrepressQC Studio
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Sistem pemeriksaan file artwork, visual comparator, dan digital checklist terdokumentasi.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-500/12 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username"
              autoComplete="username"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-main)] bg-[var(--surface-input)] text-sm text-[var(--text-strong)] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              autoComplete="current-password"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-main)] bg-[var(--surface-input)] text-sm text-[var(--text-strong)] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-navy dark:bg-blue-600 hover:bg-navy-2 dark:hover:bg-blue-700 text-white font-semibold text-sm shadow-lg transition disabled:opacity-60"
          >
            <span>{submitting ? 'Memeriksa akun...' : 'Masuk ke Sistem'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
