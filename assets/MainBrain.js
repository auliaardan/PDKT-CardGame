/* 50 Colors of Us. Isi kartunya ada di decks.js */
'use strict';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rand = n => Math.floor(Math.random() * n);
const wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const deckById = id => DECKS.find(d => d.id === id);

/* ---------- Simpanan di perangkat ---------- */
const KEY = '50-colors-of-us';
const TINTS = [
  ['Pink', '#ff8ccf'], ['Biru', '#7fa2ff'], ['Kuning', '#ffd84d'], ['Toska', '#3fe0c5'],
  ['Ungu', '#d18bf0'], ['Oranye', '#ffa65c'], ['Hijau', '#9be25f'], ['Merah', '#ff8078']
];
const S = { names: ['', ''], tints: [0, 1], pal: [], seen: {}, own: [], mute: false, flip: true };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* mulai dari nol */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* mode privat */ } }

const nameOf = p => S.names[p].trim() || `Si ${TINTS[S.tints[p]][0]}`;
const tintOf = p => TINTS[S.tints[p]][1];
const tag = p => `<mark style="--c:${tintOf(p)}">${esc(nameOf(p))}</mark>`;
function inkOn(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return r * .299 + g * .587 + b * .114 > 135 ? '#2a1454' : '#ffffff';
}

/* ---------- Suara ---------- */
let ctx;
function tone(freq, at = 0, len = .16, type = 'sine', vol = .09, to = freq) {
  if (S.mute) return;
  try {
    ctx ||= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + len + .02);
  } catch { /* tanpa suara juga nggak apa-apa */ }
}
const sfx = {
  flip: () => tone(260, 0, .14, 'triangle', .08, 620),
  pop: () => tone(520, 0, .1, 'sine', .1, 880),
  skip: () => tone(420, 0, .2, 'triangle', .07, 160),
  tick: () => tone(900, 0, .04, 'square', .02),
  paint: () => [392, 494, 587, 784].forEach((f, i) => tone(f, i * .07, .28)),
  done: () => [784, 988, 1175].forEach((f, i) => tone(f, i * .12, .35)),
  no: () => [330, 262].forEach((f, i) => tone(f, i * .13, .2, 'triangle')),
  sah: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .11, .32, 'triangle', .1))
};
const buzz = p => navigator.vibrate?.(p);

