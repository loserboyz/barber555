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
- Booking hanya lewat RPC `create_booking(p_service_ids integer[], p_name, p_phone, p_date, p_time, p_barber_id)`; jam kosong lewat `get_available_slots(p_date, p_service_ids integer[], p_barber_id)`; status hari lewat `get_days(p_service_ids integer[], p_barber_id)`; data tukang cukur lewat `list_barbers`. Satu booking bisa berisi banyak layanan (kolom `service_ids`). Jangan insert/select tabel `bookings` dari sisi pelanggan.
- Kunci hanya di `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Jangan pernah memakai secret/service_role key.
- Admin dicek lewat RPC `is_admin` di server, bukan sekadar sudah login. Reset password: `resetPasswordForEmail` dengan redirect ke `/auth/callback` lalu `/admin/reset`.
- Zona waktu: Asia/Jakarta. Harga format Rupiah.
- Setelah selesai: jalankan `npm run build`, perbaiki error, lalu laporkan singkat file yang berubah.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
