import React from 'react';
import {
  Layers,
  PanelLeft,
  ScanSearch,
  GitCompare,
  ClipboardCheck,
  ShieldCheck,
  History,
  Plus,
  Settings,
  BookOpen,
  Sun,
  Moon,
  UserCheck,
  LogOut,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const NAV_ITEMS = [
  { id: 'inspector', label: 'Inspeksi File', icon: ScanSearch },
  { id: 'comparator', label: 'Perbandingan', icon: GitCompare },
  { id: 'checklist', label: 'Checklist', icon: ClipboardCheck },
  { id: 'approval', label: 'Approval', icon: ShieldCheck },
  { id: 'audit', label: 'Riwayat', icon: History },
];

export function Navbar({
  activeTab,
  onSwitchTab,
  jobCount,
  user,
  onToggleDrawer,
  onOpenCreateJob,
  onOpenTemplate,
  onOpenGuide,
  onLogout,
}) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-3 z-40 glass-nav rounded-2xl px-3.5 py-2 flex flex-wrap xl:flex-nowrap items-center justify-between gap-2.5">
      {/* Left Zone: Brand + Hidden Sidebar Toggle */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] font-bold text-sm text-navy dark:text-blue-400 tracking-tight">
          <Layers className="w-4 h-4" />
          <span>PrepressQC</span>
        </div>
        <button
          type="button"
          onClick={onToggleDrawer}
          title="Buka / Tutup Daftar Job"
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-xs font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-strong)] hover:border-blue-500 hover:text-blue-500 transition"
        >
          <PanelLeft className="w-4 h-4" />
          <span>Daftar Job</span>
          <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-blue-500/15 text-blue-600 dark:text-blue-400">
            {jobCount}
          </span>
        </button>
      </div>

      {/* Center Zone: 5 Workspace Tabs */}
      <nav className="flex items-center gap-1 p-1 rounded-full border border-[var(--border-main)] bg-[var(--surface-elevated)] overflow-x-auto max-w-full">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSwitchTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                isActive
                  ? 'bg-navy dark:bg-blue-600 text-white shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-strong)] hover:bg-[var(--surface-card)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right Zone: Actions + Theme + User */}
      <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
        <button
          type="button"
          onClick={onOpenCreateJob}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold bg-navy dark:bg-blue-600 hover:bg-navy-2 dark:hover:bg-blue-700 text-white shadow-sm transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Job Baru</span>
        </button>

        <button
          type="button"
          onClick={onOpenTemplate}
          title="Master Standar Item Checklist"
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-xs font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-main)] hover:border-blue-500 hover:text-blue-500 transition"
        >
          <Settings className="w-3.5 h-3.5" />
          <span className="hidden 2xl:inline">Template</span>
        </button>

        <button
          type="button"
          onClick={onOpenGuide}
          title="Panduan Penggunaan PrepressQC"
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-xs font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-main)] hover:border-blue-500 hover:text-blue-500 transition"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span className="hidden 2xl:inline">Panduan</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title="Ganti Tema Light / Dark"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-strong)] hover:border-blue-500 hover:text-blue-500 transition"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <div className="inline-flex items-center gap-1.5 h-9 pl-3 pr-1.5 rounded-full border border-[var(--border-main)] bg-[var(--surface-elevated)]">
          <UserCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          <span className="text-xs font-semibold text-[var(--text-strong)] max-w-[130px] truncate">
            {user ? `${user.full_name}` : 'User'}
          </span>
          <button
            type="button"
            onClick={onLogout}
            title="Keluar dari sesi"
            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full text-[11px] font-semibold border border-[var(--border-main)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-rose-500 hover:border-rose-500/40 transition"
          >
            <LogOut className="w-3 h-3" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
