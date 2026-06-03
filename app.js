/* ══════════════════════════════════════════════
   EventSphere — app.js
   Full event management logic with localStorage
══════════════════════════════════════════════ */

'use strict';

// ─────────────────────────────────────────────
// 1. INITIAL EVENT DATA
// ─────────────────────────────────────────────

const DEFAULT_EVENTS = [
  {
    id: 1,
    title: "Hackathon 2026",
    description: "24-hour coding marathon — build something amazing from scratch. All stacks welcome.",
    department: "Computer",
    date: "2026-06-15",
    time: "10:00",
    venue: "Main Auditorium",
    seatsAvailable: 120,
    bannerImage: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&q=80"
  },
  {
    id: 2,
    title: "Robotics Showdown",
    description: "Showcase your autonomous robots in a live combat arena. Teams of up to 4 students.",
    department: "Mechanical",
    date: "2026-07-02",
    time: "09:30",
    venue: "Workshop Hall A",
    seatsAvailable: 60,
    bannerImage: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&q=80"
  },
  {
    id: 3,
    title: "Smart City Expo",
    description: "Present your sustainable infrastructure models and compete for the design award.",
    department: "Civil",
    date: "2026-07-18",
    time: "11:00",
    venue: "Engineering Block B",
    seatsAvailable: 80,
    bannerImage: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&q=80"
  },
  {
    id: 4,
    title: "Circuit Blitz",
    description: "Design and debug circuit challenges under time pressure. Individual & team categories.",
    department: "Electrical",
    date: "2026-06-28",
    time: "10:00",
    venue: "Electronics Lab",
    seatsAvailable: 50,
    bannerImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80"
  },
  {
    id: 5,
    title: "Aaroh Cultural Fest",
    description: "Three days of music, dance, drama, and art — the biggest cultural event of the year.",
    department: "Cultural",
    date: "2026-08-05",
    time: "17:00",
    venue: "Open Air Theatre",
    seatsAvailable: 500,
    bannerImage: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80"
  },
  {
    id: 6,
    title: "Inter-College Cricket Cup",
    description: "T20 tournament featuring 16 college teams. Knockout rounds over two weekends.",
    department: "Sports",
    date: "2026-07-10",
    time: "08:00",
    venue: "College Cricket Ground",
    seatsAvailable: 200,
    bannerImage: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=600&q=80"
  },
  {
    id: 7,
    title: "AI & ML Summit",
    description: "Industry talks, paper presentations, and live demos on the latest in AI. Open to all.",
    department: "Computer",
    date: "2026-06-22",
    time: "09:00",
    venue: "Seminar Hall 1",
    seatsAvailable: 5,
    bannerImage: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&q=80"
  },
  {
    id: 8,
    title: "CADD Competition",
    description: "3D modelling and CAD design challenge. Bring your best drafting skills and creativity.",
    department: "Mechanical",
    date: "2026-08-12",
    time: "10:00",
    venue: "Design Studio C",
    seatsAvailable: 40,
    bannerImage: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=600&q=80"
  }
];

// ─────────────────────────────────────────────
// 2. STATE
// ─────────────────────────────────────────────

let events = [];              // Live events array
let filteredEvents = [];      // After search/filter
let registeredIds = new Set();// IDs of events user registered for
let allRegistrations = [];    // Full registration objects

// ─────────────────────────────────────────────
// 3. LOCALSTORAGE HELPERS
// ─────────────────────────────────────────────

const LS = {
  /** Load events array from localStorage (merge with defaults) */
  loadEvents() {
    const stored = localStorage.getItem('es_events');
    if (stored) {
      return JSON.parse(stored);
    }
    // First visit — seed with defaults
    this.saveEvents(DEFAULT_EVENTS);
    return [...DEFAULT_EVENTS];
  },

  /** Save events array to localStorage */
  saveEvents(data) {
    // Save events to localStorage
    localStorage.setItem('es_events', JSON.stringify(data));
  },

  /** Load registered event IDs */
  loadRegisteredIds() {
    const stored = localStorage.getItem('es_registered_ids');
    return stored ? new Set(JSON.parse(stored)) : new Set();
  },

  /** Save registered event IDs to localStorage */
  saveRegisteredIds(set) {
    localStorage.setItem('es_registered_ids', JSON.stringify([...set]));
  },

  /** Load all registration records */
  loadRegistrations() {
    const stored = localStorage.getItem('es_registrations');
    return stored ? JSON.parse(stored) : [];
  },

  /** Save full registration records to localStorage */
  saveRegistrations(data) {
    localStorage.setItem('es_registrations', JSON.stringify(data));
  },

  /** Load theme preference */
  loadTheme() {
    return localStorage.getItem('es_theme') || 'dark';
  },

  /** Save theme preference to localStorage */
  saveTheme(theme) {
    localStorage.setItem('es_theme', theme);
  }
};

