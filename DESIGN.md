# Design System & UI Specification

Dokumen ini menjadi acuan standar antarmuka (*UI/UX*) dan struktur data untuk aplikasi **Monthly Expense Tracker** agar tetap konsisten, bersih, dan mudah digunakan di berbagai ukuran layar.

## 1. Prinsip Desain

- **Mobile-First & Cepat:** Pencatatan pengeluaran sering dilakukan saat bepergian. Tombol tambah transaksi harus mudah dijangkau ibu jari (*thumb-friendly*).
- **Keterbacaan Angka Tinggi:** Nominal uang adalah informasi paling krusial. Gunakan font dengan angka sejajar (`tabular-nums`) agar deretan nominal mudah dibandingkan.
- **Hierarki Visual Jelas:** Bedakan secara tegas antara pemasukan, pengeluaran, dan sisa anggaran bulanan.

## 2. Palet Warna

| Token | Fungsi | Light Mode | Dark Mode |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | Latar belakang utama | `#F8FAFC` | `#0F172A` |
| `--bg-surface` | Kartu (*card*) & modal | `#FFFFFF` | `#1E293B` |
| `--text-primary` | Teks utama & nominal | `#0F172A` | `#F8FAFC` |
| `--text-secondary` | Label, tanggal, catatan | `#64748B` | `#94A3B8` |
| `--color-income` | Pemasukan / saldo aman | `#10B981` | `#34D399` |
| `--color-expense` | Pengeluaran | `#EF4444` | `#F87171` |
| `--color-accent` | Tombol aksi utama (*CTA*) | `#2563EB` | `#3B82F6` |
| `--border-subtle` | Garis pemisah & border kartu | `#E2E8F0` | `#334155` |

## 3. Tipografi

- **Font Utama:** `Inter`, `Plus Jakarta Sans`, atau sistem *sans-serif* bawaan (`system-ui, -apple-system, sans-serif`).
- **Aturan Angka:** Wajib menerapkan `font-variant-numeric: tabular-nums;` pada seluruh elemen nominal mata uang dan tanggal.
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
