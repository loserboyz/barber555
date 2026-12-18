# Desain 5.55

Gaya: barbershop modern, gelap, hangat, bersih. Emas hanya sebagai aksen. Mockup acuan ada di claude.ai (Mockup UI 5.55 Barbershop); semua yang perlu ada di file ini.

## Warna
| Nama | Hex | Pakai |
|---|---|---|
| arang | #14110F | latar utama |
| permukaan | #211C18 | kartu, input |
| garis | #3A332D | pemisah, border |
| emas | #D4A24C | tombol utama, aksen, harga |
| krem | #F5EFE6 | teks |
| abu | #A89F94 | teks sekunder |
| hijau | #7BB274 | tersedia, buka, selesai |
| merah | #E8806E | penuh, batal, error |

Tombol emas memakai teks arang. Kartu non-aktif: opacity 0.75, jangan lebih redup (kontras teks abu minimal 4.5:1).

## Font
Judul: Montserrat 700. Isi: Inter 400/500/600. Pakai `next/font/google`.

## Komponen umum
- Radius 12px (kartu), 10px (input), tinggi tombol dan target sentuh minimal 44px (tombol utama 48px), jarak kelipatan 8px.
- Input: latar permukaan, border 2px garis, fokus border emas.
- Garis miring emas (motif logo) setinggi 10px hanya sebagai pemisah bagian (bawah header, antar bagian beranda).
- Chip status: pil kecil, latar gelap sewarna (hijau/emas/merah), teks warna penuh.
- Selalu ada status memuat, kosong, dan error.

## Halaman (lebar acuan HP 390px; tampil baik di 360px)
**Beranda `/`**: header (logo 5.55 kiri, tautan "Admin" abu kanan) > garis miring > hero (label emas kecil "BARBERSHOP · SENIN–SABTU", judul 34px "Pas Waktunya, Pas Gayanya.", satu kalimat, tombol "Booking Sekarang") > garis miring > "Tim 5.55" grid 2 kolom kartu tukang cukur > "Layanan" per kategori (label emas huruf besar; baris nama + durasi kiri, harga emas kanan, pemisah garis) > kartu **Jam buka** > garis miring > footer "5.55 Barbershop · demo fiktif untuk tugas".
- Kartu Jam buka (di bawah layanan, jangan dipindah): bingkai emas 2px, judul "Jam buka" dan chip hijau "Buka sekarang" (chip merah "Tutup" bila di luar jam; hitung dari waktu Asia/Jakarta), "Senin–Sabtu" abu dengan "10.00–21.00" emas 22px, garis, "Minggu" dengan "Tutup" merah.
- Kartu tukang cukur: avatar pixel 88px (`image-rendering: pixelated`, radius 8px), nama, "X kepala dilayani" (abu 12px), label "● Tersedia" (hijau) atau "● Sedang cuti" (abu; kartu opacity 0.75).

**Booking `/booking`**: header (← Kembali, judul "Booking") > 5 langkah bernomor (lingkaran emas berangka + judul 16px): 1 Pilih layanan (dikelompokkan per kategori; **pilihan ganda**, boleh memilih beberapa layanan dari kategori mana pun; tiap baris punya kotak centang, terpilih berbingkai emas dan centang emas; minimal 1, maksimal 6; bar bawah menampilkan jumlah layanan, total durasi, dan total harga), 2 Pilih tukang cukur (grid 2 kolom; kartu "Siapa saja" pertama, teks "Pilih yang paling kosong"; terpilih berbingkai emas; yang cuti nonaktif), 3 Pilih hari (3 kartu: hari singkat, tanggal, status Tersedia hijau / Penuh merah / Lewat abu; kartu penuh dan lewat nonaktif), 4 Pilih jam mulai (tiap 30 menit; grid 3 kolom; kosong = garis emas, dipilih = isi emas; teks bantu "Setiap booking mengunci jadwal tukang cukur selama N jam", N dihitung dari total durasi + 60 menit jeda, dibulatkan per 30 menit), 5 Data kamu (Nama, Nomor WhatsApp). Bar bawah menempel: ringkasan (layanan, tukang cukur, hari, jam) kiri, total emas kanan, tombol "Konfirmasi Booking".
- Bila hari yang dipilih penuh: kotak merah "Jadwal [hari, tanggal] sudah penuh. Silakan pilih hari lain, kami arahkan ke [hari berikutnya]." lalu otomatis pilih hari tersedia berikutnya.
- Bila terjadi JAM_TIDAK_TERSEDIA saat konfirmasi: pesan ramah, muat ulang daftar jam.

**Sukses `/booking/sukses`**: tengah layar; avatar tukang cukur terpilih 96px, judul "Booking berhasil!", kotak kode booking (border emas putus-putus, kode 38px emas berjarak huruf), kartu ringkasan (layanan, tukang cukur, waktu, total), tautan "Kembali ke beranda". Tanpa tombol WhatsApp.

**Masuk `/admin/login`**: ← Beranda dan logo kecil, garis miring, judul "Selamat datang kembali", kolom Email, kolom Password dengan **ikon mata** (tombol 44px) untuk tampil/sembunyi, "Ingat saya", tautan "Lupa password?", tombol "Masuk", tautan "Booking tanpa login". Tidak ada tab Daftar.
**Lupa password `/admin/lupa`**: judul "Lupa password?", kolom Email, tombol "Kirim tautan reset", kotak hijau "Tautan terkirim. Cek kotak masuk (dan folder spam)." setelah kirim.
**Password baru `/admin/reset`**: dua kolom password (Password baru, Ulangi) dengan ikon mata, tombol "Simpan password baru", penunjuk syarat (minimal 8 karakter, ada huruf dan angka, kedua kolom sama).

**Admin `/admin`**: header (logo kecil, "Dashboard Admin", tautan Keluar) > empat kartu angka (Booking hari ini, Menunggu, Selesai, Batal) > tab 3 hari kerja > daftar booking. Desktop: tabel (JAM, TUKANG CUKUR dengan avatar 32px, LAYANAN, PELANGGAN dengan nomor, STATUS chip, AKSI tombol Selesai/Batal). HP: tiap booking jadi kartu bertumpuk (jam + chip status di atas, layanan, tukang cukur beravatar, pelanggan, tombol aksi 44px).

## Aset
`public/logo-gelap.svg` (latar gelap), `public/logo-terang.svg`, `public/icon.svg` (favicon), `public/avatars/{fadjroel,sigit,kakjo,jessica,rio}.svg`.

## Header penuh lebar (revisi 18 Des)
- Header membentang selebar layar dengan padding samping 16px (HP) sampai 48px (desktop); isi halaman tetap di tengah dengan lebar maksimum.
- Tombol "← Kembali" menempel di pojok kiri header. Tautan "Admin" menempel di pojok kanan header sebagai tombol: bingkai emas 2px, radius 10px, tinggi 44px, ikon perisai/pengguna SVG di kiri teks, hover isi emas dengan teks arang. Logo atau judul halaman tetap di tengah.