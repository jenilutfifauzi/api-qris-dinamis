/**
 * QRIS Dynamic QR Code Generator API
 * 
 * API server untuk menghasilkan QR code dinamis berdasarkan string QRIS dan jumlah transaksi.
 * Menggunakan qris-dinamis untuk memodifikasi QRIS string dan qrcode untuk menghasilkan gambar QR.
 * 
 * @author  Jeni Lutfi fauzi
 * @version 1.0
 */

const express = require('express');
const bodyParser = require('body-parser');
const QRCode = require('qrcode');
const qrisDinamis = require('qris-dinamis');
const path = require('path');
const fs = require('fs');

// Inisialisasi aplikasi Express
const app = express();
const PORT = process.env.PORT || 3000;

// Membuat direktori output jika belum ada
const outputDir = path.join(__dirname, 'output');
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
}

// Middleware
app.use(bodyParser.json());
app.use('/output', express.static(path.join(__dirname, 'output')));

/**
 * Endpoint untuk menghasilkan QR code berdasarkan QRIS dan jumlah
 * POST /api/generate-qr
 * Body:
 * {
 *   "qris": "string QRIS",
 *   "amount": "5000" (jumlah dalam string)
 * }
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "dynamicQris": "string QRIS yang sudah dimodifikasi",
 *     "qrImageUrl": "URL gambar QR code",
 *     "qrImagePath": "Path file QR code di server"
 *   }
 * }
 */
