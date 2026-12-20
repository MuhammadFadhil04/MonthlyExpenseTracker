# Monthly Expense Tracker

Aplikasi web statis untuk mencatat, memantau, dan menganalisis pengeluaran serta pemasukan bulanan secara cepat dan privat langsung dari browser. Dilengkapi anggaran bulanan & per kategori dengan peringatan batas, saldo per dompet, gamifikasi tanaman SVG interaktif, pencarian real-time, serta dirancang 100% di sisi klien (*client-side*) untuk di-deploy ke **GitHub Pages** maupun **Vercel / Cloudflare Pages / Netlify**.

## Fitur Utama

- **Ringkasan Keuangan & Dompet:** Menampilkan total pemasukan, total pengeluaran, sisa saldo, serta arus kas per dompet (`Tunai`, `Rekening Bank`, `E-Wallet`) pada bulan aktif secara *real-time*.
- **Anggaran Bulanan & Per Kategori:** Atur batas pengeluaran bulanan total dan per kategori, lengkap dengan progress bar dan peringatan otomatis saat pemakaian mencapai `80%` (`Mendekati Batas`) atau `100%` (`Melebihi Batas`).
- **Gamifikasi Tanaman Interaktif:** Visual tanaman SVG yang bertumbuh tahap demi tahap (Benih → Tunas → Tanaman Muda → Berbunga → Pohon Berbuah) selaras dengan jumlah transaksi tercatat.
- **Pencarian, Filter & Undo:** Saring riwayat berdasarkan bulan, tipe, kategori, akun/dompet, kata kunci catatan, serta tombol **Urungkan** (Undo) saat menghapus transaksi.
- **Tren 6 Bulan & Insight Otomatis:** Grafik batang 6 bulan terakhir (Pemasukan vs Pengeluaran), rata-rata pengeluaran harian, perbandingan vs bulan lalu, kategori terbesar, dan rasio tabungan.
- **Penyimpanan Lokal Privat & Ekspor Data:** Semua data tersimpan di `localStorage` (`grow_expense_data_v1`) tanpa backend, dilengkapi tombol ekspor/impor **JSON** dan ekspor **CSV**.
- **Desain Responsif & Tema Editorial Velvet Maroon:** Tampilan *mobile-first* dengan latar **Silky Velvet Maroon**, kartu & tombol **Warm Ivory**, tipografi `Newsreader` + `DM Sans`, dan aksesibilitas keyboard penuh.

## Teknologi yang Digunakan

- **React 19** & **Vite 6** (SPA statis cepat dengan `base: './'`)
- **Tailwind CSS v4** (`@tailwindcss/vite` + token warna Velvet Maroon & Warm Ivory)
- **Inline SVG** untuk ikon dan ilustrasi tanaman interaktif
- **Web Storage API (`localStorage`)** untuk persistensi data lokal
- **GitHub Actions & GitHub Pages** untuk build dan deployment otomatis

## Struktur Proyek

```text
monthly-expense-tracker/
├── .github/
│   └── workflows/
│       └── deploy.yml          # Workflow build & deploy ke GitHub Pages
├── src/
│   ├── components/
│   │   ├── BudgetCard.jsx      # Kartu & modal anggaran bulanan/kategori
│   │   ├── Icons.jsx           # Ikon SVG & komponen PlantSVG 5 tahap
│   │   ├── TransactionModal.jsx# Modal form transaksi + quick-add nominal
│   │   └── TrendChartCard.jsx  # Grafik tren 6 bulan & insight bulanan
│   ├── lib/
│   │   ├── finance.js          # State, validasi, metrik anggaran, & CSV
│   │   └── finance.test.mjs    # Unit assertion logika keuangan
│   ├── App.jsx                 # Komponen utama dashboard
│   ├── index.css               # Tailwind v4 & token tema Velvet Maroon
│   └── main.jsx                # Entry point React
├── index.html                  # Template HTML utama Vite
├── package.json                # Dependensi & skrip npm
├── vite.config.js              # Konfigurasi Vite (base: './')
├── README.md                   # Dokumentasi utama proyek
├── DESIGN.md                   # Panduan sistem desain UI/UX dan skema data
├── GEMINI.md                   # Aturan teknis dan panduan untuk Google Antigravity Agent
└── DEPLOYMENT.md               # Panduan deploy ke GitHub Pages
```

## Menjalankan Secara Lokal

1. **Clone repositori & pasang dependensi:**
   ```bash
   git clone https://github.com/MuhammadFadhil04/MonthlyExpenseTracker.git
   cd MonthlyExpenseTracker
   npm install
   ```
2. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
3. **Uji logika & build produksi:**
   ```bash
   npm test
   npm run build
   npm run preview
   ```

## Lisensi

Proyek ini dirilis di bawah lisensi MIT. Silakan gunakan dan modifikasi sesuai kebutuhan.
