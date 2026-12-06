# SAGARA

Web asisten perawatan dan breeding hewan air (akuarium dan kolam) berbasis AI chatbot.
Proyek ini adalah tugas besar mata kuliah **Desain Web** dan **khusus front-end**: tidak ada backend dan database.
Semua data berupa data contoh (mock) yang disimpan di `localStorage` browser.

## Cara menjalankan (localhost)

Syarat: Node.js 22.18+ atau 24.12+.

```bash
npm install
npm run dev
```

Buka http://localhost:5173 di browser.

## Akun demo

| Email | Kata sandi |
|---|---|
| demo@sagara.id | sagara123 |

Akun demo sudah berisi dua wadah contoh. Akun baru bisa dibuat lewat halaman **Daftar**; akun baru dimulai kosong (tanpa wadah) dengan paket **Gratis**.

Untuk mengembalikan data awal: DevTools → Application → Local Storage → hapus kunci yang diawali `sagara`.

## Teknologi

| Teknologi | Kegunaan |
|---|---|
| Vue 3 (Composition API, `<script setup>`) | Komponen dan halaman |
| Vue Router | Navigasi SPA dan penjaga halaman (login / mode jelajah) |
| Pinia | State bersama: akun, wadah aktif, modal ajakan daftar |
| Tailwind CSS v4 (`@tailwindcss/vite`) | Styling dengan design token warna dari Figma (`src/assets/main.css`) |
| Font Awesome (npm) | Ikon |
| Vite | Dev server dan build |
| Font Inter | Tipografi |
| SVG + CSS animation | Maskot Sagi dan ilustrasi akuarium (beranimasi, tanpa library) |

## Fitur utama

- **Landing page (Beranda)**: penjelasan singkat, fitur utama, paket harga, tombol Masuk/Daftar. Bisa dibuka tanpa login.
- **Mode jelajah**: tombol "Jelajahi SAGARA dulu" membuka aplikasi tanpa login dan tanpa data. Fitur yang butuh akun (tambah wadah, profil, upgrade, dll.) memunculkan modal ajakan daftar.
- **Manajemen wadah**: daftar wadah, detail, hapus (dengan konfirmasi), serta tambah/edit lewat **form bertahap 5 langkah** (nama → jenis & volume → hewan → suhu & pH → ringkasan) dengan validasi per langkah.
- **Chatbot per wadah**: pilih wadah aktif, lalu bertanya; jawaban menyesuaikan data wadah (mock).
- **Analisis foto**: unggah foto JPG/PNG (maks. 5 MB), hasil analisis contoh, lalu bisa dilanjutkan ke chatbot.
- **Riwayat**: riwayat chat dan analisis foto per wadah, bisa dihapus.
- **Langganan**: status kuota, pilihan paket (Gratis, Hobi, Pembudidaya), simulasi pembayaran lewat modal.
- **Profil**: ubah nama, email, dan kata sandi; menampilkan paket aktif dan masa berlakunya.
- **Maskot Sagi**: menyapa (beranda), mencatat (tampilan kosong), bingung (error), merayakan (wadah pertama berhasil dibuat).

## Pemetaan requirement

| Requirement | Penerapan |
|---|---|
| Vue 3 Composition API | Semua komponen dan halaman memakai `<script setup>` |
| Tailwind CSS | Dipasang lewat npm; warna mengikuti design token Figma di `src/assets/main.css` |
| Vue Router, min. 5 halaman | 12 halaman pengguna (13 route) di `src/router/index.js` |
| Min. 8 komponen, termasuk header & footer | 16 komponen di `src/components` (lihat tabel di bawah), termasuk `AppHeader` dan `AppFooter` |
| Navbar berfungsi | `SidebarNav` (tablet/desktop) dan `BottomNav` (HP, 5 menu); profil lewat nama pengguna di sidebar / ikon profil di header HP |
| Responsif HP, tablet, desktop | Breakpoint Tailwind `sm`, `md`, `lg`, `xl`, `2xl`; dicek di 390px, 768px, 1440px, 1920px |
| Min. 2 fitur interaktif (form & modal) | Form: login, daftar, form wadah bertahap, profil, chat, unggah foto. Modal: konfirmasi hapus, simulasi pembayaran, ajakan daftar |
| Min. 3 gambar/ikon | Logo (`public/img`), ikon Font Awesome, maskot Sagi dan ilustrasi akuarium (SVG) |
| Layout flex/grid, bukan `<table>` | Seluruh layout memakai flex dan grid; `<table>` hanya untuk data tabel riwayat pembayaran (bisa digeser di HP) |
| Aksesibilitas | Label form terhubung ke input, fokus keyboard terlihat, link "Lewati ke isi halaman", `aria-label` pada tombol ikon, `role="alert"` untuk error, fokus pindah ke pertanyaan baru di form bertahap, target sentuh min. 44px, animasi dimatikan saat `prefers-reduced-motion` |

