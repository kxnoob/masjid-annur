/**
 * API Routes
 * RESTful API endpoints for CRUD operations
 */

const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { isAuthenticated } = require('../middleware/auth');

// ============================================
// PRAYER TIMES API
// ============================================

// Get all prayer times
router.get('/prayer-times', async (req, res) => {
  try {
    const times = await db.all('SELECT * FROM prayer_times ORDER BY id');
    res.json(times);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update prayer time
router.put('/prayer-times/:id', isAuthenticated, async (req, res) => {
  try {
    const { time, iqamah_time } = req.body;
    const result = await db.run(
      'UPDATE prayer_times SET time = ?, iqamah_time = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [time, iqamah_time, req.params.id]
    );
    res.json({ message: 'Prayer time updated', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// IMAM SCHEDULES API
// ============================================

// Get all imam schedules
router.get('/imam-schedules', async (req, res) => {
  try {
    const { day } = req.query;
    let sql = 'SELECT * FROM imam_schedules';
    let params = [];
    
    if (day) {
      sql += ' WHERE day_of_week = ?';
      params.push(day);
    }
    
    sql += ' ORDER BY CASE day_of_week ' +
           "WHEN 'Senin' THEN 1 WHEN 'Selasa' THEN 2 WHEN 'Rabu' THEN 3 " +
           "WHEN 'Kamis' THEN 4 WHEN 'Jumat' THEN 5 WHEN 'Sabtu' THEN 6 " +
           "WHEN 'Minggu' THEN 7 END, prayer_name'";
    
    const schedules = await db.all(sql, params);
    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single imam schedule
router.get('/imam-schedules/:id', async (req, res) => {
  try {
    const schedule = await db.get('SELECT * FROM imam_schedules WHERE id = ?', [req.params.id]);
    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }
    res.json(schedule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create imam schedule
router.post('/imam-schedules', isAuthenticated, async (req, res) => {
  try {
    const { prayer_name, imam_name, day_of_week } = req.body;
    const result = await db.run(
      'INSERT INTO imam_schedules (prayer_name, imam_name, day_of_week) VALUES (?, ?, ?)',
      [prayer_name, imam_name, day_of_week]
    );
    res.status(201).json({ id: result.id, message: 'Imam schedule created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update imam schedule
router.put('/imam-schedules/:id', isAuthenticated, async (req, res) => {
  try {
    const { prayer_name, imam_name, day_of_week } = req.body;
    const result = await db.run(
      'UPDATE imam_schedules SET prayer_name = ?, imam_name = ?, day_of_week = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [prayer_name, imam_name, day_of_week, req.params.id]
    );
    res.json({ message: 'Imam schedule updated', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete imam schedule
router.delete('/imam-schedules/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await db.run('DELETE FROM imam_schedules WHERE id = ?', [req.params.id]);
    res.json({ message: 'Imam schedule deleted', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// KAJIAN API
// ============================================

// Get all kajian
router.get('/kajian', async (req, res) => {
  try {
    const { routine } = req.query;
    let sql = 'SELECT * FROM kajian';
    let params = [];
    
    if (routine !== undefined) {
      sql += ' WHERE is_routine = ?';
      params.push(routine);
    }
    
    sql += ' ORDER BY date DESC, time';
    
    const kajian = await db.all(sql, params);
    res.json(kajian);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single kajian
router.get('/kajian/:id', async (req, res) => {
  try {
    const kajian = await db.get('SELECT * FROM kajian WHERE id = ?', [req.params.id]);
    if (!kajian) {
      return res.status(404).json({ error: 'Kajian not found' });
    }
    res.json(kajian);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create kajian
router.post('/kajian', isAuthenticated, async (req, res) => {
  try {
    let { title, speaker, description, date, time, location, is_routine, routine_day } = req.body;

    // Fix bug: kalau date kosong (kajian rutin), isi otomatis tanggal hari ini
    if (!date) {
      date = new Date().toISOString().split('T')[0];
    }

    const result = await db.run(
      'INSERT INTO kajian (title, speaker, description, date, time, location, is_routine, routine_day) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, speaker, description, date, time, location, is_routine || 0, routine_day]
    );

    res.status(201).json({ id: result.id, message: 'Kajian created' });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update kajian
router.put('/kajian/:id', isAuthenticated, async (req, res) => {
  try {
    const { title, speaker, description, date, time, location, is_routine, routine_day } = req.body;
    const result = await db.run(
      'UPDATE kajian SET title = ?, speaker = ?, description = ?, date = ?, time = ?, location = ?, is_routine = ?, routine_day = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [title, speaker, description, date, time, location, is_routine || 0, routine_day, req.params.id]
    );
    res.json({ message: 'Kajian updated', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete kajian
router.delete('/kajian/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await db.run('DELETE FROM kajian WHERE id = ?', [req.params.id]);
    res.json({ message: 'Kajian deleted', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// ANNOUNCEMENTS API
// ============================================

// Get all announcements
router.get('/announcements', async (req, res) => {
  try {
    const { active } = req.query;
    let sql = 'SELECT * FROM announcements';
    let params = [];
    
    if (active !== undefined) {
      sql += ' WHERE is_active = ?';
      params.push(active);
    }
    
    sql += ' ORDER BY created_at DESC';
    
    const announcements = await db.all(sql, params);
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single announcement
router.get('/announcements/:id', async (req, res) => {
  try {
    const announcement = await db.get('SELECT * FROM announcements WHERE id = ?', [req.params.id]);
    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found' });
    }
    res.json(announcement);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create announcement
router.post('/announcements', isAuthenticated, async (req, res) => {
  try {
    const { title, content, image_url, is_active } = req.body;
    const result = await db.run(
      'INSERT INTO announcements (title, content, image_url, is_active) VALUES (?, ?, ?, ?)',
      [title, content, image_url, is_active !== undefined ? is_active : 1]
    );
    res.status(201).json({ id: result.id, message: 'Announcement created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update announcement
router.put('/announcements/:id', isAuthenticated, async (req, res) => {
  try {
    const { title, content, image_url, is_active } = req.body;
    const result = await db.run(
      'UPDATE announcements SET title = ?, content = ?, image_url = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [title, content, image_url, is_active, req.params.id]
    );
    res.json({ message: 'Announcement updated', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete announcement
router.delete('/announcements/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await db.run('DELETE FROM announcements WHERE id = ?', [req.params.id]);
    res.json({ message: 'Announcement deleted', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// MASJID INFO API
// ============================================

// Get masjid info
router.get('/masjid-info', async (req, res) => {
  try {
    const info = await db.all('SELECT * FROM masjid_info');
    const infoObj = {};
    info.forEach(item => {
      infoObj[item.key] = item.value;
    });
    res.json(infoObj);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update masjid info
router.put('/masjid-info/:key', isAuthenticated, async (req, res) => {
  try {
    const { value } = req.body;
    const result = await db.run(
      'INSERT OR REPLACE INTO masjid_info (key, value) VALUES (?, ?)',
      [req.params.key, value]
    );
    res.json({ message: 'Info updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// CONTACT MESSAGES API
// ============================================

// Submit contact message
router.post('/contact', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    
    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }
    
    const result = await db.run(
      'INSERT INTO contact_messages (name, email, phone, message) VALUES (?, ?, ?, ?)',
      [name, email, phone, message]
    );
    res.status(201).json({ id: result.id, message: 'Message sent successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all contact messages (admin only)
router.get('/contact-messages', isAuthenticated, async (req, res) => {
  try {
    const messages = await db.all('SELECT * FROM contact_messages ORDER BY created_at DESC');
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark message as read
router.put('/contact-messages/:id/read', isAuthenticated, async (req, res) => {
  try {
    await db.run('UPDATE contact_messages SET is_read = 1 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Message marked as read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete contact message
router.delete('/contact-messages/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await db.run('DELETE FROM contact_messages WHERE id = ?', [req.params.id]);
    res.json({ message: 'Message deleted', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// ABOUT SECTIONS API
// ============================================

// Get all about sections
router.get('/about-sections', async (req, res) => {
  try {
    const sections = await db.all('SELECT * FROM about_sections WHERE is_active = 1 ORDER BY display_order');
    res.json(sections);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single about section
router.get('/about-sections/:id', async (req, res) => {
  try {
    const section = await db.get('SELECT * FROM about_sections WHERE id = ?', [req.params.id]);
    if (!section) {
      return res.status(404).json({ error: 'Section not found' });
    }
    res.json(section);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create about section
router.post('/about-sections', isAuthenticated, async (req, res) => {
  try {
    const { section_key, title, content, image_url, display_order } = req.body;
    const result = await db.run(
      'INSERT INTO about_sections (section_key, title, content, image_url, display_order) VALUES (?, ?, ?, ?, ?)',
      [section_key, title, content, image_url, display_order || 0]
    );
    res.status(201).json({ id: result.id, message: 'About section created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update about section
router.put('/about-sections/:id', isAuthenticated, async (req, res) => {
  try {
    const { section_key, title, content, image_url, display_order, is_active } = req.body;
    const result = await db.run(
      'UPDATE about_sections SET section_key = ?, title = ?, content = ?, image_url = ?, display_order = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [section_key, title, content, image_url, display_order, is_active, req.params.id]
    );
    res.json({ message: 'About section updated', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete about section
router.delete('/about-sections/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await db.run('DELETE FROM about_sections WHERE id = ?', [req.params.id]);
    res.json({ message: 'About section deleted', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// TEAM MEMBERS API
// ============================================

// Get all team members
router.get('/team-members', async (req, res) => {
  try {
    const members = await db.all('SELECT * FROM team_members WHERE is_active = 1 ORDER BY display_order');
    res.json(members);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single team member
router.get('/team-members/:id', async (req, res) => {
  try {
    const member = await db.get('SELECT * FROM team_members WHERE id = ?', [req.params.id]);
    if (!member) {
      return res.status(404).json({ error: 'Team member not found' });
    }
    res.json(member);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create team member
router.post('/team-members', isAuthenticated, async (req, res) => {
  try {
    const { name, role, image_url, description, display_order } = req.body;
    const result = await db.run(
      'INSERT INTO team_members (name, role, image_url, description, display_order) VALUES (?, ?, ?, ?, ?)',
      [name, role, image_url, description, display_order || 0]
    );
    res.status(201).json({ id: result.id, message: 'Team member created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update team member
router.put('/team-members/:id', isAuthenticated, async (req, res) => {
  try {
    const { name, role, image_url, description, display_order, is_active } = req.body;
    const result = await db.run(
      'UPDATE team_members SET name = ?, role = ?, image_url = ?, description = ?, display_order = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, role, image_url, description, display_order, is_active, req.params.id]
    );
    res.json({ message: 'Team member updated', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete team member
router.delete('/team-members/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await db.run('DELETE FROM team_members WHERE id = ?', [req.params.id]);
    res.json({ message: 'Team member deleted', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// FACILITIES API
// ============================================

// Get all facilities
router.get('/facilities', async (req, res) => {
  try {
    const facilities = await db.all('SELECT * FROM facilities WHERE is_active = 1 ORDER BY display_order');
    res.json(facilities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single facility
router.get('/facilities/:id', async (req, res) => {
  try {
    const facility = await db.get('SELECT * FROM facilities WHERE id = ?', [req.params.id]);
    if (!facility) {
      return res.status(404).json({ error: 'Facility not found' });
    }
    res.json(facility);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create facility
router.post('/facilities', isAuthenticated, async (req, res) => {
  try {
    const { name, description, icon, image_url, display_order } = req.body;
    const result = await db.run(
      'INSERT INTO facilities (name, description, icon, image_url, display_order) VALUES (?, ?, ?, ?, ?)',
      [name, description, icon, image_url, display_order || 0]
    );
    res.status(201).json({ id: result.id, message: 'Facility created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update facility
router.put('/facilities/:id', isAuthenticated, async (req, res) => {
  try {
    const { name, description, icon, image_url, display_order, is_active } = req.body;
    const result = await db.run(
      'UPDATE facilities SET name = ?, description = ?, icon = ?, image_url = ?, display_order = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, description, icon, image_url, display_order, is_active, req.params.id]
    );
    res.json({ message: 'Facility updated', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete facility
router.delete('/facilities/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await db.run('DELETE FROM facilities WHERE id = ?', [req.params.id]);
    res.json({ message: 'Facility deleted', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// GALLERY API
// ============================================

// Get all gallery images
router.get('/gallery', async (req, res) => {
  try {
    const { featured, category } = req.query;
    let sql = 'SELECT * FROM gallery';
    let params = [];
    let conditions = [];
    
    if (featured !== undefined) {
      conditions.push('is_featured = ?');
      params.push(featured);
    }
    
    if (category) {
      conditions.push('category = ?');
      params.push(category);
    }
    
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    
    sql += ' ORDER BY display_order, created_at DESC';
    
    const images = await db.all(sql, params);
    res.json(images);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single gallery image
router.get('/gallery/:id', async (req, res) => {
  try {
    const image = await db.get('SELECT * FROM gallery WHERE id = ?', [req.params.id]);
    if (!image) {
      return res.status(404).json({ error: 'Image not found' });
    }
    res.json(image);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create gallery image
router.post('/gallery', isAuthenticated, async (req, res) => {
  try {
    const { title, image_url, category, is_featured, display_order } = req.body;
    const result = await db.run(
      'INSERT INTO gallery (title, image_url, category, is_featured, display_order) VALUES (?, ?, ?, ?, ?)',
      [title, image_url, category || 'general', is_featured || 0, display_order || 0]
    );
    res.status(201).json({ id: result.id, message: 'Gallery image created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update gallery image
router.put('/gallery/:id', isAuthenticated, async (req, res) => {
  try {
    const { title, image_url, category, is_featured, display_order } = req.body;
    const result = await db.run(
      'UPDATE gallery SET title = ?, image_url = ?, category = ?, is_featured = ?, display_order = ? WHERE id = ?',
      [title, image_url, category, is_featured, display_order, req.params.id]
    );
    res.json({ message: 'Gallery image updated', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete gallery image
router.delete('/gallery/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await db.run('DELETE FROM gallery WHERE id = ?', [req.params.id]);
    res.json({ message: 'Gallery image deleted', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// HERO SLIDES API
// ============================================

// Get all hero slides
router.get('/hero-slides', async (req, res) => {
  try {
    const slides = await db.all('SELECT * FROM hero_slides WHERE is_active = 1 ORDER BY display_order');
    res.json(slides);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single hero slide
router.get('/hero-slides/:id', async (req, res) => {
  try {
    const slide = await db.get('SELECT * FROM hero_slides WHERE id = ?', [req.params.id]);
    if (!slide) {
      return res.status(404).json({ error: 'Slide not found' });
    }
    res.json(slide);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create hero slide
router.post('/hero-slides', isAuthenticated, async (req, res) => {
  try {
    const { title, subtitle, image_url, button_text, button_link, display_order } = req.body;
    const result = await db.run(
      'INSERT INTO hero_slides (title, subtitle, image_url, button_text, button_link, display_order) VALUES (?, ?, ?, ?, ?, ?)',
      [title, subtitle, image_url, button_text, button_link, display_order || 0]
    );
    res.status(201).json({ id: result.id, message: 'Hero slide created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update hero slide
router.put('/hero-slides/:id', isAuthenticated, async (req, res) => {
  try {
    const { title, subtitle, image_url, button_text, button_link, display_order, is_active } = req.body;
    const result = await db.run(
      'UPDATE hero_slides SET title = ?, subtitle = ?, image_url = ?, button_text = ?, button_link = ?, display_order = ?, is_active = ? WHERE id = ?',
      [title, subtitle, image_url, button_text, button_link, display_order, is_active, req.params.id]
    );
    res.json({ message: 'Hero slide updated', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete hero slide
router.delete('/hero-slides/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await db.run('DELETE FROM hero_slides WHERE id = ?', [req.params.id]);
    res.json({ message: 'Hero slide deleted', changes: result.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