// ─────────────────────────────────────────────
// 4. THEME
// ─────────────────────────────────────────────

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    document.documentElement.classList.remove('light-mode');
  }
  const icon = document.getElementById('themeIcon');
  if (icon) {
    icon.className = theme === 'dark' ? 'fa-solid fa-moon text-sm' : 'fa-solid fa-sun text-sm';
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  // Save theme preference to localStorage
  LS.saveTheme(next);
}

// ─────────────────────────────────────────────
// 5. TOAST NOTIFICATIONS
// ─────────────────────────────────────────────

/**
 * Show a toast notification
 * @param {string} message - Message text
 * @param {'success'|'error'|'warning'|'info'} type - Toast type
 */
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = {
    success: 'fa-circle-check',
    error: 'fa-circle-xmark',
    warning: 'fa-triangle-exclamation',
    info: 'fa-circle-info'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fa-solid ${icons[type]} toast-icon"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);

  // Auto-remove toast after 3.5s
  setTimeout(() => {
    toast.classList.add('toast-out');
    setTimeout(() => toast.remove(), 320);
  }, 3500);
}

// ─────────────────────────────────────────────
// 6. RENDER EVENTS
// ─────────────────────────────────────────────

/** Format a date string as "Mon DD, YYYY" */
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Format time "HH:MM" → "HH:MM AM/PM" */
function formatTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2,'0')} ${ampm}`;
}

/** Calculate countdown to event date */
function getCountdown(dateStr) {
  const now = new Date();
  const target = new Date(dateStr + 'T00:00:00');
  const diff = target - now;
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return '1 day left';
  if (days < 30) return `${days} days left`;
  const months = Math.floor(days / 30);
  return `${months}mo left`;
}

/**
 * Build HTML for a single event card
 * @param {Object} evt - Event object
 * @param {number} idx - Position in grid (for animation delay)
 */
function buildCardHTML(evt, idx) {
  const isRegistered = registeredIds.has(evt.id);
  const isSoldOut = evt.seatsAvailable <= 0;
  const isLowSeats = evt.seatsAvailable > 0 && evt.seatsAvailable <= 10;
  const countdown = getCountdown(evt.date);

  const seatsClass = isSoldOut ? 'soldout' : (isLowSeats ? 'low' : '');
  const seatsIcon = isSoldOut ? 'fa-ban' : 'fa-ticket';
  const seatsLabel = isSoldOut ? 'Sold Out'
    : isLowSeats ? `${evt.seatsAvailable} left!`
    : `${evt.seatsAvailable} seats`;

  let btnClass, btnText;
  if (isRegistered) {
    btnClass = 'registered';
    btnText = '<i class="fa-solid fa-check" style="font-size:9px"></i> Registered';
  } else if (isSoldOut) {
    btnClass = 'soldout';
    btnText = 'Sold Out';
  } else {
    btnClass = 'available';
    btnText = 'Register';
  }

  const imgFallback = `https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&q=80`;
  const imgSrc = evt.bannerImage || imgFallback;

  return `
    <div class="event-card" style="animation-delay:${idx * 0.07}s" data-id="${evt.id}" role="article" aria-label="${evt.title}">
      <div class="card-img-wrap">
        <img src="${imgSrc}" alt="${evt.title}" loading="lazy" onerror="this.src='${imgFallback}'" />
        <div class="card-img-overlay"></div>
        <span class="dept-badge dept-${evt.department}">${evt.department}</span>
        ${countdown ? `<div class="countdown-chip"><i class="fa-regular fa-clock" style="font-size:8px;margin-right:3px"></i>${countdown}</div>` : ''}
      </div>
      <div class="card-body">
        <h3 class="card-title">${evt.title}</h3>
        <p class="card-desc">${evt.description}</p>
        <div class="card-meta">
          <span class="card-meta-item"><i class="fa-regular fa-calendar"></i>${formatDate(evt.date)}</span>
          <span class="card-meta-item"><i class="fa-regular fa-clock"></i>${formatTime(evt.time)}</span>
          <span class="card-meta-item"><i class="fa-solid fa-location-dot"></i>${evt.venue}</span>
        </div>
        <div class="card-footer">
          <span class="seats-text ${seatsClass}"><i class="fa-solid ${seatsIcon}"></i>${seatsLabel}</span>
          <button
            class="card-reg-btn ${btnClass}"
            onclick="handleRegisterClick(event, ${evt.id})"
            ${isRegistered || isSoldOut ? 'disabled aria-disabled="true"' : ''}
            aria-label="${isRegistered ? 'Already registered' : isSoldOut ? 'Sold out' : 'Register for ' + evt.title}"
          >${btnText}</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Render all filtered events into the grid
 */