/* ---------- Muka-muka kartu ---------- */
function face(kind) {
  const I = '#2a1454';
  const heart = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 9C-14-1-9-12-3.500-9.500-1.500-8.600 0-6 0-6s1.500-2.600 3.500-3.500C9-12 14-1 0 9z" fill="#f0307f"/>`;
  const blush = '<g fill="#ff5fa8" opacity=".6"><ellipse cx="17" cy="66" rx="10" ry="6"/><ellipse cx="103" cy="66" rx="10" ry="6"/></g>';
  const eye = (x, pupil = `<circle r="9" fill="${I}"/><circle cx="3" cy="-3" r="3" fill="#fff"/>`, iris = '#fff') =>
    `<circle cx="${x}" cy="40" r="19" fill="${iris}"/><g transform="translate(${x} 40)"><g class="pupil">${pupil}</g></g>`;
  const lids = '<g class="lids" fill="var(--deck, #fff)"><circle cx="38" cy="40" r="20"/><circle cx="82" cy="40" r="20"/></g>';
  const half = `<path d="M18 40a20 20 0 0 1 40 0zM62 40a20 20 0 0 1 40 0z" fill="var(--deck)"/><path d="M18 40h40M62 40h40" stroke="${I}" stroke-width="4" stroke-linecap="round"/>`;
  const line = d => `<path d="${d}" fill="none" stroke="${I}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const laugh = `<path d="M34 66h52q-3 28-26 28T34 66z" fill="${I}"/><path d="M45 87q15-13 30 0-6 7-15 7t-15-7z" fill="#ff7ec0"/>`;
  const love = heart(0, 0, .95);
  const art = {
    grey: () => eye(38) + eye(82) + lids + line('M14 40a24 24 0 1 0 48 0a24 24 0 1 0-48 0M58 40a24 24 0 1 0 48 0a24 24 0 1 0-48 0') + line('M48 80q12 7 24 0'),
    receh: () => eye(38) + eye(82) + lids + laugh + '<g fill="#5cc4f2"><path d="M12 48q-11 15-1 20 11-3 1-20z"/><path d="M108 48q11 15 1 20-11-3-1-20z"/></g>',
    baper: () => blush + eye(38, love) + eye(82, love) + lids + line('M44 74q16 15 32 0'),
    tod: () => eye(38) + eye(82) + lids + line('M20 22q18-7 36 2') + line('M66 12q17-12 34 0') + line('M44 80q20 8 34-9'),
    deep: () => eye(38) + eye(82) + half + `<ellipse cx="60" cy="80" rx="6" ry="7" fill="${I}"/><path d="M104 2a15 15 0 1 0 13 22A13 13 0 0 1 104 2z" fill="#ffe66b"/>`,
    kompak: () => '<circle cx="36" cy="48" r="43" fill="var(--c0)"/><circle cx="84" cy="48" r="43" fill="var(--c1)" style="mix-blend-mode:multiply"/>' + eye(38) + eye(82) + line('M40 72q20 18 40 0'),
    halal: () => blush + eye(82) + line('M20 42q18 14 36 0') + '<path d="M62 40a20 20 0 0 1 40 0z" fill="var(--deck)"/>' + line('M62 40h40') + line('M46 76q14 11 28 0'),
    redup: () => blush + eye(38) + eye(82) + half + line('M42 76q18 13 34-5'),
    dadu: () => '<rect x="4" y="2" width="112" height="100" rx="24" fill="#ffeaf1" transform="rotate(-6 60 50)"/>' + eye(38, undefined, '#ffc2d6') + eye(82, undefined, '#ffc2d6') + line('M44 76q16 13 32 0'),
    kalian: () => eye(38) + eye(82) + lids + line('M42 74h36') + '<path d="M60 76h15v9a7.500 7.500 0 0 1-15 0z" fill="#ff5fa8"/><g transform="rotate(38 104 16)"><path d="M98-6h12v32l-6 10-6-10z" fill="#ffd53d"/><path d="M101 31h6l-3 5z" fill="#2a1454"/><path d="M98-6h12v6H98z" fill="#ff7ec0"/></g>',
    ngakak: () => line('M22 44l15-12 15 12M68 44l15-12 15 12') + laugh,
    meleleh: () => blush + heart(38, 40, 1.7) + heart(82, 40, 1.7) + line('M44 74q16 15 32 0'),
    kaget: () => '<g fill="#7fd6ff"><circle cx="38" cy="40" r="21"/><circle cx="82" cy="40" r="21"/></g>' + `<g fill="${I}"><circle cx="38" cy="40" r="6"/><circle cx="82" cy="40" r="6"/><ellipse cx="60" cy="82" rx="8" ry="11"/></g>`
  }[kind];
  return `<svg viewBox="0 0 120 104" aria-hidden="true">${art()}</svg>`;
}
const backArt = (d, label = d.name, lock = false) =>
  `<span class="back-art d-${d.id}">${lock ? '<span class="lock">Suami istri</span>' : ''}${face(d.face)}<b>${esc(label)}</b></span>`;

/* Semua mata melirik ke jarimu */
let lookQueued = false;
function look(e) {
  if (lookQueued) return;
  lookQueued = true;
  requestAnimationFrame(() => {
    lookQueued = false;
    for (const svg of $$('.view:not([hidden]) svg:has(.pupil)')) {
      const r = svg.getBoundingClientRect();
      if (!r.width) continue;
      const a = Math.atan2(e.clientY - r.top - r.height * .4, e.clientX - r.left - r.width / 2);
      const t = `translate(${(Math.cos(a) * 8).toFixed(1)}px, ${(Math.sin(a) * 8).toFixed(1)}px)`;
      for (const p of $$('.pupil', svg)) p.style.transform = t;
    }
  });
}
addEventListener('pointermove', look, { passive: true });
addEventListener('pointerdown', look, { passive: true });

/* ---------- Tetesan cat dan awan ---------- */
function burst(x, y, colors, n = 16) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const d = document.createElement('i');
    d.className = 'drop';
    d.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]}`;
    document.body.append(d);
    const vx = (Math.random() - .5) * 320, up = 40 + Math.random() * 170, s = .5 + Math.random();
    d.animate([
      { transform: `translate(-50%,-50%) scale(${s})`, easing: 'ease-out' },
      { transform: `translate(${vx * .6}px, ${-up}px) scale(${s})`, offset: .35, easing: 'ease-in' },
      { transform: `translate(${vx}px, ${innerHeight * .7}px) scale(${s})`, opacity: .9 }
    ], { duration: 1100 + Math.random() * 700 }).onfinish = () => d.remove();
  }
}
addEventListener('pointerdown', e => {
  if (e.target.closest('button, a, input, textarea, .card, dialog, .flood, .half')) return;
  const hit = $$('.cloud').find(c => {
    const r = c.getBoundingClientRect();
    return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
  });
  if (!hit) return;
  hit.classList.remove('poke');
  void hit.offsetWidth;
  hit.classList.add('poke');
  sfx.pop();
  burst(e.clientX, e.clientY, [tintOf(0), tintOf(1), '#ffffff'], 12);
});

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
}

