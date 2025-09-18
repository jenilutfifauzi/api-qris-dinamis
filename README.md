```markdown
# QRIS Dynamic QR Code Generator API

API sederhana untuk menghasilkan QR code dinamis berdasarkan string QRIS dan jumlah transaksi. Menggunakan `qris-dinamis` dan `qrcode` untuk memodifikasi QRIS string dan menghasilkan gambar QR code.

## Fitur

- Menghasilkan QR code dinamis dari string QRIS statis
- Menambahkan jumlah transaksi ke dalam QRIS
- Menyimpan hasil QR code sebagai file gambar
- Menyimpan string QRIS dinamis sebagai file teks
- API server RESTful dengan dokumentasi
- Antarmuka web sederhana untuk dokumentasi API
- Pengelolaan dan daftar QR code yang telah dibuat

## Installation

1. Clone this repository
2. Install dependencies:

```
npm install
```

## Usage

### Basic Usage

```javascript
const { convertToDynamicQris, saveDynamicQrisToFile } = require('./index');

// Example static QRIS string (replace with your actual static QRIS)
const staticQris = "00020101021226550010com.gopay.2015031900010150398992192308405231538903157542550401115802ID5914TOKO INDONESIA6013JAKARTA PUSAT61050123456233016381250070703A01";

// Convert to dynamic QRIS
async function main() {
  // Transaction amount is required for dynamic QRIS
  const transactionAmount = "150000"; // Rp 150,000
  
  const result = await convertToDynamicQris(staticQris, {
    merchantName: "TOKO INDONESIA",
    merchantCity: "JAKARTA",
    transactionAmount: transactionAmount,
    terminalLabel: "TERMINAL01",
    invoiceID: "INV12345"
  });
  
  if (result.success) {
    console.log("Dynamic QRIS string:", result.dynamicQris);
    
    // Save to text file
    const filePath = saveDynamicQrisToFile(
      staticQris,
      transactionAmount,
      "qris_output.txt"
    );
    console.log("QRIS text saved to:", filePath);
  } else {
    console.error("Error:", result.error);
  }
}

main();
```

### Direct Package Access

You can also access the underlying `qris-dinamis` function directly:

```javascript
const { makeString } = require('./index');

// Example static QRIS string
const staticQris = "00020101021226550010com.gopay.2015031900010150398992192308405231538903157542550401115802ID5914TOKO INDONESIA6013JAKARTA PUSAT61050123456233016381250070703A01";

// Generate dynamic QRIS string
const dynamicQris = makeString(staticQris, { nominal: "150000" });
console.log("Dynamic QRIS:", dynamicQris);
```
```

### Run Example

To run the example:

```
node example.js
```

### API Server

API server menyediakan endpoint untuk menghasilkan QR code dari string QRIS dan jumlah transaksi:

#### Instalasi

1. Install dependensi:

```bash
npm install express body-parser qrcode qris-dinamis
```

2. Jalankan server:

```bash
node api-server.js
```

#### Endpoint API

Server akan berjalan secara default di `http://localhost:3000` dengan endpoint sebagai berikut:

1. **Halaman Utama & Dokumentasi**
   - Endpoint: `GET /`
   - Deskripsi: Menampilkan dokumentasi API dalam bentuk halaman web
   
2. **Generate QR Code dari QRIS**
   - Endpoint: `POST /api/generate-qr`
   - Body:
     ```json
     {
       "qris": "00020101021126570011ID.DANA.WWW011893600915319221180102091922118010303UMI51440014ID.CO.QRIS.WWW0215ID10211191569040303UMI5204481453033605802ID5907JENLUT 6011Kab. Subang610541283630462EC",
       "amount": "5000"
     }
     ```
   - Response:
     ```json
     {
       "success": true,
       "data": {
         "dynamicQris": "string QRIS yang sudah dimodifikasi",
         "qrImageUrl": "URL gambar QR code",
         "qrImagePath": "Path file QR code di server",
         "textFilePath": "Path file text QRIS di server",
         "merchantInfo": {
           "merchantName": "JENLUT"
         },
         "amount": "5000",
         "transactionId": "INV1234567890"
       }
     }
     ```

3. **Lihat Daftar QR Code**
   - Endpoint: `GET /api/qr-list`
   - Response:
     ```json
     {
       "success": true,
       "data": {
         "qrList": [
           {
             "fileName": "INV1234567890_dynamic_qris.jpg",
             "url": "http://localhost:3000/output/INV1234567890_dynamic_qris.jpg",
             "path": "/path/to/output/INV1234567890_dynamic_qris.jpg",
             "created": "2023-08-17T12:34:56.789Z"
           }
         ]
       }
     }
     ```

4. **Memeriksa Status API**
   - Endpoint: `GET /api/health`
   - Response:
     ```json
     {
       "success": true,
       "message": "QRIS QR Code Generator API berjalan dengan baik",
       "version": "1.0.0",
       "timestamp": "2023-08-17T12:34:56.789Z"
     }
     ```

5. **Mendapatkan Dokumentasi API dalam format JSON**
   - Endpoint: `GET /api/docs`
   - Response: JSON dengan informasi tentang API dan endpoint yang tersedia

### Contoh Penggunaan API

Anda dapat menggunakan API dengan berbagai cara, berikut contoh menggunakan `curl`:

```bash
# Generate QR code
curl -X POST http://localhost:3000/api/generate-qr \
  -H "Content-Type: application/json" \
  -d '{
    "qris": "00020101021126570011ID.DANA.WWW011893600915319221180102091922118010303UMI51440014ID.CO.QRIS.WWW0215ID10211191569040303UMI5204481453033605802ID5907JENLUT 6011Kab. Subang610541283630462EC",
    "amount": "10000"
  }'

# Lihat daftar QR code
curl http://localhost:3000/api/qr-list
```

### Menggunakan dalam Aplikasi Web

Contoh penggunaan dengan JavaScript Fetch API:

```javascript
// Generate QR code
async function generateQRCode(qrisString, amount) {
  try {
    const response = await fetch('http://localhost:3000/api/generate-qr', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        qris: qrisString,
        amount: amount
      }),
    });
    
    const data = await response.json();
    if (data.success) {
      // Tampilkan QR code
      document.getElementById('qr-image').src = data.data.qrImageUrl;
      return data;
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

## Catatan

- API ini menggunakan library `qris-dinamis` untuk memanipulasi string QRIS.
- Library `qrcode` digunakan untuk menghasilkan gambar QR code.
- String QRIS dalam contoh hanya sebagai placeholder dan sebaiknya diganti dengan string QRIS yang valid.
- Pastikan untuk menguji dengan string QRIS yang valid sesuai standar QRIS Indonesia.
- QR code yang dihasilkan disimpan di direktori `output`.
- Setiap QR code memiliki pengidentifikasi unik berdasarkan timestamp.
- API server menyediakan gambar QR code dan string QRIS dinamis.

## Struktur Direktori

```
/
├── api-server.js      # Server API utama
├── qr.js              # Script sederhana untuk generate QR tanpa API
├── package.json       # Dependensi project
├── output/            # Direktori untuk QR code yang dihasilkan
└── README.md          # Dokumentasi
```

## Lisensi

MIT