function renderEvents() {
  const grid = document.getElementById('eventsGrid');
  const empty = document.getElementById('emptyState');
  const countEl = document.getElementById('eventCount');
  if (!grid) return;

  if (filteredEvents.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    if (countEl) countEl.textContent = '0 events';
    return;
  }

  empty.classList.add('hidden');
  grid.innerHTML = filteredEvents.map((evt, idx) => buildCardHTML(evt, idx)).join('');
  if (countEl) countEl.textContent = `${filteredEvents.length} event${filteredEvents.length !== 1 ? 's' : ''}`;

  // Update admin stats
  updateAdminStats();
}

// ─────────────────────────────────────────────
// 7. SEARCH & FILTER
// ─────────────────────────────────────────────

/**
 * Filter events by search term and selected department
 */
function filterEvents() {
  const searchVal = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
  const deptVal = document.getElementById('deptFilter')?.value || 'All';

  filteredEvents = events.filter(evt => {
    const matchSearch = !searchVal ||
      evt.title.toLowerCase().includes(searchVal) ||
      evt.description.toLowerCase().includes(searchVal) ||
      evt.venue.toLowerCase().includes(searchVal);
    const matchDept = deptVal === 'All' || evt.department === deptVal;
    return matchSearch && matchDept;
  });

  renderEvents();
}

// ─────────────────────────────────────────────
// 8. REGISTRATION MODAL
// ─────────────────────────────────────────────

let currentEventId = null;

/**
 * Intercept card register button click
 */
function handleRegisterClick(e, eventId) {
  e.stopPropagation();
  const evt = events.find(ev => ev.id === eventId);
  if (!evt) return;

  if (registeredIds.has(eventId)) {
    showToast('You have already registered for this event.', 'warning');
    return;
  }
  if (evt.seatsAvailable <= 0) {
    showToast('Sorry, this event is sold out!', 'error');
    return;
  }
  openModal(evt);
}

/** Open the registration modal for a given event */
function openModal(evt) {
  currentEventId = evt.id;
  document.getElementById('regEventId').value = evt.id;
  document.getElementById('modalEventName').textContent = evt.title;
  document.getElementById('regName').value = '';
  document.getElementById('regEmail').value = '';
  document.getElementById('regStudentId').value = '';
  document.getElementById('regDept').value = '';
  clearFormErrors(document.getElementById('regForm'));

  const modal = document.getElementById('regModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
  // Focus first input for accessibility
  setTimeout(() => document.getElementById('regName')?.focus(), 80);
}

/** Close the registration modal */
function closeModal() {
  const modal = document.getElementById('regModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';
  currentEventId = null;
}

// Close modal on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ─────────────────────────────────────────────
// 9. FORM VALIDATION HELPERS
// ─────────────────────────────────────────────

function clearFormErrors(form) {
  form.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));
}

function validateField(field) {
  if (!field.value.trim()) {
    field.classList.add('error');
    return false;
  }
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())) {
    field.classList.add('error');
    return false;
  }
  field.classList.remove('error');
  return true;
}

// ─────────────────────────────────────────────
// 10. REGISTER EVENT
// ─────────────────────────────────────────────

/**
 * Process student event registration
 */
function registerEvent(formData) {
  const { eventId, name, email, studentId, dept } = formData;

  // Guard: already registered (belt-and-suspenders)
  if (registeredIds.has(eventId)) {
    showToast('You have already registered for this event!', 'warning');
    return false;
  }

  // Find and update event
  const idx = events.findIndex(e => e.id === eventId);
  if (idx === -1) return false;

  if (events[idx].seatsAvailable <= 0) {
    showToast('No seats available — the event is sold out.', 'error');
    return false;
  }

  // Decrease available seats
  events[idx].seatsAvailable -= 1;

  // Record registration
  const record = {
    eventId,
    eventTitle: events[idx].title,
    name, email, studentId, dept,
    timestamp: new Date().toISOString()
  };
  allRegistrations.push(record);
  registeredIds.add(eventId);

  // Save to localStorage
  LS.saveEvents(events);
  LS.saveRegistrations(allRegistrations);
  LS.saveRegisteredIds(registeredIds);

  // Update UI
  filterEvents();
  updateMyRegistrationsList();
  updateAdminStats();
  updateHeroStats();

  showToast(`You're registered for "${events[idx].title}"! 🎉`, 'success');
  return true;
}