/* ---------- Pindah halaman ---------- */
let married = false;
try { married = sessionStorage.getItem('sah') === '1'; } catch { /* tanya lagi nanti */ }
let turn = rand(2);     // yang dapat giliran
let deck = null;        // dek yang sedang dimainkan
let round = 0;          // naik tiap ganti ronde, supaya animasi lama nggak nyasar
let firstView = true;

function route() {
  const id = location.hash.slice(1);
  stopTimer();
  round++;
  $('#toast').classList.remove('on');
  deck = deckById(id) || null;
  if (deck?.own && !S.own.length) { location.replace('#tulis'); return; }
  const gate = deck?.locked && !married;
  const view = !deck ? ({ palet: 'palette', tulis: 'write' }[id] || 'home') : gate ? 'gate' : deck.mode === 'duel' ? 'duel' : 'play';
  $$('.view').forEach(v => { v.hidden = v.id !== `v-${view}`; });
  document.body.dataset.theme = deck ? deck.id : view === 'home' ? 'home' : id;
  document.body.classList.toggle('full', view === 'play' || view === 'duel');
  $('meta[name="theme-color"]').content = '#2a1454';
  ({ home, palette, write, gate: openGate, duel: duelRound, play: startPlay })[view]();
  scrollTo(0, 0);
  if (!firstView) $(`#v-${view} [tabindex="-1"]`)?.focus({ preventScroll: true });
  firstView = false;
}

function paintPlayers() {
  document.documentElement.style.setProperty('--c0', tintOf(0));
  document.documentElement.style.setProperty('--c1', tintOf(1));
  $$('[data-count]').forEach(e => { e.textContent = `${S.pal.length}/50`; });
}

/* ---------- Beranda ---------- */
function home() {
  $('#n0').value = S.names[0];
  $('#n1').value = S.names[1];
  $('#us').style.setProperty('--near', S.pal.length / 50);
  $('#decks').innerHTML = DECKS.map(d =>
    `<li><a class="deck d-${d.id}" href="#${d.own ? 'tulis' : d.id}">${backArt(d, d.name, d.locked)}</a><p>${esc(d.blurb)}</p></li>`).join('');
  $('#dots').innerHTML = Array.from({ length: 50 }, (_, i) =>
    `<i${S.pal[i] ? ` style="background:${COLORS[S.pal[i].i][1]}"` : ''}></i>`).join('');
  const n = S.pal.length;
  $('#palette-label').textContent = n === 0 ? 'Palet kalian masih kosong' : n < 50 ? `${n} dari 50 warna terkumpul` : 'Palet kalian lengkap';
  paintPlayers();
}
[0, 1].forEach(p => {
  $(`#n${p}`).addEventListener('input', e => { S.names[p] = e.target.value; save(); });
  $(`#n${p}`).addEventListener('change', () => {
    if (!S.names[0].trim() || !S.names[1].trim()) return;
    sfx.pop();
    $('#us').classList.add('bump');
    setTimeout(() => $('#us').classList.remove('bump'), 500);
  });
});
$$('[data-tint]').forEach(b => b.addEventListener('click', () => {
  const p = +b.dataset.tint;
  do { S.tints[p] = (S.tints[p] + 1) % TINTS.length; } while (S.tints[0] === S.tints[1]);
  save();
  paintPlayers();
  sfx.pop();
  const r = b.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top, [tintOf(p)], 8);
}));

function paintMute() {
  $$('[data-mute]').forEach(b => {
    b.setAttribute('aria-pressed', !S.mute);
    b.innerHTML = `<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v6h4l6 5V5L8 10z" fill="currentColor"/>${S.mute ? '<path d="M18 10l5 6M23 10l-5 6"/>' : '<path d="M18 9q3 4 0 8M21 6q6 7 0 14"/>'}</svg>`;
  });
}
$$('[data-mute]').forEach(b => b.addEventListener('click', () => {
  S.mute = !S.mute;
  save();
  paintMute();
  sfx.pop();
}));

