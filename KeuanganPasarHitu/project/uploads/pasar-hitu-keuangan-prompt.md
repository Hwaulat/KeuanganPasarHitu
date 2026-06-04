# SYSTEM PROMPT — APLIKASI PENCATATAN KEUANGAN PASAR HITU
> Sistem pengelolaan keuangan pemasukan dan pengeluaran untuk pasar rakyat "Pasar Hitu". Mencatat retribusi pedagang, sewa kios, pengeluaran operasional, dan menyajikan laporan keuangan yang mudah dipahami oleh pengelola pasar dan pemerintah desa/daerah.

---

## ROLE & OBJECTIVE

Anda adalah senior full-stack developer + UI/UX engineer + financial system designer.

Bangun **Aplikasi Pencatatan Keuangan Pasar Hitu** — sistem berbasis web untuk mengelola seluruh transaksi keuangan pasar rakyat. Sistem ini harus:

1. **Mudah digunakan oleh petugas lapangan** — bahkan jika mereka tidak memiliki latar belakang akuntansi formal
2. **Transparan dan dapat diaudit** — setiap transaksi tercatat, terlacak, dan dapat dipertanggungjawabkan
3. **Mendukung kerja harian petugas pungut retribusi** — input cepat, mobile-friendly, mendukung mode offline
4. **Menghasilkan laporan keuangan standar** — kas masuk, kas keluar, neraca harian/bulanan/tahunan
5. **Dapat dipahami oleh pengelola dan pemerintah** — dashboard visual, ringkasan eksekutif, export PDF

Prioritas desain (berurutan):
1. **Kesederhanaan** — antarmuka bahasa Indonesia, ikon jelas, alur intuitif
2. **Akurasi data** — validasi ketat, tidak ada transaksi terhapus permanen
3. **Mobile-first untuk petugas pungut** — input retribusi langsung dari HP
4. **Laporan siap cetak** — format resmi untuk pertanggungjawaban

---

## TECH STACK

| Layer | Teknologi |
|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript |
| UI Components | shadcn/ui — https://ui.shadcn.com/ |
| Icons | lucide-react — https://lucide.dev/ |
| Styling | Tailwind CSS + CSS variables |
| State | Zustand + React Query |
| Auth | NextAuth.js (email/username + password, JWT httpOnly) |
| Database | PostgreSQL (Neon) |
| ORM | Drizzle ORM |
| Charts | Recharts |
| File Upload | UploadThing atau AWS S3 (PNG, JPG, PDF untuk bukti transaksi) |
| Real-time | Socket.io (live updates ke dashboard) |
| PDF Export | jsPDF + html2canvas |
| Excel Export | xlsx |
| Notifications | Sonner toast + in-app bell |
| Date handling | date-fns dengan locale id-ID |
| Currency | Intl.NumberFormat untuk format Rupiah |
| Offline support | Service Worker + IndexedDB untuk mode offline petugas |
| Print Receipt | Browser print API + thermal printer support (ESC/POS) |

