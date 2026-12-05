# Project Rules & Technical Guidelines (Google Antigravity)

Dokumen ini berfungsi sebagai *Always-on Rules* bagi **Google Antigravity Agent** saat merancang, menulis, dan memverifikasi kode aplikasi **Monthly Expense Tracker** agar 100% kompatibel dengan **GitHub Pages** serta selaras dengan sistem desain di `DESIGN.md`.

## 1. Arsitektur & Kompatibilitas GitHub Pages

- **100% Client-Side Static Web:** Jangan membuat server *backend*, API eksternal, atau koneksi database. Seluruh logika berjalan murni di sisi browser (HTML5, CSS3, ES6+ JavaScript).
- **Wajib Relative Path:** Selalu gunakan jalur relatif (`./assets/css/style.css`, `./assets/js/app.js`) untuk seluruh file CSS, JS, font lokal, dan gambar. Dilarang memakai jalur absolut yang diawali `/` tunggal (`/assets/...`) karena akan gagal dimuat pada sub-path GitHub Pages (`https://github.io`).
- **Routing:** Jika menggunakan navigasi antarhalaman/tab, gunakan state berbasis JavaScript atau *Hash Routing* (`#/dashboard`, `#/history`) agar tidak muncul error `404 Not Found` saat halaman di-refresh.

## 2. Pengelolaan Data & Persistensi (`localStorage`)

- **Kunci Penyimpanan Terstandar:** Gunakan kunci `localStorage` yang terstruktur dan berversi, misalnya `grow_expense_data_v1`, untuk menyimpan array transaksi, daftar akun/dompet, serta status progres tanaman.
- **Validasi & Sanitasi Input:**
  - Nominal (`amount`) wajib berupa angka positif (`> 0`).
  - Tanggal (`date`) wajib berformat ISO `YYYY-MM-DD` untuk mempermudah filter bulan (`YYYY-MM`).
  - Lakukan sanitasi pada kolom catatan (`note`) menggunakan `textContent` (bukan `innerHTML` mentah) saat merender ke DOM guna mencegah XSS.
- **Portabilitas Data:** Sediakan tombol **Ekspor JSON** (unduh file `.json`) dan **Impor JSON** (validasi skema objek sebelum menimpa `localStorage`) sebagai fitur *backup* pengguna.

## 3. Aturan Gamifikasi Tanaman Interaktif

- **Visual SVG Mandiri:** Bangun ilustrasi tanaman menggunakan elemen `<svg>` inline yang ringan dan dapat dianimasikan via CSS/JS tanpa bergantung pada aset gambar eksternal.
- **Tahapan Pertumbuhan Deterministik:** Hitung tahap pertumbuhan berdasarkan jumlah transaksi yang tercatat atau poin aktivitas (misal: Tahap 1 Benih → Tahap 2 Tunas → Tahap 3 Tanaman Muda → Tahap 4 Berbunga → Tahap 5 Pohon Berbuah), lengkap dengan *progress bar* dan umpan balik visual (seperti animasi menyiram/tumbuh) setiap kali transaksi baru disimpan.

## 4. Standar Kode & Pemformatan

- **Format Mata Uang Rupiah:** Gunakan `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })` untuk seluruh nominal uang dan terapkan CSS `font-variant-numeric: tabular-nums` agar deretan angka sejajar rapi.
- **Modularitas:** Pisahkan kode dengan bersih antara struktur (`index.html`), tampilan (`./assets/css/style.css`), dan logika aplikasi (`./assets/js/app.js`), serta ikuti palet warna dan hierarki UI yang didefinisikan di `DESIGN.md`.

## 5. Alur Verifikasi Antigravity (Wajib Sebelum Selesai)

Setelah selesai menghasilkan atau memodifikasi kode, agent wajib menjalankan langkah verifikasi berikut:
1. Jalankan server lokal statis (misalnya `npx serve .` atau `python3 -m http.server 8080`) dan buka aplikasi menggunakan **Antigravity Built-in Browser**.
2. Pastikan tidak ada error pada **Browser Console** maupun aset yang gagal dimuat (`404`).
3. Uji alur utama secara langsung: tambah transaksi pemasukan & pengeluaran, verifikasi perubahan summary saldo dan pertumbuhan visual tanaman, uji filter bulan, lalu *reload* halaman untuk memastikan data `localStorage` tetap tersimpan.
4. Periksa tampilan pada ukuran layar mobile (`375px`) dan desktop (`1280px`) sebelum menyerahkan hasil akhir ke pengguna.