// ─────────────────────────────────────────────
// 11. ADMIN PANEL LOGIC
// ─────────────────────────────────────────────

/**
 * Add a new event from admin form
 */
function addEvent(data) {
  const newId = events.length > 0 ? Math.max(...events.map(e => e.id)) + 1 : 1;
  const newEvent = {
    id: newId,
    title: data.title.trim(),
    description: data.description.trim(),
    department: data.department,
    date: data.date,
    time: data.time,
    venue: data.venue.trim(),
    seatsAvailable: parseInt(data.seats, 10),
    bannerImage: data.image.trim() || ''
  };

  events.unshift(newEvent); // Add to front

  // Save admin-created events to localStorage
  LS.saveEvents(events);

  filterEvents();
  updateAdminStats();
  updateHeroStats();
  showToast(`"${newEvent.title}" has been published! ✨`, 'success');
  return true;
}

/** Update the admin stats cards */
function updateAdminStats() {
  const totalEl = document.getElementById('adminStatTotal');
  const regsEl = document.getElementById('adminStatRegs');
  const seatsEl = document.getElementById('adminStatSeats');

  if (totalEl) totalEl.textContent = events.length;
  if (regsEl) regsEl.textContent = allRegistrations.length;
  if (seatsEl) seatsEl.textContent = events.reduce((sum, e) => sum + e.seatsAvailable, 0);
}

/** Update the "My Registrations" list in admin panel */
function updateMyRegistrationsList() {
  const list = document.getElementById('myRegistrationsList');
  if (!list) return;

  if (allRegistrations.length === 0) {
    list.innerHTML = '<p class="text-white/30 text-xs">No registrations yet.</p>';
    return;
  }

  list.innerHTML = allRegistrations.map(r => `
    <div class="my-reg-item">
      <i class="fa-solid fa-ticket"></i>
      <span class="truncate">${r.eventTitle}</span>
    </div>
  `).join('');
}

// ─────────────────────────────────────────────
// 12. HERO STATS COUNTERS
// ─────────────────────────────────────────────

let countersStarted = false;

/** Animate number from 0 → target */
function animateCounter(el, target, duration = 1200) {
  if (!el) return;
  let start = 0;
  const step = target / (duration / 16);
  const tick = () => {
    start = Math.min(start + step, target);
    el.textContent = Math.floor(start).toLocaleString();
    if (start < target) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Update hero section stat values */
function updateHeroStats() {
  const totalSeats = events.reduce((s, e) => s + e.seatsAvailable, 0);
  const depts = new Set(events.map(e => e.department)).size;

  document.getElementById('statEvents')?.setAttribute('data-target', events.length);
  document.getElementById('statSeats')?.setAttribute('data-target', totalSeats);
  document.getElementById('statDepts')?.setAttribute('data-target', depts);

  // Re-animate if counters already shown
  if (countersStarted) {
    animateCounter(document.getElementById('statEvents'), events.length);
    animateCounter(document.getElementById('statSeats'), totalSeats);
    animateCounter(document.getElementById('statDepts'), depts);
  }
}

/** Trigger hero counter animations */
function startCounters() {
  if (countersStarted) return;
  countersStarted = true;
  const evtEl = document.getElementById('statEvents');
  const seatsEl = document.getElementById('statSeats');
  const deptsEl = document.getElementById('statDepts');
  animateCounter(evtEl, parseInt(evtEl?.getAttribute('data-target') || 0));
  animateCounter(seatsEl, parseInt(seatsEl?.getAttribute('data-target') || 0));
  animateCounter(deptsEl, parseInt(deptsEl?.getAttribute('data-target') || 0));
}

// ─────────────────────────────────────────────
// 13. SCROLL EFFECTS
// ─────────────────────────────────────────────

function handleScroll() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;

  // Scroll progress bar
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  const progressBar = document.getElementById('scrollProgress');
  if (progressBar) progressBar.style.width = `${progress}%`;

  // Navbar style
  const navbar = document.getElementById('navbar');
  if (navbar) {
    navbar.classList.toggle('scrolled', scrollTop > 30);
  }

  // Back to top
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    backToTop.classList.toggle('show', scrollTop > 400);
    backToTop.classList.toggle('hidden', scrollTop <= 400);
  }
}

// ─────────────────────────────────────────────
// 14. INTERSECTION OBSERVER (fade sections)
// ─────────────────────────────────────────────

