# Riwayat Perubahan

## v8 (18 Des 2026)
- Gerbang login sebelum `/booking`: pengguna tanpa sesi dan tanpa cookie `tamu` diarahkan ke `/masuk?next=/booking`.
- Opsi "Lanjut tanpa akun" di `/masuk` lewat `GET /masuk/tamu` (menyetel cookie `tamu=1` 2 jam) dengan catatan "Booking tidak tersimpan di akun".
- Redirect parameter `next` (tervalidasi path internal) setelah masuk/daftar; pengguna login langsung ke `/booking` dengan nama dan WhatsApp terisi otomatis.

## v7 (18 Des 2026)
- Akun pelanggan: daftar dan masuk dengan email, halaman /akun (Booking saya), kolom bookings.user_id dan RLS lihat milik sendiri (supabase/004_akun.sql).
- Booking tamu tetap berfungsi. Konfirmasi email dimatikan.

## v6 (18 Des 2026)
- Booking multi layanan: kolom service_ids, durasi dan harga dijumlahkan (supabase/003_multi_layanan.sql).
- RPC baru memakai array: create_booking, get_available_slots, get_days (p_service_ids). Versi lama dihapus.
- Jam mulai tiap 30 menit; kunci jadwal = durasi + 60 menit jeda (dibulatkan per 30 menit).
- Header penuh lebar: Kembali di pojok kiri, Admin berbentuk tombol di pojok kanan.

## v5 (18 Des 2026)
- UI final (mockup 5.55): halaman login admin, lupa dan reset password (bonus), ikon mata, kartu jam buka disorot, admin versi HP berupa kartu.
- Pelanggan tetap tamu tanpa akun; admin bisa lebih dari satu (pemilik dan mentor).
- Tombol WhatsApp di halaman sukses dihapus; booking 3 hari kerja via get_days; teks kunci jam dinamis (2 atau 3 jam).
- PRD, DESIGN, TASKS, AGENTS diperbarui (Prompt digabung jadi 4).

## v4 (18 Des 2026)
- Jeda tukang cukur 2/3 jam, 3 hari kerja, hari ke-2 penuh untuk uji mentor (002_jadwal.sql).

## v3 (18 Des 2026)
- Ruang VIP dihapus; menjadi 5 kursi Reguler.
- Tambah pilihan tukang cukur + opsi "Siapa saja".
- 5 tukang cukur dengan avatar pixel; Bang Rio berstatus cuti.
- Jumlah dilayani: angka contoh (17, 12, 9, 14, 6) + booking selesai.

## v2 (18 Des 2026)
- Buka Senin-Sabtu 10.00-21.00; 12 layanan; ruang Reguler dan VIP.

## v1 (17 Des 2026)
- Kit awal: logo, PRD, DESIGN, TASKS, schema.