// Envelope, hearts and petals.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const replay = /[?&]intro\b/.test(location.search); // add ?intro before the # to always see the envelope
// Flowers around the envelope, reusing the drawings from the farm scene.
function bouquet() {
  const kinds = ['war', 'gum', 'fla', 'tea', 'wat', 'ban', 'gum', 'war', 'tea', 'fla', 'gum'];
  const one = (k, x, y, s, a, i) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><g class="sw" style="animation-delay:${-(i * 1.7) % 6}s"><use href="#${k}"/></g></g>`;
  let low = '', top = '';
  for (let i = 0; i < 27; i++) { const x = 20 + i * 54, d = Math.min(1, Math.abs(x - 720) / 480); low += one(kinds[i % 11], x, 190 - d * 80 + (i * 37 % 40), .8 + d * .3, (i * 29 % 17) - 8, i); }
  for (let i = 0; i < 20; i++) low += one(kinds[(i * 4 + 2) % 11], 30 + i * 74, 262 + (i * 23 % 26), .72, (i * 31 % 15) - 7, i);
  [['gum', 0, 0, 1.1, 118], ['gum', 70, -30, 1, 150], ['wat', 34, 50, .9, 140], ['fla', 132, 34, .85, 165], ['tea', 20, 150, .8, 110], ['war', 64, 64, 1, 135], ['gum', 190, -20, .8, 170]].forEach((f, i) => top += one(...f, i));
  return `<svg class="bq" viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${low}</svg><svg class="bt" viewBox="0 0 260 260" aria-hidden="true">${top}</svg><svg class="bt r" viewBox="0 0 260 260" aria-hidden="true">${top}</svg>`;
}
function envelope(names, key, force = replay) {
  try { if (!force && localStorage.getItem('opened-' + key)) return; } catch {}
  if (document.getElementById('env')) return;
  const d = document.createElement('div'); d.id = 'env';
  d.innerHTML = bouquet() + '<button class="e" aria-label="Open your invitation"><span class="bk"></span><span class="cd">You’re invited</span><span class="fr"></span><span class="fl"></span><span class="to"></span><span class="se" aria-hidden="true">E&amp;M</span></button><p class="hint">Tap to open</p>';
  d.querySelector('.to').textContent = names;
  document.body.append(d); document.body.style.overflow = 'hidden'; d.querySelector('.e').focus({ preventScroll: true });
  d.addEventListener('click', () => {
    d.classList.add('open'); document.body.style.overflow = ''; petals(26);
    try { localStorage.setItem('opened-' + key, 1); } catch {}
    setTimeout(() => d.remove(), calm ? 50 : 1600);
  }, { once: true });
}
function petals(n) {
  if (calm) return;
  const c = ['#ffffff', '#dcebd3', '#f4f9f0', '#a9cf9c', '#7fb08c'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'fall';
    p.style.cssText = `left:${Math.random() * 100}%;background:${c[i % 5]};--x:${Math.random() * 160 - 80}px;--r:${Math.random() * 900 - 450}deg;--t:${3 + Math.random() * 3}s;animation-delay:${Math.random() * 1.2}s`;
    document.body.append(p); setTimeout(() => p.remove(), 7500);
  }
}
document.querySelector('.go').addEventListener('click', () => document.getElementById('form').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }));
document.getElementById('again')?.addEventListener('click', () => { scrollTo(0, 0); envelope(self.guestNames || '', 'again', true); });
{
  const b = document.getElementById('birds'), hearts = () => {
    if (calm) return;
    const r = b.getBoundingClientRect();
    for (let i = 0; i < 7; i++) {
      const h = document.createElement('div'); h.className = 'fly';
      h.innerHTML = '<svg width="30" height="28" viewBox="0 0 30 28"><path d="M15 27C-6 12 4-4 15 7C26-4 36 12 15 27Z" fill="' + (i % 2 ? '#c9476b' : '#f28da0') + '"/></svg>';
      h.style.cssText = `left:${r.left + r.width / 2 - 15 + (Math.random() - .5) * 90}px;top:${r.top + 20}px;--x:${(Math.random() - .5) * 130}px;--r:${(Math.random() - .5) * 70}deg;animation-delay:${i * .09}s`;
      document.body.append(h); setTimeout(() => h.remove(), 2700);
    }
  };
  b.addEventListener('click', hearts);
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hearts(); } });
}
