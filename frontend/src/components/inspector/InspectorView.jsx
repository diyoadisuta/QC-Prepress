import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload,
  Trash2,
  MapPin,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  CheckCircle2,
  Layers,
  Loader2,
  FileWarning,
  Palette,
  Sparkles,
  Check,
  X,
  Plus,
  ExternalLink,
} from 'lucide-react';
import { apiFetch, STAGE_META, STAGES } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../StatusBadge';

const PROCESS_PLATES = [
  { name: 'Cyan', color: '#06b6d4' },
  { name: 'Magenta', color: '#ec4899' },
  { name: 'Yellow', color: '#eab308' },
  { name: 'Black', color: '#0f172a' },
];

export default function InspectorView({
  jobDetail,
  user,
  activeStage,
  onStageChange,
  onRefreshJob,
  onOpenPinModal,
  onRequestConfirm,
}) {
  const { showToast } = useToast();
  const job = jobDetail.job;
  const stageFilesMap = jobDetail.stage_files || {};
  const stageAllFilesMap = jobDetail.stage_all_files || {};
  const allAnnotations = jobDetail.annotations || [];

  // Map of selected file id per stage (so each stage remembers its picked sub-file)
  const [selectedByStage, setSelectedByStage] = useState({});

  const getStageList = (st) => {
    const arr = stageAllFilesMap[st];
    if (Array.isArray(arr) && arr.length > 0) return arr;
    return stageFilesMap[st] ? [stageFilesMap[st]] : [];
  };

  const getActiveFileForStage = (st) => {
    const list = getStageList(st);
    if (!list.length) return null;
    const pickedId = selectedByStage[st];
    return list.find((f) => f.id === pickedId) || list[0];
  };

  const stageFileList = useMemo(
    () => getStageList(activeStage),
    [stageAllFilesMap, stageFilesMap, activeStage]
  );

  const activeFile = useMemo(
    () => getActiveFileForStage(activeStage),
    [stageAllFilesMap, stageFilesMap, activeStage, selectedByStage]
  );

  // Reset separation & view when switching job or stage
  useEffect(() => {
    setActivePlate(null);
    setSepData(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setPinMode(false);
    setFocusedPinId(null);
  }, [job.id, activeStage]);

  // Upload & Drag-Drop state
  const [uploadingStage, setUploadingStage] = useState(null);
  const [dragStage, setDragStage] = useState(null);
  const fileInputsRef = useRef({});

  // Canvas interaction state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [draggingCanvas, setDraggingCanvas] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const [showTrimGuide, setShowTrimGuide] = useState(true);
  const [pinMode, setPinMode] = useState(false);
  const [focusedPinId, setFocusedPinId] = useState(null);
  const artworkRef = useRef(null);

  // Separation preview state
  const [activePlate, setActivePlate] = useState(null);
  const [sepMode, setSepMode] = useState('ink'); // 'ink' | 'black'
  const [sepLoading, setSepLoading] = useState(false);
  const [sepData, setSepData] = useState(null);

  useEffect(() => {
    setActivePlate(null);
    setSepData(null);
  }, [activeFile?.id]);

  const stagePins = useMemo(
    () => allAnnotations.filter((a) => a.stage === activeStage),
    [allAnnotations, activeStage]
  );

  const inspection = activeFile?.inspection || {};
  const spotColors = useMemo(() => {
    return (inspection.spot_colors || []).filter(Boolean);
  }, [inspection]);

  const handleUploadFiles = async (stage, fileList) => {
    const filesArr = Array.from(fileList || []).filter(Boolean);
    if (!filesArr.length) return;
    setUploadingStage(stage);
    try {
      const fd = new FormData();
      fd.append('stage', stage);
      fd.append('uploaded_by', user?.full_name || 'Naufal');
      fd.append('uploaded_role', user?.role_label || 'Operator Prepress');
      filesArr.forEach((f) => fd.append('files', f));
      const res = await apiFetch(`/api/jobs/${job.id}/upload`, {
        method: 'POST',
        body: fd,
      });
      showToast(
        `${res.uploaded_count || filesArr.length} file berhasil diunggah ke tahap ${STAGE_META[stage]?.label || stage}`,
        'success'
      );
      if (res.id) {
        setSelectedByStage((prev) => ({ ...prev, [stage]: res.id }));
      }
      onStageChange(stage);
      await onRefreshJob(job.id);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingStage(null);
    }
  };

  const handleDeleteFile = (targetFile, stage) => {
    if (!targetFile) return;
    onRequestConfirm({
      title: 'Hapus File Tahapan?',
      message: `File "${targetFile.filename}" (v${targetFile.version}) akan dihapus permanen dari tahap ${STAGE_META[stage]?.label || stage}.`,
      confirmLabel: 'Hapus File',
      danger: true,
      onConfirm: async () => {
        try {
          await apiFetch(`/api/jobs/${job.id}/files/${targetFile.id}`, {
            method: 'DELETE',
          });
          showToast('File berhasil dihapus', 'info');
          await onRefreshJob(job.id);
        } catch (err) {
          showToast(err.message, 'error');
        }
      },
    });
  };

  const loadSeparation = async (plateName, modeOverride = null) => {
    if (!activeFile) return;
    if (!plateName) {
      setActivePlate(null);
      setSepData(null);
      return;
    }
    const modeToUse = modeOverride || sepMode;
    setActivePlate(plateName);
    setSepLoading(true);
    try {
      const data = await apiFetch(
        `/api/jobs/${job.id}/files/${activeFile.id}/separation?plate=${encodeURIComponent(
          plateName
        )}&mode=${encodeURIComponent(modeToUse)}&dpi=360`
      );
      setSepData(data);
    } catch (err) {
      showToast(err.message, 'error');
      setActivePlate(null);
      setSepData(null);
    } finally {
      setSepLoading(false);
    }
  };

  const handleToggleSepMode = (newMode) => {
    setSepMode(newMode);
    if (activePlate) {
      loadSeparation(activePlate, newMode);
    }
  };

  // Zoom & Pan handlers
  const clampZoom = (z) => Math.max(0.25, Math.min(6, Number(z.toFixed(2))));

  const handleWheel = (e) => {
    if (!activeFile) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setZoom((z) => clampZoom(z * factor));
  };

  const handleCanvasMouseDown = (e) => {
    if (pinMode || !activeFile || e.button !== 0) return;
    setDraggingCanvas(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handleCanvasMouseMove = (e) => {
    if (!draggingCanvas) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  };

  const handleCanvasMouseUp = () => {
    setDraggingCanvas(false);
  };

  const handleArtworkClick = (e) => {
    if (!pinMode || !artworkRef.current) return;
    const rect = artworkRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setPinMode(false);
    onOpenPinModal({
      stage: activeStage,
      coords: {
        x_pct: Math.max(1, Math.min(99, xPct)),
        y_pct: Math.max(1, Math.min(99, yPct)),
        w_pct: 6,
        h_pct: 6,
      },
    });
  };

  const handleToggleResolvePin = async (pin) => {
    const nextStatus = pin.status === 'RESOLVED' ? 'OPEN' : 'RESOLVED';
    try {
      await apiFetch(`/api/jobs/${job.id}/annotations/${pin.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: nextStatus,
          resolved_note:
            nextStatus === 'RESOLVED' ? 'Diperbaiki & diverifikasi' : '',
          actor_name: user?.full_name || 'Dina',
          actor_role: user?.role_label || 'QC Prepress',
        }),
      });
      showToast(
        nextStatus === 'RESOLVED'
          ? `Pin #${pin.pin_number} ditandai selesai`
          : `Pin #${pin.pin_number} dibuka kembali`,
        'success'
      );
      await onRefreshJob(job.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeletePin = (pin) => {
    onRequestConfirm({
      title: `Hapus Pin #${pin.pin_number}?`,
      message: `Pin "${pin.title}" akan dihapus dari tahap ${STAGE_META[activeStage]?.label}.`,
      confirmLabel: 'Hapus Pin',
      danger: true,
      onConfirm: async () => {
        try {
          await apiFetch(`/api/jobs/${job.id}/annotations/${pin.id}`, {
            method: 'DELETE',
          });
          showToast(`Pin #${pin.pin_number} dihapus`, 'info');
          if (focusedPinId === pin.id) setFocusedPinId(null);
          await onRefreshJob(job.id);
        } catch (err) {
          showToast(err.message, 'error');
        }
      },
    });
  };

  const displayImageUrl =
    activePlate && sepData?.image_url
      ? `${sepData.image_url}?t=${encodeURIComponent(activePlate)}_${sepMode}`
      : activeFile?.preview_path || '';

  return (
    <div className="space-y-4">
      {/* 4 Stage Cards with Full Specs, Multi-File Selector, Upload & Delete */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {STAGES.map((st) => {
          const meta = STAGE_META[st];
          const list = getStageList(st);
          const f = getActiveFileForStage(st);
          const insp = f?.inspection || {};
          const pinCount = allAnnotations.filter((a) => a.stage === st).length;
          const isActive = activeStage === st;
          const isDragOver = dragStage === st;
          const isUploading = uploadingStage === st;

          const tw = insp.trim_box_mm?.width ?? '-';
          const th = insp.trim_box_mm?.height ?? '-';
          const bl = insp.detected_bleed_mm ?? 0;
          const cs = (insp.color_spaces || []).join(', ') || '-';
          const spotCount = insp.spot_color_count ?? (insp.spot_colors || []).length ?? 0;

          return (
            <div
              key={st}
              onClick={() => onStageChange(st)}
              onDragOver={(e) => {
                e.preventDefault();
                setDragStage(st);
              }}
              onDragLeave={() => setDragStage(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragStage(null);
                if (e.dataTransfer?.files?.length) {
                  handleUploadFiles(st, e.dataTransfer.files);
                }
              }}
              className={`rounded-2xl p-3.5 cursor-pointer border transition-all flex flex-col justify-between gap-2.5 ${
                isDragOver
                  ? 'border-blue-500 ring-2 ring-blue-500/30 bg-blue-50/90 dark:bg-blue-950/50 scale-[1.01]'
                  : isActive
                  ? 'glass-panel border-blue-500/60 ring-2 ring-blue-500/20 shadow-md'
                  : 'glass-panel border-[var(--border-main)] hover:border-blue-400/50'
              }`}
            >
              <input
                ref={(el) => (fileInputsRef.current[st] = el)}
                type="file"
                multiple
                accept=".pdf,.ai,.psd,.cdr,.png,.jpg,.jpeg,.tif,.tiff"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    handleUploadFiles(st, e.target.files);
                    e.target.value = '';
                  }
                }}
              />

              {/* Card Header */}
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs font-extrabold tracking-tight ${
                          isActive
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-[var(--text-strong)]'
                        }`}
                      >
                        {meta.short}
                      </span>
                      <span className="text-xs font-semibold text-[var(--text-secondary)] truncate">
                        {meta.label}
                      </span>
                    </div>
                  </div>
                  {f ? (
                    <StatusBadge status={f.auto_status} />
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200/70 dark:bg-slate-800 text-slate-500">
                      Kosong
                    </span>
                  )}
                </div>

                {/* File Name / Multi-File Picker */}
                {list.length > 1 ? (
                  <select
                    value={f?.id || ''}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      setSelectedByStage((prev) => ({
                        ...prev,
                        [st]: Number(e.target.value),
                      }));
                      onStageChange(st);
                    }}
                    className="w-full px-2 py-1 rounded-lg text-[11px] font-semibold bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-[var(--text-strong)] truncate"
                  >
                    {list.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.filename} (v{sub.version})
                      </option>
                    ))}
                  </select>
                ) : (
                  <p
                    className="text-[11.5px] font-semibold text-[var(--text-strong)] truncate"
                    title={f ? f.filename : ''}
                  >
                    {f ? (
                      <>
                        {f.filename}{' '}
                        <span className="text-[10.5px] font-normal text-[var(--text-muted)]">
                          (v{f.version})
                        </span>
                      </>
                    ) : (
                      <span className="font-normal text-[var(--text-muted)]">
                        Drag & drop PDF/AI di sini
                      </span>
                    )}
                  </p>
                )}

                {/* Technical Mini-Summary (like original UI) */}
                {f && (
                  <div className="pt-1.5 space-y-1 text-[11px] border-t border-[var(--border-main)]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">Ukuran Trim</span>
                      <strong className="text-[var(--text-strong)]">
                        {tw} × {th} mm
                      </strong>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">Area Bleed</span>
                      <strong className="text-[var(--text-strong)]">{bl} mm</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">Mode Warna</span>
                      <strong
                        className={`truncate text-right ${
                          insp.has_rgb
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {cs} ({spotCount} Spot)
                      </strong>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">DPI & Temuan</span>
                      <strong className="text-[var(--text-strong)]">
                        {insp.min_dpi ?? 'Vector'} DPI •{' '}
                        <span
                          className={
                            pinCount > 0
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }
                        >
                          {pinCount} Pin
                        </span>
                      </strong>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons (Upload + Delete) */}
              <div className="flex items-center gap-1.5 pt-2 border-t border-[var(--border-main)]">
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputsRef.current[st]?.click();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-strong)] hover:border-blue-500 hover:text-blue-600 transition"
                >
                  {isUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isUploading
                      ? 'Mengunggah...'
                      : f
                      ? `Upload Revisi${list.length > 1 ? ` (${list.length})` : ''}`
                      : 'Upload File'}
                  </span>
                </button>

                {f && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFile(f, st);
                    }}
                    title="Hapus file ini"
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Split: Canvas (Left) + Pins & Auto Params (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Canvas Area */}
        <div className="xl:col-span-8 glass-panel rounded-3xl overflow-hidden flex flex-col">
          {/* Canvas Toolbar */}
          <div className="px-4 py-3 border-b border-[var(--border-main)] bg-[var(--glass-header)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="text-xs font-extrabold text-[var(--text-strong)]">
                Kanvas Inspeksi: {STAGE_META[activeStage]?.short}
              </span>

              {stageFileList.length > 1 ? (
                <select
                  value={activeFile?.id || ''}
                  onChange={(e) =>
                    setSelectedByStage((prev) => ({
                      ...prev,
                      [activeStage]: Number(e.target.value),
                    }))
                  }
                  className="max-w-[240px] px-2.5 py-1 rounded-xl text-xs font-semibold bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-[var(--text-strong)] truncate"
                >
                  {stageFileList.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.filename} (v{f.version})
                    </option>
                  ))}
                </select>
              ) : activeFile ? (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-500/12 text-blue-700 dark:text-blue-300 max-w-[240px] truncate">
                  {activeFile.filename} (v{activeFile.version})
                </span>
              ) : null}

              {activeFile && (
                <>
                  {activeFile.original_url && (
                    <a
                      href={activeFile.original_url}
                      target="_blank"
                      rel="noreferrer"
                      title="Buka file asli di tab baru"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-main)] hover:border-blue-500 hover:text-blue-600 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>File Asli</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => setPinMode((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                      pinMode
                        ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-500/30'
                        : 'border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-main)] hover:border-rose-500 hover:text-rose-500'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{pinMode ? 'Klik Area Artwork...' : '+ Tandai Masalah'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteFile(activeFile, activeStage)}
                    title="Hapus file ini"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>

            {activeFile && (
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer select-none mr-1">
                  <input
                    type="checkbox"
                    checked={showTrimGuide}
                    onChange={(e) => setShowTrimGuide(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span>Trim/Bleed</span>
                </label>

                <div className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-0.5">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => clampZoom(z - 0.25))}
                    className="p-1 rounded-full hover:bg-slate-200/60 dark:hover:bg-slate-700/60 text-[var(--text-main)]"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                    }}
                    className="px-2 text-[11px] font-bold text-[var(--text-strong)] tabular-nums"
                    title="Reset 100%"
                  >
                    {Math.round(zoom * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => clampZoom(z + 0.25))}
                    className="p-1 rounded-full hover:bg-slate-200/60 dark:hover:bg-slate-700/60 text-[var(--text-main)]"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                    }}
                    className="p-1 rounded-full hover:bg-slate-200/60 dark:hover:bg-slate-700/60 text-[var(--text-muted)]"
                    title="Reset posisi"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Separation Plate Bar */}
          {activeFile && (
            <div className="px-4 py-2.5 border-b border-[var(--border-main)] bg-[var(--surface-card)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-muted)] mr-1">
                  <Palette className="w-3.5 h-3.5 text-indigo-500" />
                  Pelat Separasi:
                </span>
                <button
                  type="button"
                  onClick={() => loadSeparation(null)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                    !activePlate
                      ? 'bg-slate-900 text-white dark:bg-blue-600'
                      : 'bg-[var(--surface-elevated)] border border-[var(--border-main)] text-[var(--text-secondary)] hover:border-blue-400'
                  }`}
                >
                  Semua Warna
                </button>

                {spotColors.map((spot) => {
                  const active = activePlate === spot;
                  return (
                    <button
                      key={spot}
                      type="button"
                      onClick={() => loadSeparation(spot)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                        active
                          ? 'bg-amber-500 text-white shadow-sm'
                          : 'bg-amber-500/12 border border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      <span>{spot}</span>
                    </button>
                  );
                })}

                <span className="mx-1 text-[var(--border-strong)]">|</span>

                {PROCESS_PLATES.map((p) => {
                  const active = activePlate === p.name;
                  return (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => loadSeparation(p.name)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                        active
                          ? 'bg-slate-900 text-white dark:bg-blue-600'
                          : 'bg-[var(--surface-elevated)] border border-[var(--border-main)] text-[var(--text-secondary)] hover:border-blue-400'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: p.color }}
                      />
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>

              {activePlate && (
                <div className="flex items-center gap-1.5">
                  {sepData?.coverage_pct !== undefined && (
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-500/12 text-blue-700 dark:text-blue-300">
                      Area Tinta: {Number(sepData.coverage_pct).toFixed(2)}%
                    </span>
                  )}
                  <div className="inline-flex rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => handleToggleSepMode('ink')}
                      className={`px-2.5 py-0.5 rounded-full transition ${
                        sepMode === 'ink'
                          ? 'bg-slate-900 text-white dark:bg-blue-600'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      Warna Tinta
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSepMode('black')}
                      className={`px-2.5 py-0.5 rounded-full transition ${
                        sepMode === 'black'
                          ? 'bg-slate-900 text-white dark:bg-blue-600'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      Film Hitam (CTP)
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Interactive Viewport */}
          <div
            onWheel={handleWheel}
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onMouseLeave={handleCanvasMouseUp}
            onDoubleClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragStage(activeStage);
            }}
            onDragLeave={() => setDragStage(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragStage(null);
              if (e.dataTransfer?.files?.length) {
                handleUploadFiles(activeStage, e.dataTransfer.files);
              }
            }}
            className={`canvas-checker relative h-[540px] w-full overflow-hidden flex items-center justify-center select-none ${
              pinMode
                ? 'cursor-crosshair'
                : draggingCanvas
                ? 'cursor-grabbing'
                : activeFile
                ? 'cursor-grab'
                : 'cursor-default'
            }`}
          >
            {/* Loading Overlay */}
            {(sepLoading || uploadingStage === activeStage) && (
              <div className="absolute inset-0 z-30 bg-slate-950/35 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 text-white">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-900/80">
                  {uploadingStage === activeStage
                    ? 'Mengunggah & memindai parameter PDF...'
                    : `Merender pelat separasi "${activePlate}"...`}
                </span>
              </div>
            )}

            {!activeFile ? (
              <div className="text-center p-8 max-w-sm space-y-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-500/12 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Upload className="w-7 h-7" />
                </div>
                <h4 className="text-sm font-bold text-[var(--text-strong)]">
                  Belum ada file di tahap {STAGE_META[activeStage]?.label}
                </h4>
                <p className="text-xs text-[var(--text-muted)]">
                  Tarik & lepas file PDF/AI ke sini atau klik tombol di bawah untuk mulai inspeksi otomatis.
                </p>
                <button
                  type="button"
                  onClick={() => fileInputsRef.current[activeStage]?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Pilih File PDF / Artwork
                </button>
              </div>
            ) : (
              <div
                ref={artworkRef}
                onClick={handleArtworkClick}
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
                className="relative inline-block transition-transform duration-75 shadow-2xl bg-white"
              >
                <img
                  src={displayImageUrl}
                  alt={activeFile.filename}
                  draggable={false}
                  className="max-h-[480px] max-w-full block pointer-events-none"
                />

                {/* Trim / Bleed Guide Overlay */}
                {showTrimGuide && (
                  <div className="absolute inset-[1.5%] border border-dashed border-cyan-500/75 pointer-events-none" />
                )}

                {/* Pin Overlays */}
                {stagePins.map((pin) => {
                  const isFocused = focusedPinId === pin.id;
                  const isResolved = pin.status === 'RESOLVED';
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFocusedPinId(pin.id);
                      }}
                      style={{
                        left: `${pin.x_pct}%`,
                        top: `${pin.y_pct}%`,
                      }}
                      title={`#${pin.pin_number} ${pin.title}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-[11px] font-extrabold text-white flex items-center justify-center shadow-lg border-2 border-white transition-transform ${
                        isResolved
                          ? 'bg-emerald-500'
                          : pin.severity === 'CRITICAL'
                          ? 'bg-rose-600'
                          : 'bg-amber-500'
                      } ${isFocused ? 'scale-125 ring-4 ring-blue-500/50 z-20' : 'z-10 hover:scale-110'}`}
                    >
                      {pin.pin_number}
                    </button>
                  );
                })}
              </div>
            )}

            {activeFile && (
              <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full text-[10.5px] font-medium bg-slate-900/70 text-white/90 pointer-events-none">
                Scroll untuk Zoom • Drag untuk Geser • Double-click untuk Reset
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Pins + Auto Parameters */}
        <div className="xl:col-span-4 space-y-4">
          {/* Pin Masalah Card */}
          <div className="glass-panel rounded-3xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-main)] bg-[var(--glass-header)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-500" />
                <h3 className="text-xs font-extrabold text-[var(--text-strong)]">
                  Pin Masalah • {STAGE_META[activeStage]?.short} ({stagePins.length})
                </h3>
              </div>
              {activeFile && (
                <button
                  type="button"
                  onClick={() => setPinMode(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/12 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition"
                >
                  <Plus className="w-3 h-3" />
                  Tambah Pin
                </button>
              )}
            </div>

            <div className="p-3.5 max-h-[260px] overflow-y-auto space-y-2">
              {stagePins.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] text-center py-4">
                  Belum ada Pin Masalah pada tahap {STAGE_META[activeStage]?.short}. Klik "+ Tandai Masalah" lalu klik area pada kanvas.
                </p>
              ) : (
                stagePins.map((pin) => {
                  const isFocused = focusedPinId === pin.id;
                  const isResolved = pin.status === 'RESOLVED';
                  return (
                    <div
                      key={pin.id}
                      onClick={() => setFocusedPinId(pin.id)}
                      className={`p-3 rounded-2xl border cursor-pointer transition ${
                        isFocused
                          ? 'border-blue-500 bg-blue-500/8'
                          : 'border-[var(--border-main)] bg-[var(--surface-elevated)] hover:border-blue-400/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-full text-[10px] font-extrabold text-white flex items-center justify-center shrink-0 ${
                              isResolved
                                ? 'bg-emerald-500'
                                : pin.severity === 'CRITICAL'
                                ? 'bg-rose-600'
                                : 'bg-amber-500'
                            }`}
                          >
                            {pin.pin_number}
                          </span>
                          <span
                            className={`text-xs font-bold truncate ${
                              isResolved
                                ? 'line-through text-[var(--text-muted)]'
                                : 'text-[var(--text-strong)]'
                            }`}
                          >
                            {pin.title}
                          </span>
                        </div>
                        <StatusBadge status={isResolved ? 'PASS' : pin.severity} />
                      </div>
                      {pin.comment && (
                        <p className="text-[11px] text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                          {pin.comment}
                        </p>
                      )}
                      <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-[var(--border-main)]">
                        <span className="text-[10.5px] text-[var(--text-muted)]">
                          {pin.category} • {pin.created_by}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleResolvePin(pin);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white transition"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            {isResolved ? 'Buka' : 'Selesai'}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePin(pin);
                            }}
                            className="p-1 rounded-full text-rose-500 hover:bg-rose-500/15 transition"
                            title="Hapus pin"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Parameter Otomatis (PDF) */}
          <div className="glass-panel rounded-3xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-main)] bg-[var(--glass-header)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-500" />
                <h3 className="text-xs font-extrabold text-[var(--text-strong)]">
                  Parameter Otomatis ({activeFile?.file_format || 'PDF'})
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                AUTO-READ
              </span>
            </div>

            {!activeFile ? (
              <div className="p-5 text-center text-xs text-[var(--text-muted)] flex flex-col items-center gap-2">
                <FileWarning className="w-6 h-6 opacity-50" />
                Upload file PDF pada tahap ini untuk membaca ukuran, bleed, warna, DPI, dan font secara otomatis.
              </div>
            ) : (
              <div className="p-3.5 space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-main)]">
                    <div className="text-[10.5px] text-[var(--text-muted)]">
                      TrimBox (Bersih)
                    </div>
                    <div className="font-bold text-[var(--text-strong)] mt-0.5">
                      {inspection.trim_box_mm?.width ?? '-'} × {inspection.trim_box_mm?.height ?? '-'} mm
                    </div>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-main)]">
                    <div className="text-[10.5px] text-[var(--text-muted)]">
                      MediaBox (Kertas)
                    </div>
                    <div className="font-bold text-[var(--text-strong)] mt-0.5">
                      {inspection.media_box_mm?.width ?? '-'} × {inspection.media_box_mm?.height ?? '-'} mm
                    </div>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-main)]">
                    <div className="text-[10.5px] text-[var(--text-muted)]">
                      Area Bleed
                    </div>
                    <div
                      className={`font-bold mt-0.5 ${
                        (inspection.detected_bleed_mm ?? 0) >= (job.required_bleed_mm ?? 3)
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {inspection.detected_bleed_mm ?? 0} mm
                    </div>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-main)]">
                    <div className="text-[10.5px] text-[var(--text-muted)]">
                      Ruang Warna
                    </div>
                    <div
                      className={`font-bold mt-0.5 ${
                        inspection.has_rgb
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {(inspection.color_spaces || []).join(', ') || '-'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-main)]">
                    <div className="text-[10.5px] text-[var(--text-muted)]">
                      Resolusi (DPI)
                    </div>
                    <div
                      className={`font-bold mt-0.5 ${
                        !inspection.min_dpi
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : inspection.min_dpi < (job.min_dpi || 300)
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {inspection.min_dpi
                        ? `Min ${inspection.min_dpi} / Avg ${inspection.avg_dpi}`
                        : '100% Vector'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-main)]">
                    <div className="text-[10.5px] text-[var(--text-muted)]">
                      Overprint & Hal
                    </div>
                    <div className="font-bold text-[var(--text-strong)] mt-0.5">
                      {inspection.has_overprint ? 'OP: Aktif' : 'OP: Standar'} ({inspection.page_count || 1} Hal)
                    </div>
                  </div>
                </div>

                {/* Clickable Spot Colors in Sidebar */}
                <div className="p-3 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-main)] space-y-2">
                  <div className="text-[10.5px] font-semibold text-[var(--text-muted)] flex items-center justify-between">
                    <span>Spot Color / Pantone / Pisau ({spotColors.length})</span>
                    <span className="text-blue-600 dark:text-blue-400 inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Klik preview
                    </span>
                  </div>
                  {spotColors.length === 0 ? (
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Tidak ada spot color (hanya CMYK proses).
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {spotColors.map((spot) => (
                        <button
                          key={spot}
                          type="button"
                          onClick={() => loadSeparation(spot)}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition ${
                            activePlate === spot
                              ? 'bg-amber-500 text-white'
                              : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-amber-500/20'
                          }`}
                        >
                          {spot}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Font Status */}
                <div className="p-3 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-main)]">
                  <div className="text-[10.5px] text-[var(--text-muted)]">
                    Status Tipografi & Font
                  </div>
                  <div
                    className={`font-bold mt-0.5 ${
                      inspection.all_fonts_safe
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {inspection.font_count === 0
                      ? '100% Outlined / Kurva (0 Font Aktif)'
                      : `${inspection.font_count} Font (${
                          inspection.all_fonts_safe ? '100% Embedded' : 'Ada Unembedded!'
                        })${
                          inspection.min_font_size_pt
                            ? ` • Min: ${inspection.min_font_size_pt} pt`
                            : ''
                        }`}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
