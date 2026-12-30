import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ClipboardCheck,
  Wand2,
  Save,
  Printer,
  CheckCircle2,
  PenTool,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const FORM_TABS = [
  { key: 'AWAL', label: 'Check List Awal', title: 'CHECK LIST AWAL' },
  { key: 'ONEUP', label: 'Check List OneUp', title: 'CHECK LIST ONEUP' },
  { key: 'AKHIR', label: 'Check List Akhir', title: 'CHECK LIST AKHIR' },
];

// Top-level helper components (MUST stay outside ChecklistView so React never unmounts inputs on keystroke!)
function Chk({ field, label, formData, onChange, width, style, children }) {
  return (
    <label
      className="f4-chk"
      style={{ ...(width ? { width } : {}), ...(style || {}) }}
    >
      <input
        type="checkbox"
        checked={Boolean(formData[field])}
        onChange={(e) => onChange(field, e.target.checked)}
      />
      {label ? <span>{label}</span> : null}
      {children}
    </label>
  );
}

function ChkMulti({ field, line1, line2, formData, onChange }) {
  return (
    <label className="f4-chk-multi">
      <input
        type="checkbox"
        checked={Boolean(formData[field])}
        onChange={(e) => onChange(field, e.target.checked)}
      />
      <span>
        {line1}
        <br />
        {line2}
      </span>
    </label>
  );
}

function DottedInput({ field, formData, onChange, width = '100px', style, placeholder = '' }) {
  return (
    <input
      type="text"
      className="f4-dotted-input"
      style={{ width, ...(style || {}) }}
      value={formData[field] ?? ''}
      placeholder={placeholder}
      onChange={(e) => onChange(field, e.target.value)}
    />
  );
}

