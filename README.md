# Monthly Expense Tracker

Aplikasi web statis sederhana untuk mencatat, memantau, dan menganalisis pengeluaran serta pemasukan bulanan secara cepat dan privat langsung dari browser. Dilengkapi dengan fitur gamifikasi tanaman interaktif yang bertumbuh setiap kali transaksi dicatat, serta dirancang 100% di sisi klien (*client-side*) untuk di-hosting gratis menggunakan **GitHub Pages**.

## Fitur Utama

- **Ringkasan Keuangan Bulanan:** Menampilkan total pemasukan, total pengeluaran, dan sisa saldo pada bulan aktif secara *real-time*.
- **Gamifikasi Tanaman Interaktif:** Visual tanaman SVG yang bertumbuh tahap demi tahap (Benih → Tunas → Tanaman Muda → Berbunga → Pohon Buah) setiap kali pengguna menambahkan transaksi baru.
- **Filter Periode & Kategori:** Navigasi antarbulan dengan mudah serta saring riwayat transaksi berdasarkan kategori dan akun/dompet.
- **Penyimpanan Lokal Privat:** Semua data transaksi dan progres tanaman tersimpan otomatis di `localStorage` perangkat pengguna tanpa memerlukan akun atau server eksternal.
- **Ekspor & Impor Data:** Cadangkan (*backup*) dan pulihkan data transaksi dalam format JSON.
- **Desain Responsif:** Tampilan *clean*, *fresh*, dan optimal baik di perangkat seluler (*mobile-first*) maupun desktop.

## Teknologi yang Digunakan

- **HTML5 & Inline SVG** (Struktur semantik & ilustrasi tanaman interaktif)
- **CSS3 Modern** (Responsif *mobile-first*, variabel tema, dan tipografi `tabular-nums`)
- **Vanilla JavaScript (ES6+)** (Logika aplikasi murni tanpa *bundler* atau *framework* berat)
- **Web Storage API (`localStorage`)** untuk persistensi data lokal
- **GitHub Pages** untuk hosting statis

## Struktur Proyek

```text
monthly-expense-tracker/
├── index.html          # Halaman utama aplikasi
├── assets/
│   ├── css/            # Stylesheet utama (style.css)
│   └── js/             # Logika aplikasi, state, dan penyimpanan lokal (app.js)
├── README.md           # Dokumentasi utama proyek
├── DESIGN.md           # Panduan sistem desain UI/UX dan skema data
├── GEMINI.md           # Aturan teknis dan panduan untuk Google Antigravity Agent
├── DEPLOYMENT.md       # Panduan deploy ke GitHub Pages
├── CONTRIBUTING.md     # Panduan kontribusi kode
├── CHANGELOG.md        # Riwayat perubahan versi
└── PRIVACY.md          # Kebijakan privasi penyimpanan data lokal
```

## Menjalankan Secara Lokal

1. **Clone repositori ini:**
   ```bash
   git clone https://github.com/username/monthly-expense-tracker.git
   cd monthly-expense-tracker
   ```
2. **Jalankan server lokal:**
   - Buka file `index.html` langsung di browser, gunakan ekstensi **Live Server** di VS Code, atau jalankan `npx serve .` di terminal.

## Lisensi

Proyek ini dirilis di bawah lisensi MIT. Silakan gunakan dan modifikasi sesuai kebutuhan.
