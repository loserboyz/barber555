# Desain 5.55

Gaya: barbershop modern, gelap, hangat, bersih.

## Warna
| Nama | Hex | Pakai |
|---|---|---|
| arang | #14110F | latar utama |
| permukaan | #211C18 | kartu, input |
| emas | #D4A24C | tombol utama, aksen |
| krem | #F5EFE6 | teks |
| abu | #A89F94 | teks sekunder |
| merah | #E06C5A | error, batal |

Tombol emas memakai teks arang.

## Font
Judul: Montserrat 700. Isi: Inter. Pakai `next/font/google`.

## Komponen
- Radius 12px, tinggi tombol minimal 44px, jarak kelipatan 8px.
- Layanan dikelompokkan per kategori.
- Tukang cukur: kartu berisi avatar pixel (`image-rendering: pixelated`), nama, "X kepala dilayani", label "Tersedia" (hijau #7BB274) atau "Sedang cuti" (abu, kartu redup, nonaktif). Grid 2 kolom di HP. Kartu "Siapa saja" di urutan pertama.
- Pilihan jam: grid 3 kolom (HP). Kosong = garis emas, dipilih = isi emas, jam yang tidak tersedia tidak ditampilkan.
- Garis miring emas (motif logo) hanya sebagai pemisah bagian.
- Selalu ada status memuat, kosong, dan error.

## Aset
`public/logo-gelap.svg` (untuk latar gelap), `public/logo-terang.svg`, `public/icon.svg` (favicon), `public/avatars/*.svg`.

## Belum diputuskan
Arah UI dan layout halaman, dibahas sebelum Prompt 2.
