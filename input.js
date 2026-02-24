// Konfigurasi diambil dari config.js

if (!window.CONFIG) {
    console.error('ERROR: CONFIG is not defined. Make sure config.js is loaded.');
    alert('Error System: Konfigurasi tidak ditemukan. Harap hubungi IT Support.');
}

// Cek autentikasi
function checkAuth() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    const userRole = sessionStorage.getItem('userRole');

    if (!isLoggedIn || userRole !== 'petugas') {
        window.location.href = 'index.html';
        return false;
    }

    // Tampilkan nama user
    const userName = sessionStorage.getItem('userName');
    if (userName) {
        const elUserName = document.getElementById('userName');
        if (elUserName) elUserName.textContent = userName;

        const elUserDisplay = document.getElementById('userDisplay');
        if (elUserDisplay) elUserDisplay.textContent = userName;
    }

    return true;
}

// Logout
function logout() {
    sessionStorage.clear();
    window.location.href = 'index.html';
}

// Generate nomor tiket
function generateTicketNumber() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `TKT${year}${month}${day}${hours}${minutes}${seconds}`;
}

// Format tanggal
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Format waktu
function formatTime(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}

// Tampilkan alert
function showAlert(message, type = 'success') {
    const alertMsg = document.getElementById('alertMsg');
    alertMsg.className = `alert alert-${type}`;
    alertMsg.textContent = message;
    alertMsg.style.display = 'block';

    // Auto hide setelah 5 detik untuk success, 10 detik untuk error
    const hideTime = type === 'success' ? 5000 : 10000;
    setTimeout(() => {
        alertMsg.style.display = 'none';
    }, hideTime);
}

// Kirim ke Google Sheets - DIPERBAIKI (Support DEMO MODE)
async function sendToGoogleSheets(data) {
    // Cek jika masih menggunakan URL default/placeholder
    if (window.CONFIG.GOOGLE_SCRIPT_URL.includes('ISI_DENGAN') || window.CONFIG.GOOGLE_SCRIPT_URL === '') {
        console.warn('⚠️ Backend URL belum dikonfigurasi. Menggunakan DEMO MODE.');
        console.log('📝 Data yang akan dikirim (Simulasi):', data);

        // Simulasi delay jaringan 1.5 detik
        await new Promise(resolve => setTimeout(resolve, 1500));

        return true; // Anggap sukses untuk demo
    }

    try {
        console.log('Mengirim data ke Google Sheets:', data);

        // Kirim dengan redirect follow untuk menangani Google Apps Script redirect
        const response = await fetch(window.CONFIG.GOOGLE_SCRIPT_URL, {
            method: 'POST',
            redirect: 'follow', // PENTING: Ikuti redirect dari Google
            headers: {
                'Content-Type': 'text/plain', // Gunakan text/plain untuk menghindari CORS preflight
            },
            body: JSON.stringify(data)
        });

        console.log('Response status:', response.status);

        // Google Apps Script selalu return 200 OK jika berhasil
        if (response.ok) {
            const result = await response.text();
            console.log('Response dari Google Sheets:', result);

            try {
                const jsonResult = JSON.parse(result);
                return jsonResult.status === 'success';
            } catch (e) {
                // Jika response bukan JSON, anggap berhasil jika status 200
                console.log('Response bukan JSON, tapi status OK');
                return true;
            }
        } else {
            console.error('Google Sheets response error:', response.status);
            return false;
        }
    } catch (error) {
        console.error('Error sending to Google Sheets:', error);
        throw error;
    }
}

// Helper untuk translasi prioritas
function translatePriority(priority) {
    const map = {
        'Critical': 'Kritis',
        'High': 'Tinggi',
        'Medium': 'Sedang',
        'Low': 'Rendah'
    };
    return map[priority] || priority;
}

// Kirim notifikasi Telegram
async function sendTelegramNotification(data) {
    const message = `
🚨 *LAPORAN IT BARU* 🚨

📋 *No. Tiket:* ${data.noTiket}
👤 *Pelapor:* ${data.namaPelapor}
🏢 *Unit:* ${data.unitBagian}

📌 *Kategori:* ${data.kategoriMasalah}${data.subKategori ? ' - ' + data.subKategori : ''}
⚠️ *Prioritas:* ${translatePriority(data.tingkatPrioritas)}

📝 *Deskripsi:*
${data.deskripsiMasalah}

🕐 *Waktu:* ${data.tanggalLaporan} ${data.jamLaporan}
    `.trim();

    const url = `https://api.telegram.org/bot${window.CONFIG.TELEGRAM.BOT_TOKEN}/sendMessage`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: window.CONFIG.TELEGRAM.CHAT_ID,
                text: message,
                parse_mode: 'Markdown'
            })
        });

        const result = await response.json();
        console.log('Telegram response:', result);
        return result.ok;
    } catch (error) {
        console.error('Error sending Telegram notification:', error);
        return false;
    }
}

