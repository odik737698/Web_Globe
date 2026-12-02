<div align="center">

# 🌍 Web Globe

**Jelajahi dunia lewat globe 3D interaktif, langsung dari browser.**

Putar bumi, cari negara, dan lihat profilnya: detail, geografi, sampai negara tetangga.

![Next.js](https://img.shields.io/badge/Next.js-black?logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?logo=framer&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

[Demo](#-demo) · [Fitur](#-fitur) · [Instalasi](#-instalasi) · [Struktur Proyek](#-struktur-proyek)

</div>

---

## 📸 Demo

> Tambahkan tangkapan layar atau GIF di sini.
>
> ```md
> ![Tampilan Web Globe](docs/screenshot.png)
> ```
>
> Demo langsung: _(isi dengan tautan Vercel setelah deploy)_

## ✨ Fitur

- 🌐 **Globe 3D interaktif**: seret untuk memutar, dengan mode rotasi otomatis yang bisa dinyalakan atau dimatikan.
- 🔎 **Pencarian negara**: ketik nama negara dan langsung lompat ke lokasinya di globe.
- 🗺️ **Filter per benua**: Semua (250), Afrika, Amerika, Asia, Eropa, Oseania, dan Antartika.
- 📋 **Daftar negara**: modal berisi kartu negara yang bisa diklik untuk memilih negara.
- 📖 **Panel negara** dengan tiga tab:
  - **Detail**: informasi umum negara, ibu kota, dan populasi.
  - **Geografi**: data wilayah dan letak negara.
  - **Tetangga**: tombol navigasi cepat ke negara yang berbatasan.
- 🔗 **URL yang bisa dibagikan**: negara terpilih tercermin di URL (misalnya `?country=JPN`).
- 📴 **Data cadangan (fallback)**: snapshot data lokal dipakai saat API tidak tersedia.
- 🎞️ **Animasi halus** dengan Framer Motion.

## 🧰 Teknologi

| Kategori | Teknologi |
|---|---|
| Framework | [Next.js](https://nextjs.org/) (App Router) |
| Bahasa | [TypeScript](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) |
| Animasi | [Framer Motion](https://www.framer.com/motion/) |
| Data negara | [REST Countries](https://restcountries.com/) + snapshot JSON lokal |
| Kualitas kode | ESLint (`next lint`), `tsc --noEmit` |

## 🚀 Instalasi

### Prasyarat

- [Node.js](https://nodejs.org/) 18 atau lebih baru
- npm (sudah termasuk bersama Node.js)

### Langkah

```bash
# 1. Clone repositori
git clone https://github.com/odik737698/web-globe.git
cd web-globe

# 2. Pasang dependensi
npm install

# 3. Jalankan mode pengembangan
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser. Jika port 3000 sedang dipakai, Next.js akan memakai port lain dan menampilkannya di terminal.

## 📜 Skrip

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Membuat build production |
| `npm start` | Menjalankan hasil build production |
| `npm run lint` | Memeriksa kode dengan ESLint |
| `npx tsc --noEmit` | Memeriksa tipe TypeScript tanpa menghasilkan file |

## 🗂️ Struktur Proyek

```text
web-globe/
├── app/                  # Halaman dan routing (Next.js App Router)
├── components/
│   ├── GlobeViewer.tsx   # Render globe 3D dan interaksinya
│   └── CountryPanel.tsx  # Panel detail negara (Detail, Geografi, Tetangga)
├── lib/
│   └── countries.ts      # Pengambilan dan normalisasi data negara
├── scripts/
│   ├── smoke.mjs         # Smoke test UI dengan Chrome headless
│   └── smoke2.mjs        # Smoke test modal daftar negara dan navigasi
├── public/               # Aset statis
└── package.json
```

## 🧪 Pengujian

Proyek ini memakai smoke test sederhana berbasis Chrome headless (Chrome DevTools Protocol) untuk memastikan alur utama tetap berjalan:

1. Jalankan aplikasi (`npm run dev` atau `npm start`).
2. Pastikan URL di dalam skrip sesuai dengan port server yang berjalan.
3. Jalankan:

```bash
node scripts/smoke.mjs
node scripts/smoke2.mjs
```

Yang diuji: kanvas globe tampil, panel negara terbuka, pencarian bekerja, modal daftar negara terbuka, dan pemilihan negara memperbarui URL.

## ☁️ Deploy

Cara termudah adalah memakai [Vercel](https://vercel.com/):

1. Impor repositori GitHub ini di Vercel.
2. Biarkan pengaturan bawaan Next.js.
3. Klik **Deploy**.

## 🤝 Kontribusi

Saran dan perbaikan sangat diterima.

1. Fork repositori ini.
2. Buat cabang baru: `git checkout -b fitur/nama-fitur`
3. Commit perubahan: `git commit -m "Tambah fitur ..."`
4. Push ke cabang: `git push origin fitur/nama-fitur`
5. Buka Pull Request.

## 📄 Lisensi

Didistribusikan di bawah lisensi MIT. Tambahkan berkas `LICENSE` jika ingin menyertakannya secara resmi.

## 👤 Pembuat

**Andhika Eka Pratama (Odik)**
Mahasiswa Teknik Informatika, Institut Teknologi Garut

[![GitHub](https://img.shields.io/badge/GitHub-odik737698-181717?logo=github)](https://github.com/odik737698)

---

<div align="center">

Jika proyek ini bermanfaat, jangan lupa beri ⭐ di repositori ini.

</div>
