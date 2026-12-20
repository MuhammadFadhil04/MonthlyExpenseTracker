# Design System & UI Specification

Dokumen ini menjadi acuan standar antarmuka (*UI/UX*) dan struktur data untuk aplikasi **Monthly Expense Tracker** agar tetap konsisten, bersih, dan mudah digunakan di berbagai ukuran layar.

## 1. Prinsip Desain

- **Mobile-First & Cepat:** Pencatatan pengeluaran sering dilakukan saat bepergian. Tombol tambah transaksi harus mudah dijangkau ibu jari (*thumb-friendly*).
- **Keterbacaan Angka Tinggi:** Nominal uang adalah informasi paling krusial. Gunakan font dengan angka sejajar (`tabular-nums`) agar deretan nominal mudah dibandingkan.
- **Hierarki Visual Jelas:** Bedakan secara tegas antara pemasukan, pengeluaran, dan sisa anggaran bulanan.

## 2. Palet Warna (Silky Velvet Maroon + Warm Ivory)

Aplikasi menggunakan palet editorial **Silky Velvet Maroon** sebagai kanvas utama (gradasi mesh lembut tanpa unsur navy), kartu & tombol aksi header **Warm Ivory**, serta teks **Deep Espresso-Burgundy**:

| Token | Fungsi | Nilai |
| :--- | :--- | :--- |
| `--bg-primary` | Kanvas utama (*Silky Velvet Maroon*) | `#5E1322` |
| `--bg-surface` | Permukaan kartu, modal, & tombol header (*Warm Ivory*) | `#FAF6F0` |
| `--bg-subtle` | Input & area sekunder (*Warm Parchment*) | `#F2E9E1` |
| `--bg-chrome` | Header & navigasi maroon translusen | `rgba(74, 14, 26, 0.9)` |
| `--text-primary` | Teks utama & nominal (*Espresso Burgundy*) | `#2D0F18` |
| `--text-secondary` | Label, tanggal, catatan (*Mauve Taupe*) | `#6E4A54` |
| `--color-ivory-btn-text` | Teks tombol Warm Ivory (*Deep Burgundy*) | `#4A0E1B` |
| `--color-accent` | CTA di dalam kartu/modal (*Deep Burgundy*) | `#6E182A` |
| `--color-gold` | Sorotan aktif (*Burnished Brass*) | `#8E5B17` |
| `--color-gold-on-maroon` | Sorotan aktif di header/nav maroon | `#F0D3A0` |
| `--color-income` | Pemasukan / saldo aman | `#059669` |
| `--color-expense` | Pengeluaran | `#B91C1C` |
| `--border-subtle` | Garis pemisah *hairline* | `rgba(74, 14, 27, 0.12)` |

## 3. Tipografi

- **Font Display / Judul:** `Newsreader` (editorial serif) untuk judul bagian dan nominal saldo utama.
- **Font UI / Angka:** `DM Sans` (`system-ui, -apple-system, sans-serif`) dengan `font-variant-numeric: tabular-nums;` pada seluruh nominal mata uang dan tanggal.
- **Skala Ukuran:**
  - Total Saldo / Pengeluaran Utama: `1.75rem` (28px), Bold (`700`)
  - Judul Bagian (*Section Header*): `1.125rem` (18px), SemiBold (`600`)
  - Item Transaksi: `0.9375rem` (15px), Medium (`500`)
  - Metadata (Tanggal/Kategori): `0.8125rem` (13px), Regular (`400`)

## 4. Susunan Komponen Utama

1. **Header & Pemilih Bulan:** Menampilkan judul aplikasi, tombol navigasi bulan sebelumnya/berikutnya (`< Oktober 2026 >`), dan tombol *toggle* tema (*Light/Dark*).
2. **Kartu Ringkasan (*Summary Cards*):**
   - Total Pemasukan bulan berjalan
   - Total Pengeluaran bulan berjalan
   - Sisa Saldo / Anggaran (*Net Balance*)
3. **Ringkasan Kategori (Grafik / Progress Bar):** Visualisasi persentase pengeluaran per kategori untuk bulan yang dipilih.
4. **Daftar Transaksi:** Dikelompokkan berdasarkan tanggal terbaru, menampilkan ikon kategori, judul/catatan, dan nominal.
5. **Tombol Aksi Mengambang (*FAB*) / Form Input:** Membuka form untuk menambah atau mengedit transaksi (Nominal, Tipe, Kategori, Tanggal, Catatan).

## 5. Skema Data (`localStorage`)

Data disimpan dalam satu kunci utama `expense_tracker_v1` dengan struktur JSON berikut:

```json
{
  "currency": "IDR",
  "monthlyBudget": 5000000,
  "transactions": [
    {
      "id": "tx_1730012345",
      "type": "expense",
      "amount": 45000,
      "category": "Makan & Minum",
      "date": "2026-10-15",
      "note": "Makan siang"
    }
  ]
}
```
