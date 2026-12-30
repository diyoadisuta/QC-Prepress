import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  X,
  Search,
  Pencil,
  Trash2,
  Check,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { STAGE_META, STAGES } from '../api/client';
import { StatusBadge } from './StatusBadge';

export function JobDrawer({
  open,
  jobs,
  selectedJobId,
  onClose,
  onSelectJob,
  onEditJob,
  onDeleteJob,
}) {
  const [query, setQuery] = useState('');
  const searchRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => searchRef.current?.focus(), 120);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const q = query.toLowerCase().trim();
  const filtered = jobs.filter((j) => {
    if (!q) return true;
    return (
      (j.job_number || '').toLowerCase().includes(q) ||
      (j.product_name || '').toLowerCase().includes(q) ||
      (j.customer_name || '').toLowerCase().includes(q) ||
      (j.item_code || '').toLowerCase().includes(q)
    );
  });

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm transition-opacity duration-200 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />
      <aside
        className={`fixed top-3.5 left-3.5 bottom-3.5 z-[60] w-[385px] max-w-[calc(100vw-28px)] glass-panel rounded-3xl flex flex-col overflow-hidden shadow-2xl transition-all duration-200 ease-out ${
          open
            ? 'translate-x-0 opacity-100 pointer-events-auto'
            : '-translate-x-[115%] opacity-0 pointer-events-none'
        }`}
      >
        <div className="p-4 border-b border-[var(--border-main)] bg-[var(--glass-header)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-500" />
              <h2 className="font-bold text-sm text-[var(--text-strong)]">Daftar Job</h2>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/12 text-blue-600 dark:text-blue-400">
                {filtered.length} Job
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              title="Tutup (Esc)"
              className="p-1.5 rounded-full border border-[var(--border-main)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-strong)] transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari job, produk, customer..."
              className="w-full pl-9 pr-3.5 py-2 rounded-full border border-[var(--border-main)] bg-[var(--surface-elevated)] text-xs text-[var(--text-strong)] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-xs text-[var(--text-muted)]">
              Tidak ada job yang cocok.
            </div>
          ) : (
            filtered.map((j) => {
              const isAct = j.id === selectedJobId;
              const uploaded = j.uploaded_stages || [];
              const signedForms = j.checklist_forms_signed ?? 0;
              const pct = Math.round((signedForms / 3) * 100);

              return (
                <div
                  key={j.id}
                  onClick={() => {
                    onSelectJob(j.id);
                    onClose();
                  }}
                  className={`rounded-2xl p-3.5 cursor-pointer border transition-all ${
                    isAct
                      ? 'bg-gradient-to-br from-[#213470] to-[#172552] border-blue-400/30 text-white shadow-lg'
                      : 'bg-[var(--surface-elevated)] border-[var(--border-main)] hover:border-[var(--border-strong)] hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`font-mono text-xs font-bold truncate ${
                        isAct ? 'text-blue-300' : 'text-blue-600 dark:text-blue-400'
                      }`}
                    >
                      {j.job_number} (R0{j.revision_no})
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <StatusBadge status={j.status} />
                      <button
                        type="button"
                        title={`Edit Job ${j.job_number}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditJob(j);
                        }}
                        className={`p-1 rounded-full border transition ${
                          isAct
                            ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                            : 'border-[var(--border-main)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-blue-500'
                        }`}
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        title={`Hapus Job ${j.job_number}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteJob(j);
                        }}
                        className={`p-1 rounded-full border transition ${
                          isAct
                            ? 'border-rose-400/30 bg-rose-500/20 text-rose-200 hover:bg-rose-500 hover:text-white'
                            : 'border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white'
                        }`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div
                    className={`font-semibold text-sm leading-snug mb-0.5 ${
                      isAct ? 'text-white' : 'text-[var(--text-strong)]'
                    }`}
                  >
                    {j.product_name}
                  </div>
                  <div
                    className={`text-xs mb-2.5 truncate ${
                      isAct ? 'text-blue-100/80' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {j.customer_name} • <strong className={isAct ? 'text-white' : ''}>{j.item_code}</strong>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-2.5">
                    {STAGES.map((st) => {
                      const has = uploaded.includes(st);
                      return (
                        <span
                          key={st}
                          className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                            isAct
                              ? has
                                ? 'bg-blue-500/40 border-blue-300/40 text-white'
                                : 'bg-white/10 border-white/15 text-blue-100/75'
                              : has
                              ? 'bg-blue-500/12 border-blue-500/25 text-blue-600 dark:text-blue-400'
                              : 'bg-[var(--surface-card)] border-[var(--border-main)] text-[var(--text-muted)]'
                          }`}
                        >
                          {STAGE_META[st].short}
                          {has && <Check className="w-2.5 h-2.5" />}
                        </span>
                      );
                    })}
                  </div>

                  <div
                    className={`flex items-center justify-between text-[11px] mb-1.5 ${
                      isAct ? 'text-blue-100' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <span>Checklist: {signedForms}/3 Form</span>
                    {j.open_annotations > 0 ? (
                      <span className="inline-flex items-center gap-1 font-bold text-rose-400">
                        <AlertTriangle className="w-3 h-3" />
                        {j.open_annotations} Pin
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-500">
                        <CheckCircle2 className="w-3 h-3" />0 Masalah
                      </span>
                    )}
                  </div>

                  <div
                    className={`h-1.5 rounded-full overflow-hidden ${
                      isAct ? 'bg-white/15' : 'bg-[var(--surface-card)]'
                    }`}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
}
