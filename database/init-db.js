/**
 * Database Initialization Script
 * Creates tables and inserts sample data for Masjid Annur
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'masjid_annur.db');

// Create database connection
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error opening database:', err);
    return;
  }
  console.log('Connected to SQLite database');
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Create tables
const createTables = () => {
  return new Promise((resolve, reject) => {
    db.exec(`
      -- Users table for admin authentication
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT DEFAULT 'admin',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Prayer times table
      CREATE TABLE IF NOT EXISTS prayer_times (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        prayer_name TEXT NOT NULL,
        time TEXT NOT NULL,
        iqamah_time TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Imam schedules table
      CREATE TABLE IF NOT EXISTS imam_schedules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        prayer_name TEXT NOT NULL,
        imam_name TEXT NOT NULL,
        day_of_week TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Kajian/Activities table
      CREATE TABLE IF NOT EXISTS kajian (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        speaker TEXT NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        location TEXT DEFAULT 'Masjid Annur',
        is_routine INTEGER DEFAULT 0,
        routine_day TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Announcements table
      CREATE TABLE IF NOT EXISTS announcements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        image_url TEXT,
        is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Masjid info table
      CREATE TABLE IF NOT EXISTS masjid_info (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL,
        value TEXT NOT NULL
      );

      -- Contact messages table
      CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        message TEXT NOT NULL,
        is_read INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- About sections table (for tentang page)
      CREATE TABLE IF NOT EXISTS about_sections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        section_key TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        image_url TEXT,
        display_order INTEGER DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Team members table
      CREATE TABLE IF NOT EXISTS team_members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        image_url TEXT,
        description TEXT,
        display_order INTEGER DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Facilities table
      CREATE TABLE IF NOT EXISTS facilities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        icon TEXT DEFAULT 'fa-mosque',
        image_url TEXT,
        display_order INTEGER DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Gallery images table
      CREATE TABLE IF NOT EXISTS gallery (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        image_url TEXT NOT NULL,
        category TEXT DEFAULT 'general',
        is_featured INTEGER DEFAULT 0,
        display_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Hero slides table
      CREATE TABLE IF NOT EXISTS hero_slides (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        subtitle TEXT,
        image_url TEXT,
        button_text TEXT,
        button_link TEXT,
        display_order INTEGER DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

// Insert sample data
const insertSampleData = async () => {
  // Hash password for admin
  const hashedPassword = await bcrypt.hash('admin123', 10);

  return new Promise((resolve, reject) => {
    db.exec(`
      -- Insert admin user (username: admin, password: admin123)
      INSERT OR IGNORE INTO users (username, password, name, role) 
      VALUES ('admin', '${hashedPassword}', 'Administrator', 'admin');

      -- Insert prayer times
      INSERT OR IGNORE INTO prayer_times (prayer_name, time, iqamah_time) VALUES
        ('Subuh', '04:30', '04:45'),
        ('Dzuhur', '12:00', '12:15'),
        ('Ashar', '15:15', '15:30'),
        ('Maghrib', '18:00', '18:05'),
        ('Isya', '19:15', '19:30');

      -- Insert imam schedules
      INSERT OR IGNORE INTO imam_schedules (prayer_name, imam_name, day_of_week) VALUES
        ('Subuh', 'Ustadz Ahmad', 'Senin'),
        ('Dzuhur', 'Ustadz Budi', 'Senin'),
        ('Ashar', 'Ustadz Ahmad', 'Senin'),
        ('Maghrib', 'Ustadz Choirul', 'Senin'),
        ('Isya', 'Ustadz Dani', 'Senin'),
        ('Subuh', 'Ustadz Budi', 'Selasa'),
        ('Dzuhur', 'Ustadz Ahmad', 'Selasa'),
        ('Ashar', 'Ustadz Choirul', 'Selasa'),
        ('Maghrib', 'Ustadz Dani', 'Selasa'),
        ('Isya', 'Ustadz Ahmad', 'Selasa'),
        ('Subuh', 'Ustadz Choirul', 'Rabu'),
        ('Dzuhur', 'Ustadz Dani', 'Rabu'),
        ('Ashar', 'Ustadz Budi', 'Rabu'),
        ('Maghrib', 'Ustadz Ahmad', 'Rabu'),
        ('Isya', 'Ustadz Choirul', 'Rabu'),
        ('Subuh', 'Ustadz Dani', 'Kamis'),
        ('Dzuhur', 'Ustadz Choirul', 'Kamis'),
        ('Ashar', 'Ustadz Dani', 'Kamis'),
        ('Maghrib', 'Ustadz Budi', 'Kamis'),
        ('Isya', 'Ustadz Ahmad', 'Kamis'),
        ('Subuh', 'Ustadz Ahmad', 'Jumat'),
        ('Dzuhur', 'Ustadz Budi', 'Jumat'),
        ('Ashar', 'Ustadz Choirul', 'Jumat'),
        ('Maghrib', 'Ustadz Dani', 'Jumat'),
        ('Isya', 'Ustadz Budi', 'Jumat'),
        ('Subuh', 'Ustadz Budi', 'Sabtu'),
        ('Dzuhur', 'Ustadz Dani', 'Sabtu'),
        ('Ashar', 'Ustadz Ahmad', 'Sabtu'),
        ('Maghrib', 'Ustadz Choirul', 'Sabtu'),
        ('Isya', 'Ustadz Dani', 'Sabtu'),
        ('Subuh', 'Ustadz Choirul', 'Minggu'),
        ('Dzuhur', 'Ustadz Ahmad', 'Minggu'),
        ('Ashar', 'Ustadz Budi', 'Minggu'),
        ('Maghrib', 'Ustadz Dani', 'Minggu'),
        ('Isya', 'Ustadz Choirul', 'Minggu');

      -- Insert kajian/activities
      INSERT OR IGNORE INTO kajian (title, speaker, description, date, time, location, is_routine, routine_day) VALUES
        ('Kajian Fiqih', 'Ustadz Ahmad', 'Kajian rutin membahas masalah fiqih sehari-hari', '2024-01-15', '05:00', 'Ruang Utama', 1, 'Senin'),
        ('Kajian Hadits', 'Ustadz Budi', 'Kajian hadits Arbain Nawawi', '2024-01-16', '05:00', 'Ruang Utama', 1, 'Selasa'),
        ('Kajian Tafsir', 'Ustadz Choirul', 'Tafsir surat-surat pendek', '2024-01-17', '05:00', 'Ruang Utama', 1, 'Rabu'),
        ('Kajian Aqidah', 'Ustadz Dani', 'Kajian kitab Aqidah Islam', '2024-01-18', '05:00', 'Ruang Utama', 1, 'Kamis'),
        ('Kajian Jumat', 'Ustadz Ahmad', 'Kajian setelah sholat Jumat', '2024-01-19', '12:30', 'Ruang Utama', 1, 'Jumat'),
        ('Kajian Sabtu Pagi', 'Ustadz Budi', 'Kajian untuk pemuda', '2024-01-20', '06:00', 'Ruang Pemuda', 1, 'Sabtu'),
        ('Kajian Ahad', 'Ustadz Choirul', 'Kajian untuk keluarga', '2024-01-21', '06:00', 'Ruang Utama', 1, 'Minggu'),
        ('Tabligh Akbar', 'Ustadz Dani', 'Tabligh akbar bulanan dengan tema Ramadhan', '2024-03-15', '19:00', 'Lapangan Masjid', 0, NULL);

      -- Insert announcements
      INSERT OR IGNORE INTO announcements (title, content, is_active) VALUES
        ('Jadwal Ramadhan 1445 H', 'Informasi jadwal imsakiyah dan buka puasa untuk wilayah ini. Jadwal dapat diunduh di website kami.', 1),
        ('Pengajian Akbar', 'Akan diadakan pengajian akbar pada hari Minggu depan dengan penceramah khusus dari luar kota.', 1),
        ('Perbaikan Toilet', 'Mohon maaf atas ketidaknyamanan, saat ini sedang dilakukan perbaikan toilet. Diharapkan menggunakan toilet sementara di belakang masjid.', 1),
        ('Donasi Pembangunan', 'Kami membuka kesempatan untuk berdonasi dalam pembangunan sayap baru masjid. Hubungi takmir untuk informasi lebih lanjut.', 1);

      -- Insert masjid info
      INSERT OR IGNORE INTO masjid_info (key, value) VALUES
        ('name', 'Masjid Annur'),
        ('address', 'Jl. Masjid No. 123, Kelurahan Mawar, Kecamatan Cemerlang, Kota Indah'),
        ('phone', '0812-3456-7890'),
        ('email', 'info@masjidannur.id'),
        ('history', 'Masjid Annur didirikan pada tahun 1995 oleh sekelompok masyarakat Muslim yang peduli terhadap kebutuhan tempat ibadah di wilayah ini. Berawal dari sebuah mushola kecil, Masjid Annur berkembang menjadi pusat kegiatan keislaman yang melayani jamaah dari berbagai kalangan.'),
        ('vision', 'Menjadi masjid yang rahmatan lil alamin, menjadi pusat pembangunan umat Islam yang berkualitas dalam ibadah, ilmu, dan akhlak.'),
        ('mission', '1. Menyediakan layanan ibadah yang nyaman dan khusyuk. 2. Menyelenggarakan program dakwah dan pendidikan Islam. 3. Membangun solidaritas dan kepedulian sosial umat. 4. Mengembangkan potensi ekonomi umat.'),
        ('latitude', '-6.2088'),
        ('longitude', '106.8456');

      -- Insert about sections
      INSERT OR IGNORE INTO about_sections (section_key, title, content, display_order) VALUES
        ('history', 'Sejarah Masjid', 'Masjid Annur didirikan pada tahun 1995 oleh sekelompok masyarakat Muslim yang peduli terhadap kebutuhan tempat ibadah di wilayah ini. Berawal dari sebuah mushola kecil, Masjid Annur berkembang menjadi pusat kegiatan keislaman yang melayani jamaah dari berbagai kalangan.', 1),
        ('vision', 'Visi', 'Menjadi masjid yang rahmatan lil alamin, menjadi pusat pembangunan umat Islam yang berkualitas dalam ibadah, ilmu, dan akhlak.', 2),
        ('mission', 'Misi', '1. Menyediakan layanan ibadah yang nyaman dan khusyuk. 2. Menyelenggarakan program dakwah dan pendidikan Islam. 3. Membangun solidaritas dan kepedulian sosial umat. 4. Mengembangkan potensi ekonomi umat.', 3);

      -- Insert team members
      INSERT OR IGNORE INTO team_members (name, role, description, display_order) VALUES
        ('H. Abdullah', 'Ketua Takmir', 'Bertanggung jawab atas keseluruhan operasional masjid', 1),
        ('H. Basri', 'Sekretaris', 'Mengelola administrasi dan dokumentasi masjid', 2),
        ('H. Candra', 'Bendahara', 'Mengelola keuangan dan pemasukan masjid', 3),
        ('H. Dedi', 'Koordinator Kajian', 'Mengatur jadwal dan tema kajian rutin', 4);

      -- Insert facilities
      INSERT OR IGNORE INTO facilities (name, description, icon, display_order) VALUES
        ('Ruang Sholat Utama', 'Kapasitas 500+ jamaah dengan AC dan karpet nyaman', 'fa-praying-hands', 1),
        ('Tempat Wudhu', 'Bersih dan nyaman dengan air mengalir terus-menerus', 'fa-faucet', 2),
        ('Toilet', 'Toilet bersih dan terawat untuk laki-laki dan perempuan', 'fa-restroom', 3),
        ('Tempat Parkir', 'Area parkir luas untuk mobil dan motor', 'fa-car', 4),
        ('Perpustakaan', 'Koleksi buku islami yang dapat dipinjam', 'fa-book', 5),
        ('Ruang Anak', 'Area khusus untuk anak-anak bermain', 'fa-child', 6);

      -- Insert hero slides
      INSERT OR IGNORE INTO hero_slides (title, subtitle, button_text, button_link, display_order, is_active) VALUES
        ('Selamat Datang di Masjid Annur', 'Menjadi rumah Allah yang penuh berkah dan rahmat untuk umat', 'Lihat Jadwal Sholat', '/jadwal-sholat', 1, 1),
        ('Kajian Rutin Setiap Hari', 'Tingkatkan ilmu agama Anda bersama para ustadz terpercaya', 'Jadwal Kajian', '/kajian', 2, 1),
        ('Bergabunglah dengan Kegiatan Kami', 'Membangun ukhuwah Islamiyah dan beramal shaleh bersama', 'Tentang Kami', '/tentang', 3, 1);
    `, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

// Run initialization
const init = async () => {
  try {
    await createTables();
    console.log('Tables created successfully');
    
    await insertSampleData();
    console.log('Sample data inserted successfully');
    
    console.log('\n========================================');
    console.log('Database initialized successfully!');
    console.log('========================================');
    console.log('Admin Login:');
    console.log('  Username: admin');
    console.log('  Password: admin123');
    console.log('========================================\n');
  } catch (err) {
    console.error('Error initializing database:', err);
  } finally {
    db.close((err) => {
      if (err) console.error('Error closing database:', err);
      else console.log('Database connection closed');
    });
  }
};

init();