/* ---------- Ambil kartu ---------- */
let lastShown = [];
function pick(pool, items, not = []) {
  const seen = S.seen[pool] ||= [];
  let left = items.map((_, i) => i).filter(i => !seen.includes(i));
  if (!left.length) {
    S.seen[pool] = [];
    left = items.map((_, i) => i);
    toast('Kartunya habis, dikocok ulang.');
  }
  left = left.filter(i => !not.includes(`${pool}:${i}`));
  const fresh = left.filter(i => !lastShown.includes(`${pool}:${i}`));
  const from = fresh.length ? fresh : left;
  if (!from.length) return null;
  const i = from[rand(from.length)];
  const c = [].concat(items[i]);
  return { key: `${pool}:${i}`, pool, i, q: c[0], sec: c[1] || 0 };
}
function markSeen(c) {
  (S.seen[c.pool] ||= []).push(c.i);
  save();
}

/* ---------- Main kartu ---------- */
let hand = [], open = null;

function startPlay() {
  paintPlayers();
  if (deck.mode === 'dice') diceRound(); else deal();
}

function deal() {
  const my = ++round;
  open = null;
  stopTimer();
  if (deck.pair) {
    hand = [pick(`${deck.id}-t`, deck.truths), pick(`${deck.id}-d`, deck.dares)];
    hand.forEach((c, i) => { c.kind = deck.pair[i]; c.act = i === 1; });
  } else {
    const cards = deck.own ? S.own : deck.cards;
    const a = pick(deck.id, cards);
    hand = [a, pick(deck.id, cards, [a.key])].filter(Boolean);
    hand.forEach(c => { c.act = deck.id === 'redup'; });
  }
  lastShown = hand.map(c => c.key);
  $('#turn').innerHTML = hand.length > 1 ? `${tag(turn)} pilih satu kartu` : `${tag(turn)} buka kartunya`;
  $('#after').innerHTML = deck.own ? '<a class="skip" href="#tulis">Tambah atau buang kartu</a>' : '';
  const stage = $('#stage');
  delete stage.dataset.open;
  stage.dataset.n = hand.length;
  stage.innerHTML = hand.map((c, i) => `
    <div class="card deal d-${deck.id}">
      <div class="flipper">
        <button type="button" class="face" aria-label="Buka kartu ${esc(c.kind || i + 1)}">${backArt(deck, c.kind || deck.name)}</button>
        <div class="face front" inert>
          ${c.kind ? `<span class="kind">${esc(c.kind)}</span>` : ''}
          <p class="q${c.q.length > (c.sec ? 52 : 85) ? ' long' : ''}" aria-live="polite"></p>
          ${c.sec ? `<button type="button" class="timer" data-sec="${c.sec}">Mulai ${clock(c.sec)}</button>` : ''}
        </div>
      </div>
    </div>`).join('');
  $$('.card', stage).forEach((el, i) => {
    $('button.face', el).addEventListener('click', () => choose(i));
    draggable(el);
    setTimeout(() => { if (my === round) el.classList.remove('deal'); }, 60 + i * 110);
  });
}

function choose(i) {
  if (open !== null) return;
  open = i;
  const c = hand[i], el = $$('#stage .card')[i], me = 1 - turn;
  sfx.flip();
  buzz(12);
  $('#stage').dataset.open = '';
  $$('#stage button.face').forEach(b => { b.disabled = true; });
  el.classList.add('open');
  $('.front', el).inert = false;
  $('.q', el).textContent = c.q;
  $('#turn').innerHTML = `${tag(me)} bacakan, ${tag(turn)} ${c.act ? 'lakukan' : 'jawab'}`;
  const t = $('.timer', el);
  if (t) t.addEventListener('click', () => runTimer(t));
  reactions(c, true);
}

/* Yang membacakan memilih reaksi, reaksinya jadi warna */
function reactions(c, canSkip) {
  $('#after').innerHTML = `
    <p class="react-q">Gimana tadi, ${tag(1 - turn)}?</p>
    <div class="reacts">
      <button type="button" data-f="ngakak">${face('ngakak')}Ngakak</button>
      <button type="button" data-f="meleleh">${face('meleleh')}Meleleh</button>
      <button type="button" data-f="kaget">${face('kaget')}Kaget</button>
    </div>
    ${canSkip ? '<button type="button" class="skip">Lewati kartu ini</button>' : ''}`;
  $$('#after [data-f]').forEach(b => b.addEventListener('click', () => finish(b, b.dataset.f, c)));
  $('#after .skip')?.addEventListener('click', () => skip());
}

