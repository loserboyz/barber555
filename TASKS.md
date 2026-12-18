# Langkah Pengerjaan

Centang tiap langkah. Satu prompt = satu percakapan agen baru (hemat kuota). Setelah tiap langkah: cek di browser, lalu commit.

## A. Persiapan (±1 jam)
- [ ] 1. Pastikan Node.js LTS, Git, dan Antigravity terpasang.
- [ ] 2. Di terminal: `npx create-next-app@latest barber555 --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm`
- [ ] 3. Ekstrak `kit-555.zip` ke dalam folder `barber555` (timpa `AGENTS.md` bawaan jika ada).
- [ ] 4. Supabase: New project (region Singapore) > SQL Editor > tempel `supabase/schema.sql` > Run.
- [ ] 5. Supabase > Authentication: matikan pendaftaran user baru. Lalu Users > Add user (email + password pemilik).
- [ ] 6. SQL Editor: `insert into public.admins select id from auth.users where email = 'EMAIL_PEMILIK';`
- [ ] 7. Buat `.env.local` berisi URL dan publishable key dari Supabase (lihat `.env.example`).

## B. Deploy awal (±30 menit)
- [ ] 8. Buat repo GitHub, push.
- [ ] 9. Vercel > Add New Project > import repo > isi 2 environment variable yang sama > Deploy.

Sesudah ini, setiap push otomatis ter-deploy.

## C. Prompt Antigravity
Buka folder `barber555`, lalu kirim berurutan.

### Prompt 1: Fondasi (±45 menit)
```
Baca AGENTS.md, PRD.md, DESIGN.md. Buat fondasi saja: pasang @supabase/supabase-js dan @supabase/ssr, client Supabase (browser dan server), tema warna dan font sesuai DESIGN.md, layout dengan header berlogo dan footer, favicon dari public/icon.svg. Belum perlu halaman fitur.
```
### Prompt 2: Beranda (±45 menit)
```
Baca PRD.md dan DESIGN.md. Buat halaman "/" sesuai PRD. Daftar layanan diambil dari tabel services. Utamakan tampilan HP.
```
### Prompt 3: Booking (±2 jam)
```
Baca PRD.md, DESIGN.md, supabase/schema.sql dan 002_jadwal.sql. Buat "/booking" dan "/booking/sukses". Urutan: layanan, tukang cukur, hari, jam, data diri. Hari dari get_days (status tersedia/penuh/lewat; penuh dan lewat tampil nonaktif dengan pemberitahuan), jam dari get_available_slots, simpan lewat create_booking. Tangani JAM_TIDAK_TERSEDIA. Rencanakan dulu, tunggu persetujuan saya.persetujuan saya.
```
### Prompt 4: Admin (±2 jam)
```
Baca PRD.md dan supabase/schema.sql. Buat "/admin/login" dan "/admin" dengan Supabase Auth. Lindungi /admin di sisi server dan cek rpc is_admin. Tampilkan booking per tanggal (join nama layanan), ubah status, logout. Jika batal lalu diaktifkan lagi dan jamnya sudah terisi, tampilkan pesan.
```
### Prompt 5: Poles dan uji (±1 jam)
```
Uji alur di PRD bagian "Selesai jika" dengan lebar 360px. Perbaiki bug, status memuat/kosong/error, dan aksesibilitas dasar. Tambahkan title dan description. Jangan menambah fitur.
```

### Kalau ada error
```
Error ini muncul saat [langkah yang dilakukan]: [tempel pesan error]. Cari penyebabnya dulu, perbaiki seminimal mungkin, jangan ubah bagian lain.
```

## D. Cek akhir (±45 menit)
- [ ] Booking dari HP lewat alamat Vercel
- [ ] Booking jam yang sama dua kali ditolak
- [ ] `/admin` tanpa login dialihkan ke login
- [ ] Buka Supabase sebelum presentasi agar proyek tidak terjeda
