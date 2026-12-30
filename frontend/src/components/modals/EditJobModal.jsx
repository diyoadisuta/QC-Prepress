import React, { useEffect, useState } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../context/ToastContext';

function parseDimPair(text, fallbackW, fallbackH) {
  const nums = String(text || '')
    .replace(/,/g, '.')
    .match(/\d+(?:\.\d+)?/g);
  if (!nums || nums.length === 0) return [fallbackW, fallbackH];
  const w = parseFloat(nums[0]);
  const h = nums.length >= 2 ? parseFloat(nums[1]) : fallbackH;
  return [
    Number.isFinite(w) && w > 0 ? w : fallbackW,
    Number.isFinite(h) && h > 0 ? h : fallbackH,
  ];
}

function splitColorSpec(spec) {
  const raw = String(spec || '').trim();
  const idx = raw.toLowerCase().indexOf('pantone/spot:');
  if (idx >= 0) {
    const left = raw.slice(0, idx).replace(/\+\s*$/, '').trim();
    const right = raw.slice(idx + 'pantone/spot:'.length).trim();
    return [left, right];
  }
  return [raw, ''];
}

export default function EditJobModal({ open, job, user, onClose, onSaved }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    job_number: '',
    product_name: '',
    customer_name: '',
    item_code: '',
    package_type: 'Folding Carton / Box',
    print_method: 'Cetak Offset',
    revision_no: 1,
    dimensi_produk: '',
    ukuran_kertas: '',
    required_bleed_mm: 3,
    min_dpi: 300,
    warna_cetak: '',
    warna_pantone: '',
    expected_nup: 4,
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !job) return;
    const [wc, wp] = splitColorSpec(job.color_spec);
    setForm({
      job_number: job.job_number || '',
      product_name: job.product_name || '',
      customer_name: job.customer_name || '',
      item_code: job.item_code || '',
      package_type: job.package_type || 'Folding Carton / Box',
      print_method: job.print_method || 'Cetak Offset',
      revision_no: job.revision_no || 1,
      dimensi_produk:
        job.target_width_mm && job.target_height_mm
          ? `${job.target_width_mm} x ${job.target_height_mm}`
          : '',
      ukuran_kertas:
        job.layout_width_mm && job.layout_height_mm
          ? `${job.layout_width_mm} x ${job.layout_height_mm}`
          : '',
      required_bleed_mm: job.required_bleed_mm ?? 3,
      min_dpi: job.min_dpi ?? 300,
      warna_cetak: wc,
      warna_pantone: wp,
      expected_nup: job.expected_nup ?? 4,
      notes: job.notes || '',
    });
  }, [open, job]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!job) return;
    setSubmitting(true);
    try {
      const [tw, th] = parseDimPair(
        form.dimensi_produk,
        job.target_width_mm || 120,
        job.target_height_mm || 180
      );
      const [lw, lh] = parseDimPair(
        form.ukuran_kertas,
        job.layout_width_mm || 290,
        job.layout_height_mm || 410
      );
      const wc = form.warna_cetak.trim();
      const wp = form.warna_pantone.trim();
      const colorSpecCombined = [wc, wp ? `Pantone/Spot: ${wp}` : '']
        .filter(Boolean)
        .join(' + ');

      const updated = await apiFetch(`/api/jobs/${job.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          job_number: form.job_number,
          product_name: form.product_name,
          customer_name: form.customer_name,
          item_code: form.item_code,
          package_type: form.package_type,
          print_method: form.print_method,
          revision_no: Number(form.revision_no) || 1,
          target_width_mm: tw,
          target_height_mm: th,
          required_bleed_mm: Number(form.required_bleed_mm) || 3,
          min_dpi: Number(form.min_dpi) || 300,
          color_spec: colorSpecCombined || 'CMYK',
          expected_nup: Number(form.expected_nup) || 4,
          layout_width_mm: lw,
          layout_height_mm: lh,
          notes: form.notes,
          actor_name: user?.full_name || 'Dio',
          actor_role: user?.role_label || 'Kepala Prepress',
        }),
      });
      showToast('Informasi job berhasil diperbarui', 'success');
      onSaved(updated);
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!open || !job) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="glass-panel rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Edit Informasi Job
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Perbarui metadata SPK, dimensi produk, ukuran kertas, atau spesifikasi warna.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                No. SPK / Job Number
              </label>
              <input
                type="text"
                required
                value={form.job_number}
                onChange={(e) => setForm({ ...form, job_number: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Customer
              </label>
              <input
                type="text"
                required
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Nama Artwork / Produk
              </label>
              <input
                type="text"
                required
                value={form.product_name}
                onChange={(e) => setForm({ ...form, product_name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Kode Item / SKU
              </label>
              <input
                type="text"
                value={form.item_code}
                onChange={(e) => setForm({ ...form, item_code: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Dimensi Produk (mm)
              </label>
              <input
                type="text"
                value={form.dimensi_produk}
                onChange={(e) => setForm({ ...form, dimensi_produk: e.target.value })}
                placeholder="cth: 185 x 70"
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Ukuran Kertas (mm)
              </label>
              <input
                type="text"
                value={form.ukuran_kertas}
                onChange={(e) => setForm({ ...form, ukuran_kertas: e.target.value })}
                placeholder="cth: 290 x 410"
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Bleed (mm)
              </label>
              <input
                type="number"
                step="0.5"
                value={form.required_bleed_mm}
                onChange={(e) => setForm({ ...form, required_bleed_mm: e.target.value })}
                className="w-full px-3 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Jumlah Up
              </label>
              <input
                type="number"
                min={1}
                value={form.expected_nup}
                onChange={(e) => setForm({ ...form, expected_nup: e.target.value })}
                className="w-full px-3 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Metode Cetak
              </label>
              <select
                value={form.print_method}
                onChange={(e) => setForm({ ...form, print_method: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="Cetak Offset">Cetak Offset</option>
                <option value="Cetak Digital">Cetak Digital</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Warna Cetak
              </label>
              <input
                type="text"
                value={form.warna_cetak}
                onChange={(e) => setForm({ ...form, warna_cetak: e.target.value })}
                placeholder="cth: CMYK (4 Warna Process)"
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Warna Pantone / Spot
              </label>
              <input
                type="text"
                value={form.warna_pantone}
                onChange={(e) => setForm({ ...form, warna_pantone: e.target.value })}
                placeholder="cth: PANTONE 185 C, Spot Gold"
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Catatan
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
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
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 transition"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
