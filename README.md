# 🕌 Masjid Annur - Website Management System

Website lengkap untuk Masjid Annur dengan fitur jadwal sholat, jadwal imam, kajian, pengumuman, dan panel admin untuk mengelola semua konten.

## ✨ Fitur

### 🌐 Website Publik
- **Beranda** - Slider foto, jadwal sholat, pengumuman terbaru, dan kajian mendatang
- **Jadwal Sholat** - Tabel jadwal sholat wajib dengan hitung mundur ke sholat berikutnya
- **Jadwal Imam** - Jadwal imam sholat harian untuk seminggu
- **Kajian & Kegiatan** - Daftar kajian rutin dan kegiatan khusus
- **Tentang Masjid** - Sejarah, visi-misi, fasilitas, dan pengurus
- **Kontak** - Formulir kontak, peta lokasi, dan FAQ

### 🔐 Panel Admin
- **Login/Logout** - Sistem autentikasi dengan session
- **Dashboard** - Ringkasan data dan statistik
- **Kelola Jadwal Sholat** - Edit waktu adzan dan iqamah
- **Kelola Jadwal Imam** - CRUD jadwal imam (Create, Read, Update, Delete)
- **Kelola Kajian** - CRUD kajian rutin dan khusus
- **Kelola Pengumuman** - CRUD pengumuman dengan status aktif/nonaktif
- **Pesan Masuk** - Melihat dan mengelola pesan dari pengunjung
- **Pengaturan** - Edit informasi masjid

## 🛠️ Teknologi

- **Frontend**: HTML, CSS (Custom), JavaScript (Vanilla)
- **Backend**: Node.js + Express.js
- **Template Engine**: EJS
- **Database**: SQLite3
- **Authentication**: bcryptjs + express-session

## 📋 Persyaratan

- Node.js versi 14 atau lebih baru
- NPM (Node Package Manager)

## 🚀 Instalasi & Menjalankan

### 1. Clone atau Download Project

