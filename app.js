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
const steps = document.querySelector('.steps');
const stepEls = [...document.querySelectorAll('.step')];
const stage = document.querySelector('.stage');

function update() {
  const y = scrollY, vh = innerHeight;
  const max = root.scrollHeight - vh;
  head.style.setProperty('--p', max > 0 ? y / max : 0);
  head.classList.toggle('scrolled', y > 8);

  // payday: the step nearest the middle of the screen drives the stage
  let active = 0;
  stepEls.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.55) active = i; });
  stepEls.forEach((s, i) => s.classList.toggle('on', i === active));
  stage.dataset.active = active;

  if (!motion) return;
  const r = steps.getBoundingClientRect();
  steps.style.setProperty('--sp', clamp((vh * 0.55 - r.top) / r.height));
  shot.style.setProperty('--t', clamp(y / (vh * 0.6)));
  if (words.length) {
    const b = scrub.getBoundingClientRect();
    const p = clamp((vh * 0.85 - b.top) / (b.height + vh * 0.3));
    const n = Math.round(p * words.length);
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
