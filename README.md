# Ternak Pintar

> **Kelola Peternakan Lebih Mudah, Pantau Ternak Lebih Cerdas.**

Ternak Pintar adalah platform manajemen peternakan digital yang membantu peternak mengelola peternakan secara efisien melalui dashboard terintegrasi. Platform menyediakan informasi terpusat tentang populasi ternak, kesehatan, jadwal pakan, catatan produksi, aktivitas peternakan, dan manajemen keuangan.

Dibangun dengan HTML5, CSS3, dan JavaScript murni (ES6+) — tanpa framework frontend, tanpa build tools, tanpa instalasi npm.

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Teknologi](#teknologi)
- [Struktur Proyek](#struktur-proyek)
- [Menjalankan Secara Lokal](#menjalankan-secara-lokal)
- [Akun Demo](#akun-demo)
- [Penerapan ke Produksi](#penerapan-ke-produksi)
- [Deployment](#deployment)
  - [Vercel](#deploy-ke-vercel)
  - [Netlify](#deploy-ke-netlify)
  - [GitHub Pages](#deploy-ke-github-pages)
- [Catatan Keamanan](#catatan-keamanan)
- [Lisensi](#lisensi)

---

## Fitur Utama

### Halaman Publik (Landing Page)
- Hero section dengan animasi halus
- Tentang Ternak Pintar
- Showcase 6 fitur utama
- Bagian manfaat
- Artikel terbaru (diambil dinamis dari localStorage)
- Testimoni (jelas dilabeli sebagai konten demonstrasi)
- Call-to-action menuju dashboard
- Footer lengkap dengan kontak

### Dashboard Peternak
1. **Dashboard Overview** — statistik agregat, grafik populasi & kesehatan, tren produksi & keuangan, aktivitas terbaru, pengingat mendatang
2. **Data Ternak** — CRUD penuh dengan ID unik, kategori, breed, berat, kondisi, foto (opsional), catatan. Pencarian, filter kategori, ekspor CSV
3. **Kesehatan Ternak** — catat gejala, diagnosis, pengobatan, dokter hewan, biaya, pemeriksaan berikutnya. Status otomatis sinkron ke data ternak
4. **Manajemen Pakan** — catat pemberian pakan harian + inventaris stok dengan ambang peringatan. Restock stok mencatat transaksi keuangan
5. **Produksi** — catat produksi (telur, susu, penambahan berat, penjualan). Tren 14 hari dengan grafik
6. **Keuangan** — pemasukan & pengeluaran terkategorisasi. Profit bulanan, margin, tren 6 bulan, breakdown pengeluaran
7. **Aktivitas Peternakan** — riwayat & jadwal mendatang. Filter per jenis aktivitas
8. **Laporan** — 6 jenis laporan (populasi, kesehatan, produksi, pakan, keuangan, aktivitas) dengan rentang tanggal, grafik, dan ekspor CSV + cetak
9. **Artikel** — CRUD artikel dengan kategori, status terbit/draf. Artikel terbit langsung tampil di landing page
10. **Pengaturan** — profil peternakan, statistik data, reset data demo

### Antarmuka
- Desain AgriTech modern dengan estetika bento-grid
- Palet warna earthy: Soft Cream, Forest Green, Sage Green, Warm Orange
- Tipografi: Plus Jakarta Sans (heading) + Inter (body)
- Animasi halus (reveal saat scroll, hover, transisi)
- Sepenuhnya responsif (desktop / tablet / mobile dengan sidebar off-canvas)
- Menghormati preferensi reduced-motion
- Empty state, loading state, validasi form, konfirmasi sebelum hapus, notifikasi toast
- Semua dalam Bahasa Indonesia

---

## Teknologi

| Kategori | Pustaka / Tool |
|---|---|
| Markup | HTML5 semantik |
| Styling | CSS3 (CSS variables, Flexbox, Grid) |
| Logika | Vanilla JavaScript (ES6+) — tanpa framework |
| Grafik | [Chart.js 4.4.1](https://www.chartjs.org/) via CDN |
| Ikon | [Lucide](https://lucide.dev/) via CDN + SVG inline |
| Penyimpanan | `localStorage` browser |
| Font | Plus Jakarta Sans + Inter via Google Fonts |

**Tidak ada build tools, tidak ada npm, tidak ada bundler.** Buka `index.html` langsung di browser dan aplikasi langsung berjalan.

> **Catatan struktur:** `index.html` adalah halaman utama (dashboard/aplikasi). Halaman publik (landing marketing) ada di `landing.html`, dan halaman login di `login.html`.

---

## Struktur Proyek

```
ternak-pintar/
│
├── index.html              # Halaman utama — shell dashboard (aplikasi)
├── landing.html            # Landing page publik (marketing)
├── login.html              # Halaman login demo
├── README.md               # Dokumentasi ini
├── vercel.json             # Konfigurasi Vercel
├── netlify.toml            # Konfigurasi Netlify
├── .nojekyll               # Nonaktifkan Jekyll untuk GitHub Pages
│
├── css/
│   ├── style.css           # Design system + landing page
│   ├── dashboard.css       # Admin dashboard styling
│   └── responsive.css      # Breakpoints mobile/tablet
│
├── js/
│   ├── main.js             # Landing interactions + utility global
│   ├── auth.js             # Autentikasi demo
│   ├── storage.js          # localStorage + sample data + CRUD generik
│   ├── dashboard.js        # App controller + Dashboard Overview + Settings
│   ├── livestock.js        # CRUD Data Ternak
│   ├── health.js           # CRUD Kesehatan
│   ├── feed.js             # CRUD Pakan + Inventaris
│   ├── production.js       # CRUD Produksi
│   ├── finance.js          # CRUD Keuangan
│   ├── activities.js       # CRUD Aktivitas
│   ├── reports.js          # Laporan & Analitik
│   └── articles.js         # CRUD Artikel
│
└── assets/
    ├── images/             # (kosong — siap untuk aset gambar)
    └── icons/
        ├── logo.svg        # Logo Ternak Pintar
        └── favicon.svg     # Favicon
```

### Alur Halaman

```
           ┌─ Pengguna anonim ──────────────┐
           │                                 │
           ▼                                 │
     landing.html  ───[Masuk Dashboard]──►  login.html
           ▲                                 │
           │                                 │ [Login berhasil]
           │                                 ▼
           │                              index.html (dashboard)
           │                                 │
           └──────[Lihat Situs Publik]──────┘
           ┌─────────────────────────────────┐
           │  Pengguna terautentikasi         │
           │  mengakses root URL              │
           └──────────────┬──────────────────┘
                          ▼
                   index.html (dashboard)
                          │
                  [butuh login?]
                          ▼
                    login.html
```

- **`/` (index.html)** — Halaman utama. Jika belum login, dialihkan ke login.html. Jika sudah login, langsung masuk dashboard.
- **`/landing.html`** — Halaman publik marketing (hero, fitur, testimoni, artikel). Bisa diakses tanpa login.
- **`/login.html`** — Halaman autentikasi demo. Setelah login, redirect ke `index.html`.

---

## Menjalankan Secara Lokal

Karena ini situs statis murni, ada beberapa cara:

### Opsi 1 — Buka langsung
Klik dua kali `index.html` di File Explorer. Browser akan membuka aplikasi.

> **Catatan:** Karena `index.html` sekarang adalah dashboard yang memerlukan login, browser akan mengalihkan ke `login.html` saat pertama dibuka. Gunakan akun demo di bawah. Untuk melihat halaman publik langsung, buka `landing.html`.
>
> Beberapa fitur localStorage bekerja paling baik saat dilayani via HTTP. Jika menemui masalah, gunakan opsi 2.

### Opsi 2 — Python HTTP server (paling mudah)
```bash
cd ternak-pintar
python3 -m http.server 8000
```
Buka browser ke `http://localhost:8000`

### Opsi 3 — Node.js (http-server)
```bash
npx http-server ternak-pintar -p 8000
```

### Opsi 4 — VS Code Live Server
Pasang ekstensi "Live Server", klik kanan `index.html` → "Open with Live Server".

---

## Akun Demo

Sistem login adalah **autentikasi demo** untuk mengeksplorasi aplikasi. Gunakan kredensial berikut:

| Field | Nilai |
|---|---|
| Email / Username | `peternak@ternakpintar.id` |
| Kata Sandi | `ternakpintar123` |

Saat pertama kali membuka dashboard, data demo lengkap (12 ternak, catatan kesehatan, pakan, produksi, transaksi keuangan, aktivitas, dan artikel) akan otomatis dimuat ke localStorage browser. Anda dapat mengedit, menambah, atau menghapus data — perubahan tersimpan di browser dan tetap ada setelah refresh.

Untuk mengembalikan data demo ke kondisi awal: **Pengaturan → Reset Data Demo**.

---

## Penerapan ke Produksi

Aplikasi ini dirancang agar mudah dikembangkan ke backend nyata. Lapisan `storage.js` mengisolasi semua akses data di belakang API sederhana:

```javascript
// Saat ini: localStorage
Storage.get(KEY), Storage.insert(KEY, data), Storage.update(KEY, id, patch), Storage.remove(KEY, id)

// Untuk produksi: ganti implementasi internal Storage dengan fetch() ke REST API.
// Antarmuka publik tetap sama, sehingga modul lain tidak perlu diubah.
```

Yang perlu ditambahkan untuk produksi:
- Backend (Node.js + Express, PHP, atau framework pilihan Anda)
- Otentikasi nyata dengan password hashing (bcrypt), JWT, atau session server-side
- Database (PostgreSQL, MySQL, MongoDB)
- HTTPS di seluruh endpoint
- Validasi & sanitasi input di server

---

## Deployment

### Deploy ke Vercel

1. **Via dashboard Vercel:**
   - Buat akun di [vercel.com](https://vercel.com) jika belum
   - Klik **Add New → Project**
   - Import repository GitHub yang berisi proyek ini
   - Vercel akan mendeteksi `vercel.json` secara otomatis
   - **Framework Preset:** Other (atau None)
   - **Build Command:** kosong (tidak ada build step)
   - **Output Directory:** `.` (root proyek)
   - Klik **Deploy**

2. **Via Vercel CLI:**
   ```bash
   npm i -g vercel
   cd ternak-pintar
   vercel
   ```
   Ikuti prompt. Vercel akan membaca `vercel.json` dan mendeploy sebagai situs statis.

File `vercel.json` sudah mengaktifkan `cleanUrls`, security headers, dan cache untuk aset statis.

---

### Deploy ke Netlify

1. **Via dashboard Netlify:**
   - Buat akun di [netlify.com](https://netlify.com)
   - Klik **Add new site → Deploy manually** (drag-and-drop folder proyek) **atau** **Import from Git**
   - Jika import dari Git:
     - **Build command:** kosong
     - **Publish directory:** `.` (root)
   - Netlify membaca `netlify.toml` untuk security headers & redirect

2. **Via Netlify CLI:**
   ```bash
   npm i -g netlify-cli
   cd ternak-pintar
   netlify deploy --prod
   ```

File `netlify.toml` sudah mengatur publish directory, security headers (X-Frame-Options, X-Content-Type-Options, Referrer-Policy), dan cache untuk `/assets/*`.

---

### Deploy ke GitHub Pages

1. **Push proyek ke repository GitHub:**
   ```bash
   cd ternak-pintar
   git init
   git add .
   git commit -m "Initial commit: Ternak Pintar"
   git branch -M main
   git remote add origin https://github.com/USERNAME/ternak-pintar.git
   git push -u origin main
   ```

2. **Aktifkan GitHub Pages:**
   - Buka repository di GitHub
   - **Settings → Pages**
   - **Build and deployment → Source:** Deploy from a branch
   - **Branch:** `main` / `(root)` → klik **Save**

3. **Tunggu 1-2 menit**, situs akan tersedia di:
   ```
   https://USERNAME.github.io/ternak-pintar/
   ```

4. **Penting — path relatif:**
   File `.nojekyll` sudah disertakan agar GitHub Pages tidak memproses folder `_` underscore dan tidak memfilter CSS/JS. Semua aset menggunakan path relatif (`css/`, `js/`, `assets/`) sehingga bekerja baik di root domain maupun subpath repository.

5. **Update setelah perubahan:**
   ```bash
   git add .
   git commit -m "Update"
   git push
   ```
   GitHub Pages akan otomatis membangun ulang.

---

## Catatan Keamanan

**PENTING:** Aplikasi ini menggunakan **autentikasi demo berbasis browser** dan `localStorage` untuk penyimpanan data. Hal-hal yang perlu dipahami:

- ❌ **TIDAK aman untuk produksi nyata.** Kata sandi disimpan hardcoded sebagai demo.
- ❌ **Data tidak terenkripsi.** Siapa pun dengan akses ke browser dapat melihat data.
- ❌ **Tidak ada otorisasi berbasis peran.** Hanya satu pengguna demo.
- ❌ **Data terikat ke satu browser.** Tidak disinkronkan antar perangkat.

Untuk penggunaan produksi nyata, sambungkan aplikasi ke backend dengan:
- Otentikasi server-side (JWT atau session)
- Penyimpanan database terenkripsi
- HTTPS
- Validasi & otorisasi di server

Aplikasi ini ideal untuk **demo, prototipe, pembelajaran, atau peternakan pribadi skala kecil** yang hanya diakses dari satu perangkat.

---

## Lisensi

Bebas digunakan untuk tujuan pribadi, pendidikan, dan komersial skala kecil. Tidak ada jaminan tersedia.

---

**Dibuat untuk peternak Indonesia.** 🐄🐐🐑🐔
