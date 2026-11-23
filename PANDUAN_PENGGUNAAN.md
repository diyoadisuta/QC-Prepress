# Panduan Penggunaan PrepressQC Studio

Panduan praktis bagi **Desainer, Operator Prepress, QC Prepress, dan Kepala Prepress** untuk menggunakan seluruh fitur aplikasi **PrepressQC Studio**.

> **Tips**: Panduan ini juga tersedia langsung di dalam aplikasi web dengan mengklik tombol **Panduan** di bagian kanan atas navbar (atau di halaman Login).

---

## 1. Alur Kerja Cepat (5 Langkah Utama)

1. **Buat / Pilih Job Prepress**:
   - Klik **`+ Job Baru`** di pojok kanan atas untuk membuat job baru (data dapat ditarik otomatis dari SPK Manufacturing Order atau hasil scan gambar/PDF SPK).
   - Untuk berpindah ke job lain yang sudah ada, klik tombol **`Daftar Job`** di pojok kiri atas navbar untuk membuka *slide-over drawer* daftar job.
2. **Unggah File 4 Tahapan**:
   - Di tab **`Inspeksi File`**, unggah file sesuai tahapan: **File Asli (`ORIG`)**, **Artwork (`AW`)**, **One-Up (`1UP`)**, dan **Layout (`LAYOUT`)**.
   - Anda dapat mengunggah **lebih dari 1 file sekaligus** pada satu tahapan (misalnya 3 item file pada tahap `One-Up`).
3. **Periksa Parameter Otomatis, Pelat Separasi & Tandai Pin Masalah**:
   - Sistem secara otomatis membaca ukuran **TrimBox**, **MediaBox**, **Area Bleed**, **Color Space (CMYK / Spot Color)**, **Resolusi Gambar (DPI Efektif)**, **Status Font**, dan **Overprint**.
   - Klik tombol warna pada baris **`Klik Pelat Separasi`** untuk memeriksa masing-masing pelat tinta (*Spot Color / Pantone / Garis Pisau* maupun *Cyan, Magenta, Yellow, Black*).
   - Jika ditemukan bagian artwork yang perlu direvisi, klik **`+ Tandai Masalah di Kanvas`** lalu klik titik yang bermasalah untuk menaruh **Pin Masalah**.
4. **Bandingkan Antar-Tahap File**:
   - Buka tab **`Perbandingan Visual`** untuk membandingkan dua tahap file (mis. *File Asli vs AW* atau *One-Up vs Layout*) menggunakan 5 mode: **Pixel Diff Otomatis**, **Side-by-Side**, **Overlay / Onion Skin**, **Curtain Slider**, atau **Blink Comparator**.
5. **Isi & Tanda Tangani 3 Form Checklist F4 serta Approval**:
   - Buka tab **`Checklist`** untuk memeriksa, menandatangani (**Desainer & Reviewer**), dan mencetak **Checklist Awal**, **Checklist OneUp**, serta **Checklist Akhir** dalam format kertas standar **F4 (`210 × 330 mm`)**.
   - Buka tab **`Approval`** untuk melakukan otorisasi 3 tingkat (**Operator $\rightarrow$ QC $\rightarrow$ Kepala Prepress**) dan mengunduh **Laporan Sertifikat QC PDF**.

---

## 2. Membuat Job Baru & Auto-Fill dari SPK

Saat Anda menekan tombol **`+ Job Baru`** di kanan atas navbar:

### A. Menarik Data SPK dari Manufacturing Order (Odoo)
1. Pada kotak pencarian SPK di bagian atas modal:
   - Ketik **Nomor SPK** (contoh: `15720`), **Nomor MO** (contoh: `WH/MO/05761`), atau **Nama Job / Pelanggan**, lalu klik **`Tarik SPK dari Odoo`**; *atau*
   - Klik tombol **`Daftar MO Odoo Terbaru`** untuk memilih langsung dari daftar SPK terbaru dengan 1 klik (`Pilih SPK`).
2. Seluruh kolom spesifikasi Job (*Nomor Job, Nama Produk/Artwork, Nama Customer, Kode Item, Ukuran Trim, Ukuran Layout, Jumlah Up, Spesifikasi Warna, Mesin & Catatan*) beserta **Checklist Awal, OneUp, dan Akhir** akan terisi otomatis.

