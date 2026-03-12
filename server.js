/**
 * Masjid Annur - Main Server File
 * Node.js + Express + SQLite
 */

const express = require('express');
const path = require('path');
const session = require('express-session');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Import routes
const apiRoutes = require('./routes/api');
const adminRoutes = require('./routes/admin');
const { setUserLocals } = require('./middleware/auth');
const db = require('./database/db');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'masjid-annur-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Set user locals for all views
app.use(setUserLocals);

// ============================================
// PUBLIC ROUTES
// ============================================

// Home page
app.get('/', async (req, res) => {
  try {
    // Get prayer times
    const prayerTimes = await db.all('SELECT * FROM prayer_times ORDER BY id');
    
    // Get active announcements
    const announcements = await db.all('SELECT * FROM announcements WHERE is_active = 1 ORDER BY created_at DESC LIMIT 5');
    
    // Get upcoming kajian
    const kajian = await db.all('SELECT * FROM kajian WHERE date >= date("now") ORDER BY date, time LIMIT 4');
    
    // Get masjid info
    const info = await db.all('SELECT * FROM masjid_info');
    const infoObj = {};
    info.forEach(item => {
      infoObj[item.key] = item.value;
    });
    
    // Get hero slides
    const heroSlides = await db.all('SELECT * FROM hero_slides WHERE is_active = 1 ORDER BY display_order');
    
    res.render('index', {
      title: 'Beranda',
      prayerTimes,
      announcements,
      kajian,
      info: infoObj,
      heroSlides
    });
  } catch (err) {
    console.error('Home page error:', err);
    res.render('index', {
      title: 'Beranda',
      error: 'Gagal memuat data'
    });
  }
});

// Prayer schedule page
app.get('/jadwal-sholat', async (req, res) => {
  try {
    const prayerTimes = await db.all('SELECT * FROM prayer_times ORDER BY id');
    
    // Get today's imam schedule
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const today = days[new Date().getDay()];
    
    const imamSchedules = await db.all(
      'SELECT * FROM imam_schedules WHERE day_of_week = ? ORDER BY prayer_name',
      [today]
    );
    
    res.render('jadwal-sholat', {
      title: 'Jadwal Sholat',
      prayerTimes,
      imamSchedules,
      today
    });
  } catch (err) {
    console.error('Prayer schedule error:', err);
    res.render('jadwal-sholat', {
      title: 'Jadwal Sholat',
      error: 'Gagal memuat data'
    });
  }
});

// Full imam schedule page
app.get('/jadwal-imam', async (req, res) => {
  try {
    const schedules = await db.all(`
      SELECT * FROM imam_schedules 
      ORDER BY CASE day_of_week 
        WHEN 'Senin' THEN 1 WHEN 'Selasa' THEN 2 WHEN 'Rabu' THEN 3 
        WHEN 'Kamis' THEN 4 WHEN 'Jumat' THEN 5 WHEN 'Sabtu' THEN 6 
        WHEN 'Minggu' THEN 7 END,
      CASE prayer_name 
        WHEN 'Subuh' THEN 1 WHEN 'Dzuhur' THEN 2 WHEN 'Ashar' THEN 3 
        WHEN 'Maghrib' THEN 4 WHEN 'Isya' THEN 5 END
    `);
    
    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    const prayers = ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'];
    
    res.render('jadwal-imam', {
      title: 'Jadwal Imam',
      schedules,
      days,
      prayers
    });
  } catch (err) {
    console.error('Imam schedule error:', err);
    res.render('jadwal-imam', {
      title: 'Jadwal Imam',
      error: 'Gagal memuat data'
    });
  }
});

// Kajian page
app.get('/kajian', async (req, res) => {
  try {
    const routineKajian = await db.all('SELECT * FROM kajian WHERE is_routine = 1 ORDER BY routine_day');
    const specialKajian = await db.all('SELECT * FROM kajian WHERE is_routine = 0 AND date >= date("now") ORDER BY date, time');
    
    // Get prayer times for footer
    const prayerTimes = await db.all('SELECT * FROM prayer_times ORDER BY id');
    
    // Get masjid info for footer
    const info = await db.all('SELECT * FROM masjid_info');
    const infoObj = {};
    info.forEach(item => {
      infoObj[item.key] = item.value;
    });
    
    res.render('kajian', {
      title: 'Kajian & Kegiatan',
      routineKajian,
      specialKajian,
      prayerTimes,
      info: infoObj
    });
  } catch (err) {
    console.error('Kajian page error:', err);
    res.render('kajian', {
      title: 'Kajian & Kegiatan',
      error: 'Gagal memuat data'
    });
  }
});

// About page
app.get('/tentang', async (req, res) => {
  try {
    const info = await db.all('SELECT * FROM masjid_info');
    const infoObj = {};
    info.forEach(item => {
      infoObj[item.key] = item.value;
    });
    
    // Get prayer times for footer
    const prayerTimes = await db.all('SELECT * FROM prayer_times ORDER BY id');
    
    // Get about sections
    const aboutSections = await db.all('SELECT * FROM about_sections WHERE is_active = 1 ORDER BY display_order');
    
    // Get team members
    const teamMembers = await db.all('SELECT * FROM team_members WHERE is_active = 1 ORDER BY display_order');
    
    // Get facilities
    const facilities = await db.all('SELECT * FROM facilities WHERE is_active = 1 ORDER BY display_order');
    
    // Get gallery images
    const gallery = await db.all('SELECT * FROM gallery ORDER BY display_order, created_at DESC LIMIT 6');
    
    res.render('tentang', {
      title: 'Tentang Masjid',
      info: infoObj,
      prayerTimes,
      aboutSections,
      teamMembers,
      facilities,
      gallery
    });
  } catch (err) {
    console.error('About page error:', err);
    res.render('tentang', {
      title: 'Tentang Masjid',
      error: 'Gagal memuat data'
    });
  }
});

// Contact page
app.get('/kontak', async (req, res) => {
  try {
    const info = await db.all('SELECT * FROM masjid_info');
    const infoObj = {};
    info.forEach(item => {
      infoObj[item.key] = item.value;
    });
    
    // Get prayer times for footer
    const prayerTimes = await db.all('SELECT * FROM prayer_times ORDER BY id');
    
    res.render('kontak', {
      title: 'Kontak',
      info: infoObj,
      prayerTimes,
      success: req.query.success
    });
  } catch (err) {
    console.error('Contact page error:', err);
    res.render('kontak', {
      title: 'Kontak',
      error: 'Gagal memuat data'
    });
  }
});

// ============================================
// API ROUTES
// ============================================
app.use('/api', apiRoutes);

// ============================================
// ADMIN ROUTES
// ============================================
app.use('/admin', adminRoutes);

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).render('404', { title: 'Halaman Tidak Ditemukan' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).render('error', { 
    title: 'Error',
    message: 'Terjadi kesalahan pada server'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`  Masjid Annur Website`);
  console.log(`  Server running on http://localhost:${PORT}`);
  console.log(`========================================\n`);
  console.log(`  Public URL: http://localhost:${PORT}`);
  console.log(`  Admin URL:  http://localhost:${PORT}/admin`);
  console.log(`  Login:      admin / admin123`);
  console.log(`========================================\n`);
});

module.exports = app;
