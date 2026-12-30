import React, { useEffect, useState } from 'react';
import { X, MapPin, Loader2 } from 'lucide-react';
import { apiFetch, STAGE_META } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = [
  'Warna / Separasi',
  'Teks / Typo',
  'Bleed / Trim',
  'Overprint / Trapping',
  'Barcode / QR',
  'Garis Pisau / Dieline',
  'Layout / Imposisi',
  'Resolusi / DPI',
  'Lainnya',
];

const SEVERITIES = [
  { value: 'CRITICAL', label: 'Critical (Wajib Perbaiki)' },
  { value: 'MAJOR', label: 'Major (Penting)' },
  { value: 'MINOR', label: 'Minor (Catatan Kecil)' },
  { value: 'INFO', label: 'Info' },
];

export default function PinModal({
  open,
  jobId,
  stage,
  user,
  coords,
  initialTitle = '',
  initialComment = '',
  onClose,
  onCreated,
}) {
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [category, setCategory] = useState('Warna / Separasi');
  const [severity, setSeverity] = useState('MAJOR');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(initialTitle || '');
    setComment(initialComment || '');
    setCategory('Warna / Separasi');
    setSeverity('MAJOR');
  }, [open, initialTitle, initialComment]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Judul masalah wajib diisi.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        stage,
        x_pct: Number(((coords?.x_pct ?? 50)).toFixed(2)),
        y_pct: Number(((coords?.y_pct ?? 50)).toFixed(2)),
        w_pct: Number(((coords?.w_pct ?? 6)).toFixed(2)),
        h_pct: Number(((coords?.h_pct ?? 6)).toFixed(2)),
        severity,
        category,
        title: title.trim(),
        comment: comment.trim() || title.trim(),
        checklist_code: '',
        actor_name: user?.full_name || 'Dina',
        actor_role: user?.role_label || 'QC Prepress',
      };
      const created = await apiFetch(`/api/jobs/${jobId}/annotations`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      showToast('Pin masalah berhasil ditambahkan', 'success');
      onCreated(created);
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="glass-panel rounded-2xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-rose-500" />
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Tandai Pin Masalah
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tahap {STAGE_META[stage]?.label || stage} • Posisi (
                {Math.round(coords?.x_pct ?? 50)}%, {Math.round(coords?.y_pct ?? 50)}%)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Judul Temuan <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="cth: Teks komposisi belum di-overprint black"
              className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Severity
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
              >
                {SEVERITIES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Detail Catatan / Instruksi Revisi
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Jelaskan detail perbaikan yang dibutuhkan..."
              className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>

          <div className="pt-1 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 transition"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Simpan Pin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