### B. Scan Kertas SPK via Screenshot (`Ctrl+V`), Kamera, atau Upload File
1. **Paste Screenshot (`Ctrl+V`)**: Saat modal **`+ Job Baru`** sedang terbuka, tekan `Ctrl + V` untuk menempelkan gambar screenshot SPK dari clipboard.
2. **Kamera / File**: Klik **`Kamera SPK`** untuk memotret lembar SPK fisik, atau klik **`Upload Foto / PDF SPK`** untuk memilih file gambar/PDF SPK dari komputer.
3. Klik **`Buat Job & Jalankan Pemeriksaan`** untuk menyimpan job baru.

---

## 3. Inspeksi File, Navigasi Kanvas & Preview Pelat Separasi Warna

### A. Navigasi Kanvas Preview (Zoom & Geser)
- **Zoom In / Zoom Out (`25%` – `600%`)**: Arahkan kursor mouse ke bagian artwork yang ingin diperiksa (misalnya barcode, teks kecil, atau tanda kres), lalu putar **Scroll Mouse** ke atas atau bawah.
- **Geser Preview (*Pan*)**: Klik kiri tahan di area kanvas lalu geser mouse ke segala arah. (Saat *Mode Pin* aktif, Anda tetap dapat menggeser kanvas menggunakan **Klik Tengah / Middle Mouse**).
- **Reset Zoom (`100%`)**: Klik dua kali (*Double-Click*) pada kanvas atau klik tombol **`Reset`** di toolbar kanvas.

### B. Klik Preview Pelat Separasi Warna
Di bagian atas Kanvas Inspeksi (atau di kartu *Separasi Spot Color* pada panel kanan):
1. Klik salah satu tombol warna:
   - **Spot Color / Pantone / Garis Pisau** (contoh: `Gold`, `MERAH`, `WHITE`, `Coklat Tua`, `Kuning Muda`, `Pisau`).
   - **Pelat Proses CMYK** (`Cyan`, `Magenta`, `Yellow`, `Black`).
2. Kanvas akan langsung menampilkan khusus pelat separasi tersebut beserta indikator **`Area Tinta: XX%`**.
3. Pilih mode tampilan pelat di sebelah kanan baris separasi:
   - **`Warna Tinta`**: Menampilkan pelat sesuai warna simulasi tinta di atas kertas putih.
   - **`Film Hitam (CTP)`**: Menampilkan pelat dalam warna hitam pekat 100% (seperti tampilan *single-plate* Adobe Acrobat Output Preview / film CTP) untuk memudahkan pengecekan *overprint*, *knockout*, dan *trapping*.
4. Klik **`Semua Warna`** (atau klik ulang tombol warna yang sedang aktif) untuk kembali ke tampilan *composite* penuh.

### C. Menaruh & Menyelesaikan Pin Masalah
1. Klik tombol **`+ Tandai Masalah di Kanvas`** pada toolbar kanvas.
2. Klik tepat pada bagian gambar/teks artwork yang bermasalah.
3. Isi **Tingkat Keparahan** (`CRITICAL`, `MAJOR`, `MINOR`), **Kategori Masalah**, **Judul Singkat**, dan **Instruksi Perbaikan**, lalu klik **`Simpan Pin Masalah`**.
4. Pin bernomor akan muncul di atas kanvas dan di daftar **Pin Masalah** pada panel kanan. Setelah file direvisi, klik **`Tandai Selesai`**.

---

## 4. Perbandingan Visual Antar-Tahap (5 Mode Comparator)

Buka tab **`Perbandingan Visual`** di navbar atas, pilih pasangan tahap yang ingin dibandingkan (mis. `Tahap A: File Asli` vs `Tahap B: Artwork`, atau `One-Up` vs `Layout`), lalu pilih mode tampilan:

1. **Pixel Diff Otomatis**: Menandai secara otomatis setiap area perbedaan piksel atau memverifikasi posisi slot imposisi (*N-Up*). Klik **`Jadikan Pin Masalah`** pada daftar temuan di sebelah kanan untuk langsung mengubah temuan menjadi Pin Revisi.
2. **Side-by-Side**: Menampilkan kedua tahap secara berdampingan kiri dan kanan.
3. **Overlay / Onion Skin**: Menumpuk Tahap B di atas Tahap A. Gunakan slider transparansi atau ganti *Blend Mode* ke **`Difference`** (area yang identik menjadi hitam pekat, sedangkan huruf/garis yang bergeser langsung menyala terang).
4. **Curtain Split Slider**: Geser slider tirai ke kiri/kanan untuk membandingkan potongan gambar pada posisi yang sama.
5. **Blink Comparator**: Mengedipkan Tahap A dan Tahap B secara bergantian sehingga pergeseran sekecil apa pun langsung terlihat oleh mata.

