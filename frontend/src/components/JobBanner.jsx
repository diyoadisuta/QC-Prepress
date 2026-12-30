import React from 'react';
import { Pencil, Trash2, FileText, ShieldCheck } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export function JobBanner({
  jobDetail,
  dashboard,
  onEditJob,
  onDeleteJob,
  onGoApproval,
}) {
  const job = jobDetail.job;
  const approvals = jobDetail.approvals || [];
  const stageCount = Object.keys(jobDetail.stage_files || {}).length;
  const formsMap = jobDetail.checklist_forms || {};
  const signedForms = ['AWAL', 'ONEUP', 'AKHIR'].filter(
    (k) => formsMap[k]?.desainer_name || formsMap[k]?.reviewer_name
  ).length;

  return (
    <div className="glass-panel rounded-3xl px-5 py-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-extrabold text-blue-600 dark:text-blue-400">
              {job.job_number}
            </span>
            <h2 className="text-lg font-bold text-[var(--text-strong)] tracking-tight leading-snug">
              {job.product_name}
            </h2>
            <StatusBadge status={job.status} />
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/12 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              Revisi R0{job.revision_no}
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Customer: <strong className="text-[var(--text-strong)]">{job.customer_name}</strong>
            <span className="mx-2 opacity-40">|</span>
            Kode Item: <strong className="text-[var(--text-strong)]">{job.item_code}</strong>
            <span className="mx-2 opacity-40">|</span>
            Kemasan: <strong className="text-[var(--text-strong)]">{job.package_type}</strong> ({job.print_method})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onEditJob(job)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-main)] hover:border-blue-500 hover:text-blue-500 transition"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit Job</span>
          </button>
          <button
            type="button"
            onClick={() => onDeleteJob(job)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Hapus</span>
          </button>
          <a
            href={`/api/jobs/${job.id}/report.pdf`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-main)] hover:border-blue-500 hover:text-blue-500 transition"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Laporan PDF</span>
          </a>
          <button
            type="button"
            onClick={onGoApproval}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-navy dark:bg-blue-600 hover:bg-navy-2 dark:hover:bg-blue-700 text-white shadow-sm transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Approval {approvals.length}/3</span>
          </button>
        </div>
      </div>

      {/* Compact Spec Chips + Mini Global KPI Strip (No vertical waste!) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[var(--border-main)]">
        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
          <span className="px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-main)] text-[var(--text-secondary)]">
            Trim: <strong className="text-[var(--text-strong)]">{job.target_width_mm} × {job.target_height_mm} mm</strong>
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-main)] text-[var(--text-secondary)]">
            Bleed: <strong className="text-[var(--text-strong)]">≥ {job.required_bleed_mm} mm</strong>
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-main)] text-[var(--text-secondary)]">
            DPI Min: <strong className="text-[var(--text-strong)]">≥ {job.min_dpi}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-main)] text-[var(--text-secondary)]">
            Warna: <strong className="text-[var(--text-strong)]">{job.color_spec}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-main)] text-[var(--text-secondary)]">
            Layout: <strong className="text-[var(--text-strong)]">{job.expected_nup}-Up ({job.layout_width_mm}×{job.layout_height_mm} mm)</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span className="px-2.5 py-1 rounded-full bg-navy/10 dark:bg-blue-500/15 text-navy dark:text-blue-300">
            Tahap: {stageCount}/4
          </span>
          <span className="px-2.5 py-1 rounded-full bg-blue-500/12 text-blue-600 dark:text-blue-400">
            Form F4: {signedForms}/3 TTD
          </span>
          {dashboard && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">
              Siap Cetak: {dashboard.approved_jobs ?? 0}/{dashboard.total_jobs ?? 0}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
