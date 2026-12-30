import React from 'react';
import { History, FileText, Clock } from 'lucide-react';
import { STAGE_META } from '../../api/client';
import { StatusBadge } from '../StatusBadge';

export default function AuditView({ jobDetail }) {
  const files = jobDetail.file_history || jobDetail.files || [];
  const logs = jobDetail.audit_logs || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* File Version History */}
      <div className="lg:col-span-5 glass-panel rounded-3xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-main)] bg-[var(--glass-header)] flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h3 className="text-sm font-extrabold text-[var(--text-strong)]">
            Riwayat File & Revisi ({files.length})
          </h3>
        </div>
        <div className="p-4 max-h-[540px] overflow-y-auto space-y-2.5">
          {files.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] text-center py-6">
              Belum ada file yang diunggah pada job ini.
            </p>
          ) : (
            files.map((f) => (
              <div
                key={f.id}
                className="p-3 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-main)] flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/12 text-blue-600 dark:text-blue-400">
                      {STAGE_META[f.stage]?.short || f.stage} v{f.version}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-strong)] truncate">
                      {f.filename || f.original_filename}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-1">
                    Oleh {f.uploaded_by} ({f.uploaded_role}) • {f.uploaded_at}
                  </div>
                </div>
                <StatusBadge status={f.auto_status} />
              </div>
            ))
          )}
        </div>
      </div>

      {/* Audit Logs */}
      <div className="lg:col-span-7 glass-panel rounded-3xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-main)] bg-[var(--glass-header)] flex items-center gap-2">
          <History className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-sm font-extrabold text-[var(--text-strong)]">
            Log Aktivitas & Jejak Audit ({logs.length})
          </h3>
        </div>
        <div className="p-4 max-h-[540px] overflow-y-auto space-y-2">
          {logs.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] text-center py-6">
              Belum ada catatan aktivitas.
            </p>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-main)] flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {log.action}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-strong)]">
                      {log.actor_name}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      ({log.actor_role})
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {log.summary || log.detail || ''}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10.5px] text-[var(--text-muted)] shrink-0">
                  <Clock className="w-3 h-3" />
                  {log.created_at}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
