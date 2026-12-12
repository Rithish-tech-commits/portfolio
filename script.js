// ---------- Mobile menu ----------
const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');

function setMenuIcon(isOpen) {
  menuBtn.innerHTML = isOpen ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
}

menuBtn.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', isOpen);
  setMenuIcon(isOpen);
});

// Close the menu after tapping a link
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', false);
    setMenuIcon(false);
  });
});

// ---------- Navbar border + active link while scrolling ----------
const navbar = document.getElementById('navbar');
const sections = document.querySelectorAll('main section[id]');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);

  let current = 'home';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 120) current = section.id;
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
});

// ---------- Scroll animations + skill bars ----------
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function fillBars(scope) {
  scope.querySelectorAll('.fill').forEach(bar => {
    bar.style.width = bar.dataset.level + '%';
  });
}

if (reduceMotion || !('IntersectionObserver' in window)) {
  // Show everything immediately
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('show'));
  fillBars(document);
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        fillBars(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ---------- Footer year ----------
document.getElementById('year').textContent = new Date().getFullYear();

// ---------- Animated background: floating code particles ----------
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
const GLYPHS = ['{ }', '</>', '( )', ';', '=>', '01', '[ ]', '#'];
let W = 0, H = 0, particles = [], rgb = [61, 214, 198], rafId = null;

function makeParticle() {
  return {
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
    r: Math.random() * 1.4 + 0.8,
    glyph: Math.random() < 0.3 ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)] : null
  };
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = W < 700 ? 16 : 34;
  while (particles.length < count) particles.push(makeParticle());
  particles.length = count;
  if (reduceMotion) drawParticles();
}

function drawParticles() {
  ctx.clearRect(0, 0, W, H);
  const c = rgb.join(',');
  ctx.font = '13px "JetBrains Mono", monospace';
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (!reduceMotion) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -30) p.x = W + 30; if (p.x > W + 30) p.x = -30;
      if (p.y < -30) p.y = H + 30; if (p.y > H + 30) p.y = -30;
    }
    if (p.glyph) {
      ctx.fillStyle = 'rgba(' + c + ',0.16)';
      ctx.fillText(p.glyph, p.x, p.y);
    } else {
      ctx.fillStyle = 'rgba(' + c + ',0.35)';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        if (q.glyph) continue;
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 120) {
          ctx.strokeStyle = 'rgba(' + c + ',' + (0.1 * (1 - d / 120)) + ')';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }
  }
}

function loop() { drawParticles(); rafId = requestAnimationFrame(loop); }

// Particles use the current theme's accent color
function refreshParticleColor() {
  const hex = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (m) { const n = parseInt(m[1], 16); rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  if (reduceMotion) drawParticles();
}

window.addEventListener('resize', resizeCanvas);
document.addEventListener('visibilitychange', () => {
  if (reduceMotion) return;
  if (document.hidden) { cancelAnimationFrame(rafId); rafId = null; }
  else if (!rafId) loop();
});
resizeCanvas();
if (!reduceMotion) loop();

// ---------- Theme switcher ----------
const THEMES = ['dark', 'light', 'ocean', 'purple', 'emerald', 'sunset'];
const DEFAULT_THEME = 'dark';
const THEME_KEY = 'rithish-theme';

const themeWrap = document.getElementById('themeWrap');
const themeBtn = document.getElementById('themeBtn');
const themeLabel = document.getElementById('themeLabel');
const themeOptions = document.querySelectorAll('.theme-opt');
let themeTimer = null;

function getSavedTheme() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return THEMES.includes(t) ? t : DEFAULT_THEME;
  } catch (e) { return DEFAULT_THEME; }
}

function applyTheme(theme, animate) {
  const root = document.documentElement;
  if (animate && !reduceMotion) {
    root.classList.add('theme-anim');
    clearTimeout(themeTimer);
    themeTimer = setTimeout(() => root.classList.remove('theme-anim'), 550);
  }
  root.setAttribute('data-theme', theme);
  themeOptions.forEach(opt => {
    const active = opt.dataset.pick === theme;
    opt.classList.toggle('active', active);
    opt.setAttribute('aria-checked', active);
    if (active) themeLabel.textContent = opt.querySelector('span').textContent;
  });
  refreshParticleColor();
}

function setPanel(open) {
  themeWrap.classList.toggle('open', open);
  themeBtn.setAttribute('aria-expanded', open);
}

themeBtn.addEventListener('click', () => {
  const willOpen = !themeWrap.classList.contains('open');
  setPanel(willOpen);
  if (willOpen) {            // close the mobile menu so they don't overlap
    navLinks.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', false);
    setMenuIcon(false);
  }
});

themeOptions.forEach(opt => {
  opt.addEventListener('click', () => {
    const theme = opt.dataset.pick;
    applyTheme(theme, true);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    setPanel(false);
  });
});

document.addEventListener('click', (e) => {
  if (!themeWrap.contains(e.target)) setPanel(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && themeWrap.classList.contains('open')) { setPanel(false); themeBtn.focus(); }
});

// Start with the saved theme (or the default)
applyTheme(getSavedTheme(), false);
