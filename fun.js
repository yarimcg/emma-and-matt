// Envelope, hearts and petals.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function envelope(names, key) {
  try { if (localStorage.getItem('opened-' + key)) return; } catch {}
  if (document.getElementById('env')) return;
  const d = document.createElement('div'); d.id = 'env';
  d.innerHTML = '<button class="e" aria-label="Open your invitation"><span class="bk"></span><span class="cd">You’re invited</span><span class="fr"></span><span class="fl"></span><span class="to"></span><span class="se" aria-hidden="true">E&amp;M</span></button><p class="hint">Tap to open</p>';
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
  const c = ['#e2738c', '#f4a7b0', '#fff6ea', '#f2b632', '#7fb08c'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'fall';
    p.style.cssText = `left:${Math.random() * 100}%;background:${c[i % 5]};--x:${Math.random() * 160 - 80}px;--r:${Math.random() * 900 - 450}deg;--t:${3 + Math.random() * 3}s;animation-delay:${Math.random() * 1.2}s`;
    document.body.append(p); setTimeout(() => p.remove(), 7500);
  }
}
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
