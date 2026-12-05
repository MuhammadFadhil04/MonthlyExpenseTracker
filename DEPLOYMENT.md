# Panduan Deployment ke GitHub Pages

Dokumen ini menjelaskan langkah-langkah mempublikasikan aplikasi **Monthly Expense Tracker** ke GitHub Pages.

## Metode 1: Deploy Langsung dari Branch (HTML/CSS/JS Statis)

Cocok jika proyek tidak memerlukan proses *build* (langsung menggunakan `index.html`, CSS, dan JavaScript murni).

1. Pastikan file utama bernama `index.html` dan berada di direktori paling luar (*root*) repositori.
2. Pastikan seluruh pemanggilan file CSS, JS, dan gambar menggunakan **relative path** (contoh: `./style.css`, bukan `/style.css`).
3. Unggah (*push*) seluruh kode ke repositori GitHub Anda (misalnya ke branch `main`).
4. Buka halaman repositori di GitHub, lalu masuk ke menu **Settings** > **Pages**.
5. Pada bagian **Build and deployment**:
   - **Source:** Pilih `Deploy from a branch`.
   - **Branch:** Pilih `main` dan folder `/ (root)`, lalu klik **Save**.
6. Tunggu 1–3 menit. Tautan situs Anda akan muncul di bagian atas halaman pengaturan dengan format:
   `https://<username>.github.io/<nama-repositori>/`

## Metode 2: Deploy Otomatis Menggunakan GitHub Actions (Vite / React / Vue)

Cocok jika proyek menggunakan *bundler* modern yang menghasilkan folder `dist/`.

1. Atur `base` di file konfigurasi (misalnya `vite.config.js`) menjadi relative path:
   ```js
   export default {
     base: './',
   }
   ```
2. Buat file `.github/workflows/deploy.yml` dengan isi berikut:
   ```yaml
   name: Deploy to GitHub Pages

   on:
     push:
       branches: [main]

   permissions:
     contents: read
     pages: write
     id-token: write

   jobs:
     build-and-deploy:
       runs-on: ubuntu-latest
       steps:
         - name: Checkout
           uses: actions/checkout@v4

         - name: Setup Node
           uses: actions/setup-node@v4
           with:
             node-version: 20

         - name: Install & Build
           run: |
             npm ci
             npm run build

         - name: Upload artifact
           uses: actions/upload-pages-artifact@v3
           with:
             path: ./dist

         - name: Deploy to GitHub Pages
           id: deployment
           uses: actions/deploy-pages@v4
   ```
3. Buka **Settings** > **Pages** di GitHub, lalu ubah **Source** menjadi **GitHub Actions**.

## Pemecahan Masalah Umum

- **Halaman Putih / CSS & JS Tidak Termuat:** Periksa tab *Network* di DevTools browser. Biasanya disebabkan oleh penggunaan path absolut (`/assets/...`) yang tidak menyertakan nama sub-path repositori. Ganti menjadi `./assets/...`.
- **Error 404 Saat Refresh Halaman:** Gunakan *hash routing* (`#/`) alih-alih *history routing* pada aplikasi SPA statis.