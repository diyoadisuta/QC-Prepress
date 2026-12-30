import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  X,
  Compass,
  FilePlus2,
  ScanSearch,
  GitCompare,
  ClipboardCheck,
  ShieldCheck,
  Keyboard,
} from 'lucide-react';

const GUIDE_TABS = [
  { id: 'quickstart', label: '1. Alur Cepat', icon: Compass },
  { id: 'spk', label: '2. Buat Job & SPK', icon: FilePlus2 },
  { id: 'inspector', label: '3. Inspeksi & Separasi', icon: ScanSearch },
  { id: 'comparator', label: '4. Perbandingan', icon: GitCompare },
  { id: 'checklist', label: '5. Checklist F4', icon: ClipboardCheck },
  { id: 'approval', label: '6. Approval & PDF', icon: ShieldCheck },
  { id: 'shortcuts', label: '7. Pintasan', icon: Keyboard },
];

export function GuideModal({ open, onClose }) {
  const [tab, setTab] = useState('quickstart');

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[210] bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full max-w-4xl max-h-[88vh] rounded-3xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-main)] bg-[var(--glass-header)]">
          <div className="flex items-center gap-2.5 font-bold text-base text-[var(--text-strong)]">
            <BookOpen className="w-5 h-5 text-blue-500" />
            <span>Panduan Penggunaan PrepressQC Studio</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[var(--surface-card)] text-[var(--text-secondary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-main)]">
            {GUIDE_TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    active
                      ? 'bg-navy dark:bg-blue-600 text-white shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-strong)] hover:bg-[var(--surface-elevated)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {tab === 'quickstart' && (
            <div className="space-y-3">
              <div className="rounded-2xl p-4 bg-blue-500/10 border border-blue-500/20 text-xs text-[var(--text-secondary)]">
                <strong className="block text-sm text-[var(--text-strong)] mb-1">
                  Selamat datang di Panduan PrepressQC Studio!
                </strong>
                Aplikasi ini membantu Desainer, Operator Prepress, QC, dan Kepala Prepress memeriksa file cetak secara otomatis, membandingkan antar-tahap artwork, mengisi 3 Form Checklist standar F4, hingga melakukan otorisasi siap cetak.
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  ['Langkah 1', 'Buat / Pilih Job Prepress', 'Klik + Job Baru di kanan atas untuk membuat job (bisa tarik otomatis dari Odoo MO atau scan SPK), atau klik Daftar Job di kiri atas untuk memilih job aktif.'],
                  ['Langkah 2', 'Unggah File 4 Tahapan', 'Pada tab Inspeksi File, tarik (Drag & Drop) atau klik Unggah File pada tahap ORIG, AW, 1UP, dan LAYOUT. Mendukung multi-file sekaligus.'],
                  ['Langkah 3', 'Cek Parameter, Separasi & Pin', 'Periksa TrimBox, Bleed, Color Space, DPI, Font, Overprint. Klik Pelat Separasi Warna untuk cek tiap tinta, dan pasang Pin Masalah bila perlu revisi.'],
                  ['Langkah 4', 'Bandingkan Antar-Tahap', 'Buka tab Perbandingan untuk mengecek File Asli vs AW atau One-Up vs Layout dengan 5 mode (Pixel Diff, Side-by-Side, Overlay, Curtain, Blink).'],
                  ['Langkah 5', 'Checklist F4 & Approval', 'Isi & tanda tangani Checklist Awal, OneUp, dan Akhir ukuran kertas F4 (210 × 330 mm), lalu selesaikan Approval 3 Tingkat & unduh Sertifikat PDF.'],
                ].map(([num, title, desc]) => (
                  <div key={num} className="rounded-2xl p-4 bg-[var(--surface-elevated)] border border-[var(--border-main)]">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-blue-500/12 text-blue-600 dark:text-blue-400 mb-2">
                      {num}
                    </span>
                    <div className="font-bold text-xs text-[var(--text-strong)] mb-1">{title}</div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'spk' && (
            <div className="space-y-3 text-xs text-[var(--text-secondary)]">
              <div className="rounded-2xl p-4 bg-[var(--surface-elevated)] border border-[var(--border-main)] space-y-1.5">
                <strong className="text-sm text-[var(--text-strong)] block">
                  A. Tarik SPK Langsung dari Odoo Manufacturing Order
                </strong>
                <ol className="list-decimal ml-5 space-y-1">
                  <li>Klik <strong>+ Job Baru</strong> di pojok kanan atas navbar.</li>
                  <li>Ketik <strong>No. SPK</strong> (mis. 15720), <strong>No. MO</strong> (WH/MO/05761), atau Nama Job/Pelanggan lalu klik <strong>Tarik SPK dari Odoo</strong>, atau klik <strong>Daftar MO Terbaru</strong>.</li>
                  <li>Seluruh kolom spesifikasi Job &amp; 3 Form Checklist otomatis terisi.</li>
                </ol>
              </div>
              <div className="rounded-2xl p-4 bg-[var(--surface-elevated)] border border-[var(--border-main)] space-y-1.5">
                <strong className="text-sm text-[var(--text-strong)] block">
                  B. Scan Kertas SPK via Screenshot (Ctrl+V), Kamera, atau Upload File
                </strong>
                <ol className="list-decimal ml-5 space-y-1">
                  <li>Saat modal <strong>+ Job Baru</strong> terbuka, tekan <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-card)] border border-[var(--border-strong)]">Ctrl</kbd>+<kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-card)] border border-[var(--border-strong)]">V</kbd> untuk langsung menempel screenshot SPK.</li>
                  <li>Atau klik <strong>Kamera SPK</strong> / <strong>Upload Foto / PDF SPK</strong>, lalu klik <strong>Simpan &amp; Buat Job</strong>.</li>
                </ol>
              </div>
            </div>
          )}

          {tab === 'inspector' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-[var(--text-secondary)]">
              <div className="rounded-2xl p-4 bg-[var(--surface-elevated)] border border-[var(--border-main)] space-y-1.5">
                <strong className="text-sm text-[var(--text-strong)] block">1. Upload Drag &amp; Drop + Multi-File</strong>
                <p>Seret 1 atau banyak file PDF/AI/PNG langsung ke kartu tahapan (ORIG, AW, 1UP, LAYOUT) atau ke area kanvas. Gunakan dropdown di toolbar kanvas untuk berpindah antar-file.</p>
              </div>
              <div className="rounded-2xl p-4 bg-[var(--surface-elevated)] border border-[var(--border-main)] space-y-1.5">
                <strong className="text-sm text-[var(--text-strong)] block">2. Navigasi Kanvas (Zoom &amp; Geser)</strong>
                <ul className="list-disc ml-4 space-y-1">
                  <li><strong>Scroll Mouse</strong>: Zoom In/Out (25%–600%) tepat ke posisi kursor.</li>
                  <li><strong>Klik Kiri Tahan + Geser</strong>: Geser preview ke segala arah.</li>
                  <li><strong>Double-Click / Reset</strong>: Kembalikan ke posisi tengah 100%.</li>
                </ul>
              </div>
              <div className="rounded-2xl p-4 bg-[var(--surface-elevated)] border border-[var(--border-main)] space-y-1.5">
                <strong className="text-sm text-[var(--text-strong)] block">3. Preview Pelat Separasi Warna</strong>
                <p>Klik tombol Spot Color (Gold, Merah, Coklat Tua, Pisau, dll.) atau CMYK (Cyan, Magenta, Yellow, Black) di atas kanvas. Ganti antara <strong>Warna Tinta</strong> dan <strong>Film Hitam (CTP)</strong>.</p>
              </div>
              <div className="rounded-2xl p-4 bg-[var(--surface-elevated)] border border-[var(--border-main)] space-y-1.5">
                <strong className="text-sm text-[var(--text-strong)] block">4. Menandai Masalah dengan Pin</strong>
                <p>Klik <strong>+ Tandai Masalah di Kanvas</strong>, klik titik yang bermasalah di artwork, isi detail revisi, lalu simpan. Klik <strong>Tandai Selesai</strong> setelah direvisi.</p>
              </div>
            </div>
          )}

          {tab === 'comparator' && (
            <div className="rounded-2xl p-4 bg-[var(--surface-elevated)] border border-[var(--border-main)] text-xs text-[var(--text-secondary)] space-y-2">
              <strong className="text-sm text-[var(--text-strong)] block">5 Mode Perbandingan Visual Antar-Tahap</strong>
              <ul className="list-disc ml-5 space-y-1.5">
                <li><strong>Pixel Diff Otomatis</strong>: Mendeteksi otomatis deviasi piksel atau slot imposisi N-Up, serta langsung mengubah temuan menjadi Pin Masalah.</li>
                <li><strong>Side-by-Side</strong>: Menampilkan Tahap A dan Tahap B berdampingan.</li>
                <li><strong>Overlay / Onion Skin</strong>: Menumpuk dua gambar dengan pengaturan transparansi &amp; Blend Mode (Normal / Difference / Multiply).</li>
                <li><strong>Curtain Slider</strong>: Geser tirai kiri-kanan untuk menyapu perbandingan secara presisi.</li>
                <li><strong>Blink Comparator</strong>: Mengedipkan dua gambar di posisi yang sama agar pergeseran 0.1 mm langsung terlihat.</li>
              </ul>
            </div>
          )}

          {tab === 'checklist' && (
            <div className="rounded-2xl p-4 bg-[var(--surface-elevated)] border border-[var(--border-main)] text-xs text-[var(--text-secondary)] space-y-2">
              <strong className="text-sm text-[var(--text-strong)] block">3 Form Checklist Resmi Ukuran F4 (210 × 330 mm)</strong>
              <ol className="list-decimal ml-5 space-y-1.5">
                <li>Pilih <strong>Checklist Awal</strong>, <strong>Checklist OneUp</strong>, atau <strong>Checklist Akhir</strong> di tab Checklist.</li>
                <li>Baris <strong>Nama File</strong> otomatis mengikuti Nama Artwork Job, sedangkan parameter teknis &amp; preview gambar terisi otomatis dari file tahapan.</li>
                <li>Perubahan tersimpan otomatis; klik <strong>Tanda Tangan</strong> pada kotak DESAINER / REVIEWER untuk tanda tangan digital.</li>
                <li>Klik <strong>Cetak / Print F4</strong> untuk mencetak langsung pada kertas F4 (210 × 330 mm).</li>
              </ol>
            </div>
          )}

          {tab === 'approval' && (
            <div className="rounded-2xl p-4 bg-[var(--surface-elevated)] border border-[var(--border-main)] text-xs text-[var(--text-secondary)] space-y-2">
              <strong className="text-sm text-[var(--text-strong)] block">Otorisasi 3 Tingkat &amp; Sertifikat QC PDF</strong>
              <p>Pada tab <strong>Approval</strong>, lakukan persetujuan berurutan: <strong>Operator Prepress → QC Prepress Inspector → Kepala / Supervisor Prepress</strong>. Setelah selesai, unduh Sertifikat QC PDF resmi dan pantau seluruh jejak aktivitas di tab <strong>Riwayat</strong>.</p>
            </div>
          )}

          {tab === 'shortcuts' && (
            <div className="rounded-2xl overflow-hidden border border-[var(--border-main)] bg-[var(--surface-elevated)]">
              <table className="w-full text-xs">
                <thead className="bg-[var(--surface-card)] text-[var(--text-strong)]">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-semibold">Pintasan / Aksi</th>
                    <th className="text-left px-4 py-2.5 font-semibold">Fungsi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-main)] text-[var(--text-secondary)]">
                  {[
                    ['Scroll Mouse (di Kanvas)', 'Zoom In / Zoom Out (25% – 600%) tepat ke arah kursor'],
                    ['Klik Kiri Tahan + Geser', 'Geser posisi preview artwork (Pan)'],
                    ['Klik Tengah + Geser', 'Geser kanvas saat Mode Pin aktif'],
                    ['Double-Click (di Kanvas)', 'Reset zoom & posisi ke tengah (100%)'],
                    ['Ctrl + V (di Modal Job Baru)', 'Paste gambar screenshot SPK langsung dari clipboard'],
                    ['Esc', 'Menutup modal atau Hidden Sidebar Daftar Job yang sedang terbuka'],
                  ].map(([k, v]) => (
                    <tr key={k}>
                      <td className="px-4 py-2.5 font-semibold text-[var(--text-strong)]">{k}</td>
                      <td className="px-4 py-2.5">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-[var(--border-main)] bg-[var(--glass-header)] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full text-xs font-semibold bg-navy dark:bg-blue-600 text-white hover:opacity-90 transition"
          >
            Mengerti &amp; Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