function CommonDesignRows({ formData, onChange, includeFormatCustomer, compact }) {
  const wRgb = compact ? '95px' : '110px';
  const wCmyk = compact ? '100px' : '110px';
  const wGrad = compact ? '115px' : '130px';
  const wTrans = compact ? '115px' : '120px';
  const wBleed = compact ? '55px' : '60px';
  const wOut = compact ? '60px' : '70px';
  const wBlk1 = compact ? '105px' : '120px';
  const wBlk2 = compact ? '105px' : '120px';
  const wFnt2 = compact ? '70px' : '85px';
  const wWc = compact ? '160px' : '180px';
  const wPtc = compact ? '140px' : '160px';

  const colonMerged = !includeFormatCustomer || compact;

  return (
    <>
      {includeFormatCustomer && (
        <tr>
          {compact && (
            <td rowSpan={15} className="f4-side-cat">
              <div className="f4-vertical-text">DESIGN</div>
            </td>
          )}
          <td className="f4-label-col">Format file Customer</td>
          <td className="f4-colon-col">:</td>
          <td>
            <Chk field="fmt_corel" label="Corel" formData={formData} onChange={onChange} />
            <Chk field="fmt_psd" label="PSD" formData={formData} onChange={onChange} />
            <Chk field="fmt_pdf" label="PDF" formData={formData} onChange={onChange} />
            <Chk field="fmt_ai" label="AI" formData={formData} onChange={onChange} />
            <Chk field="fmt_jpeg" label="JPEG" formData={formData} onChange={onChange} />
            <Chk field="fmt_lainnya" formData={formData} onChange={onChange} style={{ marginRight: 0 }}>
              <span>Lainnya </span>
              <DottedInput field="fmt_lainnya_text" formData={formData} onChange={onChange} width="90px" />
            </Chk>
          </td>
        </tr>
      )}

      <tr>
        <td className="f4-label-col">Format Warna dlm File{colonMerged ? ' :' : ''}</td>
        <td className="f4-colon-col">{colonMerged ? '' : ':'}</td>
        <td>
          <Chk field="warna_rgb" label="RGB" width={wRgb} formData={formData} onChange={onChange} />
          <Chk field="warna_cmyk" label="CMYK" width={wCmyk} formData={formData} onChange={onChange} />
          <Chk field="warna_pantone" label="Pantone" formData={formData} onChange={onChange} />
        </td>
      </tr>

      <tr>
        <td className="f4-label-col">Acuan Desain{colonMerged ? ' :' : ''}</td>
        <td className="f4-colon-col">{colonMerged ? '' : ':'}</td>
        <td>
          <Chk field="acuan_file_customer" label="File Customer" formData={formData} onChange={onChange} />
          <Chk field="acuan_desain_prima" label="Desain Prima" formData={formData} onChange={onChange} />
          <Chk field="acuan_existing_customer" label="Existing/offset Customer" formData={formData} onChange={onChange} />
          <Chk field="acuan_file_lama" label="File Lama" formData={formData} onChange={onChange} />
        </td>
      </tr>

      <tr>
        <td className="f4-label-col">Format Gambar dlm File{colonMerged ? ' :' : ''}</td>
        <td className="f4-colon-col">{colonMerged ? '' : ':'}</td>
        <td>
          <Chk field="img_rgb" label="RGB" width={wRgb} formData={formData} onChange={onChange} />
          <Chk field="img_cmyk" label="CMYK" width={wCmyk} formData={formData} onChange={onChange} />
          <Chk field="img_pantone" label="Pantone" formData={formData} onChange={onChange} />
        </td>
      </tr>

      <tr>
        <td className="f4-label-col">Shadow</td>
        <td className="f4-colon-col">:</td>
        <td>
          <Chk field="shadow_sudah_expand" label="Sudah di Expand" formData={formData} onChange={onChange} />
          <Chk field="shadow_belum_expand" label="Belum Di Expand" formData={formData} onChange={onChange} />
          <Chk field="shadow_100_black" label="100% Black" formData={formData} onChange={onChange} />
          <Chk field="shadow_4_warna" label="4 Warna" formData={formData} onChange={onChange} />
        </td>
      </tr>

      <tr>
        <td className="f4-label-col">Gradasi</td>
        <td className="f4-colon-col">:</td>
        <td>
          <Chk field="gradasi_sesuai" label="Sesuai File" width={wGrad} formData={formData} onChange={onChange} />
          <Chk field="gradasi_perlu_dirubah" label="Perlu dirubah" formData={formData} onChange={onChange} />
        </td>
      </tr>

      <tr>
        <td className="f4-label-col">Transparasi</td>
        <td className="f4-colon-col">:</td>
        <td>
          <DottedInput field="transparasi_pct" formData={formData} onChange={onChange} width={wTrans} /> <b>%</b>
        </td>
      </tr>

      <tr>
        <td className="f4-label-col">Acuan Warna</td>
        <td className="f4-colon-col">:</td>
        <td>
          <div style={{ marginBottom: '3px' }}>
            <Chk field="acuan_warna_contoh_customer" label="Contoh Customer" width={wRgb} formData={formData} onChange={onChange} />
            <Chk field="acuan_warna_standart_mesin" label="Standart Mesin" width={wCmyk} formData={formData} onChange={onChange} />
            <Chk field="acuan_warna_pantone_tc" label="Pantone/TC" width="85px" formData={formData} onChange={onChange} />
            <Chk field="acuan_warna_acc_foto" label="ACC Foto" width="78px" formData={formData} onChange={onChange} />
            <Chk field="acuan_warna_acc_datang" label="ACC Datang" style={{ marginRight: 0 }} formData={formData} onChange={onChange} />
          </div>
          <div>
            <Chk field="acuan_warna_print_digital" label="Print Digital" width={wRgb} formData={formData} onChange={onChange} />
            <Chk field="acuan_warna_color_range" label="Color Range" width={wCmyk} formData={formData} onChange={onChange} />
            <Chk field="acuan_warna_cetakan_lama" label="Cetakan Lama" width="85px" formData={formData} onChange={onChange} />
            <Chk field="acuan_warna_lainnya" style={{ marginRight: 0 }} formData={formData} onChange={onChange}>
              <span>Lainnya </span>
              <DottedInput field="acuan_warna_lainnya_text" formData={formData} onChange={onChange} width="90px" />
            </Chk>
          </div>
        </td>
      </tr>

      <tr>
        <td className="f4-label-col">Bleed/Sisiran</td>
        <td className="f4-colon-col">:</td>
        <td>
          <DottedInput field="bleed_mm" formData={formData} onChange={onChange} width={wBleed} />
          <span>mm</span>
          <span style={{ marginLeft: '8px' }}>
            Jarak Konten dgn Potong/ Lipat :{' '}
            <DottedInput field="jarak_konten_mm" formData={formData} onChange={onChange} width={wBleed} />
            mm
          </span>
          <span style={{ fontWeight: 'bold', marginLeft: '24px' }}>Cek Typo GPT</span>
          <Chk field="cek_typo_gpt" formData={formData} onChange={onChange} style={{ marginLeft: '5px', marginRight: 0 }} />
        </td>
      </tr>

      <tr>
        <td className="f4-label-col">Kualitas Gambar</td>
        <td className="f4-colon-col">:</td>
        <td>
          <DottedInput field="dpi_value" formData={formData} onChange={onChange} width={wBleed} />
          <span> dpi</span>
          <span style={{ marginLeft: '30px' }}>Format Gambar &nbsp;: </span>
          <Chk field="img_berupa_link" label="Berupa Link" formData={formData} onChange={onChange} />
          <Chk field="img_embedded_link" label="Embedded Link" formData={formData} onChange={onChange} />
        </td>
      </tr>

      <tr>
        <td className="f4-label-col">Outline Gambar/Teks</td>
        <td className="f4-colon-col">:</td>
        <td>
          <DottedInput field="outline_pt" formData={formData} onChange={onChange} width={wOut} />
          <span>pt</span>
          <span style={{ marginLeft: '28px' }} />
          <Chk field="outline_expand_line" label="Expand Line" formData={formData} onChange={onChange} />
          <Chk field="outline_edited_line" label="Edited Line" formData={formData} onChange={onChange} />
        </td>
      </tr>

      <tr>
        <td className="f4-label-col">Komposisi Hitam :</td>
        <td className="f4-colon-col" />
        <td>
          <Chk field="hitam_4_warna" label="4 WARNA" width={wBlk1} formData={formData} onChange={onChange} />
          <Chk field="hitam_100_black" label="100 % Black" width={wBlk2} formData={formData} onChange={onChange} />
          <Chk field="hitam_rich_cyan30" label="100 % Black + Cyan 30 %" formData={formData} onChange={onChange} />
        </td>
      </tr>

      <tr>
        <td className="f4-label-col">Black Overprint :</td>
        <td className="f4-colon-col" />
        <td>
          <Chk field="overprint_fill" label="Overprint Fill" width={wBlk1} formData={formData} onChange={onChange} />
          <Chk field="overprint_trapp" label="Overlap Outline (Trapp)" formData={formData} onChange={onChange} />
        </td>
      </tr>

      <tr>
        <td className="f4-label-col">Format Font :</td>
        <td className="f4-colon-col" />
        <td>
          <Chk field="font_editable" label="Editable" width={wBlk1} formData={formData} onChange={onChange} />
          <Chk field="font_convert" label="Convert" width={wFnt2} formData={formData} onChange={onChange} />
          <span style={{ fontWeight: 'bold', marginRight: '5px' }}>QR / Barcode :</span>
          <Chk field="barcode_jpeg_png" label="Jpeg / Png" formData={formData} onChange={onChange} />
          <Chk field="barcode_vector" label="Vector" formData={formData} onChange={onChange} />
        </td>
      </tr>

      <tr className={compact ? 'f4-section-end' : ''}>
        <td className="f4-label-col">Warna Cetak</td>
        <td className="f4-colon-col">:</td>
        <td>
          <DottedInput field="warna_cetak" formData={formData} onChange={onChange} width={wWc} />
          <span style={{ marginLeft: '14px' }}>
            Kode Pantone/TC{' '}
            <DottedInput field="kode_pantone_tc" formData={formData} onChange={onChange} width={wPtc} />
          </span>
        </td>
      </tr>
    </>
  );
}