app.post('/api/generate-qr', async (req, res) => {
    try {
        const { qris, amount } = req.body;
        
        // Validasi input
        if (!qris) {
            return res.status(400).json({
                success: false,
                error: 'QRIS string diperlukan'
            });
        }
        
        if (!amount) {
            return res.status(400).json({
                success: false,
                error: 'Jumlah (amount) diperlukan'
            });
        }
        
        // Generate invoice ID unik
        const invoiceID = `INV${Date.now()}`;
        
        // Buat QRIS dinamis dengan jumlah yang ditentukan
        const dynamicQris = qrisDinamis.makeString(qris, { nominal: amount });
        
        // Simpan QRIS dinamis dalam file text
        const textFileName = `${invoiceID}_dynamic_qris.txt`;
        const textFilePath = path.join(outputDir, textFileName);
        fs.writeFileSync(textFilePath, dynamicQris);
        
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
        const qrFileName = `${invoiceID}_dynamic_qris.jpg`;
        const qrFilePath = path.join(outputDir, qrFileName);
        
        // Membuat QR code
        await QRCode.toFile(qrFilePath, dynamicQris, options);
        
        // Generate URL untuk QR code
        const qrImageUrl = `http://localhost:${PORT}/output/${qrFileName}`;
        
        // Informasi tambahan dari QRIS
        const qrisInfo = {
            merchantName: qris.includes('JENLUT') ? 'JENLUT' : 'MERCHANT',
            // Tambahkan info lain jika diperlukan
        };
        
        // Kirim response
        res.status(200).json({
            success: true,
            data: {
                dynamicQris: dynamicQris,
                qrImageUrl: qrImageUrl,
                qrImagePath: qrFilePath,
                textFilePath: textFilePath,
                merchantInfo: qrisInfo,
                amount: amount,
                transactionId: invoiceID
            }
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Endpoint untuk mendapatkan daftar QR code yang telah dibuat
 * GET /api/qr-list
 */
app.get('/api/qr-list', (req, res) => {
    try {
        const files = fs.readdirSync(outputDir);
        
        // Filter hanya file JPG (QR codes)
        const qrFiles = files.filter(file => file.endsWith('.jpg'));
        
        // Buat daftar URL untuk setiap QR code
        const qrList = qrFiles.map(file => ({
            fileName: file,
            url: `http://localhost:${PORT}/output/${file}`,
            path: path.join(outputDir, file),
            created: fs.statSync(path.join(outputDir, file)).birthtime
        }));
        
        // Urutkan berdasarkan tanggal pembuatan (terbaru dulu)
        qrList.sort((a, b) => b.created - a.created);
        
        res.status(200).json({
            success: true,
            data: {
                qrList
            }
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Endpoint untuk melakukan health check pada API
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'QRIS QR Code Generator API berjalan dengan baik',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});

/**
 * Endpoint untuk mendapatkan dokumentasi API
 * GET /api/docs
 */
app.get('/api/docs', (req, res) => {
    res.status(200).json({
        name: 'QRIS QR Code Generator API',
        description: 'API untuk menghasilkan QR code dinamis berdasarkan string QRIS dan jumlah transaksi',
        version: '1.0.0',
        endpoints: [
            {
                path: '/api/generate-qr',
                method: 'POST',
                description: 'Menghasilkan QR code dinamis',
                params: {
                    qris: 'String QRIS statis',
                    amount: 'Jumlah transaksi (dalam string)'
                }
            },
            {
                path: '/api/qr-list',
                method: 'GET',
                description: 'Mendapatkan daftar QR code yang telah dibuat'
            },
            {
                path: '/api/health',
                method: 'GET',
                description: 'Memeriksa status API'
            },
            {
                path: '/api/docs',
                method: 'GET',
                description: 'Mendapatkan dokumentasi API'
            }
        ]
    });
});

// Handle root endpoint
app.get('/', (req, res) => {
    res.send(`
        <html>
            <head>
                <title>QRIS QR Code Generator API</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; line-height: 1.6; }
                    .container { max-width: 800px; margin: 0 auto; }
                    h1 { color: #333; }
                    pre { background: #f4f4f4; padding: 10px; border-radius: 5px; overflow-x: auto; }
                    .endpoint { margin-bottom: 20px; padding: 10px; border: 1px solid #ddd; border-radius: 5px; }
                    .method { display: inline-block; padding: 5px 10px; border-radius: 5px; font-weight: bold; }
                    .get { background: #61affe; color: white; }
                    .post { background: #49cc90; color: white; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>QRIS QR Code Generator API</h1>
                    <p>API untuk menghasilkan QR code dinamis berdasarkan string QRIS dan jumlah transaksi</p>
                    
                    <h2>Endpoints</h2>
                    
                    <div class="endpoint">
                        <span class="method post">POST</span> /api/generate-qr
                        <p>Menghasilkan QR code dinamis</p>
                        <h4>Request Body:</h4>
                        <pre>{
  "qris": "00020101021226570011ID.DANA.WWW011893600915319221180102091922118010303UMI51440014ID.CO.QRIS.WWW0215ID10211191569040303UMI5204481453033605802ID5907JENLUT 6011Kab. Subang610541283630462EC",
  "amount": "5000"
}</pre>
                    </div>
                    
                    <div class="endpoint">
                        <span class="method get">GET</span> /api/qr-list
                        <p>Mendapatkan daftar QR code yang telah dibuat</p>
                    </div>
                    
                    <div class="endpoint">
                        <span class="method get">GET</span> /api/health
                        <p>Memeriksa status API</p>
                    </div>
                    
                    <div class="endpoint">
                        <span class="method get">GET</span> /api/docs
                        <p>Mendapatkan dokumentasi API dalam format JSON</p>
                    </div>
                    
                    <p>Output QR code dapat diakses melalui: <code>http://localhost:${PORT}/output/[nama_file]</code></p>
                </div>
            </body>
        </html>
    `);
});

// Start server
app.listen(PORT, () => {
    console.log(`QRIS QR Code Generator API berjalan di http://localhost:${PORT}`);
    console.log('\nEndpoint yang tersedia:');
    console.log('1. Generate QR Code:');
    console.log('   POST http://localhost:' + PORT + '/api/generate-qr');
    console.log('   dengan body JSON:');
    console.log('   {');
    console.log('     "qris": "00020101021226570011ID.DANA.WWW011893600915319221180102091922118010303UMI51440014ID.CO.QRIS.WWW0215ID10211191569040303UMI5204481453033605802ID5907JENLUT 6011Kab. Subang610541283630462EC",');
    console.log('     "amount": "5000"');
    console.log('   }');
    console.log('\n2. Lihat Daftar QR Code:');
    console.log('   GET http://localhost:' + PORT + '/api/qr-list');
    console.log('\n3. Halaman Dokumentasi Web:');
    console.log('   GET http://localhost:' + PORT);
    console.log('\nOutput QR code dapat diakses melalui:');
    console.log('   http://localhost:' + PORT + '/output/[nama_file]');
});
