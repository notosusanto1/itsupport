// Konfigurasi diambil dari config.js

if (!window.CONFIG) {
    console.error('ERROR: CONFIG is not defined. Make sure config.js is loaded.');
    alert('Error System: Konfigurasi tidak ditemukan. Harap hubungi IT Support.');
}

let allReports = [];

// Cek autentikasi
function checkAuth() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    const userRole = sessionStorage.getItem('userRole');

    if (!isLoggedIn || userRole !== 'it') {
        window.location.href = 'index.html';
        return false;
    }

    // Tampilkan nama user
    const userName = sessionStorage.getItem('userName');
    const elUserName = document.getElementById('userName');
    if (elUserName) elUserName.textContent = userName;

    const elUserDisplay = document.getElementById('userDisplay');
    if (elUserDisplay) elUserDisplay.textContent = userName;

    return true;
}

// Logout
function logout() {
    sessionStorage.clear();
    window.location.href = 'index.html';
}

// Load data dari Google Sheets - Support DEMO MODE
async function loadReports() {
    // Cek jika URL masih default/kosong -> Langsung load dummy data
    if (window.CONFIG.GOOGLE_SCRIPT_URL.includes('ISI_DENGAN') || window.CONFIG.GOOGLE_SCRIPT_URL === '') {
        console.warn('⚠️ Backend URL belum dikonfigurasi. Menggunakan data dummy.');
        loadDummyData();
        return;
    }

    try {
        console.log('Loading reports from Google Sheets...');

        const response = await fetch(`${window.CONFIG.GOOGLE_SCRIPT_URL}?action=getReports`, {
            method: 'GET',
            redirect: 'follow'
        });

        console.log('Response status:', response.status);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const text = await response.text();
        console.log('Raw response:', text);

        const data = JSON.parse(text);
        console.log('Parsed data:', data);

        if (data.status === 'success') {
            allReports = data.data || [];
            console.log(`✓ Loaded ${allReports.length} reports`);

            updateDashboard();
            displayAllReports();
            displayRecentReports();
        } else {
            console.error('Error from Google Sheets:', data.message);
            showErrorMessage('Gagal memuat data: ' + data.message);
        }
    } catch (error) {
        console.error('Error fetching reports:', error);
        showErrorMessage('Gagal memuat data dari Google Sheets. Menggunakan data dummy untuk demo.');
        // Gunakan data dummy untuk testing
        loadDummyData();
    }
}

// Show error message
function showErrorMessage(message) {
    const tbody = document.querySelector('#recentReportsTable tbody');
    if (tbody) {
        tbody.innerHTML = `<tr><td colspan="8" class="loading" style="color: #ef4444;">${message}</td></tr>`;
    }

    const tbody2 = document.querySelector('#allReportsTable tbody');
    if (tbody2) {
        tbody2.innerHTML = `<tr><td colspan="10" class="loading" style="color: #ef4444;">${message}</td></tr>`;
    }
}

// Data dummy untuk testing
function loadDummyData() {
    const now = new Date();
    allReports = [
        {
            noTiket: 'TKT2026020900001',
            tanggalLaporan: '2026-02-09',
            jamLaporan: '08:30',
            namaPelapor: 'Dr. Ahmad',
            unitBagian: 'IGD',
            kategoriMasalah: 'Hardware',
            subKategori: 'Monitor',
            deskripsiMasalah: 'Monitor tidak menyala',
            tingkatPrioritas: 'High',
            status: 'Pending',
            ditanganiOleh: '',
            linkFoto: ''
        },
        {
            noTiket: 'TKT2026020900002',
            tanggalLaporan: '2026-02-09',
            jamLaporan: '09:15',
            namaPelapor: 'Siti Nurhaliza',
            unitBagian: 'Rawat Inap',
            kategoriMasalah: 'Software',
            subKategori: 'SIMRS',
            deskripsiMasalah: 'Aplikasi SIMRS error saat input data pasien',
            tingkatPrioritas: 'Critical',
            status: 'In Progress',
            ditanganiOleh: 'Budi IT',
            linkFoto: ''
        },
        {
            noTiket: 'TKT2026020800003',
            tanggalLaporan: '2026-02-08',
            jamLaporan: '14:20',
            namaPelapor: 'Rina',
            unitBagian: 'Farmasi',
            kategoriMasalah: 'Printer',
            subKategori: 'Printer Kasir',
            deskripsiMasalah: 'Printer tidak bisa print struk',
            tingkatPrioritas: 'Medium',
            status: 'Completed',
            ditanganiOleh: 'Andi IT',
            linkFoto: ''
        }
    ];

    console.log('Using dummy data:', allReports);
    updateDashboard();
    displayAllReports();
    displayRecentReports();
}

