import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileDown,
  Loader2,
} from 'lucide-react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../StatusBadge';

const TIERS = [
  {
    key: 'OPERATOR',
    title: '1. Operator Prepress',
    desc: 'Verifikasi file AW, OneUp, Bleed & Layout sebelum diserahkan ke QC.',
  },
  {
    key: 'QC',
    title: '2. QC Prepress',
    desc: 'Verifikasi Pixel Diff, Separasi Warna, Checklist F4 & Pin Masalah.',
  },
  {
    key: 'SUPERVISOR',
    title: '3. Kepala Prepress / Supervisor',
    desc: 'Persetujuan akhir (Final Sign-Off) siap turun ke mesin CTP / Cetak.',
  },
];

export default function ApprovalView({ jobDetail, user, onRefreshJob }) {
  const { showToast } = useToast();
  const job = jobDetail.job;
  const approvals = jobDetail.approvals || [];
  const openPins = (jobDetail.annotations || []).filter(
    (a) => a.status !== 'RESOLVED'
  ).length;
  const stageCount = Object.keys(jobDetail.stage_files || {}).length;
  const formsMap = jobDetail.checklist_forms || {};
  const signedForms = ['AWAL', 'ONEUP', 'AKHIR'].filter(
    (k) => formsMap[k]?.desainer_name || formsMap[k]?.reviewer_name
  ).length;

  const [notesMap, setNotesMap] = useState({
    OPERATOR: '',
    QC: '',
    SUPERVISOR: '',
  });
  const [submittingTier, setSubmittingTier] = useState(null);

  const handleSubmitDecision = async (roleStage, decision) => {
    setSubmittingTier(roleStage);
    try {
      await apiFetch(`/api/jobs/${job.id}/approve`, {
        method: 'POST',
        body: JSON.stringify({
          role_stage: roleStage,
          decision,
          approver_name: user?.full_name || 'Dio',
          approver_nik: user?.nik || 'PRP-001',
          approver_role_label: user?.role_label || 'Kepala Prepress',
          notes: notesMap[roleStage] || '',
        }),
      });
      showToast(`Keputusan ${roleStage}: ${decision} tersimpan`, 'success');
      await onRefreshJob(job.id);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingTier(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Readiness Summary */}
      <div className="glass-panel rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-600/12 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-[var(--text-strong)]">
              Persetujuan Bertingkat (3-Tier Approval)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Tahap file: <strong>{stageCount}/4</strong> • Form F4 TTD:{' '}
              <strong>{signedForms}/3</strong> • Pin Terbuka:{' '}
              <strong className={openPins > 0 ? 'text-rose-500' : 'text-emerald-600'}>
                {openPins}
              </strong>
            </p>
          </div>
        </div>

        <a
          href={`/api/jobs/${job.id}/report.pdf`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white shadow-sm transition"
        >
          <FileDown className="w-4 h-4" />
          Unduh Sertifikat & Laporan QC (PDF)
        </a>
      </div>

      {/* 3 Tier Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {TIERS.map((tier) => {
          const existing = approvals.find((a) => a.role_stage === tier.key);
          const busy = submittingTier === tier.key;

          return (
            <div
              key={tier.key}
              className="glass-panel rounded-3xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-[var(--text-strong)]">
                    {tier.title}
                  </h4>
                  {existing ? (
                    <StatusBadge status={existing.decision} />
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200/80 dark:bg-slate-800 text-slate-500">
                      Menunggu
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--text-muted)]">{tier.desc}</p>

                {existing && (
                  <div className="p-3 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-main)] text-xs space-y-1">
                    <div className="font-bold text-[var(--text-strong)]">
                      {existing.approver_name}{' '}
                      <span className="font-normal text-[var(--text-muted)]">
                        ({existing.approver_nik} • {existing.approver_role_label})
                      </span>
                    </div>
                    {existing.notes && (
                      <p className="text-[var(--text-secondary)] italic">
                        "{existing.notes}"
                      </p>
                    )}
                    <div className="text-[10.5px] text-[var(--text-muted)]">
                      {existing.approved_at}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[var(--border-main)]">
                <textarea
                  rows={2}
                  value={notesMap[tier.key]}
                  onChange={(e) =>
                    setNotesMap((prev) => ({ ...prev, [tier.key]: e.target.value }))
                  }
                  placeholder={`Catatan ${tier.key.toLowerCase()}...`}
                  className="w-full px-3 py-2 rounded-xl text-xs bg-[var(--surface-elevated)] border border-[var(--border-main)] text-[var(--text-strong)] focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSubmitDecision(tier.key, 'APPROVED')}
                    className="inline-flex items-center justify-center gap-1 py-2 rounded-xl text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-60 transition"
                  >
                    {busy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    Setujui
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      handleSubmitDecision(tier.key, 'APPROVED_WITH_NOTE')
                    }
                    className="inline-flex items-center justify-center gap-1 py-2 rounded-xl text-[11px] font-bold bg-amber-500 hover:bg-amber-600 text-white disabled:opacity-60 transition"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Catatan
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSubmitDecision(tier.key, 'REJECTED')}
                    className="inline-flex items-center justify-center gap-1 py-2 rounded-xl text-[11px] font-bold bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-60 transition"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Tolak
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