function initObservers() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');

        // Trigger hero counters when hero is in view
        if (entry.target.id === 'home') startCounters();
      }
    });
  }, { threshold: 0.1 });

  // Observe sections
  document.querySelectorAll('section').forEach(sec => {
    sec.classList.add('observe-fade');
    io.observe(sec);
  });

  // Immediate: show hero
  const hero = document.getElementById('home');
  if (hero) {
    hero.classList.add('visible');
    startCounters();
  }
}

// ─────────────────────────────────────────────
// 15. MOBILE MENU
// ─────────────────────────────────────────────

function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  const icon = document.getElementById('menuIcon');
  if (!menu || !icon) return;

  const isOpen = !menu.classList.contains('hidden');
  menu.classList.toggle('hidden', isOpen);
  icon.className = isOpen ? 'fa-solid fa-bars text-sm' : 'fa-solid fa-xmark text-sm';
}

function closeMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  const icon = document.getElementById('menuIcon');
  if (menu) menu.classList.add('hidden');
  if (icon) icon.className = 'fa-solid fa-bars text-sm';
}

// ─────────────────────────────────────────────
// 16. FORM SUBMISSION HANDLERS
// ─────────────────────────────────────────────

/** Registration form submission */
function handleRegFormSubmit(e) {
  e.preventDefault();
  const form = e.target;

  const name = document.getElementById('regName');
  const email = document.getElementById('regEmail');
  const studentId = document.getElementById('regStudentId');
  const dept = document.getElementById('regDept');

  clearFormErrors(form);

  const valid = [name, email, studentId, dept].map(validateField).every(Boolean);
  if (!valid) {
    showToast('Please fill in all required fields correctly.', 'error');
    return;
  }

  const success = registerEvent({
    eventId: currentEventId,
    name: name.value.trim(),
    email: email.value.trim(),
    studentId: studentId.value.trim(),
    dept: dept.value
  });

  if (success) closeModal();
}

/** Admin form submission */
function handleAdminFormSubmit(e) {
  e.preventDefault();
  const form = e.target;

  const fields = {
    title: document.getElementById('f-title'),
    desc: document.getElementById('f-desc'),
    dept: document.getElementById('f-dept'),
    venue: document.getElementById('f-venue'),
    date: document.getElementById('f-date'),
    time: document.getElementById('f-time'),
    seats: document.getElementById('f-seats'),
    image: document.getElementById('f-image')
  };

  clearFormErrors(form);

  // Validate required fields (image is optional)
  const required = ['title','desc','dept','venue','date','time','seats'];
  const valid = required.map(k => validateField(fields[k])).every(Boolean);

  if (!valid) {
    showToast('Please complete all required fields.', 'error');
    return;
  }

  const success = addEvent({
    title: fields.title.value,
    description: fields.desc.value,
    department: fields.dept.value,
    venue: fields.venue.value,
    date: fields.date.value,
    time: fields.time.value,
    seats: fields.seats.value,
    image: fields.image.value
  });

  if (success) {
    form.reset();
    // Scroll to events section
    document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' });
  }
}

// ─────────────────────────────────────────────
// 17. EVENT LISTENERS
// ─────────────────────────────────────────────

function bindEvents() {
  // Theme toggle
  document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

  // Mobile menu
  document.getElementById('menuToggle')?.addEventListener('click', toggleMobileMenu);

  // Search input — live filter
  document.getElementById('searchInput')?.addEventListener('input', filterEvents);

  // Department filter
  document.getElementById('deptFilter')?.addEventListener('change', filterEvents);

  // Registration form
  document.getElementById('regForm')?.addEventListener('submit', handleRegFormSubmit);

  // Admin form
  document.getElementById('adminForm')?.addEventListener('submit', handleAdminFormSubmit);

  // Scroll handler
  window.addEventListener('scroll', handleScroll, { passive: true });
}

// ─────────────────────────────────────────────
// 18. INIT
// ─────────────────────────────────────────────

function init() {
  // Load persisted data
  events = LS.loadEvents();
  registeredIds = LS.loadRegisteredIds();
  allRegistrations = LS.loadRegistrations();

  // Apply saved theme
  applyTheme(LS.loadTheme());

  // Set initial filtered set
  filteredEvents = [...events];

  // Render
  renderEvents();
  updateHeroStats();
  updateMyRegistrationsList();

  // Bind all event listeners
  bindEvents();

  // Set min date for admin date picker to today
  const dateInput = document.getElementById('f-date');
  if (dateInput) {
    dateInput.min = new Date().toISOString().split('T')[0];
  }

  // Start scroll effects
  handleScroll();

  // Intersection observers for animations
  initObservers();
}

// Run when DOM is ready
document.addEventListener('DOMContentLoaded', init);