// Update dashboard statistics
function updateDashboard() {
    const total = allReports.length;
    const pending = allReports.filter(r => r.status === 'Pending').length;
    const progress = allReports.filter(r => r.status === 'In Progress').length;
    const completed = allReports.filter(r => r.status === 'Completed').length;

    document.getElementById('totalLaporan').textContent = total;
    document.getElementById('pendingLaporan').textContent = pending;
    document.getElementById('progressLaporan').textContent = progress;
    document.getElementById('completedLaporan').textContent = completed;

    // Update kategori stats
    updateKategoriStats();
}

// Update kategori statistics
function updateKategoriStats() {
    const kategoriCount = {};

    allReports.forEach(report => {
        const kategori = report.kategoriMasalah || 'Lainnya';
        kategoriCount[kategori] = (kategoriCount[kategori] || 0) + 1;
    });

    const container = document.getElementById('kategoriStats');
    container.innerHTML = '';

    const icons = {
        'Hardware': '🖥️',
        'Software': '💻',
        'Jaringan': '🌐',
        'Aplikasi': '📱',
        'Printer': '🖨️',
        'Lainnya': '📦'
    };

    const colors = ['blue', 'green', 'yellow', 'red'];
    let colorIndex = 0;

    for (const [kategori, count] of Object.entries(kategoriCount)) {
        const card = `
            <div class="stat-card">
                <div class="stat-icon ${colors[colorIndex % colors.length]}">
                    ${icons[kategori] || '📋'}
                </div>
                <div class="stat-details">
                    <h3>${count}</h3>
                    <p>${kategori}</p>
                </div>
            </div>
        `;
        container.innerHTML += card;
        colorIndex++;
    }

    if (Object.keys(kategoriCount).length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-light); grid-column: 1/-1;">Belum ada data kategori</p>';
    }
}

