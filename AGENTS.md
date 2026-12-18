# Aturan Proyek 5.55 Barbershop

Baca `PRD.md` sebelum mengerjakan fitur, `DESIGN.md` sebelum membuat tampilan, `supabase/schema.sql` sebelum menyentuh data.

## Stack
Next.js (App Router, TypeScript), Tailwind CSS, Supabase (`@supabase/supabase-js`, `@supabase/ssr`), deploy di Vercel.

## Aturan
- Next.js di sini versi baru: sebelum menulis kode, baca panduan terkait di `node_modules/next/dist/docs/`.
- Jangan pakai Cache Components. Halaman yang mengambil data Supabase harus dirender dinamis.
- Kerjakan hanya tugas yang diminta. Jangan menambah fitur atau library di luar kebutuhan.
- Semua teks antarmuka berbahasa Indonesia. Utamakan tampilan HP (lebar 360px).
- Jangan mengubah skema database. Kalau perlu, jelaskan alasannya dan tunggu persetujuan.
- Booking hanya lewat RPC `create_booking`; jam kosong lewat `get_available_slots`; data tukang cukur lewat `list_barbers`. Jangan insert/select tabel `bookings` dari sisi pelanggan.
- Kunci hanya di `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Jangan pernah memakai secret/service_role key.
- Zona waktu: Asia/Jakarta. Harga format Rupiah.
- Setelah selesai: jalankan `npm run build`, perbaiki error, lalu laporkan singkat file yang berubah.
- Daftar hari dan statusnya hanya dari RPC get_days(p_service_id, p_barber_id). Jangan hitung tanggal di frontend. Skema ada di schema.sql dan 002_jadwal.sql.
