/**
 * BACKEND GOOGLE APPS SCRIPT
 * Sistem Laporan IT Support
 * 
 * Petunjuk:
 * 1. Buka Google Sheets > Extensions > Apps Script.
 * 2. Hapus semua kode yang ada dan ganti dengan kode ini.
 * 3. Jika ingin fitur upload foto, buat folder di Google Drive dan masukkan ID folder ke FOLDER_ID di bawah.
 */

const SHEET_NAME = 'Laporan';
const FOLDER_ID = ''; // OPTIONAL: Isi dengan ID folder Google Drive jika ingin simpan foto

function doGet(e) {
  const action = e.parameter.action;
  
  if (action === 'getReports') {
    return getReports();
  }
  
  return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Action not found' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    if (action === 'addReport') {
      return addReport(data);
    } else if (action === 'updateReport') {
      return updateReport(data);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Invalid action' }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getReports() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rows = data.slice(1);
  
  const result = rows.map(row => {
    let obj = {};
    headers.forEach((header, index) => {
      let value = row[index];
      // Format tanggal dan waktu agar konsisten dikirim ke JS
      if (value instanceof Date) {
        if (header.includes('tanggal')) {
          value = Utilities.formatDate(value, Session.getScriptTimeZone(), "yyyy-MM-dd");
        } else if (header.includes('jam') || header.includes('Mulai') || header.includes('Selesai')) {
          value = Utilities.formatDate(value, Session.getScriptTimeZone(), "HH:mm");
        }
      }
      obj[header] = value;
    });
    return obj;
  });
  
  // Urutkan berdasarkan tiket terbaru (opsional)
  result.reverse();
  
  return ContentService.createTextOutput(JSON.stringify({ status: 'success', data: result }))
    .setMimeType(ContentService.MimeType.JSON);
}

function addReport(data) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  
  // Handle Images if any
  let photoUrls = [];
  if (data.images && data.images.length > 0 && FOLDER_ID) {
    const folder = DriveApp.getFolderById(FOLDER_ID);
    data.images.forEach((base64, index) => {
      const contentType = base64.substring(5, base64.indexOf(';'));
      const bytes = Utilities.base64Decode(base64.split(',')[1]);
      const blob = Utilities.newBlob(bytes, contentType, `photo_${data.noTiket}_${index}.jpg`);
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      photoUrls.push(file.getUrl());
    });
  }
  
  // Kolom A-T (20 Kolom)
  const newRow = [
    data.noTiket,
    data.tanggalLaporan,
    data.jamLaporan,
    data.namaPelapor,
    data.unitBagian,
    data.kategoriMasalah,
    data.subKategori,
    data.deskripsiMasalah,
    data.tingkatPrioritas,
    data.status,
    data.ditanganiOleh || '',
    '', // tanggalMulaiPenanganan
    '', // jamMulai
    '', // tanggalSelesai
    '', // jamSelesai
    '', // durasiPenanganan
    data.solusiTindakan || '',
    data.keterangan || '',
    data.ratingKepuasan || '',
    photoUrls.join(', ') // linkFoto
  ];
  
  sheet.appendRow(newRow);
  
  return ContentService.createTextOutput(JSON.stringify({ status: 'success', message: 'Report added successfully' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function updateReport(data) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const rows = sheet.getDataRange().getValues();
  const noTiket = data.noTiket;
  
  let rowIndex = -1;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == noTiket) {
      rowIndex = i + 1;
      break;
    }
  }
  
  if (rowIndex === -1) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Ticket not found' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  // Update data dasar
  sheet.getRange(rowIndex, 10).setValue(data.status); // J: status
  sheet.getRange(rowIndex, 11).setValue(data.ditanganiOleh); // K: ditanganiOleh
  sheet.getRange(rowIndex, 17).setValue(data.solusiTindakan); // Q: solusiTindakan
  sheet.getRange(rowIndex, 18).setValue(data.keterangan); // R: keterangan
  
  // Update waktu mulai jika baru pertama kali ditangani
  if (data.status === 'In Progress' || data.status === 'Completed') {
    const startTgl = sheet.getRange(rowIndex, 12).getValue();
    if (!startTgl) {
      sheet.getRange(rowIndex, 12).setValue(data.tanggalMulaiPenanganan); // L
      sheet.getRange(rowIndex, 13).setValue(data.jamMulai); // M
    }
  }
  
  // Jika selesai, hitung durasi
  if (data.status === 'Completed') {
    sheet.getRange(rowIndex, 14).setValue(data.tanggalSelesai); // N
    sheet.getRange(rowIndex, 15).setValue(data.jamSelesai); // O
    
    // Hitung durasi (Selesai - Laporan)
    try {
      const tglLapor = rows[rowIndex-1][1];
      const jamLapor = rows[rowIndex-1][2];
      const tglSelesai = data.tanggalSelesai;
      const jamSelesai = data.jamSelesai;
      
      const start = new Date(tglLapor + ' ' + jamLapor);
      const end = new Date(tglSelesai + ' ' + jamSelesai);
      
      const diffMs = end - start;
      const diffMins = Math.floor(diffMs / 60000);
      
      sheet.getRange(rowIndex, 16).setValue(diffMins + ' Menit'); // P
    } catch (e) {
      sheet.getRange(rowIndex, 16).setValue('Error calculation');
    }
  }
  
  return ContentService.createTextOutput(JSON.stringify({ status: 'success', message: 'Report updated successfully' }))
    .setMimeType(ContentService.MimeType.JSON);
}
