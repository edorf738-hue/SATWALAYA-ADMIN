# Satwalaya Admin Dashboard

**Satwalaya Admin Dashboard** adalah panel admin berbasis web untuk mengelola seluruh operasional bisnis Satwalaya — mulai dari booking, data hewan, keuangan, hingga ulasan pelanggan. Dibangun untuk memberi admin kontrol penuh atas layanan pet hotel dan grooming secara real-time.

## Fitur Utama

- **Dashboard** — ringkasan data real-time: booking aktif, pendapatan, rating, dan tren booking dalam grafik
- **Kelola Booking** — lihat, filter, dan kelola seluruh booking customer beserta status pembayaran
- **Data Hewan** — lihat seluruh data hewan yang terdaftar di My Pet ID customer
- **Daily Updates** — kirim update harian (foto + catatan) untuk hewan yang sedang dititipkan
- **Ulasan Pelanggan** — pantau rating, sentiment (positif/netral/negatif), dan flag ulasan bermasalah
- **Keuangan** — ringkasan pendapatan, tren transaksi per bulan/minggu/hari, dan riwayat transaksi lengkap
- **Laporan** — filter data booking berdasarkan tanggal/status dan ekspor ke **CSV** maupun **PDF**
- **Manajemen Layanan** — kelola paket Hotel dan Grooming beserta harga per ukuran hewan
- **Profil Admin** — kelola data akun dan foto profil

## Tech Stack

- **Framework:** React + Vite
- **Styling:** Tailwind CSS
- **Database:** Firebase Firestore (realtime dengan `onSnapshot`)
- **Autentikasi:** Firebase Authentication
- **Storage:** Firebase Storage
- **Visualisasi Data:** Recharts (Area Chart, Line Chart)
- **Icon:** Lucide React
- **Export:** jsPDF + jsPDF AutoTable (PDF), native CSV export

## Struktur Halaman

| Halaman | Deskripsi |
|---|---|
| Dashboard | Statistik real-time dan tren booking |
| Booking | Kelola seluruh data booking customer |
| Data Hewan | Daftar hewan peliharaan terdaftar |
| Daily Updates | Kirim update harian untuk hewan dititipkan |
| Ulasan | Kelola dan pantau ulasan pelanggan |
| Keuangan | Ringkasan dan riwayat transaksi |
| Laporan | Filter dan ekspor data booking |
| Layanan | Kelola paket dan harga layanan |

## Tim Pengembang

Dikembangkan oleh tim Satwalaya sebagai panel admin pendukung aplikasi Android Satwalaya.
