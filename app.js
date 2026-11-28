// Centfold site motion and theme. Static: no build step.
const root = document.documentElement;
const motion = root.classList.contains('motion');
const clamp = (v) => Math.min(1, Math.max(0, v));

// theme: every [data-set-theme] button drives the same setting
const themeBtns = document.querySelectorAll('[data-set-theme]');
function setTheme(t) {
  root.dataset.theme = t;
  themeBtns.forEach((b) => {
    const on = b.dataset.setTheme === t;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on);
  });
  try { localStorage.setItem('centfold-theme', t); } catch {}
}
themeBtns.forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.setTheme)));
setTheme(root.dataset.theme || 'dark');

// reveal on scroll
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.15 });
document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

// payday: click a step, or let the progress bar advance it (CSS pauses it on hover, focus or off-screen)
const steps = [...document.querySelectorAll('.step')];
const stage = document.querySelector('.stage');
const payday = document.querySelector('.steps-grid');
function show(i) {
  steps.forEach((s, j) => { s.classList.toggle('on', i === j); s.setAttribute('aria-pressed', i === j); });
  stage.dataset.active = i;
}
steps.forEach((s, i) => {
  s.addEventListener('click', () => show(i));
  s.querySelector('.step-bar i').addEventListener('animationend', () => show((i + 1) % steps.length));
});
payday.classList.add('paused');
new IntersectionObserver(([e]) => payday.classList.toggle('paused', !e.isIntersecting), { threshold: 0.4 }).observe(payday);

// while payday is pinned, scrolling moves through the steps; it only steps when the scroll crosses into a new step,
// so the timer can still advance in between
const track = document.querySelector('.pin-track');
let scrollStep = -1;
function syncPayday() {
  const room = track.offsetHeight - payday.offsetHeight;
  if (room < 100) return; // not pinned: phone width or reduced motion
  const p = clamp((payday.getBoundingClientRect().top - track.getBoundingClientRect().top) / room);
  const i = Math.min(steps.length - 1, Math.floor(p * steps.length));
  if (i !== scrollStep) { scrollStep = i; show(i); }
}

// nav: underline the section in view
const navLinks = [...document.querySelectorAll('.site-nav a')];
const navTargets = navLinks.map((a) => document.querySelector(a.getAttribute('href')));

// statement: split into words that light up as it scrolls past
const scrub = document.querySelector('[data-scrub]');
const words = [];
if (motion && scrub) {
  const walker = document.createTreeWalker(scrub, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  texts.forEach((t) => {
    const frag = document.createDocumentFragment();
    t.textContent.split(/(\s+)/).forEach((part) => {
      if (!part.trim()) return frag.append(part);
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = part;
      frag.append(s);
      words.push(s);
    });
    t.replaceWith(frag);
  });
}

const head = document.querySelector('.site-head');
const shot = document.querySelector('.shot');

function update() {
  const y = scrollY, vh = innerHeight;
  const max = root.scrollHeight - vh;
  head.style.setProperty('--p', max > 0 ? y / max : 0);
  head.classList.toggle('scrolled', y > 8);
  let cur = -1;
  navTargets.forEach((t, i) => { if (t.getBoundingClientRect().top < vh * 0.4) cur = i; });
  navLinks.forEach((a, i) => a.classList.toggle('active', i === cur));
  syncPayday();
  if (!motion) return;
  shot.style.setProperty('--t', clamp(y / (vh * 0.6)));
  if (words.length) {
    const b = scrub.getBoundingClientRect();
    const n = Math.round(clamp((vh * 0.85 - b.top) / (b.height + vh * 0.3)) * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  }
}

let queued = false;
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; update(); });
}, { passive: true });
addEventListener('resize', update);
update();