function PreviewBlock({ formData, onChange, previewImages, showCatatan, activeForm }) {
  const count = previewImages.length;
  const maxImgHeight = activeForm === 'ONEUP' ? '330px' : '270px';
  const cardMaxWidth = count === 1 ? '480px' : count === 2 ? '340px' : '260px';

  return (
    <div style={{ padding: '4px 2px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
        <div style={{ fontWeight: 'bold' }}>PREVIEW</div>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#1d4ed8', fontWeight: 600, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={Boolean(formData.show_preview_image)}
            onChange={(e) => onChange('show_preview_image', e.target.checked)}
          />
          <span>Tampilkan Gambar Preview ({count} file)</span>
        </label>
      </div>

      {formData.show_preview_image && count > 0 ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px', margin: '4px 0 6px' }}>
          {previewImages.map((img, idx) => (
            <div
              key={idx}
              style={{
                flex: '1 1 180px',
                minWidth: count >= 4 ? '150px' : '180px',
                maxWidth: cardMaxWidth,
                textAlign: 'center',
                background: '#fafafa',
                border: '1px solid #ccc',
                borderRadius: '4px',
                padding: '6px',
              }}
            >
              <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#333', marginBottom: '5px', wordBreak: 'break-all' }}>
                Item #{idx + 1}: {img.filename || `File #${idx + 1}`}
              </div>
              <img
                src={img.url || img}
                alt={img.filename || `Preview ${idx + 1}`}
                style={{
                  maxHeight: maxImgHeight,
                  maxWidth: '100%',
                  objectFit: 'contain',
                  border: '1px solid #eee',
                  background: '#fff',
                  margin: '0 auto',
                  display: 'block',
                }}
              />
            </div>
          ))}
        </div>
      ) : (
        <div style={{ height: activeForm === 'ONEUP' ? '260px' : '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '11.5px', border: '1px dashed #cbd5e1', borderRadius: '4px', marginBottom: '6px' }}>
          Belum ada gambar preview untuk ditampilkan
        </div>
      )}

      {showCatatan && (
        <div style={{ marginTop: '10px' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>CATATAN</div>
          <textarea
            className="f4-textarea"
            rows={3}
            value={formData.catatan_notes ?? ''}
            onChange={(e) => onChange('catatan_notes', e.target.value)}
            placeholder="Catatan tambahan..."
          />
        </div>
      )}
    </div>
  );
}

export default function ChecklistView({ jobDetail, user, onRefreshJob }) {
  const { showToast } = useToast();
  const job = jobDetail.job;
  const formsMap = jobDetail.checklist_forms || {};

  const [activeForm, setActiveForm] = useState('AWAL');
  const [formData, setFormData] = useState({});
  const [saveState, setSaveState] = useState('saved');
  const [autofilling, setAutofilling] = useState(false);
  const [signingSlot, setSigningSlot] = useState(null);

  const dirtyRef = useRef(false);
  const latestDataRef = useRef({});
  const saveTimerRef = useRef(null);

  const currentFormObj = formsMap[activeForm] || {};

  const persistForm = useCallback(
    async (fType, payloadData, silent = true) => {
      if (!job?.id) return;
      setSaveState('saving');
      try {
        await apiFetch(`/api/jobs/${job.id}/checklist-forms/${fType}`, {
          method: 'PUT',
          body: JSON.stringify({
            form_data: payloadData,
            actor_name: user?.full_name || 'Naufal',
            actor_role: user?.role_label || 'Operator Prepress',
          }),
        });
        dirtyRef.current = false;
        setSaveState('saved');
        if (!silent) {
          showToast(`Form Check List ${fType} tersimpan`, 'success');
          await onRefreshJob(job.id);
        }
      } catch (err) {
        setSaveState('dirty');
        if (!silent) showToast(err.message, 'error');
      }
    },
    [job?.id, user, showToast, onRefreshJob]
  );

  // Sync local state when job or activeForm or updated_at changes
  useEffect(() => {
    const incoming = formsMap[activeForm]?.form_data || {};
    const merged = {
      ...incoming,
      customer: incoming.customer || job.customer_name || '',
      nama_file: incoming.nama_file || job.product_name || '',
    };
    setFormData(merged);
    latestDataRef.current = merged;
    dirtyRef.current = false;
    setSaveState('saved');
  }, [job.id, activeForm, formsMap[activeForm]?.updated_at]);

  // Flush pending auto-save on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (dirtyRef.current) {
        persistForm(activeForm, latestDataRef.current, true);
      }
    };
  }, [activeForm, persistForm]);

  const switchTab = async (nextType) => {
    if (nextType === activeForm) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    if (dirtyRef.current) {
      await persistForm(activeForm, latestDataRef.current, true);
    }
    setActiveForm(nextType);
  };

  const updateField = useCallback(
    (key, val) => {
      setFormData((prev) => {
        const next = { ...prev, [key]: val };
        latestDataRef.current = next;
        return next;
      });
      dirtyRef.current = true;
      setSaveState('dirty');
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        persistForm(activeForm, latestDataRef.current, true);
      }, 900);
    },
    [activeForm, persistForm]
  );

  const handleAutofill = async () => {
    setAutofilling(true);
    try {
      await apiFetch(`/api/jobs/${job.id}/checklist-forms/${activeForm}/autofill`, {
        method: 'POST',
        body: JSON.stringify({
          actor_name: user?.full_name || 'Naufal',
          actor_role: user?.role_label || 'Operator Prepress',
        }),
      });
      showToast(`Form ${activeForm} diisi otomatis dari file & SPK`, 'success');
      await onRefreshJob(job.id);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAutofilling(false);
    }
  };

  const handleSign = async (slot, action) => {
    setSigningSlot(slot);
    try {
      if (dirtyRef.current) {
        await persistForm(activeForm, latestDataRef.current, true);
      }
      await apiFetch(`/api/jobs/${job.id}/checklist-forms/${activeForm}/sign`, {
        method: 'POST',
        body: JSON.stringify({
          slot,
          action,
          actor_name: user?.full_name || 'Dio',
          actor_role: user?.role_label || 'Kepala Prepress',
          actor_nik: user?.nik || 'PRP-001',
        }),
      });
      showToast(
        action === 'sign'
          ? `Tanda tangan ${slot} berhasil disimpan`
          : `Tanda tangan ${slot} dibatalkan`,
        'success'
      );
      await onRefreshJob(job.id);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSigningSlot(null);
    }
  };

  const previewImages =
    Array.isArray(formData.preview_images) && formData.preview_images.length > 0
      ? formData.preview_images
      : formData.preview_image_url
      ? [{ url: formData.preview_image_url, filename: formData.nama_file || '' }]
      : [];

  const tabInfo = FORM_TABS.find((t) => t.key === activeForm) || FORM_TABS[0];
  const isAkhir = activeForm === 'AKHIR';

  return (
    <div className="space-y-4">
      {/* Top Bar: Sub-tabs + Actions */}
      <div className="glass-panel rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {FORM_TABS.map((t) => {
            const fObj = formsMap[t.key] || {};
            const signedCount =
              (fObj.desainer_name ? 1 : 0) + (fObj.reviewer_name ? 1 : 0);
            const active = activeForm === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => switchTab(t.key)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-blue-600 shadow-sm'
                    : 'bg-[var(--surface-elevated)] border border-[var(--border-main)] text-[var(--text-secondary)] hover:border-blue-400'
                }`}
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    signedCount === 2
                      ? 'bg-emerald-500 text-white'
                      : active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {signedCount}/2 TTD
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-[var(--text-muted)] mr-1">
            {saveState === 'saving'
              ? 'Menyimpan...'
              : saveState === 'dirty'
              ? 'Belum tersimpan'
              : 'Tersimpan otomatis'}
          </span>
          <button
            type="button"
            onClick={handleAutofill}
            disabled={autofilling}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-main)] hover:border-blue-500 hover:text-blue-600 transition"
          >
            {autofilling ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Wand2 className="w-3.5 h-3.5" />
            )}
            Auto-Fill dari File
          </button>
          <button
            type="button"
            onClick={() => persistForm(activeForm, latestDataRef.current, false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition"
          >
            <Save className="w-3.5 h-3.5" />
            Simpan Form
          </button>
          <a
            href={`/api/jobs/${job.id}/checklist-forms/${activeForm}/print`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white transition"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak F4 (210×330mm)
          </a>
        </div>
      </div>

      {/* Official F4 Paper Sheet — 1:1 Match with Print Layout */}
      <div className="overflow-x-auto pb-6">
        <div
          className="official-f4-sheet"
          style={{ fontSize: isAkhir ? '11px' : '12px' }}
        >
          <div className="f4-header">
            {tabInfo.title}
            <br />
            DIVISION : DESIGN
          </div>

          <table className="f4-top-info">
            <tbody>
              <tr>
                <td style={{ width: '95px', paddingLeft: '20px' }}>Customer</td>
                <td style={{ width: '15px' }}>:</td>
                <td>
                  <DottedInput
                    field="customer"
                    formData={formData}
                    onChange={updateField}
                    width="96%"
                  />
                </td>
              </tr>
              <tr>
                <td style={{ paddingLeft: '20px' }}>Nama File</td>
                <td>:</td>
                <td>
                  <DottedInput
                    field="nama_file"
                    formData={formData}
                    onChange={updateField}
                    width="96%"
                  />
                </td>
              </tr>
            </tbody>
          </table>

          <table className="f4-table">
            <tbody>
              {/* ONEUP puts PREVIEW box at the TOP */}
              {activeForm === 'ONEUP' && (
                <tr>
                  <td colSpan={3} style={{ verticalAlign: 'top', padding: '8px' }}>
                    <PreviewBlock
                      formData={formData}
                      onChange={updateField}
                      previewImages={previewImages}
                      showCatatan={false}
                      activeForm={activeForm}
                    />
                  </td>
                </tr>
              )}

              {/* Common Design Rows */}
              <CommonDesignRows
                formData={formData}
                onChange={updateField}
                includeFormatCustomer={activeForm !== 'ONEUP'}
                compact={isAkhir}
              />

              {/* AWAL puts PREVIEW + CATATAN at the BOTTOM */}
              {activeForm === 'AWAL' && (
                <tr>
                  <td colSpan={3} style={{ verticalAlign: 'top', padding: '8px' }}>
                    <PreviewBlock
                      formData={formData}
                      onChange={updateField}
                      previewImages={previewImages}
                      showCatatan={true}
                      activeForm={activeForm}
                    />
                  </td>
                </tr>
              )}

              {/* AKHIR: SECTION 2 (DIECUT), SECTION 3 (PRE PRESS), SECTION 4 (FINSHING) */}
              {isAkhir && (
                <>
                  {/* SECTION 2: DIECUT */}
                  <tr>
                    <td rowSpan={6} className="f4-side-cat">
                      <div className="f4-vertical-text">DIECUT</div>
                    </td>
                    <td className="f4-label-col">Source Diecut :</td>
                    <td className="f4-colon-col" />
                    <td>
                      <Chk field="diecut_src_pacdora" label="Pacdora" formData={formData} onChange={updateField} />
                      <Chk field="diecut_src_dummy_polos" label="Develop Dummy Polos" formData={formData} onChange={updateField} />
                      <Chk field="diecut_src_contoh_customer" label="Contoh Customer" formData={formData} onChange={updateField} />
                      <Chk field="diecut_src_file_lama" label="File Lama" formData={formData} onChange={updateField} />
                    </td>
                  </tr>
                  <tr>
                    <td className="f4-label-col">Validasi Diecut/Pisau :</td>
                    <td className="f4-colon-col" />
                    <td>
                      <ChkMulti field="diecut_val_dummy_polos" line1="Dummy" line2="Polos" formData={formData} onChange={updateField} />
                      <ChkMulti field="diecut_val_dummy_digital" line1="Dummy" line2="Digital" formData={formData} onChange={updateField} />
                      <ChkMulti field="diecut_val_existing_customer" line1="Existing" line2="Customer" formData={formData} onChange={updateField} />
                      <Chk
                        field="diecut_val_pisau_lama"
                        label="Pisau Lama"
                        formData={formData}
                        onChange={updateField}
                        style={{ verticalAlign: 'top', marginTop: '4px' }}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="f4-label-col">UkuranTerbentang/Terbuka :</td>
                    <td className="f4-colon-col" />
                    <td>
                      <DottedInput field="ukuran_terbentang_mm" formData={formData} onChange={updateField} width="120px" />
                      <span>mm</span>
                      <span style={{ fontWeight: 'bold', marginLeft: '20px' }}>Ukuran Dimensi Jadi : </span>
                      <DottedInput field="ukuran_dimensi_jadi_mm" formData={formData} onChange={updateField} width="120px" />
                      <span>mm</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="f4-label-col">Posisi Lidah :</td>
                    <td className="f4-colon-col" />
                    <td>
                      <Chk field="lidah_kanan" label="Kanan Desain" formData={formData} onChange={updateField} />
                      <Chk field="lidah_kiri" label="Kiri Desain" formData={formData} onChange={updateField} />
                      <span style={{ fontWeight: 'bold', marginLeft: '5px' }}>Panjang Lidah Lem: </span>
                      <DottedInput field="panjang_lidah_lem_mm" formData={formData} onChange={updateField} width="110px" />
                      <span>mm</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="f4-label-col">Setingan Film :</td>
                    <td className="f4-colon-col" />
                    <td>
                      <Chk field="film_mirror" label="Mirror" width="90px" formData={formData} onChange={updateField} />
                      <Chk field="film_terbaca" label="Terbaca (Untuk Eflute)" formData={formData} onChange={updateField} />
                    </td>
                  </tr>
                  <tr className="f4-section-end">
                    <td className="f4-label-col">Pisau / Rit :</td>
                    <td className="f4-colon-col" />
                    <td>
                      <div style={{ marginBottom: '3px' }}>
                        <Chk field="pisau_rit" label="Rit" width="90px" formData={formData} onChange={updateField} />
                        <Chk field="pisau_pisau" label="Pisau" width="75px" formData={formData} onChange={updateField} />
                        <Chk field="pisau_perporasi" width="140px" formData={formData} onChange={updateField}>
                          <span>Perporasi </span>
                          <DottedInput field="pisau_perporasi_text" formData={formData} onChange={updateField} width="50px" />
                        </Chk>
                        <Chk field="pisau_overprint_diecut" label="Overprint Diecut" formData={formData} onChange={updateField} />
                      </div>
                      <div>
                        <Chk field="pisau_mata_ayam" formData={formData} onChange={updateField}>
                          <span>Mata Ayam </span>
                          <DottedInput field="mata_ayam_mm" formData={formData} onChange={updateField} width="35px" />
                          <span> MM, Jumlah </span>
                          <DottedInput field="mata_ayam_pcs" formData={formData} onChange={updateField} width="45px" />
                          <span> pcs</span>
                        </Chk>
                      </div>
                    </td>
                  </tr>

                  {/* SECTION 3: PRE PRESS */}
                  <tr>
                    <td rowSpan={10} className="f4-side-cat">
                      <div className="f4-vertical-text">PRE PRESS</div>
                    </td>
                    <td className="f4-label-col">Uk. Potong Kertas</td>
                    <td className="f4-colon-col">:</td>
                    <td>
                      <DottedInput field="uk_potong_kertas_mm" formData={formData} onChange={updateField} width="120px" />
                      <span>mm</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="f4-label-col">Jumlah Up / Druk</td>
                    <td className="f4-colon-col">:</td>
                    <td>
                      <DottedInput field="jumlah_up_druk" formData={formData} onChange={updateField} width="120px" />
                      <span>up</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="f4-label-col">Jarak Up</td>
                    <td className="f4-colon-col">:</td>
                    <td>
                      <DottedInput field="jarak_up_mm" formData={formData} onChange={updateField} width="120px" />
                      <span>mm</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="f4-label-col">Jumlah Sisi/Muka :</td>
                    <td className="f4-colon-col" />
                    <td>
                      <Chk field="muka_1" label="1 Muka" width="100px" formData={formData} onChange={updateField} />
                      <Chk field="muka_2" label="2 Muka" formData={formData} onChange={updateField} />
                    </td>
                  </tr>
                  <tr>
                    <td className="f4-label-col">Jenis Layout :</td>
                    <td className="f4-colon-col" />
                    <td>
                      <Chk field="layout_balik_kertas" label="Balik Kertas" width="100px" formData={formData} onChange={updateField} />
                      <Chk field="layout_lain_plat" label="Lain Plat" width="85px" formData={formData} onChange={updateField} />
                      <Chk field="layout_lain_unleg" label="Lain Unleg" formData={formData} onChange={updateField} />
                    </td>
                  </tr>
                  <tr>
                    <td className="f4-label-col">Nomer Diecut :</td>
                    <td className="f4-colon-col" />
                    <td>
                      <Chk field="nomer_diecut_logo_pp" label="Logo PP" formData={formData} onChange={updateField} />
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3}>
                      <span style={{ fontWeight: 'bold' }}>Register Cetak &amp; KRESS (HARUS REGISTER)</span>
                      <Chk field="reg_cetak_kress" formData={formData} onChange={updateField} style={{ marginLeft: '4px', marginRight: '14px' }} />
                      <span style={{ fontWeight: 'bold' }}>SIGNATURE</span>
                      <Chk field="reg_signature" formData={formData} onChange={updateField} style={{ marginLeft: '4px', marginRight: '14px' }} />
                      <span style={{ fontWeight: 'bold' }}>PANAH UNLEG</span>
                      <Chk field="reg_panah_unleg" formData={formData} onChange={updateField} style={{ marginLeft: '4px', marginRight: '14px' }} />
                      <span style={{ fontWeight: 'bold' }}>PALETE WARNA BG</span>
                      <Chk field="reg_palete_warna_bg" formData={formData} onChange={updateField} style={{ marginLeft: '4px', marginRight: 0 }} />
                    </td>
                  </tr>
                  <tr>
                    <td className="f4-label-col">Metode Layout :</td>
                    <td className="f4-colon-col" />
                    <td>
                      <Chk field="metode_manual" label="Manual" width="100px" formData={formData} onChange={updateField} />
                      <Chk field="metode_prinnect" label="Prinnect Software" formData={formData} onChange={updateField} />
                    </td>
                  </tr>
                  <tr>
                    <td className="f4-label-col">Layout Cetak Mesin :</td>
                    <td className="f4-colon-col" />
                    <td>
                      <Chk field="mesin_pm" label="PM" width="45px" formData={formData} onChange={updateField} />
                      <Chk field="mesin_sm" label="SM" width="45px" formData={formData} onChange={updateField} />
                      <Chk field="mesin_cd" label="CD" width="45px" formData={formData} onChange={updateField} />
                      <Chk field="mesin_gto" label="GTO" width="55px" formData={formData} onChange={updateField} />
                      <Chk field="mesin_sord" label="SOR-D" width="65px" formData={formData} onChange={updateField} />
                      <Chk field="mesin_sors" label="SOR-S" width="65px" formData={formData} onChange={updateField} />
                      <Chk field="mesin_toko" label="TOKO" formData={formData} onChange={updateField} />
                    </td>
                  </tr>
                  <tr className="f4-section-end">
                    <td className="f4-label-col">UNLEG Mesin</td>
                    <td className="f4-colon-col">:</td>
                    <td>
                      <DottedInput field="unleg_mesin_text" formData={formData} onChange={updateField} width="110px" style={{ marginRight: '10px' }} />
                      <Chk field="unleg_dari_kress" label="dari kress" formData={formData} onChange={updateField} />
                      <Chk field="unleg_dari_blok" label="dari blok" formData={formData} onChange={updateField} />
                    </td>
                  </tr>

                  {/* SECTION 4: FINSHING */}
                  <tr>
                    <td rowSpan={9} className="f4-side-cat">
                      <div className="f4-vertical-text">FINSHING</div>
                    </td>
                    <td rowSpan={2} className="f4-fin-left">
                      SPOT UV
                    </td>
                    <td colSpan={2}>
                      <span className="f4-fin-sublabel">Ketebalan garis</span> :{' '}
                      <DottedInput field="spotuv_ketebalan" formData={formData} onChange={updateField} width="140px" />
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2}>
                      <span className="f4-fin-sublabel">Jumlah UP / druk</span> :{' '}
                      <DottedInput field="spotuv_jumlah_up" formData={formData} onChange={updateField} width="140px" />
                      <span>up</span>
                    </td>
                  </tr>
                  <tr>
                    <td rowSpan={3} className="f4-fin-left">
                      <div style={{ marginBottom: '4px' }}>HOTPRINT</div>
                      <div style={{ fontWeight: 'normal' }}>
                        <b>Kode :</b>{' '}
                        <DottedInput field="hotprint_kode" formData={formData} onChange={updateField} width="105px" />
                      </div>
                    </td>
                    <td colSpan={2}>
                      <span className="f4-fin-sublabel">Ukuran Klise</span>{' '}
                      <DottedInput field="hotprint_ukuran_klise" formData={formData} onChange={updateField} width="150px" />
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2}>
                      <span className="f4-fin-sublabel">Ketebalan garis</span> :{' '}
                      <DottedInput field="hotprint_ketebalan" formData={formData} onChange={updateField} width="140px" />
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2}>
                      <span className="f4-fin-sublabel">Jumlah klise/druk</span> :{' '}
                      <DottedInput field="hotprint_jumlah_up" formData={formData} onChange={updateField} width="140px" />
                      <span>up</span>
                    </td>
                  </tr>
                  <tr>
                    <td rowSpan={3} className="f4-fin-left">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '115px', marginBottom: '8px' }}>
                        <span>EMBOSS</span>
                        <input
                          type="checkbox"
                          style={{ width: '13px', height: '13px', accentColor: '#000', margin: 0, cursor: 'pointer' }}
                          checked={Boolean(formData.emboss_check)}
                          onChange={(e) => updateField('emboss_check', e.target.checked)}
                        />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '115px' }}>
                        <span>DEBOSS</span>
                        <input
                          type="checkbox"
                          style={{ width: '13px', height: '13px', accentColor: '#000', margin: 0, cursor: 'pointer' }}
                          checked={Boolean(formData.deboss_check)}
                          onChange={(e) => updateField('deboss_check', e.target.checked)}
                        />
                      </div>
                    </td>
                    <td colSpan={2}>
                      <span className="f4-fin-sublabel">Ukuran Klise</span>{' '}
                      <DottedInput field="emboss_ukuran_klise" formData={formData} onChange={updateField} width="150px" />
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2}>
                      <span className="f4-fin-sublabel">Ketebalan garis</span> :{' '}
                      <DottedInput field="emboss_ketebalan" formData={formData} onChange={updateField} width="140px" />
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2}>
                      <span className="f4-fin-sublabel">Jumlah klise/druk</span> :{' '}
                      <DottedInput field="emboss_jumlah_up" formData={formData} onChange={updateField} width="140px" />
                      <span>up</span>
                    </td>
                  </tr>
                  <tr className="f4-section-end">
                    <td className="f4-fin-left">LAMINATING</td>
                    <td colSpan={2}>
                      <Chk field="lam_doff" label="Doff" width="75px" formData={formData} onChange={updateField} />
                      <Chk field="lam_glossy" label="Kilap/glossy" width="90px" formData={formData} onChange={updateField} />
                      <span style={{ fontWeight: 'bold' }}>Batas Laminating Glossy : </span>
                      <DottedInput field="batas_lam_glossy_mm" formData={formData} onChange={updateField} width="45px" />
                      <span> mm dari rit</span>
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>

          {/* Official Footer & Digital Signatures (matching print layout) */}
          <div style={{ marginTop: '12px', fontSize: '11.5px', color: '#000' }}>
            <div style={{ fontWeight: 'bold' }}>Telah diperiksa oleh:</div>
            <div style={{ display: 'flex', gap: '56px', marginTop: '24px', paddingLeft: '10px', flexWrap: 'wrap' }}>
              {[
                {
                  slot: 'DESAINER',
                  label: 'DESAINER',
                  name: currentFormObj.desainer_name,
                  at: currentFormObj.desainer_signed_at,
                },
                {
                  slot: 'REVIEWER',
                  label: 'REVIEWER',
                  name: currentFormObj.reviewer_name,
                  at: currentFormObj.reviewer_signed_at,
                },
              ].map((sig) => (
                <div key={sig.slot} style={{ textAlign: 'center', minWidth: '175px' }}>
                  <div style={{ marginBottom: '4px', fontSize: '11.5px' }}>
                    {sig.name ? (
                      <>
                        ( <b>{sig.name}</b> )
                      </>
                    ) : (
                      '( ____________________ )'
                    )}
                  </div>
                  <div style={{ fontWeight: 'bold', fontSize: '11px' }}>{sig.label}</div>
                  {sig.at && (
                    <div style={{ fontSize: '9.5px', color: '#475569', marginTop: '2px' }}>
                      {sig.at}
                    </div>
                  )}
                  <div style={{ marginTop: '6px' }}>
                    {sig.name ? (
                      <button
                        type="button"
                        disabled={signingSlot === sig.slot}
                        onClick={() => handleSign(sig.slot, 'unsign')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 transition"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Batalkan TTD
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={signingSlot === sig.slot}
                        onClick={() => handleSign(sig.slot, 'sign')}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10.5px] font-bold bg-slate-900 hover:bg-blue-700 text-white transition"
                      >
                        {signingSlot === sig.slot ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <PenTool className="w-3 h-3" />
                        )}
                        TTD ({user?.full_name})
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