```bash
cd masjid-annur
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

```bash
cp .env.example .env
```

Edit file `.env` sesuai kebutuhan (opsional untuk development).

### 4. Inisialisasi Database

```bash
npm run init-db
```

Perintah ini akan:
- Membuat file database SQLite di `database/masjid_annur.db`
- Membuat semua tabel yang diperlukan
- Mengisi data awal (jadwal sholat, jadwal imam, kajian, pengumuman)
- Membuat user admin

### 5. Jalankan Server

**Mode Development (dengan auto-reload):**
```bash
npm run dev
```

**Mode Production:**
```bash
npm start
```

### 6. Akses Website

- **Website Publik**: http://localhost:3000
- **Panel Admin**: http://localhost:3000/admin

**Login Admin:**
- Username: `admin`
- Password: `admin123`

## 📁 Struktur Folder

```
masjid-annur/
├── database/
│   ├── db.js           # Database helper functions
│   ├── init-db.js      # Database initialization script
│   └── masjid_annur.db # SQLite database file (generated)
├── middleware/
│   └── auth.js         # Authentication middleware
├── models/             # (optional) Data models
├── public/
│   ├── css/
│   │   ├── style.css   # Main website styles
│   │   └── admin.css   # Admin panel styles
│   ├── js/
│   │   └── main.js     # Frontend JavaScript
│   └── images/         # Image assets
├── routes/
│   ├── api.js          # API routes (CRUD endpoints)
│   └── admin.js        # Admin panel routes
├── views/
│   ├── partials/       # Reusable components (header, navbar, footer)
│   ├── admin/          # Admin panel pages
│   └── *.ejs           # Public website pages
├── .env                # Environment variables
├── .env.example        # Environment template
├── package.json        # Project dependencies
├── README.md           # This file
└── server.js           # Main server file
```

## 🔌 API Endpoints

### Prayer Times
- `GET /api/prayer-times` - Get all prayer times
- `PUT /api/prayer-times/:id` - Update prayer time

### Imam Schedules
- `GET /api/imam-schedules` - Get all imam schedules
- `GET /api/imam-schedules/:id` - Get single schedule
- `POST /api/imam-schedules` - Create new schedule
- `PUT /api/imam-schedules/:id` - Update schedule
- `DELETE /api/imam-schedules/:id` - Delete schedule

### Kajian
- `GET /api/kajian` - Get all kajian
- `GET /api/kajian/:id` - Get single kajian
- `POST /api/kajian` - Create new kajian
- `PUT /api/kajian/:id` - Update kajian
- `DELETE /api/kajian/:id` - Delete kajian

### Announcements
- `GET /api/announcements` - Get all announcements
- `GET /api/announcements/:id` - Get single announcement
- `POST /api/announcements` - Create new announcement
- `PUT /api/announcements/:id` - Update announcement
- `DELETE /api/announcements/:id` - Delete announcement

### Contact
- `POST /api/contact` - Submit contact message
- `GET /api/contact-messages` - Get all messages (admin only)
- `PUT /api/contact-messages/:id/read` - Mark message as read
- `DELETE /api/contact-messages/:id` - Delete message

### Masjid Info
- `GET /api/masjid-info` - Get masjid information
- `PUT /api/masjid-info/:key` - Update masjid info

## 📝 Data Awal

Setelah inisialisasi database, sistem akan memiliki:

### Jadwal Sholat
| Sholat | Adzan | Iqamah |
|--------|-------|--------|
| Subuh | 04:30 | 04:45 |
| Dzuhur | 12:00 | 12:15 |
| Ashar | 15:15 | 15:30 |
| Maghrib | 18:00 | 18:05 |
| Isya | 19:15 | 19:30 |

### Jadwal Imam
Jadwal imam untuk 5 waktu sholat x 7 hari = 35 jadwal

### Kajian Rutin
- Senin: Kajian Fiqih (Ustadz Ahmad)
- Selasa: Kajian Hadits (Ustadz Budi)
- Rabu: Kajian Tafsir (Ustadz Choirul)
- Kamis: Kajian Aqidah (Ustadz Dani)
- Jumat: Kajian Jumat (Ustadz Ahmad)
- Sabtu: Kajian Pemuda (Ustadz Budi)
- Minggu: Kajian Keluarga (Ustadz Choirul)

### Pengumuman
- Jadwal Ramadhan 1445 H
- Pengajian Akbar
- Perbaikan Toilet
- Donasi Pembangunan

## 🎨 Kustomisasi

### Mengubah Warna Tema
Edit file `public/css/style.css` dan `public/css/admin.css`:

```css
:root {
  --primary-color: #1a5f4a;    /* Ubah warna utama */
  --secondary-color: #d4a574;   /* Ubah warna sekunder */
  /* ... */
}
```

### Menambah Gambar
1. Letakkan gambar di folder `public/images/`
2. Update referensi di file EJS atau CSS

### Mengubah Informasi Masjid
1. Login ke panel admin
2. Buka menu "Pengaturan"
3. Edit informasi yang diinginkan

## 🔒 Keamanan

- Password di-hash menggunakan bcrypt
- Session-based authentication
- CSRF protection (recommended for production)
- Input validation on all forms

## 🚀 Deployment

### Ke VPS/Server

1. Upload semua file ke server
2. Install Node.js dan NPM
3. Jalankan `npm install --production`
4. Setup environment variables
5. Jalankan `npm run init-db`
6. Jalankan `npm start`
7. Setup PM2 atau systemd untuk auto-restart

### Ke Railway/Render/Heroku

1. Push ke GitHub
2. Connect ke platform PaaS
3. Set environment variables
4. Deploy

## 🐛 Troubleshooting

### Error: "Cannot find module"
```bash
rm -rf node_modules
npm install
```

### Error: "Database is locked"
- Pastikan tidak ada proses lain yang mengakses database
- Restart server

### Error: "Port already in use"
```bash
# Cari proses yang menggunakan port 3000
lsof -i :3000

# Kill proses
kill -9 <PID>
```

## 📄 Lisensi

MIT License - Silakan gunakan, modifikasi, dan distribusikan sesuai kebutuhan.

## 🤝 Kontribusi

Kontribusi sangat diterima! Silakan:
1. Fork repository
2. Buat branch baru
3. Commit perubahan
4. Push ke branch
5. Buat Pull Request

## 📞 Dukungan

Jika ada pertanyaan atau masalah, silakan:
- Buat issue di GitHub
- Hubungi pengembang

---

**Dibuat dengan ❤️ untuk Masjid Annur**
