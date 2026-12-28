// Web app address from Google Apps Script (Deploy > Manage deployments).
const RSVP_API = 'https://script.google.com/macros/s/AKfycbwQgXhsyA2ImPWAICt4XE8T1j3SvBncNWBAYQofknyD1KtnQPxg2qHJHr7uI46kDNjt/exec';

// Guest page. Each link ends in #code; the code fetches that family only.
const $ = id => document.getElementById(id);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const join = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const F = $('form');
let code = '', fam = null, d = null;

const card = (title, text, button = '') =>
  F.innerHTML = `<div class="card"><h2>${title}</h2><p style="margin-top:10px">${text}</p>${button}</div>`;
const deadline = () => fam.deadline ? ` Please reply by ${E(fam.deadline)}.` : '';
const label = p => p.plus ? '+1' + (p.name ? ' ' + p.name : ' (name to come)') : p.name;

// Google's script is sometimes slow to wake, so try up to three times before showing an error.
async function get() {
  for (let n = 1; ; n++) {
    try {
      const r = await (await fetch(RSVP_API + '?code=' + encodeURIComponent(code), { cache: 'no-store', credentials: 'omit' })).json();
      if (r.error && r.error !== 'not_found') throw new Error(r.error);
      return r;
    } catch (e) {
      if (n === 3) throw e;
      await new Promise(ok => setTimeout(ok, n * 1200));
    }
  }
}

// Emma and Matt's numbers and emails live in the Sheet's Settings tab and only arrive with a valid code.
function contacts() {
  const by = {};
  (fam.contact || []).forEach(([k, v]) => { const [who, what] = String(k).split(' '); if (v) (by[who] ??= {})[what] = v; });
  $('who').innerHTML = Object.entries(by).map(([n, c]) => `<p class="who"><b>${E(n)}</b>${c.mobile ? `<a href="tel:${E(c.mobile.replace(/[^+\d]/g, ''))}">${E(c.mobile)}</a>` : ''}${c.email ? `<a href="mailto:${E(c.email)}">${E(c.email)}</a>` : ''}</p>`).join('');
  $('who').closest('details').hidden = !Object.keys(by).length;
}

async function load() {
  code = location.hash.slice(1).trim().toLowerCase();
  const cover = !/^[a-z0-9]{4,12}$/.test(code);
  document.body.classList.toggle('cover', cover);
  document.body.classList.remove('invited');
  $('lead').textContent = cover ? 'The wedding of' : 'You’re invited to the wedding of';
  if (cover) return;
  card('Opening your invitation…', 'This can take a few seconds.');
  try {
    const r = await get();
    if (r.error === 'not_found') return card('We can’t find this invitation', 'Check the link in your text message, or ask Emma or Matt to send it again.');
    if (r.error) throw new Error(r.error);
    fam = r;
    document.body.classList.add('invited'); // shows the questions and answers
    contacts();
    self.guestNames = fam.greeting;
    if (fam.replied) thanks(); else form();
    if (!fam.replied || replay) envelope(fam.greeting, code);
  } catch (e) {
    card('That didn’t load', 'Check your connection and try again.', '<button class="b p wide" id="retry" style="margin-top:16px">Try again</button>');
  }
}

function form() {
  d = structuredClone(fam);
  // Invited names start ticked on a first reply; the +1 never does.
  if (!d.replied) d.people.forEach(p => { if (!p.plus) p.coming = 'Yes'; });
  if (d.plusAllowed && !d.people.some(p => p.plus)) d.people.push({ name: '', plus: true, coming: '', diet: '' });
  const core = d.people.filter(p => !p.plus), one = core.length === 1;
  F.innerHTML = `<form class="card" id="rf" novalidate><h2>Hi ${E(d.greeting)}</h2>
  <p style="margin:8px 0 16px">${one ? 'We’ve ticked your name. Just send your RSVP if you’re coming.' : 'We’ve ticked everyone. Untick anyone who can’t come. One person can reply for all of you.'}${deadline()}</p>
  ${d.people.map((p, i) => `<div class="per"><label><input type="checkbox" id="a${i}" data-i="${i}" ${p.coming === 'Yes' ? 'checked' : ''}><span>${p.plus ? 'Bringing a +1' : E(p.name)}</span></label><button type="button" class="dt" data-d="${i}" aria-expanded="${!!p.diet}" aria-controls="d${i}">Dietary needs</button>
    <div class="ex">${p.plus ? `<input type="text" maxlength="80" data-k="name" data-i="${i}" value="${E(p.name)}" placeholder="Their name, if you know it" aria-label="Name of your +1">` : ''}
    <input type="text" id="d${i}" ${p.diet ? '' : 'hidden'} maxlength="200" data-k="diet" data-i="${i}" value="${E(p.diet)}" placeholder="Dietary needs, e.g. no nuts" aria-label="Dietary needs for ${p.plus ? 'your +1' : E(p.name)}"></div></div>`).join('')}
  <label class="f"><span>Mobile</span><input type="tel" maxlength="30" data-f="mobile" autocomplete="tel" value="${E(d.mobile)}"></label>
  <label class="f"><span>Email</span><input type="email" maxlength="120" data-f="email" autocomplete="email" value="${E(d.email)}"></label>
  <label class="f"><span>Message to Emma and Matt (optional)</span><textarea rows="2" maxlength="1000" data-f="message">${E(d.message)}</textarea></label>
  <p id="err" role="alert" style="margin-top:16px"></p>
  <button class="b p wide" id="send"></button>
  <button type="button" class="b wide" id="none" style="margin-top:10px">${one ? 'Sorry, I can’t come' : 'Sorry, none of us can come'}</button></form>`;
  count();
}

