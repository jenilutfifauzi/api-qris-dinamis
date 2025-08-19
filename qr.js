/**
 * Contoh sederhana penggunaan library qris-dinamis
 * File ini menunjukkan cara menghasilkan QR code dari QRIS string dengan jumlah nominal tertentu.
 */

const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

// String QRIS contoh
const qris = "00020101021126570011ID.DANA.WWW011893600915319221180102091922118010303UMI51440014ID.CO.QRIS.WWW0215ID10211191569040303UMI5204481453033605802ID5907JENLUT 6011Kab. Subang610541283630462EC";

// Pastikan direktori output ada
const outputDir = path.join(__dirname, 'output');
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
}

// Opsi untuk QR code
const options = {
    errorCorrectionLevel: 'H',
    type: 'image/jpeg',
    quality: 0.92,
    margin: 1,
    color: {
        dark: '#000000',
        light: '#FFFFFF'
    }
};

// Path untuk menyimpan QR code
const outputPath = path.join(outputDir, 'qris-simple.jpg');

// Membuat QR code
QRCode.toFile(outputPath, qris, options, (err) => {
    if (err) {
        console.error('Error generating QR code:', err);
        return;
    }
    
    console.log(`QR code generated successfully: ${outputPath}`);
});