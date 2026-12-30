import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Database,
  ScanLine,
  Search,
  RefreshCw,
  Upload,
  CheckCircle2,
  Sparkles,
  Loader2,
  Plus,
} from 'lucide-react';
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

const INITIAL_FORM = {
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
  generate_demo_files: false,
  demo_has_defect: false,
  checklist_overrides: null,
};

export default function CreateJobModal({ open, user, onClose, onCreated }) {
  const { showToast } = useToast();
  const [form, setForm] = useState(INITIAL_FORM);
  const [sourceTab, setSourceTab] = useState('manual'); // 'manual' | 'odoo' | 'ocr'
  const [submitting, setSubmitting] = useState(false);

  // Odoo state
  const [odooQuery, setOdooQuery] = useState('');
  const [odooItems, setOdooItems] = useState([]);
  const [odooLoading, setOdooLoading] = useState(false);
  const [odooFetchingId, setOdooFetchingId] = useState(null);
  const [odooError, setOdooError] = useState('');
  const [selectedOdooId, setSelectedOdooId] = useState(null);

  // OCR state
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrStatus, setOcrStatus] = useState('');
  const ocrInputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setForm(INITIAL_FORM);
    setSourceTab('manual');
    setSelectedOdooId(null);
    setOcrStatus('');
    setOdooError('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const onPaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            setSourceTab('ocr');
            handleOcrFile(file);
          }
          break;
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('paste', onPaste);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('paste', onPaste);
    };
  }, [open, onClose]);

  const applyParsedSpk = (parsed, sourceLabel = 'SPK') => {
    const ov = parsed.checklist_overrides || {};
    const akhirOv = ov.AKHIR || {};
    const awalOv = ov.AWAL || {};

    const dimStr =
      akhirOv.ukuran_dimensi_jadi_mm ||
      (parsed.target_width_mm && parsed.target_height_mm
        ? `${parsed.target_width_mm} x ${parsed.target_height_mm}`
        : '');

    const kertasStr =
      akhirOv.uk_potong_kertas_mm ||
      (parsed.layout_width_mm && parsed.layout_height_mm
        ? `${parsed.layout_width_mm} x ${parsed.layout_height_mm}`
        : '');

    const warnaCetak = awalOv.warna_cetak || akhirOv.warna_cetak || parsed.color_spec || '';
    const warnaPantone = awalOv.kode_pantone_tc || akhirOv.kode_pantone_tc || '';

    setForm((prev) => ({
      ...prev,
      job_number: parsed.job_number || prev.job_number,
      product_name: parsed.product_name || prev.product_name,
      customer_name: parsed.customer_name || prev.customer_name,
      item_code: parsed.item_code || prev.item_code,
      package_type: parsed.package_type || prev.package_type,
      print_method: parsed.print_method || prev.print_method,
      dimensi_produk: dimStr || prev.dimensi_produk,
      ukuran_kertas: kertasStr || prev.ukuran_kertas,
      required_bleed_mm: parsed.required_bleed_mm ?? prev.required_bleed_mm,
      min_dpi: parsed.min_dpi ?? prev.min_dpi,
      warna_cetak: warnaCetak || prev.warna_cetak,
      warna_pantone: warnaPantone === '-' ? '' : warnaPantone || prev.warna_pantone,
      expected_nup: parsed.expected_nup ?? prev.expected_nup,
      notes: parsed.notes || prev.notes,
      checklist_overrides: parsed.checklist_overrides || prev.checklist_overrides,
    }));
    showToast(`Data berhasil diisi dari ${sourceLabel}`, 'success');
  };

  const fetchOdooList = async (q = '') => {
    setOdooLoading(true);
    setOdooError('');
    try {
      const data = await apiFetch(
        `/api/spk/odoo/list?q=${encodeURIComponent(q)}&limit=25`
      );
      setOdooItems(data.items || []);
    } catch (err) {
      setOdooError(err.message || 'Gagal menghubungi server Odoo.');
    } finally {
      setOdooLoading(false);
    }
  };

  useEffect(() => {
    if (open && sourceTab === 'odoo' && odooItems.length === 0 && !odooLoading) {
      fetchOdooList('');
    }
  }, [open, sourceTab]);

  const handleSelectOdooItem = async (item) => {
    setOdooFetchingId(item.id);
    setOdooError('');
    try {
      const parsed = await apiFetch('/api/spk/odoo/fetch', {
        method: 'POST',
        body: JSON.stringify({
          mo_id: item.id,
          actor_name: user?.full_name || 'Dio',
          actor_role: user?.role_label || 'Kepala Prepress',
        }),
      });
      setSelectedOdooId(item.id);
      applyParsedSpk(parsed, `Odoo (${item.job_number || item.mo_name})`);
    } catch (err) {
      setOdooError(err.message);
      showToast(err.message, 'error');
    } finally {
      setOdooFetchingId(null);
    }
  };

  const handleOcrFile = async (file) => {
    if (!file) return;
    setOcrLoading(true);
    setOcrStatus(`Memindai ${file.name}...`);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('actor_name', user?.full_name || 'Naufal');
      fd.append('actor_role', user?.role_label || 'Operator Prepress');
      const parsed = await apiFetch('/api/spk/scan', {
        method: 'POST',
        body: fd,
      });
      applyParsedSpk(parsed, 'Scan SPK');
      setOcrStatus('Data SPK berhasil diekstrak! Silakan periksa form di bawah.');
    } catch (err) {
      setOcrStatus(`Gagal memindai SPK: ${err.message}`);
      showToast(err.message, 'error');
    } finally {
      setOcrLoading(false);
    }
  };

  const fillDemo = () => {
    const num = Math.floor(100 + Math.random() * 900);
    setForm({
      ...INITIAL_FORM,
      job_number: `JOB-2026-${num}`,
      product_name: 'Matcha Latte Box 250ml',
      customer_name: 'PT Nusantara Beverage',
      item_code: `PKG-ML-${num}`,
      package_type: 'Folding Carton / Box',
      print_method: 'Cetak Offset',
      dimensi_produk: '120 x 180',
      ukuran_kertas: '290 x 410',
      required_bleed_mm: 3,
      min_dpi: 300,
      warna_cetak: 'CMYK (4 Warna Process)',
      warna_pantone: 'PANTONE 361 C, DIELINE',
      expected_nup: 4,
      notes: 'Job demo dengan file PDF sampel otomatis untuk pengujian.',
      generate_demo_files: true,
    });
    showToast('Contoh data demo diisi', 'info');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.job_number.trim() || !form.customer_name.trim() || !form.product_name.trim()) {
      showToast('No. SPK, Customer, dan Nama Artwork wajib diisi.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const [tw, th] = parseDimPair(form.dimensi_produk, 120, 180);
      const [lw, lh] = parseDimPair(form.ukuran_kertas, 290, 410);
      const wc = form.warna_cetak.trim();
      const wp = form.warna_pantone.trim();
      const colorSpecCombined = [wc, wp ? `Pantone/Spot: ${wp}` : '']
        .filter(Boolean)
        .join(' + ');

      const baseOv = form.checklist_overrides || {};
      const sharedColorOv = {
        ...(wc ? { warna_cetak: wc } : {}),
        ...(wp ? { kode_pantone_tc: wp, warna_pantone: true } : {}),
      };
      const mergedOverrides = {
        ...baseOv,
        AWAL: { ...(baseOv.AWAL || {}), ...sharedColorOv },
        ONEUP: { ...(baseOv.ONEUP || {}), ...sharedColorOv },
        AKHIR: {
          ...(baseOv.AKHIR || {}),
          ...sharedColorOv,
          ...(form.dimensi_produk.trim()
            ? { ukuran_dimensi_jadi_mm: form.dimensi_produk.trim() }
            : {}),
          ...(form.ukuran_kertas.trim()
            ? { uk_potong_kertas_mm: form.ukuran_kertas.trim() }
            : {}),
        },
      };

      const payload = {
        job_number: form.job_number.trim(),
        product_name: form.product_name.trim(),
        customer_name: form.customer_name.trim(),
        item_code: form.item_code.trim() || form.job_number.trim(),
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
        created_by: user?.full_name || 'Naufal',
        created_role: user?.role_label || 'Operator Prepress',
        generate_demo_files: form.generate_demo_files,
        demo_has_defect: form.demo_has_defect,
        checklist_overrides: mergedOverrides,
      };
      const created = await apiFetch('/api/jobs', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      showToast(`Job ${created.job_number} berhasil dibuat`, 'success');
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
      <div className="glass-panel rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Buat Job QC Baru
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Isi manual, ambil dari Manufacturing Order Odoo, atau scan foto SPK.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fillDemo}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition"
              title="Isi contoh data demo"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Isi Demo
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Source Switcher */}
        <div className="px-6 pt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSourceTab('manual')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              sourceTab === 'manual'
                ? 'bg-slate-900 text-white dark:bg-blue-600'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Input Manual
          </button>
          <button
            type="button"
            onClick={() => setSourceTab('odoo')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              sourceTab === 'odoo'
                ? 'bg-slate-900 text-white dark:bg-blue-600'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Ambil dari Odoo MO
          </button>
          <button
            type="button"
            onClick={() => setSourceTab('ocr')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              sourceTab === 'ocr'
                ? 'bg-slate-900 text-white dark:bg-blue-600'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <ScanLine className="w-3.5 h-3.5" />
            Scan / Paste SPK
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* Odoo Panel */}
          {sourceTab === 'odoo' && (
            <div className="p-4 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/60 space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={odooQuery}
                    onChange={(e) => setOdooQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        fetchOdooList(odooQuery);
                      }
                    }}
                    placeholder="Cari nomor MO / SPK / nama produk di Odoo..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => fetchOdooList(odooQuery)}
                  disabled={odooLoading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60 transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${odooLoading ? 'animate-spin' : ''}`} />
                  Cari
                </button>
              </div>

              {odooError && (
                <div className="text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-lg">
                  {odooError}
                </div>
              )}

              <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                {odooLoading ? (
                  <div className="py-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Mengambil daftar Manufacturing Order dari Odoo...
                  </div>
                ) : odooItems.length === 0 ? (
                  <div className="py-4 text-center text-xs text-slate-500">
                    Tidak ada data MO ditemukan.
                  </div>
                ) : (
                  odooItems.map((item) => {
                    const active = selectedOdooId === item.id;
                    const busy = odooFetchingId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={busy}
                        onClick={() => handleSelectOdooItem(item)}
                        className={`w-full text-left p-2.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                          active
                            ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-400 dark:border-blue-500'
                            : 'bg-white/80 dark:bg-slate-800/70 border-slate-200/70 dark:border-slate-700/60 hover:border-blue-300'
                        }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-blue-700 dark:text-blue-400">
                              {item.job_number || item.mo_name}
                            </span>
                            {item.customer_name && item.customer_name !== '-' && (
                              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate">
                                • {item.customer_name}
                              </span>
                            )}
                            {item.quantity && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                {item.quantity}
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                            {item.description || '-'}
                          </div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                            {item.kategori && item.kategori !== '-' ? `${item.kategori} • ` : ''}
                            Deadline: {item.deadline || '-'} • {item.cetak_baru ? 'Cetak Baru' : 'Repeat'}
                          </div>
                        </div>
                        {busy ? (
                          <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
                        ) : active ? (
                          <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                        ) : null}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* OCR Panel */}
          {sourceTab === 'ocr' && (
            <div className="p-4 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2.5">
              <input
                ref={ocrInputRef}
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => handleOcrFile(e.target.files?.[0])}
              />
              <Upload className="w-7 h-7 mx-auto text-blue-600 dark:text-blue-400" />
              <div className="text-xs text-slate-600 dark:text-slate-300">
                Upload foto/PDF SPK atau tekan{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[11px]">
                  Ctrl+V
                </kbd>{' '}
                untuk menempel screenshot SPK.
              </div>
              <button
                type="button"
                onClick={() => ocrInputRef.current?.click()}
                disabled={ocrLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60 transition"
              >
                {ocrLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Memindai...
                  </>
                ) : (
                  'Pilih File SPK'
                )}
              </button>
              {ocrStatus && (
                <div className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                  {ocrStatus}
                </div>
              )}
            </div>
          )}

          {/* Main Form */}
          <form id="create-job-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  No. SPK / Job Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.job_number}
                  onChange={(e) => setForm({ ...form, job_number: e.target.value })}
                  placeholder="cth: SPK-15834 (WH/MO/05917)"
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Customer <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  placeholder="cth: PT Sumber Makmur"
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Artwork / Produk <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.product_name}
                  onChange={(e) => setForm({ ...form, product_name: e.target.value })}
                  placeholder="cth: Etiket Rokok Duta Gold 20"
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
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
                  placeholder="cth: SL-DU-06"
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>
            </div>

            {/* Dimensi Produk (1 input) + Ukuran Kertas (1 input) + Bleed + Metode Cetak */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Dimensi Produk (mm)
                </label>
                <input
                  type="text"
                  value={form.dimensi_produk}
                  onChange={(e) => setForm({ ...form, dimensi_produk: e.target.value })}
                  placeholder="cth: 185 x 70 atau 185 x 70 x 50"
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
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
                  placeholder="cth: 650 x 1000 atau 290 x 410"
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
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
              <div className="col-span-2 sm:col-span-1">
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

            {/* Split: Warna Cetak & Warna Pantone / Spot */}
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
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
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
                  placeholder="cth: PANTONE 185 C, Spot Gold, Varnish"
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Catatan Tambahan
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Catatan khusus dari SPK atau instruksi customer..."
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.generate_demo_files}
                onChange={(e) =>
                  setForm({ ...form, generate_demo_files: e.target.checked })
                }
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Generate file PDF sampel demo otomatis (hanya untuk simulasi/testing)</span>
            </label>
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200/70 dark:border-slate-700/60 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            Batal
          </button>
          <button
            type="submit"
            form="create-job-form"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 disabled:opacity-60 transition"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            Simpan Job Baru
          </button>
        </div>
      </div>
    </div>
  );
}