async function finish(btn, family, c) {
  $$('#after button').forEach(b => { b.disabled = true; });
  stopTimer();
  if (c.pool) markSeen(c);
  const my = round;
  await earn(btn, family, { by: nameOf(turn), deck: deck.name, q: c.q });
  if (my !== round || S.pal.length === 50 && location.hash === '#palet') return;
  turn = 1 - turn;
  startPlay();
}

async function skip(dir = 1) {
  if (open === null) return;
  const my = round, el = $$('#stage .card')[open];
  open = null;
  sfx.skip();
  $$('#after button').forEach(b => { b.disabled = true; });
  el.classList.remove('drag');
  el.classList.add('gone');
  el.style.setProperty('--dx', `${dir * 120}cqw`);
  el.style.setProperty('--r', `${dir * 24}deg`);
  await wait(380);
  if (my === round) deal();
}

/* Kartu yang terbuka bisa dilempar ke samping buat dilewati */
function draggable(el) {
  const f = $('.front', el);
  let x0 = null, dx = 0;
  f.addEventListener('pointerdown', e => {
    if (e.target.closest('.timer') || open === null) return;
    x0 = e.clientX; dx = 0;
    f.setPointerCapture(e.pointerId);
    el.classList.add('drag');
  });
  f.addEventListener('pointermove', e => {
    if (x0 === null) return;
    dx = e.clientX - x0;
    el.style.setProperty('--dx', `${dx}px`);
    el.style.setProperty('--r', `${dx / 16}deg`);
  });
  const end = e => {
    if (x0 === null) return;
    x0 = null;
    el.classList.remove('drag');
    if (e.type === 'pointerup' && Math.abs(dx) > 120) { skip(Math.sign(dx)); return; }
    el.style.removeProperty('--dx');
    el.style.removeProperty('--r');
  };
  f.addEventListener('pointerup', end);
  f.addEventListener('pointercancel', end);
}

/* ---------- Timer ---------- */
let ticking;
const clock = s => (s >= 60 ? (s % 60 ? `${Math.floor(s / 60)} menit ${s % 60} detik` : `${s / 60} menit`) : `${s} detik`);
function stopTimer() { clearInterval(ticking); ticking = null; }
function runTimer(btn) {
  if (ticking) { stopTimer(); btn.textContent = `Mulai ${clock(+btn.dataset.sec)}`; btn.style.setProperty('--p', 1); return; }
  const total = +btn.dataset.sec, end = performance.now() + total * 1000;
  let shown = null;
  const step = () => {
    const left = Math.max(0, end - performance.now()), s = Math.ceil(left / 1000);
    btn.style.setProperty('--p', left / total / 1000);
    if (s !== shown) {
      shown = s;
      btn.textContent = clock(s);
      if (s <= 3 && s > 0) sfx.tick();
    }
    if (!left) {
      stopTimer();
      btn.textContent = 'Waktunya habis!';
      btn.style.setProperty('--p', 1);
      sfx.done();
      buzz([80, 60, 80]);
    }
  };
  ticking = setInterval(step, 100);
  step();
}

/* ---------- Dapat warna baru ---------- */
async function earn(btn, family, memo) {
  if (S.pal.length >= COLORS.length) return;
  const free = COLORS.map((c, i) => [c, i]).filter(([, i]) => !S.pal.some(p => p.i === i));
  const fam = free.filter(([c]) => c[2] === family);
  const from = fam.length ? fam : free;
  const [c, i] = from[rand(from.length)];
  S.pal.push({ i, ...memo });
  save();
  paintPlayers();
  await flood(btn, c, S.pal.length);
  if (S.pal.length === COLORS.length) {
    location.hash = '#palet';
    setTimeout(() => {
      for (let k = 1; k < 6; k++) burst(innerWidth * k / 6, innerHeight * .4, COLORS.map(x => x[1]).slice(k * 7), 18);
      sfx.sah();
    }, 200);
  }
}
function flood(btn, [name, hex], n) {
  const el = $('#flood'), r = btn.getBoundingClientRect();
  el.className = 'flood';
  el.style.cssText = `--fx:${r.left + r.width / 2}px;--fy:${r.top + r.height / 2}px;--c:${hex};--t:${inkOn(hex)}`;
  $('b', el).innerHTML = name.split(' ').map(w => `<span>${esc(w)}</span>`).join(' ');
  $('small', el).textContent = `Warna ke-${n} kalian`;
  el.hidden = false;
  void el.offsetWidth;
  el.classList.add('on');
  sfx.paint();
  buzz(25);
  return new Promise(done => {
    let over = false;
    const close = () => {
      if (over) return;
      over = true;
      el.removeEventListener('click', close);
      done();
      el.classList.add('off');
      setTimeout(() => { el.hidden = true; }, calm ? 0 : 350);
    };
    setTimeout(() => el.addEventListener('click', close), 250);
    setTimeout(close, 2000);
  });
}

