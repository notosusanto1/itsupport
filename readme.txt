PETUNJUK PERSIAPAN APLIKASI IT SUPPORT
=====================================

Daftar hal-hal yang harus dipersiapkan agar aplikasi ini berjalan dengan baik:

1. WEB SERVER
   - Gunakan XAMPP atau aplikasi web server lainnya.
   - Masukkan seluruh file ke dalam folder 'htdocs'.
   - Akses via browser: http://localhost/itsupport

2. KONFIGURASI (PENTING)
   - Cari file 'config.example.js'.
   - Copy dan ganti namanya menjadi 'config.js'.
   - Buka 'config.js' dengan Notepad atau VS Code.
   - Isi 'GOOGLE_SCRIPT_URL' dengan URL Google Apps Script yang sudah di-deploy.
   - Isi Token Telegram jika ingin menggunakan notifikasi otomatis.

3. GOOGLE APPS SCRIPT
   - Pastikan script di Google Sheets sudah di-deploy sebagai Web App.
   - Aturan akses (Who has access) harus diatur ke 'Anyone'.

4. AKSES KAMERA
   - Aplikasi membutuhkan akses kamera untuk fitur foto bukti.
   - Klik 'Allow' saat browser meminta izin kamera.

5. FILE PENDUKUNG
   - Jangan menghapus file 'logo.png', 'style.css', dan file .js lainnya karena saling berkaitan.

--------------------------------------------------
Dibuat untuk memudahkan sharing antar rekan kerja.
