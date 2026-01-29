# Panduan Integrasi Supabase

Dokumen ini berisi langkah-langkah untuk menghubungkan aplikasi Next.js Anda ke proyek Supabase.

## Langkah 1: Siapkan Proyek Supabase

1.  Buka [supabase.com](https://supabase.com/) dan buat akun atau login.
2.  Buat proyek baru. Simpan informasi **Project URL** dan **`anon` public key**. Anda akan memerlukannya nanti.

## Langkah 2: Jalankan Skema SQL

1.  Di dasbor Supabase proyek Anda, buka **SQL Editor**.
2.  Buka file `docs/supabase_schema.sql` yang ada di proyek ini.
3.  Salin seluruh konten dari file tersebut.
4.  Tempelkan ke dalam SQL Editor di Supabase, lalu klik **Run**.

Perintah ini akan melakukan semua hal berikut:
*   Membuat semua tabel (`kampus`, `santri`, `users`, `activity_logs`).
*   Membuat tipe data kustom (ENUMs) yang diperlukan.
*   Mengaktifkan Row Level Security (RLS) untuk semua tabel.
*   Membuat semua kebijakan (policies) keamanan untuk mengatur hak akses baca dan tulis.

## Langkah 3: Konfigurasi Variabel Lingkungan

1.  Di root direktori proyek Anda, buat file baru bernama `.env.local`.
2.  Salin konten dari file `.env.local.example` ke dalamnya (jika belum ada).
3.  Ganti nilai placeholder dengan **Project URL** dan **`anon` public key** dari proyek Supabase Anda.

File `.env.local` Anda akan terlihat seperti ini:
```
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

## Langkah 4: Instal Dependensi & Jalankan Aplikasi

1.  Buka terminal di root proyek Anda dan jalankan:
    ```bash
    npm install
    ```
2.  Setelah instalasi selesai, jalankan server pengembangan:
    ```bash
    npm run dev
    ```

Aplikasi sekarang akan terhubung ke database Supabase Anda dengan aman.

## Langkah 5: Hapus File Firebase (Opsional)

Untuk membersihkan proyek, Anda dapat menghapus folder dan file yang berhubungan dengan Firebase, karena sudah tidak digunakan lagi:
*   Folder: `src/firebase`
*   File: `firestore.rules`
*   File: `firebase.json` (jika ada)

Selesai! Aplikasi Anda sekarang berjalan dengan Supabase sebagai backend.
