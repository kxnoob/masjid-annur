/**
 * Masjid Annur - Main JavaScript
 * Frontend interactivity and functionality
 */

document.addEventListener('DOMContentLoaded', function() {
  // ============================================
  // MOBILE NAVIGATION
  // ============================================
  const navbarToggle = document.getElementById('navbarToggle');
  const navbarMenu = document.getElementById('navbarMenu');
  const navbarOverlay = document.getElementById('navbarOverlay');

  if (navbarToggle && navbarMenu) {
    navbarToggle.addEventListener('click', function() {
      navbarMenu.classList.toggle('active');
      navbarOverlay.classList.toggle('active');
    });

    navbarOverlay.addEventListener('click', function() {
      navbarMenu.classList.remove('active');
      navbarOverlay.classList.remove('active');
    });

    // Close menu when clicking on a link
    const navLinks = navbarMenu.querySelectorAll('a');
    navLinks.forEach(link => {
      link.addEventListener('click', function() {
        navbarMenu.classList.remove('active');
        navbarOverlay.classList.remove('active');
      });
    });
  }

  // ============================================
  // HERO SLIDER
  // ============================================
  const heroSlider = document.getElementById('heroSlider');
  const slides = document.querySelectorAll('.slide');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');
  const indicators = document.querySelectorAll('.slider-indicators span');

  let currentSlide = 0;
  let slideInterval;

  function showSlide(index) {
    slides.forEach((slide, i) => {
      slide.classList.remove('active');
      indicators[i].classList.remove('active');
    });

    slides[index].classList.add('active');
    indicators[index].classList.add('active');
    currentSlide = index;
  }

  function nextSlide() {
    const next = (currentSlide + 1) % slides.length;
    showSlide(next);
  }

  function prevSlide() {
    const prev = (currentSlide - 1 + slides.length) % slides.length;
    showSlide(prev);
  }

  function startSlider() {
    slideInterval = setInterval(nextSlide, 5000);
  }

  function stopSlider() {
    clearInterval(slideInterval);
  }

  if (slides.length > 0) {
    startSlider();

    if (prevBtn) {
      prevBtn.addEventListener('click', function() {
        stopSlider();
        prevSlide();
        startSlider();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function() {
        stopSlider();
        nextSlide();
        startSlider();
      });
    }

    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', function() {
        stopSlider();
        showSlide(index);
        startSlider();
      });
    });
  }

  // ============================================
  // NAVBAR SCROLL EFFECT
  // ============================================
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', function() {
    if (window.scrollY > 50) {
      navbar.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
    } else {
      navbar.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
    }
  });

  // ============================================
  // PRAYER TIME COUNTDOWN
  // ============================================
  const countdownTimer = document.getElementById('countdownTimer');
  const nextPrayerName = document.getElementById('nextPrayerName');

  if (countdownTimer && typeof prayerTimesData !== 'undefined') {
    function updateCountdown() {
      const now = new Date();
      const currentTime = now.getHours() * 60 + now.getMinutes();

      let nextPrayer = null;
      let nextPrayerTime = null;
      let minDiff = Infinity;

      prayerTimesData.forEach(prayer => {
        const [hours, minutes] = prayer.time.split(':').map(Number);
        const prayerTime = hours * 60 + minutes;
        const diff = prayerTime - currentTime;

        if (diff > 0 && diff < minDiff) {
          minDiff = diff;
          nextPrayer = prayer;
          nextPrayerTime = prayerTime;
        }
      });

      // If no next prayer today, show tomorrow's first prayer
      if (!nextPrayer && prayerTimesData.length > 0) {
        nextPrayer = prayerTimesData[0];
        const [hours, minutes] = nextPrayer.time.split(':').map(Number);
        nextPrayerTime = hours * 60 + minutes + 24 * 60; // Add 24 hours
        minDiff = nextPrayerTime - currentTime;
      }

      if (nextPrayer) {
        const hours = Math.floor(minDiff / 60);
        const minutes = minDiff % 60;
        const seconds = 60 - now.getSeconds();

        document.getElementById('hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
        nextPrayerName.textContent = `Menuju Sholat ${nextPrayer.prayer_name}`;

        // Update prayer status in table
        document.querySelectorAll('.prayer-status').forEach(status => {
          const prayerTime = status.dataset.time;
          const [pHours, pMinutes] = prayerTime.split(':').map(Number);
          const pTime = pHours * 60 + pMinutes;
          const diff = pTime - currentTime;

          status.classList.remove('upcoming', 'now', 'past');

          if (diff > 30) {
            status.classList.add('upcoming');
            status.textContent = 'Akan Datang';
          } else if (diff > -30) {
            status.classList.add('now');
            status.textContent = 'Sekarang';
          } else {
            status.classList.add('past');
            status.textContent = 'Selesai';
          }
        });
      }
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  // ============================================
  // SMOOTH SCROLL
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // ============================================
  // ANIMATION ON SCROLL
  // ============================================
  const animateElements = document.querySelectorAll('.feature-card, .kajian-card, .facility-card');

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animateElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
});

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Format date to Indonesian format
 */
function formatDate(dateString) {
  const options = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  return new Date(dateString).toLocaleDateString('id-ID', options);
}

/**
 * Format time
 */
function formatTime(timeString) {
  return timeString;
}

/**
 * Show alert notification
 */
function showAlert(message, type = 'success') {
  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.innerHTML = `
    <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
    ${message}
  `;
  
  document.body.appendChild(alert);
  
  setTimeout(() => {
    alert.remove();
  }, 3000);
}

/**
 * Confirm delete action
 */
function confirmDelete(message = 'Apakah Anda yakin ingin menghapus data ini?') {
  return confirm(message);
}
