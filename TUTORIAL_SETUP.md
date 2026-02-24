# Panduan Pembuatan API & Token (Google Script & Telegram)

Panduan ini menjelaskan langkah demi langkah untuk mendapatkan URL Google Script dan Token Telegram yang dibutuhkan dalam file `config.js`.

---

## 0. Persiapan Google Sheets & Struktur Tabel

Sebelum membuat script, Anda harus menyiapkan file Google Sheets sebagai database:

1. Buat **Google Sheets** baru.
2. Beri nama sheet (tab) pertama dengan nama `Laporan` (atau sesuaikan dengan script Anda).
3. Buatlah **Header (Baris 1)** dengan urutan kolom sebagai berikut (Huruf Besar/Kecil harus diperhatikan):

| Kolom | Nama Header | Keterangan |
|-------|-------------|------------|
| A | `noTiket` | Nomor unik laporan |
| B | `tanggalLaporan` | Format: YYYY-MM-DD |
| C | `jamLaporan` | Format: HH:mm |
| D | `namaPelapor` | Nama petugas yang melapor |
| E | `unitBagian` | Unit asal pelapor |
| F | `kategoriMasalah` | Kategori masalah (Hardware, SIMRS, dll) |
| G | `subKategori` | Detail kategori |
| H | `deskripsiMasalah` | Penjelasan detail kendala |
| I | `tingkatPrioritas` | Critical, High, Medium, Low |
| J | `status` | Pending, In Progress, Completed |
| K | `ditanganiOleh` | Nama staf IT yang menangani |
| L | `tanggalMulaiPenanganan` | Waktu mulai diproses |
| M | `jamMulai` | Jam mulai diproses |
| N | `tanggalSelesai` | Waktu selesai diperbaiki |
| O | `jamSelesai` | Jam selesai diperbaiki |
| P | `durasiPenanganan` | Hasil hitung otomatis (selisih waktu) |
| Q | `solusiTindakan` | Langkah-langkah perbaikan |
| R | `keterangan` | Catatan tambahan |
| S | `ratingKepuasan` | Rating dari pelapor |
| T | `linkFoto` | URL foto bukti (Drive Link) |

4. Pastikan baris pertama (Header) ini sudah ada sebelum aplikasi mulai mengirim data.

---

## 1. Cara Membuat URL Google Apps Script

Aplikasi ini menggunakan Google Sheets sebagai database. Untuk menghubungkannya, Anda perlu membuat Web App:

1. Buka **Google Sheets** yang Anda gunakan untuk database.
2. Klik menu **Extensions** (Ekstensi) > **Apps Script**.
3. Buka file [backend.gs](file:///c:/xampp/htdocs/itsupport/backend.gs) yang sudah saya sediakan.
4. **Copy seluruh isi file** `backend.gs` tersebut dan tempelkan (paste) ke jendela editor Apps Script (hapus kode `function myFunction() { ... }` yang lama).
5. (Opsional) Jika ingin menyimpan foto ke Google Drive:
   - Buat folder di Google Drive.
   - Buka folder tersebut, lihat link-nya di browser (ambil kode ID setelah folder/...).
   - Tempelkan kode ID tersebut ke bagian `const FOLDER_ID = 'KODE_ID_ANDA';` di baris atas script.
6. Klik ikon **Save** 💾.
7. Klik tombol **Deploy** di pojok kanan atas > **New Deployment**.
8. Pilih **Select type** > **Web App**.
9. Isi deskripsi (misal: "Initial Deploy").
10. Di bagian **Execute as**, pilih **Me**.
11. Di bagian **Who has access**, pilih **Anyone** (Penting!).
12. Klik **Deploy**. Jika diminta izin, klik **Authorize Access** dan pilih akun Google Anda.
13. Salin **Web App URL** yang muncul. URL inilah yang dimasukkan ke `GOOGLE_SCRIPT_URL` di `config.js`.

---

## 2. Cara Membuat Token Bot Telegram

Bot Telegram digunakan untuk mengirim notifikasi laporan masuk.

1. Buka aplikasi Telegram dan cari bot bernama **@BotFather**.
2. Klik **Start** dan ketik `/newbot`.
3. Ikuti instruksi:
   - Masukkan nama bot (bebas, misal: IT Support RS).
   - Masukkan username bot (harus diakhiri kata `bot`, misal: `itsupport_rs_bot`).
4. Setelah selesai, Anda akan menerima **API Token** (contoh: `12345678:ABCDE...`).
5. Salin token tersebut ke `BOT_TOKEN` di `config.js`.

---

## 3. Cara Mendapatkan Chat ID Telegram

Chat ID adalah identitas unik akun atau grup Anda agar bot tahu ke mana harus mengirim pesan.

### Untuk Chat Pribadi:
1. Cari bot **@userinfobot** di Telegram.
2. Klik **Start**.
3. Bot akan membalas dengan **Id** Anda (berupa angka). Salin angka ini ke `CHAT_ID` di `config.js`.

### Untuk Grup:
1. Tambahkan bot Anda (yang dibuat di langkah 2) ke dalam grup.
2. Tambahkan bot **@MissRose_bot** atau bot serupa ke dalam grup.
3. Ketik perintah `/id` di dalam grup tersebut.
4. Salin angka ID yang muncul (biasanya diawali dengan tanda minus `-`).Masukkan ke `CHAT_ID` di `config.js`.

---

> [!IMPORTANT]
> Jangan pernah membagikan **Token Bot** atau **URL Script** Anda di tempat umum (seperti GitHub publik) karena orang lain bisa mengakses data Anda secara ilegal.