// Display recent reports (semua laporan)
function displayRecentReports() {
    const tbody = document.querySelector('#recentReportsTable tbody');
    const recentReports = allReports; // Tampilkan semua

    if (recentReports.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="loading">Belum ada laporan</td></tr>';
        return;
    }

    tbody.innerHTML = recentReports.map(report => `
        <tr>
            <td><strong>${report.noTiket}</strong></td>
            <td>${report.tanggalLaporan}<br><small>${report.jamLaporan}</small></td>
            <td>${report.namaPelapor}</td>
            <td>${report.unitBagian}</td>
            <td>${report.kategoriMasalah}${report.subKategori ? '<br><small>' + report.subKategori + '</small>' : ''}</td>
            <td><span class="badge badge-${getPriorityClass(report.tingkatPrioritas)}">${translatePriority(report.tingkatPrioritas)}</span></td>
            <td><span class="badge badge-${getStatusClass(report.status)}">${translateStatus(report.status)}</span></td>
            <td>
                <div class="action-btns">
                    <button class="btn-sm btn-info" onclick="viewDetail('${report.noTiket}')">Detail</button>
                    <button class="btn-sm btn-warning" onclick="openUpdateModal('${report.noTiket}')">Update</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Display all reports
function displayAllReports() {
    const tbody = document.querySelector('#allReportsTable tbody');

    if (allReports.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="loading">Belum ada laporan</td></tr>';
        return;
    }

    tbody.innerHTML = allReports.map(report => `
        <tr>
            <td><strong>${report.noTiket}</strong></td>
            <td>${report.tanggalLaporan}<br><small>${report.jamLaporan}</small></td>
            <td>${report.namaPelapor}</td>
            <td>${report.unitBagian}</td>
            <td>${report.kategoriMasalah}${report.subKategori ? '<br><small>' + report.subKategori + '</small>' : ''}</td>
            <td style="max-width: 200px;">${truncateText(report.deskripsiMasalah, 50)}</td>
            <td><span class="badge badge-${getPriorityClass(report.tingkatPrioritas)}">${translatePriority(report.tingkatPrioritas)}</span></td>
            <td><span class="badge badge-${getStatusClass(report.status)}">${translateStatus(report.status)}</span></td>
            <td>${report.ditanganiOleh || '-'}</td>
            <td>
                <div class="action-btns">
                    <button class="btn-sm btn-info" onclick="viewDetail('${report.noTiket}')">Detail</button>
                    <button class="btn-sm btn-warning" onclick="openUpdateModal('${report.noTiket}')">Update</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Helper functions
function translateStatus(status) {
    const map = {
        'Pending': 'Menunggu',
        'In Progress': 'Diproses',
        'Completed': 'Selesai'
    };
    return map[status] || status;
}

function translatePriority(priority) {
    const map = {
        'Critical': 'Kritis',
        'High': 'Tinggi',
        'Medium': 'Sedang',
        'Low': 'Rendah'
    };
    return map[priority] || priority;
}

function getPriorityClass(priority) {
    const classes = {
        'Critical': 'critical',
        'High': 'high',
        'Medium': 'medium',
        'Low': 'low'
    };
    return classes[priority] || 'medium';
}

function getStatusClass(status) {
    const classes = {
        'Pending': 'pending',
        'In Progress': 'progress',
        'Completed': 'completed'
    };
    return classes[status] || 'pending';
}

function truncateText(text, maxLength) {
    if (!text) return '-';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

// Show section
function showSection(section) {
    // Update active menu tabs
    document.querySelectorAll('.nav-tab').forEach(item => {
        item.classList.remove('active');
    });

    // Find the clicked tab or set active based on section
    if (event && event.target && event.target.classList.contains('nav-tab')) {
        event.target.classList.add('active');
    } else {
        const tabs = document.querySelectorAll('.nav-tab');
        if (section === 'dashboard' && tabs[0]) tabs[0].classList.add('active');
        if (section === 'laporan' && tabs[1]) tabs[1].classList.add('active');
    }

    // Show/hide sections
    if (section === 'dashboard') {
        document.getElementById('dashboardSection').classList.remove('hidden');
        document.getElementById('laporanSection').classList.add('hidden');
    } else if (section === 'laporan') {
        document.getElementById('dashboardSection').classList.add('hidden');
        document.getElementById('laporanSection').classList.remove('hidden');
    }
}

// Filter reports
function filterReports() {
    const searchText = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const rows = document.querySelectorAll('#allReportsTable tbody tr');

    let visibleCount = 0;

    rows.forEach(row => {
        // Skip loading/empty rows
        if (row.cells.length === 1) return;

        const text = row.textContent.toLowerCase();
        const statusCell = row.cells[7]; // Kolom status (index 7)
        const status = statusCell ? statusCell.textContent.trim() : '';

        // Check search text match
        const matchSearch = searchText === '' || text.includes(searchText);

        // Check status filter match
        const matchStatus = statusFilter === '' || status.includes(translateStatus(statusFilter));

        // Show row if both conditions match
        if (matchSearch && matchStatus) {
            row.style.display = '';
            visibleCount++;
        } else {
            row.style.display = 'none';
        }
    });

    // Update table message if no results
    const tbody = document.querySelector('#allReportsTable tbody');
    const existingMsg = tbody.querySelector('.no-results-message');

    if (visibleCount === 0 && rows.length > 0) {
        if (!existingMsg) {
            const noResultsRow = document.createElement('tr');
            noResultsRow.className = 'no-results-message';
            noResultsRow.innerHTML = '<td colspan="10" style="text-align: center; padding: 20px; color: #9ca3af;">Tidak ada hasil yang sesuai dengan filter</td>';
            tbody.appendChild(noResultsRow);
        }
    } else if (existingMsg) {
        existingMsg.remove();
    }
}

// View detail - DIPERBAIKI DENGAN MODAL + GAMBAR
function viewDetail(noTiket) {
    const report = allReports.find(r => r.noTiket === noTiket);
    if (!report) return;

    // Parse image URLs
    const imageUrls = report.linkFoto
        ? report.linkFoto.split(',').map(url => url.trim()).filter(url => url)
        : [];

    // Build modal content
    let modalHTML = `
        <div id="detailModal" class="modal" style="display: block;">
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h2>📋 Detail Laporan</h2>
                    <span class="close" onclick="closeDetailModal()">&times;</span>
                </div>
                <div class="modal-body">
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-bottom: 20px;">
                        <div>
                            <strong>No. Tiket:</strong><br>
                            <span style="color: #2563eb; font-weight: bold;">${report.noTiket}</span>
                        </div>
                        <div>
                            <strong>Tanggal & Waktu:</strong><br>
                            ${report.tanggalLaporan} ${report.jamLaporan}
                        </div>
                        <div>
                            <strong>Pelapor:</strong><br>
                            ${report.namaPelapor}
                        </div>
                        <div>
                            <strong>Unit/Bagian:</strong><br>
                            ${report.unitBagian}
                        </div>
                        <div>
                            <strong>Kategori:</strong><br>
                            ${report.kategoriMasalah}${report.subKategori ? ' - ' + report.subKategori : ''}
                        </div>
                        <div>
                            <strong>Prioritas:</strong><br>
                            <span class="badge badge-${getPriorityClass(report.tingkatPrioritas)}">${translatePriority(report.tingkatPrioritas)}</span>
                        </div>
                        <div>
                            <strong>Status:</strong><br>
                            <span class="badge badge-${getStatusClass(report.status)}">${translateStatus(report.status)}</span>
                        </div>
                        <div>
                            <strong>Ditangani Oleh:</strong><br>
                            ${report.ditanganiOleh || '-'}
                        </div>
                        ${report.status === 'Completed' ? `
                        <div>
                            <strong>Selesai Pada:</strong><br>
                            ${report.tanggalSelesai || '-'} ${report.jamSelesai || ''}
                        </div>
                        <div>
                            <strong>Durasi:</strong><br>
                            ${report.durasiPenanganan || '-'}
                        </div>
                        ` : ''}
                    </div>

                    <div style="margin-bottom: 20px;">
                        <strong>Deskripsi Masalah:</strong>
                        <div class="detail-box">
                            ${report.deskripsiMasalah}
                        </div>
                    </div>

                    ${report.solusiTindakan ? `
                    <div style="margin-bottom: 20px;">
                        <strong>Solusi/Tindakan:</strong>
                        <div class="detail-box detail-box-solusi">
                            ${report.solusiTindakan}
                        </div>
                    </div>
                    ` : ''}

                    ${report.keterangan ? `
                    <div style="margin-bottom: 20px;">
                        <strong>Keterangan:</strong>
                        <div class="detail-box detail-box-keterangan">
                            ${report.keterangan}
                        </div>
                    </div>
                    ` : ''}

                    ${imageUrls.length > 0 ? `
                    <div style="margin-bottom: 20px;">
                        <strong>Foto Bukti (${imageUrls.length}):</strong>
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 15px; margin-top: 12px;">
                            ${imageUrls.map((url, index) => {
        // Extract file ID dari URL
        let fileId = '';
        if (url.includes('id=')) {
            fileId = url.split('id=')[1].split('&')[0];
        } else if (url.includes('/d/')) {
            const match = url.match(/\/d\/([^\/]+)/);
            fileId = match ? match[1] : '';
        }

        // URL untuk preview dan download
        const embedUrl = fileId ? `https://drive.google.com/file/d/${fileId}/preview` : url;
        const viewUrl = fileId ? `https://drive.google.com/file/d/${fileId}/view` : url;

        return `
                                <div style="border: 2px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: white; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                                    <div style="position: relative; width: 100%; height: 250px; background: #000;">
                                        <iframe src="${embedUrl}" 
                                                style="width: 100%; height: 100%; border: none; display: block;"
                                                allow="autoplay"
                                                loading="lazy"></iframe>
                                        <div style="position: absolute; top: 8px; right: 8px; background: rgba(0,0,0,0.7); color: white; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: bold;">
                                            Foto ${index + 1}
                                        </div>
                                    </div>
                                    <div style="padding: 12px; background: #f9fafb; border-top: 1px solid #e5e7eb;">
                                        <button onclick="window.open('${viewUrl}', '_blank')" 
                                                style="width: 100%; padding: 10px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 14px; transition: background 0.2s;"
                                                onmouseover="this.style.background='#2563eb'" 
                                                onmouseout="this.style.background='#3b82f6'">
                                            🔍 Lihat Ukuran Penuh
                                        </button>
                                    </div>
                                </div>
                                `;
    }).join('')}
                        </div>
                        <p style="margin-top: 15px; font-size: 13px; color: #6b7280; background: #dbeafe; padding: 12px; border-radius: 6px; border-left: 4px solid #3b82f6;">
                            💡 <strong>Tip:</strong> Gambar sudah muncul di atas. Klik tombol "Lihat Ukuran Penuh" untuk memperbesar di tab baru.
                        </p>
                    </div>
                    ` : '<p style="color: #9ca3af; font-style: italic;">Tidak ada foto bukti</p>'}
                </div>
                <div style="margin-top: 20px; text-align: right;">
                    <button class="btn-primary" onclick="closeDetailModal()">Tutup</button>
                </div>
            </div>
        </div>
    `;

    // Remove existing modal if any
    const existingModal = document.getElementById('detailModal');
    if (existingModal) {
        existingModal.remove();
    }

    // Add to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeDetailModal() {
    const modal = document.getElementById('detailModal');
    if (modal) {
        modal.remove();
    }
}

// Open update modal
function openUpdateModal(noTiket) {
    const report = allReports.find(r => r.noTiket === noTiket);
    if (!report) return;

    document.getElementById('updateNoTiket').value = noTiket;
    document.getElementById('updateStatus').value = report.status;
    document.getElementById('updateDitanganiOleh').value = report.ditanganiOleh || '';
    document.getElementById('updateSolusi').value = report.solusiTindakan || '';
    document.getElementById('updateKeterangan').value = report.keterangan || '';

    document.getElementById('updateModal').style.display = 'block';
}

// Close modal
function closeModal() {
    document.getElementById('updateModal').style.display = 'none';
}

// Handle update form submit - DIPERBAIKI
document.getElementById('updateForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;

    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Mengupdate...';

    try {
        const now = new Date();
        const noTiket = document.getElementById('updateNoTiket').value;
        const status = document.getElementById('updateStatus').value;

        // Cari data laporan asli untuk preservasi data waktu
        const report = allReports.find(r => r.noTiket === noTiket);

        // Hitung waktu lokal agar akurat sesuai zona waktu HP/PC
        const localDate = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
        const localTime = now.toLocaleTimeString('id-ID', { hour12: false, hour: '2-digit', minute: '2-digit' }).replace(/\./g, ':');

        const updateData = {
            action: 'updateReport',
            noTiket: noTiket,
            status: status,
            ditanganiOleh: document.getElementById('updateDitanganiOleh').value.trim(),
            solusiTindakan: document.getElementById('updateSolusi').value.trim(),
            keterangan: document.getElementById('updateKeterangan').value.trim(),
            // Preservation logic: gunakan waktu lama jika sudah ada
            tanggalMulaiPenanganan: (report && report.tanggalMulaiPenanganan) ? report.tanggalMulaiPenanganan : localDate,
            jamMulai: (report && report.jamMulai) ? report.jamMulai : localTime
        };

        // Jika status selesai, tambahkan tanggal dan jam selesai
        if (status === 'Completed') {
            updateData.tanggalSelesai = localDate;
            updateData.jamSelesai = localTime;
            updateData.durasiPenanganan = 'Calculating...'; // Akan dihitung ulang oleh GAS

            console.log('✅ Menyiapkan data SELESAI:', {
                tgl: updateData.tanggalSelesai,
                jam: updateData.jamSelesai
            });
        }

        console.log('🚀 Mengirim payload ke GAS:', updateData);

        // Send to Google Sheets - Support DEMO MODE
        if (window.CONFIG.GOOGLE_SCRIPT_URL.includes('ISI_DENGAN') || window.CONFIG.GOOGLE_SCRIPT_URL === '') {
            console.warn('⚠️ DEMO MODE: Mengupdate status (Simulasi)');
            await new Promise(resolve => setTimeout(resolve, 1000));
            // Update local state untuk demo
            if (report) {
                report.status = status;
                report.ditanganiOleh = updateData.ditanganiOleh;
                report.solusiTindakan = updateData.solusiTindakan;
                report.keterangan = updateData.keterangan;
                if (status === 'Completed') {
                    report.tanggalSelesai = updateData.tanggalSelesai;
                    report.jamSelesai = updateData.jamSelesai;
                    report.durasiPenanganan = "Demo Minute"; // Dummy
                }
            }
        } else {
            // Send to Google Sheets (Real)
            const response = await fetch(window.CONFIG.GOOGLE_SCRIPT_URL, {
                method: 'POST',
                redirect: 'follow',
                headers: {
                    'Content-Type': 'text/plain',
                },
                body: JSON.stringify(updateData)
            });

            console.log('Update response status:', response.status);

            if (!response.ok) {
                throw new Error('Gagal mengupdate data');
            }

            const result = await response.text();
            console.log('Update result:', result);
        }

        // Send Telegram notification
        try {
            const message = `
📄 *UPDATE LAPORAN IT* 

📋 *No. Tiket:* ${updateData.noTiket}
👤 *Ditangani:* ${updateData.ditanganiOleh}
📊 *Status:* ${translateStatus(updateData.status)}

💡 *Solusi:*
${updateData.solusiTindakan || '-'}

📝 *Keterangan:*
${updateData.keterangan || '-'}
            `.trim();

            await fetch(`https://api.telegram.org/bot${window.CONFIG.TELEGRAM.BOT_TOKEN}/sendMessage`, {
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
        } catch (telegramError) {
            console.error('Telegram error (ignored):', telegramError);
        }

        alert('✓ Status berhasil diupdate!');
        closeModal();

        // Reload reports
        await loadReports();

    } catch (error) {
        console.error('Error updating report:', error);
        alert('❌ Terjadi kesalahan saat update!\n\n' + error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', function () {
    if (checkAuth()) {
        console.log('Dashboard initialized');
        console.log('Google Script URL:', window.CONFIG.GOOGLE_SCRIPT_URL);
        loadReports();
    }
});

// Auto refresh setiap 30 detik
setInterval(() => {
    if (sessionStorage.getItem('isLoggedIn')) {
        console.log('Auto-refreshing reports...');
        loadReports();
    }
}, 30000);