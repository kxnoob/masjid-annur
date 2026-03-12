/**
 * Admin Routes
 * Server-side rendered admin panel pages
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../database/db');
const { isAuthenticated } = require('../middleware/auth');

// Login page
router.get('/login', (req, res) => {
  if (req.session.userId) {
    return res.redirect('/admin');
  }
  res.render('admin/login', { error: null });
});

// Login POST
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Get user from database
    const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);
    
    if (!user) {
      return res.render('admin/login', { error: 'Username atau password salah' });
    }
    
    // Check password
    const isValid = await bcrypt.compare(password, user.password);
    
    if (!isValid) {
      return res.render('admin/login', { error: 'Username atau password salah' });
    }
    
    // Set session
    req.session.userId = user.id;
    req.session.userRole = user.role;
    req.session.user = {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role
    };
    
    res.redirect('/admin');
  } catch (err) {
    console.error('Login error:', err);
    res.render('admin/login', { error: 'Terjadi kesalahan. Silakan coba lagi.' });
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

// Dashboard (protected)
router.get('/', isAuthenticated, async (req, res) => {
  try {
    // Get counts for dashboard
    const prayerTimes = await db.all('SELECT * FROM prayer_times');
    const imamCount = await db.get('SELECT COUNT(*) as count FROM imam_schedules');
    const kajianCount = await db.get('SELECT COUNT(*) as count FROM kajian');
    const announcementCount = await db.get('SELECT COUNT(*) as count FROM announcements WHERE is_active = 1');
    const messageCount = await db.get('SELECT COUNT(*) as count FROM contact_messages WHERE is_read = 0');
    
    res.render('admin/dashboard', {
      title: 'Dashboard Admin',
      prayerTimes,
      imamCount: imamCount.count,
      kajianCount: kajianCount.count,
      announcementCount: announcementCount.count,
      messageCount: messageCount.count
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.render('admin/dashboard', {
      title: 'Dashboard Admin',
      error: 'Gagal memuat data'
    });
  }
});

// Imam schedules management
router.get('/imam-schedules', isAuthenticated, async (req, res) => {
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
    
    res.render('admin/imam-schedules', {
      title: 'Jadwal Imam',
      schedules,
      days,
      prayers
    });
  } catch (err) {
    console.error('Imam schedules error:', err);
    res.render('admin/imam-schedules', {
      title: 'Jadwal Imam',
      error: 'Gagal memuat data'
    });
  }
});

// Kajian management
router.get('/kajian', isAuthenticated, async (req, res) => {
  try {
    const kajian = await db.all('SELECT * FROM kajian ORDER BY date DESC, time');
    
    res.render('admin/kajian', {
      title: 'Kelola Kajian',
      kajian
    });
  } catch (err) {
    console.error('Kajian error:', err);
    res.render('admin/kajian', {
      title: 'Kelola Kajian',
      error: 'Gagal memuat data'
    });
  }
});

// Add/Edit Kajian form
router.get('/kajian/form', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.query;
    let kajian = null;
    
    if (id) {
      kajian = await db.get('SELECT * FROM kajian WHERE id = ?', [id]);
    }
    
    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    
    res.render('admin/kajian-form', {
      title: id ? 'Edit Kajian' : 'Tambah Kajian',
      kajian,
      days
    });
  } catch (err) {
    console.error('Kajian form error:', err);
    res.redirect('/admin/kajian');
  }
});

// Announcements management
router.get('/announcements', isAuthenticated, async (req, res) => {
  try {
    const announcements = await db.all('SELECT * FROM announcements ORDER BY created_at DESC');
    
    res.render('admin/announcements', {
      title: 'Pengumuman',
      announcements
    });
  } catch (err) {
    console.error('Announcements error:', err);
    res.render('admin/announcements', {
      title: 'Pengumuman',
      error: 'Gagal memuat data'
    });
  }
});

// Add/Edit Announcement form
router.get('/announcements/form', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.query;
    let announcement = null;
    
    if (id) {
      announcement = await db.get('SELECT * FROM announcements WHERE id = ?', [id]);
    }
    
    res.render('admin/announcement-form', {
      title: id ? 'Edit Pengumuman' : 'Tambah Pengumuman',
      announcement
    });
  } catch (err) {
    console.error('Announcement form error:', err);
    res.redirect('/admin/announcements');
  }
});

// Contact messages
router.get('/messages', isAuthenticated, async (req, res) => {
  try {
    const messages = await db.all('SELECT * FROM contact_messages ORDER BY created_at DESC');
    
    res.render('admin/messages', {
      title: 'Pesan Masuk',
      messages
    });
  } catch (err) {
    console.error('Messages error:', err);
    res.render('admin/messages', {
      title: 'Pesan Masuk',
      error: 'Gagal memuat data'
    });
  }
});

// Settings
router.get('/settings', isAuthenticated, async (req, res) => {
  try {
    const info = await db.all('SELECT * FROM masjid_info');
    const infoObj = {};
    info.forEach(item => {
      infoObj[item.key] = item.value;
    });
    
    res.render('admin/settings', {
      title: 'Pengaturan',
      info: infoObj
    });
  } catch (err) {
    console.error('Settings error:', err);
    res.render('admin/settings', {
      title: 'Pengaturan',
      error: 'Gagal memuat data'
    });
  }
});

// ============================================
// ABOUT PAGE CONTENT MANAGEMENT
// ============================================

// About sections management
router.get('/about-sections', isAuthenticated, async (req, res) => {
  try {
    const sections = await db.all('SELECT * FROM about_sections ORDER BY display_order');
    
    res.render('admin/about-sections', {
      title: 'Konten Tentang',
      sections
    });
  } catch (err) {
    console.error('About sections error:', err);
    res.render('admin/about-sections', {
      title: 'Konten Tentang',
      error: 'Gagal memuat data'
    });
  }
});

// Add/Edit About section form
router.get('/about-sections/form', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.query;
    let section = null;
    
    if (id) {
      section = await db.get('SELECT * FROM about_sections WHERE id = ?', [id]);
    }
    
    res.render('admin/about-sections-form', {
      title: id ? 'Edit Konten' : 'Tambah Konten',
      section
    });
  } catch (err) {
    console.error('About section form error:', err);
    res.redirect('/admin/about-sections');
  }
});

// Team members management
router.get('/team-members', isAuthenticated, async (req, res) => {
  try {
    const members = await db.all('SELECT * FROM team_members ORDER BY display_order');
    
    res.render('admin/team-members', {
      title: 'Pengurus Masjid',
      members
    });
  } catch (err) {
    console.error('Team members error:', err);
    res.render('admin/team-members', {
      title: 'Pengurus Masjid',
      error: 'Gagal memuat data'
    });
  }
});

// Add/Edit Team member form
router.get('/team-members/form', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.query;
    let member = null;
    
    if (id) {
      member = await db.get('SELECT * FROM team_members WHERE id = ?', [id]);
    }
    
    res.render('admin/team-members-form', {
      title: id ? 'Edit Pengurus' : 'Tambah Pengurus',
      member
    });
  } catch (err) {
    console.error('Team member form error:', err);
    res.redirect('/admin/team-members');
  }
});

// Facilities management
router.get('/facilities', isAuthenticated, async (req, res) => {
  try {
    const facilities = await db.all('SELECT * FROM facilities ORDER BY display_order');
    
    res.render('admin/facilities', {
      title: 'Fasilitas',
      facilities
    });
  } catch (err) {
    console.error('Facilities error:', err);
    res.render('admin/facilities', {
      title: 'Fasilitas',
      error: 'Gagal memuat data'
    });
  }
});

// Add/Edit Facility form
router.get('/facilities/form', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.query;
    let facility = null;
    
    if (id) {
      facility = await db.get('SELECT * FROM facilities WHERE id = ?', [id]);
    }
    
    res.render('admin/facilities-form', {
      title: id ? 'Edit Fasilitas' : 'Tambah Fasilitas',
      facility
    });
  } catch (err) {
    console.error('Facility form error:', err);
    res.redirect('/admin/facilities');
  }
});

// Gallery management
router.get('/gallery', isAuthenticated, async (req, res) => {
  try {
    const images = await db.all('SELECT * FROM gallery ORDER BY created_at DESC');
    
    res.render('admin/gallery', {
      title: 'Galeri',
      images
    });
  } catch (err) {
    console.error('Gallery error:', err);
    res.render('admin/gallery', {
      title: 'Galeri',
      error: 'Gagal memuat data'
    });
  }
});

// Add/Edit Gallery form
router.get('/gallery/form', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.query;
    let image = null;
    
    if (id) {
      image = await db.get('SELECT * FROM gallery WHERE id = ?', [id]);
    }
    
    res.render('admin/gallery-form', {
      title: id ? 'Edit Gambar' : 'Tambah Gambar',
      image
    });
  } catch (err) {
    console.error('Gallery form error:', err);
    res.redirect('/admin/gallery');
  }
});

// Hero slides management
router.get('/hero-slides', isAuthenticated, async (req, res) => {
  try {
    const slides = await db.all('SELECT * FROM hero_slides ORDER BY display_order');
    
    res.render('admin/hero-slides', {
      title: 'Slider Beranda',
      slides
    });
  } catch (err) {
    console.error('Hero slides error:', err);
    res.render('admin/hero-slides', {
      title: 'Slider Beranda',
      error: 'Gagal memuat data'
    });
  }
});

// Add/Edit Hero slide form
router.get('/hero-slides/form', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.query;
    let slide = null;
    
    if (id) {
      slide = await db.get('SELECT * FROM hero_slides WHERE id = ?', [id]);
    }
    
    res.render('admin/hero-slides-form', {
      title: id ? 'Edit Slide' : 'Tambah Slide',
      slide
    });
  } catch (err) {
    console.error('Hero slide form error:', err);
    res.redirect('/admin/hero-slides');
  }
});

module.exports = router;
