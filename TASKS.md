# Langkah Pengerjaan (diperbarui 18 Des 2026)

Satu prompt = satu percakapan agen baru (hemat kuota). Setelah tiap langkah: cek di browser, lalu `git add -A`, `git commit -m "..."`, `git push` (Vercel deploy otomatis).

## A. Persiapan (selesai)
- [x] Node, Git, Antigravity; create-next-app; Supabase (schema.sql + 002_jadwal.sql); signup dimatikan; admin pemilik dibuat; `.env.local`; repo GitHub.

## B. Sisa setup (kerjakan sebelum Prompt 3)
- [ ] 1. Vercel: Add New > Project > import `barber555` > isi 2 environment variable (URL dan publishable key) > Deploy. Catat alamat `.vercel.app`.
- [ ] 2. Supabase > Authentication > URL Configuration: Site URL = alamat Vercel. Redirect URLs: `https://ALAMAT-VERCEL/**` dan `http://localhost:3000/**`.
- [ ] 3. Admin kedua (mentor): Authentication > Users > Add user (centang Auto Confirm), lalu SQL Editor: `insert into public.admins select id from auth.users where email = 'EMAIL_MENTOR';`
- [ ] 4. Pastikan `public/` berisi `logo-gelap.svg`, `icon.svg`, dan `avatars/*.svg` (ambil dari `kit-555-v2.zip` bila belum).

## C. Prompt Antigravity
Buka folder `barber555`, kirim berurutan, satu percakapan baru tiap prompt.

### Prompt 1: Fondasi + Beranda (±1,5 jam)
```
Baca AGENTS.md, PRD.md, DESIGN.md. Matikan cacheComponents di next.config. Pasang @supabase/supabase-js dan @supabase/ssr, client Supabase (browser dan server), tema warna dan font sesuai DESIGN.md, layout dengan header berlogo dan footer, favicon dari public/icon.svg. Lalu buat halaman "/" persis seperti bagian Beranda di DESIGN.md: layanan dari tabel services, tim dari RPC list_barbers(), kartu Jam buka dengan chip Buka sekarang/Tutup (waktu Asia/Jakarta). Utamakan HP 360px. Belum perlu halaman lain.
```
### Prompt 2: Booking (±2 jam)
```
Baca PRD.md, DESIGN.md (bagian Booking dan Sukses), dan supabase/schema.sql. Buat "/booking" dan "/booking/sukses". Data: list_barbers(), get_days(p_service_id, p_barber_id) untuk status 3 hari, get_available_slots(p_date, p_service_id, p_barber_id) untuk jam, simpan lewat create_booking(p_service_id, p_name, p_phone, p_date, p_time, p_barber_id). "Siapa saja" = p_barber_id null. Yang on_leave tidak bisa dipilih. Hari penuh: tampilkan kotak pemberitahuan dan otomatis pilih hari tersedia berikutnya. Teks kunci jam dinamis (2 atau 3 jam). Muat ulang hari dan jam saat layanan atau tukang cukur berubah. Validasi form, tangani JAM_TIDAK_TERSEDIA. Tanpa tombol WhatsApp. Rencanakan dulu, tunggu persetujuan saya.
```
### Prompt 3: Login, reset password, Admin (±2 jam)
```
Baca PRD.md, DESIGN.md (bagian Masuk, Lupa password, Password baru, Admin), supabase/schema.sql. Buat "/admin/login", "/admin/lupa", "/auth/callback", "/admin/reset", dan "/admin" dengan Supabase Auth (@supabase/ssr). Login email+password dengan ikon mata tampil/sembunyi. Lupa password: resetPasswordForEmail dengan redirectTo ke /auth/callback (tukar code, lalu arahkan ke /admin/reset); /admin/reset memakai updateUser. Lindungi /admin di sisi server: harus login dan rpc is_admin bernilai true, selain itu arahkan ke /admin/login. Dashboard: empat kartu angka, tab 3 hari kerja, booking per tanggal (join nama layanan dan tukang cukur), ubah status, logout; tabel di desktop, kartu bertumpuk di HP. Jika batal lalu diaktifkan lagi dan jamnya sudah terisi, tampilkan pesan. Tanpa halaman daftar pelanggan.
```
### Prompt 4: Poles dan uji (±1 jam)
```
Uji alur di PRD bagian "Selesai jika" dengan lebar 360px. Perbaiki bug, status memuat/kosong/error, kontras teks, dan aksesibilitas dasar. Tambahkan title dan description tiap halaman. Jangan menambah fitur.
```

### Kalau ada error
```
Error ini muncul saat [langkah yang dilakukan]: [tempel pesan error]. Cari penyebabnya dulu, perbaiki seminimal mungkin, jangan ubah bagian lain.
```

## D. Cek akhir (±45 menit)
- [ ] Booking dari HP lewat alamat Vercel
- [ ] Booking jam yang sama dua kali ditolak; hari ke-2 tampil Penuh
- [ ] `/admin` tanpa login dialihkan ke login; admin pemilik dan admin mentor sama-sama bisa masuk
- [ ] Reset password diuji sekali (bonus; email bisa terhambat batas Supabase)
- [ ] Buka Supabase sebelum presentasi agar proyek tidak terjeda