**Design tokens — tema pasar rakyat (hangat, profesional):**
- Primary accent: `emerald-600` (#059669) — warna utama, melambangkan pertumbuhan & uang
- Pemasukan (income): `green-600` (#16A34A)
- Pengeluaran (expense): `red-600` (#DC2626)
- Saldo positif: `emerald-700`
- Surface: `white` / `slate-950` (dark mode)
- Cards: rounded-corner, soft shadow, background terang
- Font: Inter atau Plus Jakarta Sans (mendukung Bahasa Indonesia dengan baik)

---

## USER ROLES

| Role | Tanggung jawab utama |
|---|---|
| **Super Admin** | Manajemen user, master data, audit log, akses penuh |
| **Kepala Pasar** | Persetujuan transaksi besar, lihat semua laporan, kelola pegawai |
| **Bendahara** | Catat semua transaksi, kelola kas, generate laporan keuangan |
| **Petugas Pungut Retribusi** | Catat retribusi harian pedagang via mobile, terima pembayaran |
| **Petugas Kebersihan/Operasional** | Catat pengeluaran operasional (kebersihan, listrik, air) |
| **Auditor / Pengawas** | Akses read-only, lihat semua data untuk audit |

---

## DOMAIN MODEL — KONSEP UTAMA

### Kategori transaksi di pasar tradisional

**Pemasukan (Income):**
1. **Retribusi Harian Pedagang** — dipungut tiap hari oleh petugas
2. **Sewa Kios / Los Bulanan** — pedagang tetap yang menyewa lapak
3. **Retribusi Kebersihan** — biaya kebersihan
4. **Retribusi Parkir** — pendapatan area parkir
5. **Sewa Toilet Umum**
6. **Sewa MCK**
7. **Iuran Listrik & Air** — dipungut dari pedagang yang pakai listrik/air
8. **Denda Pelanggaran**
9. **Pemasukan Lain-lain**

**Pengeluaran (Expense):**
1. **Gaji Pegawai Pasar** (kepala, bendahara, petugas, security)
2. **Biaya Kebersihan** (gaji petugas kebersihan, alat, bahan)
3. **Biaya Listrik** (tagihan PLN)
4. **Biaya Air** (tagihan PDAM)
5. **Pemeliharaan & Perbaikan** (atap bocor, lantai rusak, dll)
6. **Pembelian Peralatan** (sapu, tempat sampah, papan info)
7. **Biaya Keamanan** (security)
8. **Operasional Kantor** (ATK, internet, telepon)
9. **Sumbangan Acara / Sosial**
10. **Setoran ke Pemerintah** (PAD — Pendapatan Asli Daerah)
11. **Pengeluaran Lain-lain**

---

## SECTION 1 — DASHBOARD (`/dashboard`)

### Layout
1. Filter bar atas (periode, kategori)
2. Ringkasan saldo (4 kartu KPI besar)
3. Grafik utama: Pemasukan vs Pengeluaran
4. Grafik sekunder: Tren saldo, distribusi kategori, top pedagang
5. Aktivitas terbaru (feed real-time)

### KPI Cards — Ringkasan Saldo (4 kartu utama)

| # | Metrik | Ikon | Warna |
|---|---|---|---|
| 1 | Saldo Kas Hari Ini | `lucide Wallet` | emerald |
| 2 | Pemasukan Bulan Ini | `lucide TrendingUp` | green |
| 3 | Pengeluaran Bulan Ini | `lucide TrendingDown` | red |
| 4 | Selisih Bulan Ini | `lucide Calculator` | emerald/red |

Setiap kartu:
- Atas: label tipis warna muted
- Tengah: angka besar dengan format Rupiah (`Rp 12.500.000`)
- Bawah: perbandingan dengan periode sebelumnya ("↑ Rp 1.2 juta dari minggu lalu")

### KPI tambahan (4 kartu lebih kecil di bawahnya)

- Jumlah Pedagang Aktif
- Total Retribusi Hari Ini
- Pedagang Belum Bayar Hari Ini (highlighted merah)
- Persentase Pencapaian Target Bulanan (gauge mini)

### Grafik Utama — Pemasukan vs Pengeluaran

- Library: Recharts `ComposedChart`
- X-axis: tanggal (toggle: harian / mingguan / bulanan / tahunan)
- Bar hijau: pemasukan
- Bar merah: pengeluaran
- Line emerald: saldo akumulatif
- Tooltip: lengkap dengan kategori top kontributor

Toggle di atas grafik:
- Periode: 7 hari / 30 hari / 3 bulan / 1 tahun / custom
- Tampilan: Bar / Line / Combo
- Kategori: Semua / pilih kategori tertentu

### Grafik Sekunder (grid 2 kolom)

**A. Distribusi Pemasukan (Donut Chart)**
- Segmen: retribusi harian, sewa kios, listrik/air, parkir, lain-lain
- Tengah: total pemasukan periode
- Klik segmen → drill-down

**B. Distribusi Pengeluaran (Donut Chart)**
- Segmen: gaji, kebersihan, listrik, air, pemeliharaan, dll
- Tengah: total pengeluaran periode

**C. Top 10 Pedagang Penyetor Tertinggi**
- Horizontal bar chart
- Nama pedagang + total setoran periode
- Klik nama → buka detail pedagang

**D. Kategori Pengeluaran Terbesar**
- Pareto chart (bar + cumulative line)
- Bantu identifikasi pengeluaran yang dominan

### Aktivitas Terbaru (feed real-time)

- 20 transaksi terakhir
- Setiap baris: ikon (masuk/keluar), kategori, jumlah, waktu, petugas
- Klik → buka detail transaksi
- Filter: Semua / Pemasukan / Pengeluaran / Hari Ini

---

## SECTION 2 — TRANSAKSI HARIAN (`/transaksi`)

Halaman utama untuk mencatat & melihat seluruh transaksi.

### Layout
- Tab utama: Pemasukan | Pengeluaran | Semua
- Tombol primary atas-kanan: "+ Tambah Pemasukan" dan "+ Tambah Pengeluaran"
- Filter bar
- Tabel transaksi dengan paginasi

### Filter Bar
| Filter | Tipe |
|---|---|
| Rentang tanggal | DateRangePicker |
| Kategori | Select multi |
| Pedagang (untuk pemasukan) | Select |
| Pegawai pencatat | Select |
| Metode pembayaran | Select (Tunai / Transfer / QRIS) |
| Status | Select (Tercatat / Diverifikasi / Dibatalkan) |
| Cari (nomor, deskripsi) | Input |

### Tabel Transaksi
Kolom:
| # | No. Transaksi | Tanggal | Jenis | Kategori | Deskripsi | Jumlah | Pedagang/Vendor | Petugas | Status | Aksi |

- Jenis: badge berwarna (hijau "Masuk" / merah "Keluar")
- Jumlah: format Rupiah, hijau atau merah sesuai jenis
- Status: badge dengan warna
- Aksi: View / Edit / Verifikasi / Batalkan / Print Bukti
- Klik baris → buka detail di Sheet sebelah kanan
- Footer tabel: total pemasukan, total pengeluaran, saldo bersih

### Bulk Actions
- Export ke Excel
- Print bukti transaksi (banyak sekaligus)
- Verifikasi massal (untuk Kepala Pasar/Bendahara)

---

## SECTION 3 — TAMBAH PEMASUKAN (`/transaksi/pemasukan/baru`)

### Form Pemasukan

| Field | Tipe | Wajib | Catatan |
|---|---|---|---|
| Tanggal Transaksi | DatePicker | ✓ (default hari ini) | – |
| Jam | TimePicker | – (default sekarang) | – |
| Kategori Pemasukan | Select | ✓ | Dari master_kategori |
| Sub-kategori | Select | – | Tergantung kategori |
| Pedagang | Select dengan autocomplete | – | Dari master_pedagang (wajib untuk retribusi & sewa) |
| Nomor Lapak/Kios | Auto-fill dari pedagang | – | Read-only setelah pilih pedagang |
| Jumlah | Input numerik | ✓ | Auto format Rupiah saat ketik |
| Periode (untuk sewa) | Select | – | Bulan & tahun untuk sewa kios |
| Metode Pembayaran | Radio | ✓ | Tunai / Transfer Bank / QRIS |
| Nomor Referensi | Input | – | Untuk transfer/QRIS |
| Deskripsi | Textarea | – | Catatan tambahan |
| Bukti Pembayaran | File upload | – | PNG, JPG, PDF — max 3 file |
| Petugas Pencatat | Auto-fill dari session | – | – |

### Behavior cerdas
- Saat pilih kategori "Retribusi Harian", auto-suggest tarif standar dari master_tarif
- Saat pilih pedagang, tampilkan info: nama, lokasi, status tunggakan
- Validasi: jumlah harus > 0
- Auto-generate nomor transaksi: `IN-YYYYMMDD-XXXX`

### Setelah Submit
- Toast sukses
- Pilihan:
  - "Simpan & Tambah Lagi" (form direset, kategori dipertahankan)
  - "Simpan & Cetak Bukti" (langsung print struk)
  - "Simpan & Selesai" (redirect ke daftar)
- Auto-print bukti ke thermal printer (jika tersedia & diaktifkan)

---

## SECTION 4 — TAMBAH PENGELUARAN (`/transaksi/pengeluaran/baru`)

### Form Pengeluaran

| Field | Tipe | Wajib | Catatan |
|---|---|---|---|
| Tanggal Transaksi | DatePicker | ✓ (default hari ini) | – |
| Kategori Pengeluaran | Select | ✓ | Dari master_kategori_keluar |
| Sub-kategori | Select | – | – |
| Penerima/Vendor | Select dengan autocomplete | – | Dari master_vendor (atau bebas) |
| Jumlah | Input numerik | ✓ | Auto format Rupiah |
| Metode Pembayaran | Radio | ✓ | Tunai / Transfer / Cek |
| Nomor Referensi | Input | – | – |
| Deskripsi | Textarea | ✓ | Detail keperluan pengeluaran |
| Bukti Pengeluaran | File upload | ✓ | Wajib upload nota/kwitansi (PNG, JPG, PDF) — max 5 file |
| Disetujui Oleh | Select user | ✓ untuk > Rp 1.000.000 | Hanya Kepala Pasar / Bendahara |
| Petugas Pencatat | Auto-fill dari session | – | – |

### Approval Workflow untuk pengeluaran besar
- Pengeluaran < Rp 500.000: langsung tercatat (auto-approved)
- Pengeluaran Rp 500.000 – Rp 1.000.000: butuh approval Bendahara
- Pengeluaran > Rp 1.000.000: butuh approval Kepala Pasar
- Jika menunggu approval → status "Menunggu Persetujuan", notifikasi ke approver

### Auto-generate nomor transaksi: `OUT-YYYYMMDD-XXXX`

---

## SECTION 5 — PEDAGANG (`/pedagang`)

Halaman manajemen pedagang/penyewa kios.

### Layout
- Top bar: search + filter (status, lokasi) + tombol "+ Tambah Pedagang"
- Tabel pedagang dengan kolom:

| # | Foto | Nama | No. KTP | No. Lapak | Jenis Dagangan | Status | Saldo Tunggakan | Total Setoran Bulan Ini | Aksi |

- Status: Aktif (hijau) / Tidak Aktif (abu) / Bermasalah (kuning)
- Saldo Tunggakan: jumlah retribusi yang belum dibayar
- Aksi: View / Edit / Catat Pembayaran / Riwayat / Nonaktifkan

### Detail Pedagang (Sheet dari kanan)
Klik nama → buka detail:
- Header: foto + nama + status badge
- Info: NIK, alamat, no HP, kontak darurat
- Info Lapak: nomor lapak, blok, luas, jenis dagangan
- Tarif: tarif retribusi harian, tarif sewa bulanan
- Statistik:
  - Total setoran bulan ini, tahun ini
  - Hari hadir (yang bayar retribusi)
  - Hari tidak hadir
  - Tunggakan
- Riwayat pembayaran (timeline)
- Action buttons: Edit / Catat Pembayaran / Print Kartu Pedagang / Kirim Pengingat WA

### Tambah/Edit Pedagang
Form:
- Foto pedagang (upload)
- Nama lengkap
- NIK / KTP
- Alamat
- No. HP / WhatsApp
- Kontak darurat
- Nomor lapak (Select dari master_lapak yang tersedia)
- Jenis dagangan
- Tanggal mulai berdagang
- Tarif retribusi harian (auto-fill dari master, bisa override)
- Tarif sewa bulanan (jika ada)
- Status aktif

### Kartu Pedagang (Print)
- Layout: ID card portrait
- Foto + nama + NIK + no lapak + barcode/QR
- QR code berisi ID pedagang → bisa scan untuk catat retribusi cepat

---

## SECTION 6 — PUNGUT RETRIBUSI HARIAN (`/pungut`)

**Fitur khusus mobile-first** untuk petugas pungut retribusi keliling pasar.

### Layout mobile-friendly
- Top: tanggal hari ini + nama petugas + total yang sudah dipungut hari ini
- Quick search bar: cari nama pedagang atau scan QR
- Tombol scan QR besar (camera icon)
- List pedagang per blok/lokasi

### Cara kerja
1. Petugas keliling pasar membawa HP
2. Datang ke lapak pedagang
3. Pilih pedagang dari list ATAU scan QR di kartu pedagang
4. Tarif retribusi otomatis muncul
5. Pilih metode pembayaran (Tunai/QRIS)
6. Konfirmasi → transaksi tercatat
7. Print struk (jika ada thermal printer) atau kirim bukti via WhatsApp

### List Pedagang (per blok)
Card per pedagang menampilkan:
- Foto + nama + no lapak
- Tarif harian
- Status hari ini: Sudah Bayar (hijau cek) / Belum Bayar (merah)
- Tunggakan (jika ada)
- Tombol "Catat Pembayaran" (besar, primary)

### Quick Payment Dialog
- Jumlah (auto-fill tarif, bisa edit)
- Metode pembayaran (Tunai / QRIS)
- Jika QRIS: tampilkan QR untuk pedagang scan
- Tombol "Konfirmasi Pembayaran" (besar)

### Mode Offline
- Jika koneksi terputus, transaksi disimpan di IndexedDB
- Indikator "Mode Offline — X transaksi menunggu sinkronisasi"
- Auto-sync saat koneksi pulih
- Notifikasi sinkronisasi sukses

### Ringkasan Akhir Shift
Tombol "Selesai Tugas" di bagian bawah:
- Tampilkan ringkasan: total dipungut, jumlah pedagang, breakdown metode bayar
- Setoran ke Bendahara: button "Setor ke Bendahara"
- Print rekap shift

---

## SECTION 7 — LAPORAN KEUANGAN (`/laporan`)

### Jenis Laporan

| Jenis | Deskripsi |
|---|---|
| Laporan Harian Kas | Pemasukan, pengeluaran, saldo per hari |
| Laporan Mingguan | Ringkasan minggu |
| Laporan Bulanan | Komprehensif per bulan dengan grafik |
| Laporan Tahunan | Untuk pertanggungjawaban tahunan |
| Buku Kas Umum | Format buku kas tradisional (debit/kredit/saldo) |
| Laporan per Kategori | Breakdown per kategori pemasukan/pengeluaran |
| Laporan Tunggakan | Daftar pedagang yang menunggak |
| Laporan Petugas Pungut | Performa setiap petugas pungut |
| Laporan Setoran PAD | Setoran ke pemerintah daerah |
| Laporan Audit Trail | Semua perubahan data untuk auditor |

### Report Builder UI

**Step 1: Pilih jenis laporan** (card grid dengan ikon)

**Step 2: Konfigurasi parameter:**
- Periode (rentang tanggal)
- Filter kategori
- Filter petugas
- Sertakan grafik? (toggle)
- Sertakan detail transaksi? (toggle)
- Sertakan tanda tangan & cap? (toggle)

**Step 3: Preview** rendered di browser

**Step 4: Export:**
- PDF (format resmi dengan kop, tanda tangan, cap)
- Excel (raw data + pivot)
- CSV
- Print langsung

### Template PDF Laporan
- Halaman judul: Logo + "PASAR HITU" + nama laporan + periode + nama pembuat
- Ringkasan eksekutif (KPI utama)
- Grafik (jika dipilih)
- Tabel transaksi
- Total/subtotal
- Tanda tangan: Bendahara, Kepala Pasar
- Tanggal cetak

### Penjadwalan Laporan Otomatis
- Setting: kirim laporan tertentu otomatis via email
- Frekuensi: harian / mingguan / bulanan
- Penerima: list email
- Format: PDF / Excel

---

## SECTION 8 — TARGET & ANGGARAN (`/anggaran`)

Sistem pengaturan target pemasukan dan anggaran pengeluaran.

### Target Pemasukan
- Atur target per kategori per bulan
- Contoh:
  - Target Retribusi Harian: Rp 50.000.000/bulan
  - Target Sewa Kios: Rp 30.000.000/bulan
- Dashboard tampilkan progress bar pencapaian

### Anggaran Pengeluaran
- Atur batas anggaran per kategori per bulan
- Contoh:
  - Anggaran Gaji: Rp 25.000.000/bulan
  - Anggaran Pemeliharaan: Rp 5.000.000/bulan
- Peringatan jika pengeluaran mendekati 80% anggaran
- Alarm jika pengeluaran melebihi anggaran

### Visual
- Tabel target vs aktual
- Bar chart perbandingan
- Status: Tercapai (hijau) / Hampir (kuning) / Belum (merah)

---

## SECTION 9 — MASTER DATA (`/master/*`)

Akses: Super Admin & Kepala Pasar (untuk beberapa master).

### Sub-menu
- Master Lapak / Kios (`lucide Store`)
- Master Tarif Retribusi (`lucide Coins`)
- Master Kategori Pemasukan (`lucide ArrowDownToLine`)
- Master Kategori Pengeluaran (`lucide ArrowUpFromLine`)
- Master Vendor / Pemasok (`lucide Building`)
- Master Metode Pembayaran (`lucide CreditCard`)
- Master Bank / Rekening (`lucide Landmark`)
- Master Lokasi Blok (`lucide MapPin`)

### Field per master

**Master Lapak:**
- Nomor lapak (unik, required)
- Blok / Lokasi (Select)
- Luas (m²)
- Jenis lapak (Kios Permanen / Los Pasar / Pelataran)
- Tarif sewa per bulan
- Status (Aktif / Kosong / Direnovasi)
- Pedagang penyewa saat ini (auto-link)

**Master Tarif Retribusi:**
- Nama tarif
- Jenis dagangan
- Tarif harian (Rp)
- Tarif kebersihan (Rp)
- Tarif keamanan (Rp)
- Total per hari (auto-calculate)
- Status aktif

**Master Kategori Pemasukan / Pengeluaran:**
- Nama kategori
- Kode akun (untuk akuntansi)
- Deskripsi
- Warna badge
- Status aktif

**Master Vendor:**
- Nama vendor
- NPWP (opsional)
- Alamat
- Kontak person + telepon
- Kategori (Material / Jasa / Utilitas)
- Status aktif

**Master Metode Pembayaran:**
- Nama (Tunai / Transfer BCA / Transfer Mandiri / QRIS)
- Aktif?
- Default?

**Master Bank / Rekening:**
- Nama bank
- Nomor rekening
- Atas nama
- Saldo awal
- Status aktif

**Master Lokasi Blok:**
- Kode blok (A, B, C, dst.)
- Nama blok ("Blok Sayuran", "Blok Daging", dll.)
- Jumlah lapak di blok ini
- Petugas penanggung jawab (Select user)

### Soft delete
Record yang sudah dipakai di transaksi tidak bisa dihapus permanen — hanya nonaktifkan.

---

## SECTION 10 — USER MANAGEMENT (`/admin/users`)

Akses: Super Admin saja.

### Tab 1 — Akun Pengguna

**Tabel:** Avatar | Nama | Username | Email | Role | Blok Tanggung Jawab | Status | Terakhir Login | Aksi

- Role badge:
  - Super Admin (purple)
  - Kepala Pasar (emerald)
  - Bendahara (blue)
  - Petugas Pungut (cyan)
  - Petugas Operasional (orange)
  - Auditor (slate)

**Top bar:**
- Search nama/email
- Filter role / status
- "Tambah Pengguna" button

**Form Tambah/Edit (Sheet):**
- Foto profil upload
- Nama lengkap
- Username (untuk login alternatif)
- Email
- No. HP / WhatsApp
- Role
- Blok tanggung jawab (untuk petugas pungut — multi-select)
- Aktif (Switch)
- Saat tambah: auto-generate password + kirim via WhatsApp/email

### Tab 2 — Role & Hak Akses

Default 6 role dengan permission matrix.

**Kategori permission:**
- Dashboard
- Transaksi (Pemasukan / Pengeluaran)
- Pedagang
- Pungut Retribusi
- Laporan
- Anggaran
- Master Data
- User Management

Kolom: Lihat / Tambah / Edit / Hapus / Setujui

---

## SECTION 11 — FITUR REKOMENDASI TAMBAHAN (yang memudahkan user)

Fitur-fitur cerdas yang membuat sistem mudah dan menyenangkan untuk dipakai:

### 11.1 Quick Action FAB (Floating Action Button)
Tombol mengambang di kanan bawah semua halaman:
- Klik → expand menjadi menu:
  - + Pemasukan Cepat
  - + Pengeluaran Cepat
  - Scan QR Pedagang
  - Pungut Retribusi
- Ikon: `lucide Plus` rotate saat dibuka

### 11.2 Smart Reminder & Pengingat WhatsApp
- Auto-kirim pengingat WhatsApp ke pedagang yang belum bayar retribusi (template message)
- Pengingat bulanan untuk sewa kios H-3 jatuh tempo
- Konfirmasi pembayaran otomatis dikirim via WhatsApp
- Konfigurasi template message di Settings

### 11.3 Kalkulator Saldo Real-time
- Widget pojok kanan atas: saldo kas live
- Update setiap ada transaksi baru
- Klik → buka detail breakdown
- Indikator naik/turun hari ini

### 11.4 Quick Stats di Halaman Manapun
- Sidebar mengembang dengan ringkasan harian:
  - Pemasukan hari ini
  - Pengeluaran hari ini
  - Selisih
- Selalu terlihat tanpa harus ke dashboard

### 11.5 Voice Note untuk Catatan
- Saat input transaksi, ada tombol mikrofon di field deskripsi
- Petugas bisa rekam catatan suara (auto-transcribe via Web Speech API)
- Hasilnya jadi teks deskripsi

### 11.6 Foto Bukti dengan Kamera Langsung
- Saat upload bukti, ada opsi "Ambil Foto" yang langsung buka kamera HP
- Auto-compress sebelum upload (untuk hemat kuota)
- Watermark otomatis (tanggal + nama petugas)

### 11.7 Template Transaksi Berulang
- Untuk transaksi yang sering (misal bayar listrik tiap bulan)
- Simpan sebagai template
- Sekali klik → form auto-fill, tinggal sesuaikan jumlah

### 11.8 Import Bulk via Excel
- Untuk migrasi data atau input massal
- Template Excel disediakan untuk download
- Drag-drop file → preview → konfirmasi
- Berguna saat awal pakai sistem

### 11.9 Reminder Pajak & Setoran PAD
- Auto-alert H-7 sebelum jatuh tempo setoran ke pemerintah
- Pre-fill form setoran dengan data otomatis

### 11.10 Mode Tampilan Tua/Sederhana
- Toggle "Mode Sederhana" di profil
- Font lebih besar, tombol lebih besar, warna kontras tinggi
- Cocok untuk pengguna lansia

### 11.11 Backup Otomatis & Restore
- Backup harian otomatis ke cloud
- Tombol "Download Backup" untuk simpan lokal
- Riwayat backup 30 hari

### 11.12 Audit Trail Lengkap
- Setiap edit/hapus tercatat: siapa, kapan, apa yang berubah (before-after)
- Tidak ada transaksi yang benar-benar terhapus (hanya soft delete)
- Halaman audit log untuk auditor

### 11.13 Notifikasi Cerdas
- Notifikasi push (browser):
  - Petugas belum setor di akhir hari
  - Anggaran kategori X sudah 80%
  - Pedagang baru bergabung
  - Approval pending pengeluaran besar

### 11.14 Dashboard Versi TV / Display
- URL khusus: `/display`
- Tampilan besar untuk dipasang di TV kantor pasar
- Auto-rotate antara: saldo hari ini, top pedagang, grafik real-time
- Update real-time tanpa refresh

### 11.15 Print Struk Termal
- Integrasi printer thermal ESC/POS (Bluetooth / USB)
- Setelah transaksi, langsung print bukti kecil untuk pedagang
- Template struk dengan logo pasar + nomor transaksi + QR untuk verifikasi

### 11.16 Cari Cepat Universal (Cmd+K)
- Shortcut keyboard `Cmd+K` / `Ctrl+K` buka command palette
- Cari pedagang, transaksi, navigasi halaman
- Akses cepat ke "Tambah Pemasukan", "Lihat Laporan Bulan Ini", dll.

### 11.17 Tag & Catatan Internal
- Setiap transaksi bisa diberi tag (warna)
- Catatan internal untuk komunikasi antar petugas
- Mention petugas lain (@nama)

### 11.18 Statistik Pedagang Loyal
- "Pedagang Top Bulan Ini" — pedagang dengan pembayaran terbaik
- Reward bisa diberikan (diskon retribusi, sertifikat)
- Display di papan info digital

### 11.19 Forecast Pendapatan
- Berdasarkan tren historis, prediksi pendapatan bulan depan
- Bantu kepala pasar untuk perencanaan
- Sederhana: rolling average + growth rate

### 11.20 Multi-Bahasa (Optional)
- Bahasa Indonesia (default)
- Bahasa Daerah (Ambon/Maluku — sesuai konteks Pasar Hitu)
- Toggle di settings profil

---

## SECTION 12 — NOTIFIKASI

### Toast (Sonner)
| Event | Jenis | Penerima |
|---|---|---|
| Transaksi tersimpan | success | Petugas |
| Transaksi diverifikasi | info | Petugas |
| Pengeluaran besar perlu approval | warning | Kepala Pasar / Bendahara |
| Pengeluaran disetujui | success | Petugas |
| Pengeluaran ditolak | error | Petugas |
| Pedagang menunggak | warning | Petugas pungut |
| Anggaran kategori mendekati limit | warning | Bendahara, Kepala Pasar |
| Anggaran terlampaui | error | Bendahara, Kepala Pasar |
| Laporan bulanan siap | info | Kepala Pasar |
| Sync offline berhasil | success | Petugas pungut |
| Setoran PAD jatuh tempo | warning | Bendahara |
| Sewa kios jatuh tempo | warning | Bendahara |

Posisi: kanan atas. Durasi: 4000ms. Event critical persist sampai di-acknowledge.

### In-app Bell
- Ikon `lucide Bell` dengan badge merah jika ada unread
- Klik → popover dengan notifikasi terkelompok
- Group: Saya / Approval / Sistem
- Klik item → navigasi ke detail

### WhatsApp Integration (Notifikasi Eksternal)
- Notifikasi otomatis ke pedagang via WhatsApp Business API:
  - Konfirmasi pembayaran
  - Pengingat retribusi
  - Pengingat sewa
  - Tagihan tunggakan
- Notifikasi ke petugas via WhatsApp:
  - Reset password
  - Akun baru dibuat

---

## SECTION 13 — DATABASE SCHEMA (PostgreSQL)

```sql
-- Users / Pegawai
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name     TEXT NOT NULL,
  username      TEXT UNIQUE NOT NULL,
  email         TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  phone         TEXT,
  role          TEXT NOT NULL,        -- super_admin | kepala_pasar | bendahara | petugas_pungut | petugas_operasional | auditor
  avatar_url    TEXT,
  blok_ids      UUID[],               -- blok yang menjadi tanggung jawab (petugas pungut)
  is_active     BOOLEAN DEFAULT true,
  first_login   BOOLEAN DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- Blok / Lokasi
CREATE TABLE bloks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kode        TEXT UNIQUE NOT NULL,
  nama        TEXT NOT NULL,
  pj_user_id  UUID REFERENCES users(id),
  is_active   BOOLEAN DEFAULT true
);

-- Lapak / Kios
CREATE TABLE lapaks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nomor_lapak     TEXT UNIQUE NOT NULL,
  blok_id         UUID REFERENCES bloks(id),
  luas_m2         NUMERIC,
  jenis_lapak     TEXT,                  -- kios_permanen | los_pasar | pelataran
  tarif_sewa_bulanan NUMERIC,
  status          TEXT DEFAULT 'kosong', -- kosong | terisi | direnovasi
  is_active       BOOLEAN DEFAULT true
);

-- Tarif Retribusi
CREATE TABLE tarif_retribusi (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama                TEXT NOT NULL,
  jenis_dagangan      TEXT,
  tarif_harian        NUMERIC NOT NULL,
  tarif_kebersihan    NUMERIC DEFAULT 0,
  tarif_keamanan      NUMERIC DEFAULT 0,
  total_per_hari      NUMERIC GENERATED ALWAYS AS (tarif_harian + tarif_kebersihan + tarif_keamanan) STORED,
  is_active           BOOLEAN DEFAULT true
);

-- Pedagang
CREATE TABLE pedagang (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kode_pedagang       TEXT UNIQUE NOT NULL,
  nama                TEXT NOT NULL,
  nik                 TEXT,
  alamat              TEXT,
  no_hp               TEXT,
  no_hp_darurat       TEXT,
  lapak_id            UUID REFERENCES lapaks(id),
  jenis_dagangan      TEXT,
  tarif_retribusi_id  UUID REFERENCES tarif_retribusi(id),
  tanggal_mulai       DATE,
  foto_url            TEXT,
  qr_code             TEXT,
  status              TEXT DEFAULT 'aktif',  -- aktif | nonaktif | bermasalah
  is_active           BOOLEAN DEFAULT true,
  created_at          TIMESTAMPTZ DEFAULT now()
);

-- Kategori
CREATE TABLE kategori (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama            TEXT NOT NULL,
  jenis           TEXT NOT NULL,         -- pemasukan | pengeluaran
  kode_akun       TEXT,
  warna           TEXT,
  deskripsi       TEXT,
  is_active       BOOLEAN DEFAULT true
);

-- Vendor
CREATE TABLE vendor (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama            TEXT NOT NULL,
  npwp            TEXT,
  alamat          TEXT,
  kontak_person   TEXT,
  telepon         TEXT,
  kategori        TEXT,
  is_active       BOOLEAN DEFAULT true
);

-- Metode Pembayaran
CREATE TABLE metode_pembayaran (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama        TEXT NOT NULL,
  is_default  BOOLEAN DEFAULT false,
  is_active   BOOLEAN DEFAULT true
);

-- Rekening Bank
CREATE TABLE rekening_bank (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_bank       TEXT NOT NULL,
  nomor_rekening  TEXT NOT NULL,
  atas_nama       TEXT NOT NULL,
  saldo_awal      NUMERIC DEFAULT 0,
  is_active       BOOLEAN DEFAULT true
);

-- Transaksi (core entity)
CREATE TABLE transaksi (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nomor_transaksi     TEXT UNIQUE NOT NULL,        -- IN-/OUT-YYYYMMDD-XXXX
  jenis               TEXT NOT NULL,                -- pemasukan | pengeluaran
  tanggal             DATE NOT NULL,
  jam                 TIME,
  kategori_id         UUID REFERENCES kategori(id),
  sub_kategori        TEXT,
  pedagang_id         UUID REFERENCES pedagang(id),
  vendor_id           UUID REFERENCES vendor(id),
  lapak_id            UUID REFERENCES lapaks(id),
  periode             TEXT,                         -- "Januari 2026" untuk sewa
  jumlah              NUMERIC NOT NULL,
  metode_pembayaran_id UUID REFERENCES metode_pembayaran(id),
  rekening_id         UUID REFERENCES rekening_bank(id),
  no_referensi        TEXT,
  deskripsi           TEXT,
  status              TEXT DEFAULT 'tercatat',      -- tercatat | menunggu_approval | diverifikasi | dibatalkan
  petugas_id          UUID REFERENCES users(id),
  approver_id         UUID REFERENCES users(id),
  approved_at         TIMESTAMPTZ,
  is_deleted          BOOLEAN DEFAULT false,
  deleted_by          UUID,
  deleted_at          TIMESTAMPTZ,
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_transaksi_tanggal ON transaksi(tanggal DESC);
CREATE INDEX idx_transaksi_jenis ON transaksi(jenis);
CREATE INDEX idx_transaksi_pedagang ON transaksi(pedagang_id);
CREATE INDEX idx_transaksi_petugas ON transaksi(petugas_id);
CREATE INDEX idx_transaksi_kategori ON transaksi(kategori_id);

-- Lampiran (bukti)
CREATE TABLE transaksi_lampiran (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaksi_id    UUID REFERENCES transaksi(id) ON DELETE CASCADE,
  file_url        TEXT NOT NULL,
  file_name       TEXT,
  file_size       BIGINT,
  mime_type       TEXT,
  uploaded_by     UUID REFERENCES users(id),
  uploaded_at     TIMESTAMPTZ DEFAULT now()
);

-- Target Pemasukan
CREATE TABLE target_pemasukan (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kategori_id     UUID REFERENCES kategori(id),
  tahun           INT NOT NULL,
  bulan           INT NOT NULL,
  jumlah_target   NUMERIC NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- Anggaran Pengeluaran
CREATE TABLE anggaran (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kategori_id     UUID REFERENCES kategori(id),
  tahun           INT NOT NULL,
  bulan           INT NOT NULL,
  jumlah_anggaran NUMERIC NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- Setoran Petugas (ke Bendahara)
CREATE TABLE setoran (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nomor_setoran   TEXT UNIQUE NOT NULL,
  tanggal         DATE NOT NULL,
  petugas_id      UUID REFERENCES users(id),
  total_jumlah    NUMERIC NOT NULL,
  jumlah_transaksi INT,
  status          TEXT DEFAULT 'menunggu',  -- menunggu | diterima | bermasalah
  diterima_oleh   UUID REFERENCES users(id),
  diterima_at     TIMESTAMPTZ,
  catatan         TEXT,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE setoran_detail (
  setoran_id      UUID REFERENCES setoran(id) ON DELETE CASCADE,
  transaksi_id    UUID REFERENCES transaksi(id),
  PRIMARY KEY (setoran_id, transaksi_id)
);

-- Audit Trail
CREATE TABLE audit_log (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id),
  action      TEXT,                       -- create | update | delete | login | logout
  entity_type TEXT,                       -- transaksi | pedagang | master | user
  entity_id   UUID,
  old_value   JSONB,
  new_value   JSONB,
  ip_address  TEXT,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Notifications
CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id),
  type        TEXT,
  title       TEXT,
  message     TEXT,
  link        TEXT,
  is_read     BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Template Transaksi (untuk transaksi berulang)
CREATE TABLE template_transaksi (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_template   TEXT NOT NULL,
  jenis           TEXT NOT NULL,
  kategori_id     UUID,
  vendor_id       UUID,
  jumlah_default  NUMERIC,
  deskripsi       TEXT,
  user_id         UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ DEFAULT now()
);
```

---

## SECTION 14 — KEAMANAN & AUDITABILITY

### Authentication & authorization
- Login dengan username atau email + password
- JWT di httpOnly Secure SameSite=Strict cookie
- bcrypt password hashing (saltRounds: 12)
- Force password change pada first login
- Session timeout: 8 jam untuk pegawai, 4 jam untuk auditor
- Optional 2FA via WhatsApp OTP untuk Super Admin & Kepala Pasar

### Workflow guards
Server-side validation untuk setiap transaksi:
- Petugas pungut tidak bisa edit/hapus transaksi setelah diverifikasi
- Pengeluaran > Rp 500.000 wajib approval
- Hanya Bendahara/Kepala Pasar yang bisa verifikasi transaksi
- Auditor read-only access ke semua data

### Audit trail
Setiap perubahan transaksi tercatat:
- Siapa yang ubah, kapan, apa yang berubah
- Old value dan new value disimpan
- IP address, user agent
- Tidak ada hard delete — semua soft delete dengan jejak

### Backup & disaster recovery
- Backup otomatis harian ke cloud storage
- Retention: 30 hari rolling + monthly snapshot
- Tombol manual backup di Super Admin panel
- Test restore secara berkala

### Rate limiting
- Login: 5 attempts/menit per IP
- Pencatatan transaksi: 60/menit per user (cukup tinggi untuk petugas pungut)
- Export laporan: 10/jam per user

---

## SECTION 15 — UI SHELL & NAVIGATION

### Sidebar (240px → collapse 56px icon-only)

**UTAMA**
- Dashboard (`lucide LayoutDashboard`)
- Transaksi (`lucide ArrowLeftRight`)
- Pungut Retribusi (`lucide HandCoins`) — Petugas Pungut

**MANAJEMEN**
- Pedagang (`lucide Users`)
- Lapak / Kios (`lucide Store`)
- Vendor (`lucide Building`)

**KEUANGAN**
- Laporan (`lucide FileText`)
- Target & Anggaran (`lucide Target`)
- Setoran (`lucide HandCoins`)

**ADMIN**
- Master Data [collapsible]
- User Management (`lucide Users2`)
- Audit Log (`lucide ScrollText`)
- Pengaturan (`lucide Settings`)

**Bawah sidebar:**
- Avatar + nama + role badge
- Dropdown: Profil / Notifikasi / Logout

### Top Navbar
- Hamburger (mobile)
- Breadcrumb
- Saldo kas live (widget kecil)
- Cari cepat (Cmd+K)
- Theme toggle (sun/moon)
- Notification bell
- User avatar dropdown

### Color theming
- Primary: emerald-600
- Status warnings non-negotiable (green income, red expense)
- Mode gelap untuk operator yang bekerja malam hari
- Mode sederhana untuk pengguna lansia

### Responsive
| Breakpoint | Behavior |
|---|---|
| < 768px (mobile) | Bottom tab nav, form full-width, kartu menumpuk, optimized untuk petugas pungut keliling |
| 768–1024px (tablet) | Sidebar drawer, layout 1-2 kolom |
| > 1024px (desktop) | Sidebar penuh, layout multi-kolom |

### Accessibility
- Semua tombol keyboard-navigable
- Mode kontras tinggi available
- Font size adjustable di settings
- Screen reader friendly
- WCAG AA contrast minimum
- Bahasa Indonesia natural, hindari istilah teknis berlebih

---

## DELIVERABLE CHECKLIST

| Route | Halaman | Akses |
|---|---|---|
| `/login` | Login | Publik |
| `/dashboard` | Dashboard | Semua |
| `/display` | TV display mode | Publik (URL khusus) |
| `/transaksi` | Daftar transaksi | Semua |
| `/transaksi/pemasukan/baru` | Form pemasukan | Petugas+ |
| `/transaksi/pengeluaran/baru` | Form pengeluaran | Bendahara+ |
| `/transaksi/[id]` | Detail transaksi | Sesuai role |
| `/pedagang` | Daftar pedagang | Semua |
| `/pedagang/[id]` | Detail pedagang | Semua |
| `/pungut` | Mobile pungut retribusi | Petugas Pungut |
| `/laporan` | Laporan & report builder | Bendahara+ |
| `/anggaran` | Target & anggaran | Bendahara+ |
| `/setoran` | Daftar setoran ke bendahara | Petugas+ Bendahara |
| `/master/*` | Master data | Admin |
| `/admin/users` | User management | Super Admin |
| `/admin/audit-log` | Audit trail | Super Admin, Auditor |
| `/pengaturan` | Pengaturan sistem | Super Admin |
| `/profil` | Profil pengguna | Semua |

---

## ACCEPTANCE CRITERIA

Sistem siap rilis ketika:

1. ✅ Semua transaksi pemasukan & pengeluaran tercatat dengan benar
2. ✅ Petugas pungut bisa input retribusi via mobile dengan mudah, termasuk mode offline
3. ✅ Scan QR code pedagang langsung membuka form pungut dengan tarif auto-filled
4. ✅ Workflow approval pengeluaran besar (> Rp 500.000) berjalan benar
5. ✅ Format mata uang Rupiah konsisten di seluruh aplikasi (Rp 12.500.000)
6. ✅ Tanggal dalam Bahasa Indonesia (01 Mei 2026)
7. ✅ Dashboard menampilkan saldo real-time, grafik pemasukan/pengeluaran, top pedagang
8. ✅ 10 jenis laporan keuangan generate dengan benar dalam PDF & Excel
9. ✅ Buku Kas Umum format standar dengan debit/kredit/saldo
10. ✅ Pengingat WhatsApp otomatis ke pedagang yang menunggak
11. ✅ Setoran shift petugas pungut ke bendahara tercatat dengan benar
12. ✅ Master data CRUD untuk semua entitas dengan soft delete protection
13. ✅ User management dengan permission matrix per role
14. ✅ Audit trail mencatat setiap perubahan dengan before-after value
15. ✅ Backup otomatis harian berjalan
16. ✅ Print struk thermal printer berfungsi (jika tersedia)
17. ✅ Mobile responsive — terutama untuk halaman Pungut Retribusi
18. ✅ Mode offline berfungsi & sync saat online
19. ✅ Bahasa Indonesia natural dan ramah untuk pengguna non-teknis
20. ✅ Anggaran tracking dengan peringatan saat mendekati / melebihi limit
