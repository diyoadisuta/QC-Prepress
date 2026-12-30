import React, { useEffect, useState } from 'react';
import { X, Plus, FileCheck2, Loader2 } from 'lucide-react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function TemplateModal({ open, onClose }) {
  const { showToast } = useToast();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState('');
  const [category, setCategory] = useState('Warna & Separasi');
  const [stageTarget, setStageTarget] = useState('AW');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mandatory, setMandatory] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/templates');
      setTemplates(data.items || data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    loadTemplates();
    const onKeyDown = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) {
      showToast('Kode dan judul item template wajib diisi.', 'warning');
      return;
    }
    setSaving(true);
    try {
      await apiFetch('/api/templates', {
        method: 'POST',
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          category: category.trim() || 'Umum',
          stage_target: stageTarget,
          title: title.trim(),
          description: description.trim() || title.trim(),
          mandatory,
        }),
      });
      setCode('');
      setTitle('');
      setDescription('');
      showToast('Item template QC berhasil ditambahkan', 'success');
      loadTemplates();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="glass-panel rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Master Template Checklist QC
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daftar standar pengecekan otomatis & manual prepress.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Existing Templates */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Item Standar Aktif ({templates.length})
            </h4>
            {loading ? (
              <div className="py-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Memuat template...
              </div>
            ) : (
              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                {templates.map((tpl) => (
                  <div
                    key={tpl.id || tpl.code}
                    className="p-3 rounded-xl bg-white/75 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300">
                          {tpl.code}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                          {tpl.stage_target}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {tpl.title}
                        </span>
                      </div>
                      {tpl.description && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          {tpl.description}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add New Template Item */}
          <form
            onSubmit={handleCreate}
            className="p-4 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/60 space-y-3"
          >
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Tambah Item Pengecekan Baru
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Kode (cth: QC-CUSTOM-01)"
                className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Kategori"
                className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
              <select
                value={stageTarget}
                onChange={(e) => setStageTarget(e.target.value)}
                className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="ORIGINAL">ORIGINAL</option>
                <option value="AW">AW</option>
                <option value="ONEUP">ONEUP</option>
                <option value="LAYOUT">LAYOUT</option>
              </select>
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul pengecekan..."
              className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deskripsi kriteria lolos QC..."
              className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={mandatory}
                  onChange={(e) => setMandatory(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                Wajib (Mandatory)
              </label>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 transition"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
                Tambah Item
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
