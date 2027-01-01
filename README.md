# Md Wealth Resource

Website sewa kereta Md Wealth Resource (Shah Alam, Selangor & Kuala Lumpur).

- `index.html`: kandungan halaman
- `kredit.html`: kredit foto kereta (wajib dikekalkan, syarat lesen foto)
- `css/gaya.css`: reka bentuk (`css/tokens.css`: warna, fon dan jarak; `css/base.css`: peraturan asas)
- `img/kereta/kecil/` dan `img/kereta/sederhana/`: versi 480px dan 720px foto yang sama; tambah kedua-duanya juga bila tambah kereta
- `font/`: fon Barlow, disimpan sendiri (lesen OFL)
- `js/laman.js`: senarai kereta, pemilih kereta, slider tempoh, borang tempahan ke WhatsApp
- `img/kereta/`: foto contoh setiap model (latar telus, 1000px lebar)
- `img/kongsi.jpg`: gambar pratonton bila link dikongsi
- `img/brand/`: `logo.svg` (warna ikut latar melalui `color` dan `--sw`), `ikon.svg` dan `ikon-180.png` untuk ikon tab dan telefon

Untuk tambah atau tukar kereta, edit senarai `JENIS` dalam `js/laman.js` dan letak gambar
latar telus (`.webp`) dalam `img/kereta/`. Kereta pertama setiap jenis dipaparkan besar.
Harga sengaja tidak dipaparkan buat masa ini.

Live melalui GitHub Pages: https://ahmadhussam29609-svg.github.io/mdwealth-resources/

## Intro

Animasi logo (kira-kira 3 saat) dimainkan sekali setiap sesi pelayar. Untuk tengok semula, buka tetingkap incognito. Untuk mematikannya, buang `<script>` bertanda "Intro" dalam `<head>` di `index.html`.

## Aplikasi skrin utama

`manifest.webmanifest` menetapkan skrin penuh, latar pembuka hitam dan ikon. Selepas ia diubah, buang ikon lama di telefon dan pasang semula.
