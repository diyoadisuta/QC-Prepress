import React, { useEffect, useMemo, useState } from 'react';
import {
  GitCompare,
  Play,
  Loader2,
  MapPin,
  Layers,
  Columns2,
  SlidersHorizontal,
  Eye,
  Sparkles,
} from 'lucide-react';
import { apiFetch, STAGE_META, STAGES } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const MODES = [
  { id: 'PIXEL_DIFF', label: 'Pixel Diff', icon: Sparkles },
  { id: 'SIDE_BY_SIDE', label: 'Side by Side', icon: Columns2 },
  { id: 'OVERLAY', label: 'Overlay', icon: Layers },
  { id: 'CURTAIN', label: 'Curtain Slider', icon: SlidersHorizontal },
  { id: 'BLINK', label: 'Blink', icon: Eye },
];

export default function ComparatorView({
  jobDetail,
  user,
  onRefreshJob,
  onOpenPinModal,
}) {
  const { showToast } = useToast();
  const job = jobDetail.job;
  const stageFiles = jobDetail.stage_files || {};
  const comparisons = jobDetail.comparisons || [];

  const [stageA, setStageA] = useState('ORIGINAL');
  const [stageB, setStageB] = useState('AW');
  const [mode, setMode] = useState('PIXEL_DIFF');
  const [opacity, setOpacity] = useState(50);
  const [blendMode, setBlendMode] = useState('difference');
  const [curtain, setCurtain] = useState(50);
  const [blinkShowB, setBlinkShowB] = useState(false);
  const [running, setRunning] = useState(false);

  // Blink timer
  useEffect(() => {
    if (mode !== 'BLINK') return;
    const t = setInterval(() => setBlinkShowB((v) => !v), 750);
    return () => clearInterval(t);
  }, [mode]);

  const activeComparison = useMemo(() => {
    return (
      comparisons.find(
        (c) => c.stage_a === stageA && c.stage_b === stageB
      ) || null
    );
  }, [comparisons, stageA, stageB]);

  const fileA = stageFiles[stageA];
  const fileB = stageFiles[stageB];

  const handleRunCompare = async () => {
    if (stageA === stageB) {
      showToast('Pilih dua tahapan yang berbeda untuk dibandingkan.', 'warning');
      return;
    }
    if (!fileA || !fileB) {
      showToast('Kedua tahapan harus memiliki file terlebih dahulu.', 'warning');
      return;
    }
    setRunning(true);
    try {
      await apiFetch(`/api/jobs/${job.id}/compare`, {
        method: 'POST',
        body: JSON.stringify({
          stage_a: stageA,
          stage_b: stageB,
          actor_name: user?.full_name || 'Dina',
          actor_role: user?.role_label || 'QC Prepress',
        }),
      });
      showToast(
        `Perbandingan ${STAGE_META[stageA]?.short} vs ${STAGE_META[stageB]?.short} selesai`,
        'success'
      );
      await onRefreshJob(job.id);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRunning(false);
    }
  };

  const regions = activeComparison?.regions || activeComparison?.diff_regions || [];

  return (
    <div className="space-y-4">
      {/* Control Bar */}
      <div className="glass-panel rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <GitCompare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <select
            value={stageA}
            onChange={(e) => setStageA(e.target.value)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-[var(--text-strong)]"
          >
            {STAGES.map((st) => (
              <option key={st} value={st}>
                {STAGE_META[st].label} {stageFiles[st] ? '✓' : '(Kosong)'}
              </option>
            ))}
          </select>
          <span className="text-xs font-extrabold text-[var(--text-muted)]">VS</span>
          <select
            value={stageB}
            onChange={(e) => setStageB(e.target.value)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-[var(--text-strong)]"
          >
            {STAGES.map((st) => (
              <option key={st} value={st}>
                {STAGE_META[st].label} {stageFiles[st] ? '✓' : '(Kosong)'}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleRunCompare}
            disabled={running}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60 transition shadow-sm"
          >
            {running ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{running ? 'Membandingkan...' : 'Jalankan Pixel Diff'}</span>
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-main)]">
          {MODES.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-strong)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Metrics Strip */}
      {activeComparison && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="glass-panel rounded-2xl p-3.5">
            <div className="text-[11px] text-[var(--text-muted)]">Kesamaan Visual (SSIM)</div>
            <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {Number(activeComparison.similarity_pct ?? 0).toFixed(2)}%
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-3.5">
            <div className="text-[11px] text-[var(--text-muted)]">Area Berbeda</div>
            <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">
              {Number(activeComparison.diff_pct ?? 0).toFixed(2)}%
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-3.5">
            <div className="text-[11px] text-[var(--text-muted)]">Titik Perbedaan</div>
            <div className="text-xl font-extrabold text-[var(--text-strong)] mt-0.5">
              {regions.length} Area
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-3.5">
            <div className="text-[11px] text-[var(--text-muted)]">Status Perbandingan</div>
            <div className="text-sm font-extrabold text-blue-600 dark:text-blue-400 mt-1">
              {activeComparison.status || 'DONE'}
            </div>
          </div>
        </div>
      )}

      {/* Viewer Canvas */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-9 glass-panel rounded-3xl overflow-hidden">
          {/* Sub-controls for Overlay / Curtain */}
          {mode === 'OVERLAY' && (
            <div className="px-4 py-2.5 border-b border-[var(--border-main)] bg-[var(--glass-header)] flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2 font-semibold text-[var(--text-strong)]">
                Opacity {STAGE_META[stageB]?.short}: {opacity}%
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="w-36 accent-blue-600"
                />
              </label>
              <select
                value={blendMode}
                onChange={(e) => setBlendMode(e.target.value)}
                className="px-2.5 py-1 rounded-lg text-xs bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-[var(--text-strong)]"
              >
                <option value="normal">Normal</option>
                <option value="difference">Difference (Sorot Beda)</option>
                <option value="multiply">Multiply</option>
              </select>
            </div>
          )}

          {mode === 'CURTAIN' && (
            <div className="px-4 py-2.5 border-b border-[var(--border-main)] bg-[var(--glass-header)] flex items-center gap-3 text-xs">
              <span className="font-bold text-[var(--text-strong)]">
                Geser Tirai ({curtain}%):
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={curtain}
                onChange={(e) => setCurtain(Number(e.target.value))}
                className="flex-1 max-w-md accent-blue-600"
              />
            </div>
          )}

          <div className="canvas-checker min-h-[480px] p-6 flex items-center justify-center">
            {!fileA || !fileB ? (
              <div className="text-center text-xs text-[var(--text-muted)] max-w-sm">
                Upload file pada tahap <strong>{STAGE_META[stageA]?.label}</strong> dan{' '}
                <strong>{STAGE_META[stageB]?.label}</strong> terlebih dahulu untuk membandingkan.
              </div>
            ) : mode === 'PIXEL_DIFF' ? (
              activeComparison?.diff_image_path ? (
                <img
                  src={activeComparison.diff_image_path}
                  alt="Pixel Diff"
                  className="max-h-[460px] max-w-full rounded-xl shadow-xl bg-white"
                />
              ) : (
                <div className="text-center space-y-2">
                  <p className="text-xs text-[var(--text-muted)]">
                    Belum ada hasil Pixel Diff untuk pasangan tahap ini.
                  </p>
                  <button
                    type="button"
                    onClick={handleRunCompare}
                    className="px-4 py-2 rounded-full text-xs font-bold bg-blue-600 text-white"
                  >
                    Jalankan Pixel Diff Sekarang
                  </button>
                </div>
              )
            ) : mode === 'SIDE_BY_SIDE' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                <div className="space-y-1.5 text-center">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-900 text-white">
                    A: {STAGE_META[stageA]?.label}
                  </span>
                  <img
                    src={fileA.preview_path}
                    alt={stageA}
                    className="max-h-[420px] mx-auto rounded-xl shadow-lg bg-white"
                  />
                </div>
                <div className="space-y-1.5 text-center">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-600 text-white">
                    B: {STAGE_META[stageB]?.label}
                  </span>
                  <img
                    src={fileB.preview_path}
                    alt={stageB}
                    className="max-h-[420px] mx-auto rounded-xl shadow-lg bg-white"
                  />
                </div>
              </div>
            ) : mode === 'OVERLAY' ? (
              <div className="relative inline-block shadow-xl bg-white rounded-xl overflow-hidden">
                <img
                  src={fileA.preview_path}
                  alt={stageA}
                  className="max-h-[460px] max-w-full block"
                />
                <img
                  src={fileB.preview_path}
                  alt={stageB}
                  style={{
                    opacity: opacity / 100,
                    mixBlendMode: blendMode,
                  }}
                  className="absolute inset-0 w-full h-full object-contain"
                />
              </div>
            ) : mode === 'CURTAIN' ? (
              <div className="relative inline-block shadow-xl bg-white rounded-xl overflow-hidden">
                <img
                  src={fileA.preview_path}
                  alt={stageA}
                  className="max-h-[460px] max-w-full block"
                />
                <div
                  style={{ clipPath: `inset(0 ${100 - curtain}% 0 0)` }}
                  className="absolute inset-0"
                >
                  <img
                    src={fileB.preview_path}
                    alt={stageB}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div
                  style={{ left: `${curtain}%` }}
                  className="absolute top-0 bottom-0 w-0.5 bg-blue-600 shadow"
                />
              </div>
            ) : (
              <div className="text-center space-y-2">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-slate-900 text-white">
                  Menampilkan: {blinkShowB ? STAGE_META[stageB]?.label : STAGE_META[stageA]?.label}
                </span>
                <img
                  src={blinkShowB ? fileB.preview_path : fileA.preview_path}
                  alt="Blink"
                  className="max-h-[440px] mx-auto rounded-xl shadow-xl bg-white"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Diff Regions -> Convert to Pin */}
        <div className="xl:col-span-3 glass-panel rounded-3xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border-main)] bg-[var(--glass-header)]">
            <h3 className="text-xs font-extrabold text-[var(--text-strong)]">
              Area Perbedaan Terdeteksi ({regions.length})
            </h3>
          </div>
          <div className="p-3.5 max-h-[460px] overflow-y-auto space-y-2">
            {regions.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] text-center py-6">
                Tidak ada area perbedaan signifikan atau Pixel Diff belum dijalankan.
              </p>
            ) : (
              regions.map((r, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-main)] space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-rose-600 dark:text-rose-400">
                      Diff #{idx + 1}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      ({Math.round(r.x_pct)}%, {Math.round(r.y_pct)}%)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenPinModal({
                        stage: stageB,
                        coords: {
                          x_pct: r.x_pct,
                          y_pct: r.y_pct,
                          w_pct: r.w_pct || 8,
                          h_pct: r.h_pct || 8,
                        },
                        initialTitle: `Perbedaan Visual #${idx + 1} (${STAGE_META[stageA]?.short} vs ${STAGE_META[stageB]?.short})`,
                        initialComment: `Terdeteksi perubahan area pada posisi (${Math.round(
                          r.x_pct
                        )}%, ${Math.round(r.y_pct)}%). Mohon verifikasi.`,
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-rose-500/12 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Jadikan Pin Masalah
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
