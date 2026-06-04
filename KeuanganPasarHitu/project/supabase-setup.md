Petunjuk Pengaturan Supabase untuk menyimpan `transaksi`

1. Buat project di https://app.supabase.com dan catat `Project URL` dan `anon/public API key`.
2. Buat tabel `transaksi` dengan kolom minimal:
   - id: text (primary key) atau uuid
   - no: text
   - jenis: text
   - tanggal: timestamptz
   - kategori: jsonb
   - pedagang: jsonb
   - deskripsi: text
   - jumlah: numeric
   - metode: text
   - petugas: jsonb
   - status: text
   - vendor: text

   Contoh SQL:

   CREATE TABLE public.transaksi (
     id text primary key,
     no text,
     jenis text,
     tanggal timestamptz,
     kategori jsonb,
     pedagang jsonb,
     deskripsi text,
     jumlah numeric,
     metode text,
     petugas jsonb,
     status text,
     vendor text
   );

3. Atur Row Level Security (RLS) jika ingin akses terbatas. Untuk pengujian cepat, non-aktifkan RLS atau tambahkan policy `ALLOW anon to select, insert`.

4. Salin `Project URL` dan `anon/public API key` ke `project/supabaseClient.js` pada konstanta `SUPABASE_URL` dan `SUPABASE_ANON_KEY`.

5. Struktur data yang dikirim dari aplikasi akan berisi objek JSON pada kolom `kategori`, `pedagang`, dan `petugas`. Pastikan kolom tersebut bertipe `jsonb`.

6. Setelah konfigurasi, buka aplikasi (`Pasar Hitu.html`) — aplikasi akan memuat transaksi dari Supabase dan menyimpan transaksi baru secara otomatis ketika pengguna menambahkan transaksi melalui antarmuka.

Catatan keamanan: kunci `anon` bersifat publik untuk akses klien, tetapi pastikan kebijakan tabel di Supabase sesuai kebutuhan produksi. Untuk lingkungan produksi gunakan autentikasi dan policy yang tepat.