// Handle form submit - DIPERBAIKI
document.getElementById('laporanForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const btnText = document.getElementById('btnText');
    const submitBtn = e.target.querySelector('button[type="submit"]');

    // Disable button
    submitBtn.disabled = true;
    btnText.textContent = 'Mengirim...';

    try {
        const now = new Date();
        const noTiket = generateTicketNumber();

        // Kumpulkan data - PASTIKAN SEMUA FIELD SESUAI
        const formData = {
            action: 'addReport',
            noTiket: noTiket,
            tanggalLaporan: formatDate(now),
            jamLaporan: formatTime(now),
            namaPelapor: document.getElementById('namaPelapor').value.trim(),
            unitBagian: document.getElementById('unitBagian').value,
            kategoriMasalah: document.getElementById('kategoriMasalah').value,
            subKategori: document.getElementById('subKategori').value.trim(),
            deskripsiMasalah: document.getElementById('deskripsiMasalah').value.trim(),
            tingkatPrioritas: document.getElementById('tingkatPrioritas').value,
            status: 'Pending',
            ditanganiOleh: '',
            tanggalMulaiPenanganan: '',
            jamMulai: '',
            tanggalSelesai: '',
            jamSelesai: '',
            durasiPenanganan: '',
            solusiTindakan: '',
            keterangan: '',
            ratingKepuasan: '',
            // Kirim array gambar (base64)
            images: window.selectedImages || []
        };

        console.log('Data yang akan dikirim:', formData);
        console.log('Jumlah gambar:', formData.images.length);

        // Kirim ke Google Sheets
        const sheetsSuccess = await sendToGoogleSheets(formData);

        if (!sheetsSuccess) {
            throw new Error('Gagal menyimpan ke Google Sheets');
        }

        console.log('✓ Data berhasil disimpan ke Google Sheets');

        // Kirim notifikasi Telegram (opsional, tidak wajib berhasil)
        try {
            const telegramSuccess = await sendTelegramNotification(formData);
            if (telegramSuccess) {
                console.log('✓ Notifikasi Telegram berhasil dikirim');
            } else {
                console.log('⚠ Notifikasi Telegram gagal, tapi data sudah tersimpan');
            }
        } catch (telegramError) {
            console.error('Error Telegram (diabaikan):', telegramError);
        }

        // Tampilkan sukses
        showAlert(`✓ Laporan berhasil dikirim!\n\nNomor Tiket: ${noTiket}\n\nData telah tersimpan di Google Sheets.`, 'success');

        // Reset form setelah delay
        setTimeout(() => {
            e.target.reset();
        }, 1000);

    } catch (error) {
        console.error('Error:', error);
        showAlert(`❌ Terjadi kesalahan saat mengirim laporan!\n\nDetail: ${error.message}\n\nSilakan coba lagi atau hubungi IT support.`, 'error');
    } finally {
        // Enable button
        submitBtn.disabled = false;
        btnText.textContent = 'Kirim Laporan';
    }
});

// --- FITUR UPLOAD GAMBAR ---

window.selectedImages = [];
let cameraStream = null;

// Fungsi handler untuk file input
async function handleImageInput(e) {
    const files = Array.from(e.target.files);
    await processImageFiles(files);
}

// Fungsi untuk memproses file gambar
async function processImageFiles(files) {
    const container = document.getElementById('imagePreviewContainer');

    // Cek total gambar (existing + new)
    const totalImages = window.selectedImages.length + files.length;
    if (totalImages > 3) {
        alert(`Maksimal 3 foto. Anda sudah memiliki ${window.selectedImages.length} foto.`);
        return;
    }

    for (const file of files) {
        if (!file.type.startsWith('image/')) continue;

        try {
            const compressedBase64 = await compressImage(file);
            window.selectedImages.push(compressedBase64);

            // Buat Preview
            const wrapper = document.createElement('div');
            wrapper.style.position = 'relative';
            wrapper.style.width = '100px';
            wrapper.style.height = '100px';

            const img = document.createElement('img');
            img.src = compressedBase64;
            img.style.width = '100%';
            img.style.height = '100%';
            img.style.objectFit = 'cover';
            img.style.borderRadius = '5px';
            img.style.border = '1px solid #ccc';

            wrapper.appendChild(img);
            container.appendChild(wrapper);

        } catch (error) {
            console.error('Gagal memproses gambar:', error);
        }
    }
}

// Attach handler ke file input
document.getElementById('fotoInput').addEventListener('change', handleImageInput);

// --- FITUR CAMERA WEBRTC ---

