# Dokumentasi Sistem Laporan IT Support - RSUD Kabupaten Melawi

## 📋 Deskripsi Aplikasi
Aplikasi ini adalah sistem *ticketing* sederhana berbasis web untuk mempermudah pelaporan kendala IT di RSUD Kabupaten Melawi. Aplikasi ini menggunakan **Google Sheets** sebagai database (backend) dan **Telegram** untuk notifikasi realtime.

**Fitur Utama:**
*   **Multi-Role**: Login khusus untuk **Petugas** (Pelapor) dan **Staf IT** (Admin).
*   **Real-time Database**: Data tersimpan otomatis di Google Sheets.
*   **Bukti Foto**: Mendukung upload foto atau ambil langsung via kamera HP/Laptop.
*   **Notifikasi Telegram**: Staf IT akan menerima pesan otomatis saat ada laporan baru.
*   **Dashboard Monitoring**: Staf IT bisa melihat status tiket (Pending, In Progress, Completed).
*   **Demo Mode**: Aplikasi tetap berjalan dalam mode simulasi meskipun backend belum disetting.

---

## 🛠️ Persiapan Instalasi (Localhost)

1.  **Pastikan XAMPP Terinstal**
    *   Download dan install [XAMPP](https://www.apachefriends.org/).
    *   Jalankan aplikasi XAMPP Control Panel.
    *   Klik **Start** pada modul **Apache**.

2.  **Pasang Aplikasi**
    *   Salin folder `itsupport` ke dalam folder `htdocs` di instalasi XAMPP Anda.
    *   Biasanya jalurnya: `C:\xampp\htdocs\itsupport\`.

3.  **Akses Browser**
    *   Buka browser (Chrome/Edge/Firefox).
    *   Ketik alamat: `http://localhost/itsupport`.

---

## ⚙️ Konfigurasi Backend (Google Sheets & Apps Script)

Dibutuhkan agar data benar-benar tersimpan, bukan hanya simulasi.

1.  **Siapkan Google Sheet**
    *   Buat Spreadsheet baru di Google Drive.
    *   Ubah nama Sheet1 menjadi **`Laporan`**.
    *   Buat header di baris pertama (A1 - T1) dengan urutan:
        *   `noTiket`, `tanggalLaporan`, `jamLaporan`, `namaPelapor`, `unitBagian`, `kategoriMasalah`, `subKategori`, `deskripsiMasalah`, `tingkatPrioritas`, `status`, `ditanganiOleh`, `tanggalMulaiPenanganan`, `jamMulai`, `tanggalSelesai`, `jamSelesai`, `durasiPenanganan`, `solusiTindakan`, `keterangan`, `ratingKepuasan`, `linkFoto`.

2.  **Pasang Script Backend**
    *   Di Google Sheet, klik menu **Extensions** > **Apps Script**.
    *   Hapus semua kode yang ada.
    *   Buka file `backend.gs` yang ada di folder aplikasi, copy isinya, dan paste ke editor Apps Script.
    *   Simpan project (ikon Save).

3.  **Deploy sebagai Web App**
    *   Klik tombol **Deploy** (Warna Biru) > **New Deployment**.
    *   Pilih type: **Web App**.
    *   Description: `Versi 1`.
    *   Execute as: **Agus (Me)** (Akun Google Anda).
    *   Who has access: **Anyone** (Penting! Agar bisa diakses dari aplikasi tanpa login Google).
    *   Klik **Deploy**.
    *   Salin **Web App URL** yang muncul (akhiran `/exec`).

4.  **Update Konfigurasi Aplikasi**
    *   Buka file `config.js` di folder `itsupport` menggunakan Notepad/VS Code.
    *   Ganti nilai `GOOGLE_SCRIPT_URL` dengan URL yang Anda salin tadi.
    *   Simpan file.

---

## 📱 Panduan Penggunaan

### 1. Login
*   **URL**: `http://localhost/itsupport/index.html`
*   **Akun Petugas**:
    *   Role: `Petugas`
    *   Password: `siapa123`
*   **Akun IT**:
    *   Role: `Staf IT`
    *   Password: `saya123`

### 2. Melapor Masalah (Role Petugas)
1.  Login sebagai Petugas.
2.  Isi nama, unit, dan detail kendala.
3.  (Opsional) Klik tombol **Kamera** untuk memotret layar error/kerusakan.
4.  Klik **Kirim Laporan**.
5.  Jika sukses, Anda akan mendapat Nomor Tiket.

### 3. Menangani Laporan (Role IT)
1.  Login sebagai Staf IT.
2.  Di Dashboard, Anda akan melihat daftar laporan masuk.
3.  Klik tombol **Update** pada laporan.
4.  Ubah status ke **In Progress** (Sedang Dikerjakan) atau **Completed** (Selesai).
5.  Isi kolom "Solusi/Tindakan" sebagai catatan perbaikan.
6.  Klik **Simpan**.

---

## ⚠️ Troubleshooting (Kendala Umum)

**T: Logo tidak berubah di browser?**
J: Browser menyimpan cache. Tekan `Ctrl + Shift + R` (Windows) atau `Cmd + Shift + R` (Mac) untuk memaksa refresh.

**T: Muncul pesan "Demo Mode"?**
J: Ini artinya Anda belum mengisi `GOOGLE_SCRIPT_URL` di file `config.js`. Aplikasi hanya berpura-pura sukses agar Anda bisa mencoba antarmukanya.

**T: Tidak bisa kirim laporan (Error)?**
J: Pastikan Deployment Google Script aksesnya diset ke **"Anyone"**, bukan "Only Myself".

---

*Dibuat Tanggal: 10 Februari 2026*