/* ---------- Dadu Mesra ---------- */
const SIDES = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)'];
const SHOW = [[0, 0], [0, -90], [0, -180], [0, 90], [-90, 0], [90, 0]];
function diceRound() {
  round++;
  stopTimer();
  const { do: acts, at, sec } = deck.dice;
  const sets = [acts.map(a => a[0]), at, sec.map(s => (s ? `${s} detik` : 'Sampai ketawa'))];
  const cols = ['#ffd84d', '#ff9ad0', '#9be2ff'];
  $('#turn').innerHTML = `${tag(turn)} lempar dadunya`;
  const stage = $('#stage');
  delete stage.dataset.open;
  delete stage.dataset.n;
  stage.innerHTML = `<div class="dice"><div class="dice-row">${sets.map((s, k) =>
    `<div class="die"><div class="cube" style="transform:rotateX(-18deg) rotateY(${22 + k * 9}deg)">${s.map((t, i) =>
      `<span style="--dc:${cols[k]};transform:${SIDES[i]} translateZ(calc(var(--d) / 2))">${esc(t)}</span>`).join('')}</div></div>`).join('')}</div>
    <p class="dice-say" aria-live="polite"></p></div>`;
  $('#after').innerHTML = '<button type="button" class="btn" id="roll">Lempar</button>';
  $('#roll').addEventListener('click', roll);
}
async function roll() {
  const my = round;
  $('#roll').disabled = true;
  const r = [rand(6), rand(6), rand(6)];
  $$('#stage .cube').forEach((c, k) => {
    const [x, y] = SHOW[r[k]];
    c.style.transform = `rotateX(${x + 360 * (2 + k)}deg) rotateY(${y + 360 * (3 - k)}deg)`;
  });
  for (let k = 0; k < 9; k++) setTimeout(sfx.tick, k * k * 16);
  buzz([20, 40, 20, 60, 20]);
  await wait(calm ? 100 : 1550);
  if (my !== round) return;
  const { do: acts, at, sec } = deck.dice, s = sec[r[2]];
  const what = `${nameOf(turn)} ${acts[r[0]][1]} ${at[r[1]].toLowerCase()} ${nameOf(1 - turn)} ${s ? `selama ${s} detik` : 'sampai ada yang ketawa'}.`;
  $('.dice-say').textContent = what;
  if (s) {
    const t = document.createElement('button');
    t.type = 'button';
    t.className = 'timer';
    t.dataset.sec = s;
    t.textContent = `Mulai ${s} detik`;
    t.addEventListener('click', () => runTimer(t));
    $('.dice').append(t);
  }
  $('#turn').innerHTML = `${tag(turn)} dapat ini`;
  sfx.done();
  reactions({ q: what }, false);
  $('#after').insertAdjacentHTML('beforeend', '<button type="button" class="skip">Lempar ulang</button>');
  $('#after .skip').addEventListener('click', diceRound);
}