---

## 5. Formulir Checklist Resmi Ukuran F4 (`210 × 330 mm`)

Buka tab **`Checklist`** di navbar atas untuk mengakses 3 formulir resmi Divisi Design:
1. **`1. Checklist Awal`** — Pemeriksaan file asli/desain awal customer.
2. **`2. Checklist OneUp`** — Pemeriksaan master 1-Up, bleed, pisau pond, beserta **multi-preview gambar otomatis** sesuai jumlah file yang di-upload pada tahap One-Up.
3. **`3. Checklist Akhir`** — Pemeriksaan lengkap *File Desain, Diecut, Pre Press Imposisi, Mesin Cetak, Acuan Warna, dan Finishing*.

### Fitur pada Tab Checklist:
- **Nama File Otomatis dari Nama Artwork**: Baris **`Nama File`** di bagian atas ketiga checklist selalu mengambil dari **Nama Produk / Artwork** yang didaftarkan saat Job Baru dibuat.
- **Auto-Fill & Edit Manual**: Parameter teknis terisi otomatis dari hasil pembacaan file dan data SPK, namun seluruh kolom titik-titik maupun checkbox tetap dapat diedit manual. Klik **`Simpan Form`** untuk menyimpan perubahan.
- **Tanda Tangan Digital**: Klik tombol **`Tanda Tangan`** pada kotak **DESAINER** atau **REVIEWER** di bagian bawah formulir untuk membubuhkan tanda tangan digital beserta jabatan dan waktu.
- **Cetak / Simpan PDF Ukuran F4 (`210 × 330 mm`)**: Klik tombol **`Cetak / Print F4`**. Ukuran halaman cetak telah diatur otomatis ke standar kertas **F4 (`210 × 330 mm`)**.

---

## 6. Approval 3 Tingkat & Laporan Sertifikat QC PDF

1. Buka tab **`Approval`** di navbar atas untuk melihat kesiapan job (*Kelengkapan Tahap File, Progress Checklist, dan Status Pin Masalah*).
2. Lakukan tanda tangan otorisasi secara berurutan pada 3 kartu otorisasi:
   - **Tahap 1 — Operator Prepress**
   - **Tahap 2 — QC Prepress Inspector**
   - **Tahap 3 — Kepala / Supervisor Prepress**
3. Pilih **`Approve (ACC)`**, **`ACC + Catatan`**, atau **`Tolak / Revisi`**.
4. Klik **`Download Sertifikat QC PDF Resmi`** (atau tombol **`Laporan PDF`** di banner Job) untuk mengunduh laporan PDF pemeriksaan lengkap.

---

## 7. Ringkasan Pintasan Cepat (Shortcuts)

| Pintasan / Tombol | Fungsi |
|---|---|
| **Scroll Mouse** *(di Kanvas Inspeksi)* | Zoom In / Zoom Out (`25%` – `600%`) tepat ke posisi kursor mouse |
| **Klik Kiri Tahan + Geser** *(di Kanvas)* | Menggeser preview artwork (*Pan*) ke segala arah |
| **Klik Tengah (Middle-Click) + Geser** | Menggeser kanvas saat *Mode Tandai Masalah (Pin)* sedang aktif |
| **Double-Click** *(di Kanvas Inspeksi)* | Reset Zoom & mengembalikan posisi artwork ke tengah (`100%`) |
| **`Ctrl` + `V`** *(di Modal Job Baru)* | Paste gambar screenshot SPK langsung dari clipboard |
| **`Esc`** | Menutup *Hidden Sidebar Drawer* Daftar Job |
| Tombol **`Daftar Job`** *(Kiri Atas)* | Membuka / menutup *slide-over drawer* daftar Job Prepress |
| Tombol **`Dark / Light`** *(Kanan Atas)* | Mengganti tema tampilan antara *Light Mode* dan *Dark Mode* |
| Tombol **`Panduan`** *(Kanan Atas)* | Membuka panduan interaktif langsung di dalam aplikasi |