## Komponen

| Komponen | Fungsi |
|---|---|
| `AppLayout` | Kerangka halaman: sidebar/header, isi, footer selalu di bawah, nav bawah |
| `AppHeader` | Header HP: logo, ikon profil + Keluar, atau label Mode jelajah + Masuk |
| `AppFooter` | Footer copyright |
| `SidebarNav` | Menu samping tablet/desktop, nama pengguna (ke Profil) dan Keluar |
| `BottomNav` | Menu bawah HP (5 menu) |
| `BrandLogo` | Logo dan nama SAGARA |
| `PageCard` | Kartu putih pembungkus setiap halaman (judul, deskripsi, tombol aksi) |
| `WadahCard` | Kartu ringkas satu wadah di Dashboard |
| `WadahKosong` | Tampilan "belum ada wadah" dengan tombol besar Tambah wadah |
| `EmptyState` | Tampilan kosong / gagal dimuat dengan Sagi |
| `PesanError` | Pesan error singkat dengan Sagi bingung |
| `ConfirmDialog` | Modal konfirmasi (hapus, simulasi pembayaran) |
| `AjakLoginDialog` | Modal ajakan daftar di mode jelajah |
| `TamuBanner` | Banner ajakan Sagi di mode jelajah (bisa ditutup) |
| `SagiMaskot` | Maskot Sagi (SVG + animasi CSS) dengan 4 ekspresi |
| `HeroAkuarium` | Ilustrasi Sagi di dalam akuarium untuk Beranda, Masuk, dan Daftar |

`menu.js` berisi daftar menu yang dipakai bersama oleh `SidebarNav` dan `BottomNav`.

## Halaman (route)

| Route | Isi |
|---|---|
| `/` | Beranda (landing page), bisa dibuka tanpa login |
| `/login` | Masuk |
| `/registrasi` | Daftar akun baru |
| `/dashboard` | Wadah Saya: daftar wadah dan kuota |
| `/wadah/tambah` | Form tambah wadah bertahap |
| `/wadah/:id` | Detail wadah |
| `/wadah/:id/edit` | Form edit wadah (alur sama dengan tambah) |
| `/chatbot` | Chatbot untuk wadah aktif |
| `/analisis-foto` | Unggah dan analisis foto |
| `/riwayat` | Daftar riwayat per wadah |
| `/riwayat/:idWadah` | Riwayat chat dan analisis foto satu wadah |
| `/langganan` | Kuota, paket, dan simulasi pembayaran |
| `/profil` | Data akun dan ganti kata sandi |

Di mode jelajah, route yang butuh akun (tambah/edit/detail wadah, detail riwayat, profil) tidak dibuka dan diganti modal ajakan daftar.

## Struktur folder penting

```
src/
├── assets/main.css    design token warna dan font (Tailwind)
├── components/        komponen yang dipakai ulang
├── router/index.js    daftar route dan penjaga halaman
├── services/
│   ├── api.js         API tiruan (mock) berbasis localStorage
│   └── mockData.js    data contoh: wadah, hewan, parameter air, chat, paket
├── stores/            Pinia: auth (akun & mode jelajah), wadah, ajakan
└── views/             satu file per halaman
public/img/            logo dan gambar contoh foto analisis
```

## Batasan

- Jawaban chatbot dan hasil analisis foto berupa **skrip contoh**, bukan AI sungguhan.
- Pembayaran langganan hanya **simulasi**; tidak ada uang yang ditarik.
- Fitur **reset / lupa kata sandi belum ada**.
- Data hanya tersimpan di `localStorage` browser yang dipakai.