/* ---------- Kompak Nggak? ---------- */
let answers = [null, null], streak = 0, duelCard = null;
function duelRound() {
  const my = ++round;
  paintPlayers();
  $('#v-duel').classList.toggle('flipped', S.flip);
  const all = [
    ...deck.who.map(q => ({ q, who: true })),
    ...deck.pick.map(([q, a, b]) => ({ q, o: [a, b] }))
  ];
  const got = pick(deck.id, all.map((_, i) => String(i)));
  lastShown = [got.key];
  duelCard = { ...all[got.i], pool: got.pool, i: got.i };
  const opts = duelCard.o || [nameOf(0), nameOf(1)];
  answers = [null, null];
  const say = $('#duel-say');
  say.className = '';
  say.textContent = 'Jawab bareng, jangan ngintip';
  $('#duel-next').hidden = true;
  $('#flip').hidden = false;
  [0, 1].forEach(p => {
    const h = $(`#half${p}`);
    h.className = `half h${p}`;
    h.innerHTML = `<p class="me">${esc(nameOf(p))}</p><p class="ask">${esc(duelCard.q)}</p>
      <div class="opts">${opts.map(o => `<button type="button">${esc(o)}</button>`).join('')}</div>`;
    $$('button', h).forEach((b, i) => b.addEventListener('click', () => {
      if (answers[p] !== null || my !== round) return;
      answers[p] = i;
      sfx.pop();
      buzz(12);
      h.classList.add('locked');
      $('.me', h).textContent = answers[1 - p] === null ? `Terkunci. Nunggu ${nameOf(1 - p)}` : nameOf(p);
      if (answers[1 - p] !== null) reveal();
    }));
  });
}
function reveal() {
  const same = answers[0] === answers[1], say = $('#duel-say');
  streak = same ? streak + 1 : 0;
  [0, 1].forEach(p => {
    const h = $(`#half${p}`);
    h.classList.remove('locked');
    h.classList.add('shown');
    $('.me', h).textContent = nameOf(p);
    $$('.opts button', h).forEach((b, i) => { b.disabled = true; b.classList.toggle('mine', i === answers[p]); });
  });
  if (same) {
    say.className = 'big';
    say.textContent = streak > 1 ? `Kompak ${streak} kali!` : 'Kompak!';
    sfx.done();
    const r = say.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top, [tintOf(0), tintOf(1), '#ffffff', '#ffe66b'], 26);
  } else {
    say.textContent = duelCard.who ? 'Beda! Coba buktikan.' : 'Beda! Rayu dia pindah kubu.';
    sfx.no();
  }
  $('#flip').hidden = true;
  $('#duel-next').hidden = false;
}
$('#flip').addEventListener('click', () => {
  S.flip = !S.flip;
  save();
  $('#v-duel').classList.toggle('flipped', S.flip);
});
$('#duel-next').addEventListener('click', async e => {
  const btn = e.currentTarget, my = round, same = answers[0] === answers[1];
  if (btn.disabled) return;
  btn.disabled = true;
  markSeen(duelCard);
  const opts = duelCard.o || [nameOf(0), nameOf(1)];
  await earn(btn, same ? 'meleleh' : 'kaget', {
    by: `${nameOf(0)} dan ${nameOf(1)}`, deck: deck.name,
    q: `${duelCard.q} ${nameOf(0)}: ${opts[answers[0]]}. ${nameOf(1)}: ${opts[answers[1]]}.`
  });
  btn.disabled = false;
  if (my === round) duelRound();
});

/* ---------- Gerbang nikah ---------- */
function openGate() {
  paintPlayers();
  $('#rings').classList.remove('wed');
  $('#sah').textContent = '';
  $$('.ring').forEach((b, p) => {
    b.setAttribute('aria-pressed', 'false');
    b.style.setProperty('--c', tintOf(p));
    $('span', b).textContent = nameOf(p);
  });
}
$$('.ring').forEach(b => b.addEventListener('click', async () => {
  if ($('#rings').classList.contains('wed')) return;
  const on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', on);
  sfx.pop();
  if (!$$('.ring').every(x => x.getAttribute('aria-pressed') === 'true')) return;
  const my = round;
  await wait(350);
  if (my !== round) return;
  $('#rings').classList.add('wed');
  $('#sah').textContent = 'Sah!';
  setTimeout(() => {
    if (my !== round) return;
    sfx.sah();
    buzz([60, 40, 120]);
    const r = $('#rings').getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, ['#ffd53d', '#ffffff', tintOf(0), tintOf(1)], 40);
  }, 450);
  await wait(2100);
  if (my !== round) return;
  married = true;
  try { sessionStorage.setItem('sah', '1'); } catch { /* cuma berlaku sekarang */ }
  route();
}));