function count() {
  const n = d.people.filter(p => p.coming === 'Yes').length;
  $('send').textContent = n ? `Send RSVP, ${n} coming` : 'Send RSVP';
}

const DAY = `<div class="day"><h3>For the day</h3><dl><dt>Arrive</dt><dd>3:30pm for a 4:00pm ceremony</dd><dt>Finish</dt><dd>Around 10:45pm</dd><dt>Wear</dt><dd>Cocktail attire, with shoes that suit grass</dd><dt>Bring</dt><dd>A jacket, as it cools to about 10°C at night</dd><dt>Parking</dt><dd>Limited on site, so please carpool if you can</dd></dl></div>`;

function thanks() {
  const any = fam.people.some(p => p.coming === 'Yes');
  F.innerHTML = `<div class="card"><h2 tabindex="-1" id="ty">${any ? 'See you there!' : 'Thanks for letting us know'}</h2>
  <p style="margin-top:10px">Thanks ${E(fam.greeting)}, your reply is in.</p>
  <ul class="res">${fam.people.map(p => `<li><span>${E(label(p))}${p.coming === 'Yes' && p.diet ? `<br><span class="soft sm">${E(p.diet)}</span>` : ''}</span><b>${p.coming === 'Yes' ? 'Coming' : 'Can’t come'}</b></li>`).join('')}</ul>${any ? DAY : ''}
  <button class="b wide" id="change" style="margin-top:22px">Change our reply</button><p class="soft sm" style="margin-top:12px">You can use the same link to make changes.</p></div>`;
}

async function send(allNo) {
  const btns = F.querySelectorAll('button');
  btns.forEach(b => b.disabled = true); $('send').textContent = 'Sending…'; $('err').textContent = '';
  const people = d.people.filter(p => !p.plus).map(p => ({ coming: !allNo && p.coming === 'Yes', diet: p.diet }));
  const x = d.people.find(p => p.plus);
  const plus = !allNo && x && x.coming === 'Yes' ? { name: x.name, diet: x.diet } : null;
  try {
    // Sent as plain text so the browser needs no preflight request, which Apps Script can't answer.
    const r = await (await fetch(RSVP_API, { method: 'POST', credentials: 'omit', body: JSON.stringify({ code, people, plus, mobile: d.mobile, email: d.email, message: d.message }) })).json();
    if (r.error) throw new Error(r.error);
    fam = r; thanks(); if (fam.people.some(p => p.coming === 'Yes')) petals(60); $('ty').focus({ preventScroll: true }); F.scrollIntoView({ block: 'start' });
  } catch (e) {
    btns.forEach(b => b.disabled = false); count();
    $('err').textContent = 'Your reply didn’t send. Please check your connection and try again.';
  }
}

F.addEventListener('click', e => {
  const id = e.target.closest('button')?.id;
  const o = e.target.closest('.dt');
  if (o) { const x = $('d' + o.dataset.d); x.hidden = !x.hidden; o.setAttribute('aria-expanded', !x.hidden); if (!x.hidden) x.focus(); return; }
  if (id === 'retry') location.reload();
  if (id === 'change') form();
  if (id === 'none') send(true);
});
F.addEventListener('input', e => {
  const t = e.target;
  if (t.type === 'checkbox') { d.people[t.dataset.i].coming = t.checked ? 'Yes' : ''; $('err').textContent = ''; count(); }
  else if (t.dataset.k) d.people[t.dataset.i][t.dataset.k] = t.value;
  else if (t.dataset.f) d[t.dataset.f] = t.value;
});
F.addEventListener('submit', e => {
  e.preventDefault();
  const core = d.people.filter(p => !p.plus);
  if (core.some(p => p.coming === 'Yes')) return send(false);
  $('err').textContent = core.length === 1 ? 'Tick your name, or tap the button below if you can’t come.' : 'Tick who’s coming, or tap the button below if none of you can.';
});
addEventListener('hashchange', load);
load();