function openCamera() {
    if (window.selectedImages.length >= 3) {
        alert('Maksimal 3 foto sudah tercapai.');
        return;
    }

    const modal = document.getElementById('cameraModal');
    const video = document.getElementById('cameraVideo');

    modal.style.display = 'flex';

    // Request camera access
    navigator.mediaDevices.getUserMedia({
        video: {
            facingMode: 'environment', // Gunakan kamera belakang di mobile
            width: { ideal: 1280 },
            height: { ideal: 720 }
        }
    })
        .then(stream => {
            cameraStream = stream;
            video.srcObject = stream;
        })
        .catch(err => {
            console.error('Error accessing camera:', err);
            alert('Tidak dapat mengakses kamera. Pastikan Anda memberikan izin akses kamera.');
            closeCamera();
        });
}

function closeCamera() {
    const modal = document.getElementById('cameraModal');
    const video = document.getElementById('cameraVideo');

    // Stop camera stream
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }

    video.srcObject = null;
    modal.style.display = 'none';
}

async function capturePhoto() {
    const video = document.getElementById('cameraVideo');
    const canvas = document.getElementById('cameraCanvas');
    const context = canvas.getContext('2d');

    // Set canvas size to video size
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to Base64
    const base64Image = canvas.toDataURL('image/jpeg', 0.7);

    // Compress
    const blob = await fetch(base64Image).then(r => r.blob());
    const file = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' });
    const compressedBase64 = await compressImage(file);

    // Add to selected images
    window.selectedImages.push(compressedBase64);

    // Add preview
    const container = document.getElementById('imagePreviewContainer');
    const wrapper = document.createElement('div');
    wrapper.style.position = 'relative';
    wrapper.style.width = '100px';
    wrapper.style.height = '100px';

    const img = document.createElement('img');
    img.src = compressedBase64;
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    img.style.borderRadius = '5px';
    img.style.border = '1px solid #ccc';

    wrapper.appendChild(img);
    container.appendChild(wrapper);

    // PERBAIKAN: Selalu tutup kamera setelah capture
    closeCamera();

    // Notifikasi jika sudah 3 foto
    if (window.selectedImages.length >= 3) {
        alert('Maksimal 3 foto tercapai.');
    }
}

// Fungsi Kompresi Gambar
function compressImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800; // Resize ke lebar maks 800px
                const MAX_HEIGHT = 800;

                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // Kompresi kualitas 70%
                resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
            img.onerror = reject;
        };
        reader.onerror = reject;
    });
}

// Jalankan saat halaman dimuat
document.addEventListener('DOMContentLoaded', function () {
    if (checkAuth()) {
        console.log('User authenticated');
        console.log('Google Script URL:', window.CONFIG.GOOGLE_SCRIPT_URL);
    }

    // Auto-update sub kategori berdasarkan kategori (Moved inside DOMContentLoaded)
    const kategoriSelect = document.getElementById('kategoriMasalah');
    const subKategoriSelect = document.getElementById('subKategori');

    if (kategoriSelect && subKategoriSelect) {
        console.log('Dropdown elements found, initializing listener...');
        kategoriSelect.addEventListener('change', function () {
            const kategori = this.value;
            console.log('Kategori changed to:', kategori);

            const options = {
                'Hardware': ['Monitor', 'CPU', 'Mouse', 'Keyboard', 'Laptop', 'UPS', 'Scanner', 'Lainnya'],
                'Software': ['Windows', 'Office', 'Antivirus', 'Driver', 'Lainnya'],
                'Jaringan': ['Koneksi Internet', 'WiFi', 'LAN', 'VPN', 'Email', 'Lainnya'],
                'SIMRS KHANZA': [
                    'Pendaftaran Pasien',
                    'Rekam Medis Elektronik',
                    'Rawat Jalan',
                    'Rawat Inap',
                    'Instalasi Gawat Darurat (IGD)',
                    'Farmasi',
                    'Laboratorium',
                    'Radiologi',
                    'Penunjang Medis',
                    'Billing / Kasir',
                    'Keuangan',
                    'Inventory & Gudang',
                    'Pengadaan Barang',
                    'Manajemen Tarif',
                    'Manajemen User & Hak Akses',
                    'Laporan & Statistik',
                    'Bridging BPJS (VClaim / INA-CBGs)',
                    'Antrian Online',
                    'Lainnya'
                ],
                'Printer': ['Macet', 'Tinta Habis', 'Tidak Terdeteksi', 'Sharing Printer', 'Lainnya'],
                'Lainnya': ['Lainnya']
            };

            // Bersihkan opsi lama
            subKategoriSelect.innerHTML = '<option value="">-- Pilih Sub Kategori --</option>';

            // Tambahkan opsi baru jika kategori ada
            if (options[kategori]) {
                options[kategori].forEach(opt => {
                    const option = document.createElement('option');
                    option.value = opt;
                    option.textContent = opt;
                    subKategoriSelect.appendChild(option);
                });
                console.log(`Added ${options[kategori].length} options to subKategori`);
            }
        });
    } else {
        console.error('ERROR: kategoriMasalah or subKategori element not found!', {
            kategoriSelect: !!kategoriSelect,
            subKategoriSelect: !!subKategoriSelect
        });
    }
});