/* ---------- Palet ---------- */
let sureReset = false;
function palette() {
  const n = S.pal.length;
  sureReset = false;
  $('#reset').textContent = 'Mulai palet baru';
  $('#pal-h').textContent = n === 0 ? 'Palet kalian masih kosong' : n < 50 ? `${n} dari 50 warna` : 'Lengkap. Ini warna kalian.';
  $('#pal-p').textContent = n === 0 ? 'Mainkan satu kartu, warna pertama langsung muncul di sini.' : 'Sentuh satu warna buat ingat lagi kartunya.';
  $('.pal-actions').hidden = n === 0;
  $('#swatches').innerHTML = Array.from({ length: 50 }, (_, k) => {
    const p = S.pal[k];
    return p ? `<li><button type="button" data-k="${k}" style="--c:${COLORS[p.i][1]}"><i></i>${esc(COLORS[p.i][0])}</button></li>`
      : '<li aria-hidden="true"><span class="none"><i></i></span></li>';
  }).join('');
}
$('#swatches').addEventListener('click', e => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  const p = S.pal[b.dataset.k], [name, hex] = COLORS[p.i], d = $('#memo');
  d.style.setProperty('--c', hex);
  d.style.setProperty('--t', inkOn(hex));
  $('h2', d).textContent = name;
  $('.memo-c', d).textContent = `${p.by}, dek ${p.deck}`;
  $('.memo-q', d).textContent = p.q;
  sfx.pop();
  d.showModal();
});
$('#memo').addEventListener('click', e => { if (e.target.closest('button') || e.target === e.currentTarget) e.currentTarget.close(); });
$('#reset').addEventListener('click', () => {
  if (!sureReset) {
    sureReset = true;
    $('#reset').textContent = 'Yakin? Semua warna hilang';
    return;
  }
  S.pal = [];
  S.seen = {};
  save();
  paintPlayers();
  palette();
  sfx.skip();
});

const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function poster() {
  const W = 1080, H = 1350, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = W; c.height = H;
  const [cloud] = await Promise.all([loadImg('assets/cloud.webp'), document.fonts.load('100px Bukhari'), document.fonts.load('800 40px Shantell')]);
  g.fillStyle = '#95fcff';
  g.fillRect(0, 0, W, H);
  g.drawImage(cloud, -180, 20, 640, 340);
  g.drawImage(cloud, 640, 170, 640, 340);
  g.drawImage(cloud, -120, 1060, 640, 340);
  g.drawImage(cloud, 620, 1000, 700, 372);
  g.textAlign = 'center';
  g.save();
  g.translate(W / 2, 185);
  g.rotate(-.09);
  g.font = '150px Bukhari';
  for (const [dx, col] of [[6, '#fd6155'], [0, '#ffffff']]) {
    g.fillStyle = col;
    g.fillText('50 Colors', dx, dx);
    g.fillText('of Us!', dx, 135 + dx);
  }
  g.restore();
  for (let k = 0; k < 50; k++) {
    const x = 126 + (k % 10) * 92, y = 520 + Math.floor(k / 10) * 116;
    g.beginPath();
    g.ellipse(x, y, 41 + (k * 7) % 5, 47 - (k * 5) % 6, k, 0, Math.PI * 2);
    if (S.pal[k]) { g.fillStyle = COLORS[S.pal[k].i][1]; g.fill(); } else { g.fillStyle = '#ffffff66'; g.fill(); }
  }
  g.fillStyle = '#2a1454';
  let size = 66;
  const who = `${nameOf(0)} & ${nameOf(1)}`;
  do { g.font = `800 ${size -= 2}px Shantell`; } while (g.measureText(who).width > 900);
  g.fillText(who, W / 2, 1160);
  g.font = '600 34px Shantell';
  g.fillText(`${S.pal.length} dari 50 warna`, W / 2, 1216);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
$('#save-img').addEventListener('click', async () => {
  try {
    const blob = await poster(), file = new File([blob], '50-colors-of-us.png', { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast('Gambarnya sudah disimpan.');
  } catch (err) {
    if (err.name !== 'AbortError') toast('Gambarnya gagal dibuat. Coba lagi, ya.');
  }
});

/* ---------- Tulis kartu ---------- */
function write() {
  const n = S.own.length;
  $('#own-count').textContent = n ? `${n} kartu di dalam dek` : '';
  $('#own-play').hidden = !n;
  $('#own-list').innerHTML = S.own.map((_, i) =>
    `<li><span>Kartu rahasia ${i + 1}</span><span><button type="button" data-peek="${i}">Intip</button><button type="button" data-del="${i}">Buang</button></span></li>`).join('');
}
$('#own-form').addEventListener('submit', e => {
  e.preventDefault();
  const t = $('#own-text'), v = t.value.trim();
  if (!v) return;
  S.own.push(v);
  save();
  t.value = '';
  sfx.flip();
  write();
  toast('Kartunya sudah diselipkan.');
});
$('#own-list').addEventListener('click', e => {
  const { peek, del } = e.target.dataset;
  if (peek !== undefined) {
    e.target.closest('li').firstElementChild.textContent = S.own[peek];
    e.target.remove();
  }
  if (del !== undefined) {
    S.own.splice(del, 1);
    S.seen.kalian = [];
    save();
    sfx.skip();
    write();
  }
});

paintMute();
paintPlayers();
addEventListener('hashchange', route);
route();
