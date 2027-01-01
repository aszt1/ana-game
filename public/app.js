'use strict';
const APP_VERSION = 17; // bump with every publish; shown as النسخة 17 and
// compared with /api/version so home-screen installs update themselves.
const { players, categories, pools, poolPlayers } = window.ANA_PLAYERS;
const ITEMS = window.ANA_ITEMS;
const L = window.ANA_LOGIC;
const app = document.getElementById('app');
const POS_AR = { GK: 'حارس', DEF: 'مدافع', MID: 'وسط', FWD: 'مهاجم' };
const ROUND_POS_AR = { GK: 'حارس', DEF: 'دفاع', MID: 'وسط', FWD: 'هجوم' };
// Category keys collide across modes (football 'saudi' = الدوري السعودي,
// cities 'saudi' = معالم السعودية), so resolve by the item's own kind.
function catFor(p) {
  if (p && p.kind === 'cities') return ITEMS.CITY_CATS[p.cat] || ITEMS.CITY_CATS.world;
  if (p && p.kind === 'sea') return ITEMS.SEA_CATS[p.cat] || ITEMS.SEA_CATS.creatures;
  return categories[p && p.cat] || categories.europe;
}
const MODES = ITEMS.MODES;

let mode = null;            // computer | same | online
let category = 'football';  // football | cities | sea
// Last team/city/ship name stays written: kept only in this browser
// (localStorage, one per category and seat), prefilled next setup, editable.
const nameKey = (cat, seat) => `ana-name-${cat}-${seat}`;
function savedName(cat, seat) {
  try { return localStorage.getItem(nameKey(cat, seat)) || ''; } catch { return ''; }
}
function persistName(cat, seat, value) {
  try {
    if ((value || '').trim()) localStorage.setItem(nameKey(cat, seat), value.trim());
  } catch { /* storage unavailable: name just won't persist */ }
}
// One shared formation, picked by hand in setup and played by both teams
// (friend room: the host picks, the guest sees it and plays on it).
// Random formation is reserved for the future online tournament /
// play-vs-stranger mode only.
let setup = { pool: 'random', budget: 25, formation: '1-2-1', names: [savedName('football', 0), savedName('football', 1)] };
let game = null;
let online = null;
let joinCodePrefill = new URLSearchParams(location.search).get('room') || '';
let joinScreen = false;
let joinForm = { code: '', name: '' };
let joinPreview = null;     // { category, pool, budget, formation } from server preview
let errorMsg = '';
let scanOpen = false;       // in-page barcode scanner visible
let scanMsg = '';           // scanner status line
let scanner = null;         // { stream, timer, starting, lastBad, lastBadAt }

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const modeMeta = c => MODES[c] || MODES.football;
function itemsFor(cat, pool) {
  return cat === 'football' ? poolPlayers(pool) : ITEMS.modeItems(cat, pool);
}

const ANA_LOGO = `
<svg viewBox="0 0 340 196" role="img" aria-label="ANA" direction="ltr">
  <defs>
    <linearGradient id="anaN" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#a3c14a"/><stop offset="1" stop-color="#2fbf71"/>
    </linearGradient>
    <linearGradient id="anaLine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f5c542"/><stop offset="1" stop-color="#2fbf71"/>
    </linearGradient>
  </defs>
  <circle cx="170" cy="98" r="92" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="2"/>
  <polygon points="170,16 176.5,34.5 196,35 180.5,47 186,66 170,54.5 154,66 159.5,47 144,35 163.5,34.5" fill="#f5c542"/>
  <text x="170" y="140" text-anchor="middle" font-family="'IBM Plex Sans Arabic',system-ui,sans-serif" font-size="96" font-weight="700" letter-spacing="4"><tspan fill="currentColor">A</tspan><tspan fill="url(#anaN)">N</tspan><tspan fill="currentColor">A</tspan></text>
  <path d="M42 158 Q170 178 298 156" fill="none" stroke="url(#anaLine)" stroke-width="7" stroke-linecap="round"/>
  <circle cx="316" cy="154" r="10" fill="none" stroke="#f5c542" stroke-width="4"/>
  <circle cx="316" cy="154" r="3.2" fill="#f5c542"/>
</svg>`;

const ICONS = {
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9Z"/></svg>',
  gavel: '<svg viewBox="0 0 24 24"><path d="m13.5 4.5 6 6M11 7l6 6M8.5 9.5l6 6M12.8 13.2 5 21M3 21h7"/></svg>',
  shirt: '<svg viewBox="0 0 24 24"><path d="M8.5 4 3.5 7.5 6 11l2-1v10h8V10l2 1 2.5-3.5L15.5 4a3.5 3.5 0 0 1-7 0Z"/></svg>',
  users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4"/><path d="M3.5 19.5c.7-3 2.8-4.5 5.5-4.5s4.8 1.5 5.5 4.5M16 5.2a3.4 3.4 0 0 1 0 5.9M17.8 15.3c1.6.7 2.5 2.1 2.9 4.2"/></svg>',
  barcode: '<svg viewBox="0 0 24 24"><path d="M4 7V5.5A1.5 1.5 0 0 1 5.5 4H7M17 4h1.5A1.5 1.5 0 0 1 20 5.5V7M20 17v1.5a1.5 1.5 0 0 1-1.5 1.5H17M7 20H5.5A1.5 1.5 0 0 1 4 18.5V17M7.5 8v8M11 8v8M14 8v8M16.8 8v8"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M10.8 18.8h2.4"/></svg>',
  cpu: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 6V3M15 6V3M9 21v-3M15 21v-3M6 9H3M6 15H3M21 9h-3M21 15h-3"/></svg>',
  ball: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m12 7 3 2.2-1.2 3.6h-3.6L9 9.2 12 7ZM12 3v4M20.5 9.5 15 9.2M17.5 19l-3.7-6.2M6.5 19l3.7-6.2M3.5 9.5 9 9.2"/></svg>',
  city: '<svg viewBox="0 0 24 24"><path d="M4 21V9h6v12M10 21V4h7v17M17 21v-8h3v8M2.5 21h19M7 12h.01M7 15.5h.01M13.5 8h.01M13.5 11.5h.01M13.5 15h.01"/></svg>',
  wave: '<svg viewBox="0 0 24 24"><path d="M2.5 9c2.4-2.4 4.8-2.4 7.2 0s4.8 2.4 7.1 0 3.4-2 4.7-1.2M2.5 14.5c2.4-2.4 4.8-2.4 7.2 0s4.8 2.4 7.1 0 3.4-2 4.7-1.2M2.5 20c2.4-2.4 4.8-2.4 7.2 0s4.8 2.4 7.1 0 3.4-2 4.7-1.2"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.2" r="1.6" fill="currentColor" stroke="none"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24"><path d="M3 6h4l10 12h4M3 18h4l2.5-3M14.5 9 17 6h4M18 3.5 21 6l-3 2.5M18 15.5 21 18l-3 2.5"/></svg>',
  trophy: '<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 5H4.5a2.5 2.5 0 0 0 2.6 4.4M17 5h2.5a2.5 2.5 0 0 1-2.6 4.4M12 14v3M8.5 20.5h7M10 17h4l.7 3.5H9.3L10 17Z"/></svg>',
};

function itemCard(p, extra) {
  if (!p) return '<div class="card" style="background:#374151"><div class="card-body">—</div></div>';
  const cat = catFor(p);
  const initials = p.en.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const photo = p.photo
    ? `<span class="initials" aria-hidden="true">${esc(initials)}</span><img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="eager" fetchpriority="high" onerror="this.remove()">`
    : `<span class="initials" aria-hidden="true">${esc(initials)}</span>`;
  const sub = p.pos ? (POS_AR[p.pos] || p.pos) : (p.sub || '');
  return `<div class="card" style="background:linear-gradient(165deg,${cat.color},${cat.color2})">
    <div class="card-photo">
      <div class="rating"><div class="num">${p.rating}</div>${sub ? `<span class="pos">${esc(sub)}</span>` : ''}</div>
      <div class="cat">${esc(cat.label)}</div>
      ${photo}
    </div>
    <div class="card-body">
      <div class="pname">${esc(p.name)}</div>
      <div class="pen">${esc(p.en)}</div>
      ${extra || ''}
    </div>
  </div>`;
}

function poolBanner(g) {
  if (g.category === 'football') {
    const p = pools.find(x => x.id === g.pool);
    if (!p) return '';
    return `<div class="pool-banner">${p.logo ? `<span class="pool-logo"><img src="${esc(p.logo)}" alt="${esc(p.label)}" onerror="this.parentNode.remove()"></span>` : ''}<span>${esc(p.label)}</span></div>`;
  }
  const meta = modeMeta(g.category);
  const pool = (ITEMS.MODE_POOLS[g.category] || []).find(x => x.id === g.pool);
  return `<div class="pool-banner"><span class="banner-icon">${g.category === 'cities' ? ICONS.city : ICONS.wave}</span><span>${esc(meta.label)}${pool ? ' · ' + esc(pool.label) : ''}</span></div>`;
}

function moneyBar(g) {
  const meta = modeMeta(g.category);
  const coin = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#f5c542" stroke="#d9a400" stroke-width="1.6"/><text x="12" y="16" text-anchor="middle" font-size="10" font-weight="700" fill="#7a5b00">ر</text></svg>';
  return `<div class="moneybar">${g.teams.map((t, i) => {
    const isTurn = g.phase === 'auction' && g.turn === i;
    const isMe = mode === 'online' ? g.you === i : mode === 'computer' ? i === 0 : true;
    const pct = Math.max(0, Math.min(100, Math.round(t.money / (g.budget || 25) * 100)));
    return `
    <div class="money ${isTurn ? 'turn' : ''}">
      <div class="money-head"><span class="tname">${esc(t.name)}</span>${isTurn ? `<span class="turn-badge">${isMe ? 'دورك' : 'يسوم'}</span>` : ''}</div>
      <div class="money-main">${coin}<span class="big">${t.money}</span><span class="money-label">باقي<br>ريال</span></div>
      <div class="money-progress"><span style="width:${pct}%"></span></div>
      <div class="money-foot"><span>صرف <b>${t.spent}</b></span><span>${meta.countLabel} <b>${t.squad.length}/5</b></span></div>
    </div>`; }).join('')}</div>`;
}

function miniCard(p, extraStyle) {
  const cat = catFor(p);
  const initials = p.en.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return `<div class="slot" style="background:linear-gradient(165deg,${cat.color},${cat.color2})${extraStyle ? ';' + extraStyle : ''}">
    ${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" onerror="this.outerHTML='<span class=slot-initials>${esc(initials)}</span>'">` : `<span class="slot-initials">${esc(initials)}</span>`}
    <b>${esc(p.name)}</b><span class="slot-cat">${esc(cat.label)}</span><span class="slot-rating">${p.rating}</span>
  </div>`;
}

function pitch(t) {
  const positions = L.formationPositions(t.formation);
  const lines = ['FWD', 'MID', 'DEF', 'GK']
    .map(pos => [pos, positions.filter(x => x === pos).length])
    .filter(([, count]) => count > 0);
  const used = new Set();
  const rows = lines.map(([pos, count]) => {
    const slots = [];
    for (let i = 0; i < count; i++) {
      let p = t.squad.find(x => x.pos === pos && !used.has(x.id))
           || t.squad.find(x => !used.has(x.id));
      if (p) used.add(p.id);
      slots.push(p ? `<div class="pitch-card">${itemCard(p)}</div>` : '<div class="slot empty">—</div>');
    }
    return `<div class="row">${slots.join('')}</div>`;
  }).join('');
  return `<div class="pitch">${rows}</div>`;
}

// Empty-city / sea backdrops drawn in code (inline SVG, no image files):
// the landmark cards stand on the ground as the towers of your city.
const CITY_BG = `<svg class="scene-bg" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="citySky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b1a4d"/><stop offset=".42" stop-color="#8a3b5c"/>
      <stop offset=".72" stop-color="#e8804a"/><stop offset="1" stop-color="#f7c873"/>
    </linearGradient>
    <linearGradient id="cityGround" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6b4423"/><stop offset="1" stop-color="#33200f"/>
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#citySky)"/>
  <circle cx="322" cy="118" r="34" fill="#ffd98a" opacity=".9"/>
  <circle cx="322" cy="118" r="52" fill="#ffd98a" opacity=".18"/>
  <g fill="#fff" opacity=".75"><circle cx="42" cy="34" r="1.8"/><circle cx="96" cy="58" r="1.4"/><circle cx="168" cy="28" r="1.7"/><circle cx="238" cy="48" r="1.3"/><circle cx="356" cy="30" r="1.6"/><circle cx="64" cy="92" r="1.2"/><circle cx="286" cy="76" r="1.2"/></g>
  <g fill="#3a2145" opacity=".55">
    <rect x="-6" y="150" width="34" height="92"/><rect x="34" y="122" width="26" height="120"/>
    <rect x="66" y="166" width="40" height="76"/><rect x="292" y="158" width="36" height="84"/>
    <rect x="334" y="128" width="28" height="114"/><rect x="368" y="168" width="38" height="74"/>
  </g>
  <g fill="#ffd98a" opacity=".5">
    <rect x="42" y="136" width="4" height="5"/><rect x="52" y="152" width="4" height="5"/><rect x="42" y="170" width="4" height="5"/>
    <rect x="342" y="144" width="4" height="5"/><rect x="352" y="162" width="4" height="5"/><rect x="342" y="182" width="4" height="5"/>
  </g>
  <rect y="240" width="400" height="60" fill="url(#cityGround)"/>
  <polygon points="118,300 282,300 232,240 168,240" fill="#241708" opacity=".85"/>
  <g stroke="#f7c873" stroke-width="3" stroke-dasharray="10 12" opacity=".8"><line x1="200" y1="244" x2="200" y2="300"/></g>
  <line x1="0" y1="240" x2="400" y2="240" stroke="#ffd98a" stroke-width="2" opacity=".65"/>
</svg>`;

const SEA_BG = `<svg class="scene-bg" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="seaSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#e0f2fe"/>
    </linearGradient>
    <linearGradient id="seaWater" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0ea5e9"/><stop offset=".55" stop-color="#0369a1"/><stop offset="1" stop-color="#082f49"/>
    </linearGradient>
  </defs>
  <rect width="400" height="118" fill="url(#seaSky)"/>
  <circle cx="66" cy="46" r="24" fill="#fef08a"/>
  <circle cx="66" cy="46" r="38" fill="#fef08a" opacity=".25"/>
  <g fill="#fff" opacity=".9">
    <ellipse cx="252" cy="42" rx="42" ry="13"/><ellipse cx="282" cy="34" rx="30" ry="12"/>
    <ellipse cx="356" cy="74" rx="34" ry="10"/><ellipse cx="128" cy="82" rx="30" ry="9"/>
  </g>
  <path d="M0 118 Q50 104 100 118 T200 118 T300 118 T400 118 V300 H0 Z" fill="url(#seaWater)"/>
  <g fill="none" stroke="#bae6fd" stroke-width="3" stroke-linecap="round" opacity=".55">
    <path d="M18 152 q16-10 32 0 t32 0"/><path d="M238 146 q16-10 32 0 t32 0"/>
    <path d="M96 206 q16-10 32 0 t32 0"/><path d="M292 222 q16-10 32 0 t32 0"/>
    <path d="M30 258 q16-10 32 0 t32 0"/>
  </g>
  <g fill="#e0f2fe" opacity=".5">
    <circle cx="58" cy="188" r="4"/><circle cx="72" cy="168" r="3"/><circle cx="330" cy="186" r="4"/>
    <circle cx="346" cy="164" r="2.6"/><circle cx="196" cy="238" r="3.4"/><circle cx="212" cy="218" r="2.4"/>
  </g>
  <path d="M0 300 V284 Q90 268 190 282 T400 280 V300 Z" fill="#0b3b57" opacity=".8"/>
</svg>`;

function scene(g, t) {
  if (g.category === 'football') return pitch(t);
  const isCity = g.category === 'cities';
  const cls = isCity ? 'scene city-scene' : 'scene sea-scene';
  // Skyline order: strongest tower in the middle, heights step down to the sides.
  const sorted = t.squad.slice().sort((a, b) => b.rating - a.rating);
  const order = [3, 1, 0, 2, 4].filter(i => i < sorted.length);
  const placed = order.map(i => sorted[i]);
  const seaLift = [14, 2, 20, 6, 16];
  const cards = placed.map((p, i) => {
    if (isCity) {
      const h = Math.round(Math.max(148, Math.min(208, 148 + (p.rating - 70) * 2)));
      return miniCard(p, `min-height:${h}px`);
    }
    return miniCard(p, `transform:translateY(${seaLift[i] || 0}px)`);
  }).join('');
  return `<div class="${cls}">${isCity ? CITY_BG : SEA_BG}<div class="scene-row">${cards}</div></div>`;
}

function squadsHtml(g) {
  const meta = modeMeta(g.category);
  return g.teams.map(t => `<div class="squad"><h3>${esc(t.name)}</h3>
    ${t.squad.length ? t.squad.map(p => `<span class="chip">${esc(p.name)} ${p.rating}</span>`).join('') : `<span class="muted">لسه ما عنده ${meta.countLabel}</span>`}
  </div>`).join('');
}

// ---------- Theme ----------
function applyTheme(cat, poolId) {
  if (cat && cat !== 'football') {
    document.body.dataset.mode = cat;
    delete document.body.dataset.pool;
  } else if (poolId) {
    document.body.dataset.pool = poolId;
    delete document.body.dataset.mode;
  } else {
    delete document.body.dataset.pool;
    delete document.body.dataset.mode;
  }
}

// ---------- Home ----------
function renderHome() {
  stopBarcodeScanner();
  applyTheme(null, null);
  stopPoll();
  game = null; online = null; errorMsg = ''; joinScreen = false; joinPreview = null;
  app.innerHTML = `
  <div class="home">
    <div class="logo">${ANA_LOGO}</div>
    <p class="home-title">مزاد النجوم</p>
    <p class="home-sub">سوم على النجم وكوّن فريقك أو مدينتك من خمسة، واللي يخسر المزاد ياخذ واحد عشوائي مجانًا</p>
    <div class="steps">
      <div class="step"><span class="step-num">1</span><span class="step-icon">${ICONS.globe}</span><span>اختر الطور</span></div>
      <div class="step"><span class="step-num">2</span><span class="step-icon">${ICONS.gavel}</span><span>سوم على النجم</span></div>
      <div class="step"><span class="step-num">3</span><span class="step-icon">${ICONS.shirt}</span><span>كوّن فريقك ومدينتك</span></div>
    </div>
    <button class="create-btn" onclick="renderFriend()">
      <span class="btn-icon">${ICONS.users}</span>
      <span class="btn-text">العب مع صديقك<small>كل واحد من جهازه: أنشئ غرفة أو ادخل بالباركود أو الكود</small></span>
    </button>
    <button class="menu-card locked-btn" onclick="lockedMode()" aria-label="العب ضد العالم، قريبًا">
      <span class="btn-icon lock-icon">${ICONS.lock}</span>
      <span class="btn-text">العب ضد العالم<small>أونلاين ضد لاعبين ما تعرفهم</small></span>
      <span class="soon-badge">قريبًا</span>
    </button>
    <div class="mode-row">
      <button class="mode-card" onclick="chooseMode('same')">
        <span class="btn-icon">${ICONS.phone}</span>
        <span class="btn-text">نفس الجهاز<small>لاعبين يتناوبون على جهاز واحد</small></span>
      </button>
      <button class="mode-card" onclick="chooseMode('computer')">
        <span class="btn-icon">${ICONS.cpu}</span>
        <span class="btn-text">ضد الكمبيوتر<small>العب لحالك ضد الخصم الآلي</small></span>
      </button>
    </div>
    <details class="how">
      <summary><span class="how-icon">${ICONS.trophy}</span> كيف تفوز؟</summary>
      <p>قوتك هي <b>متوسط طاقة الخمسة</b> اللي جمعتهم، و<b>الأقوى يفوز دائمًا</b> بدون حظ. اللي يكسب السوم يدفع من فلوسه، والثاني ياخذ واحد عشوائي مجانًا. في الكورة <b>تختارون تشكيلة وحدة وتلعبون عليها الفريقين</b>، وكل جولة لمركزها من الهجوم إلى الحارس: المعروض والعشوائي من نفس المركز. بعد 5 جولات مزاد تلعبون النتيجة.</p>
    </details>
  </div>`;
}
window.lockedMode = () => alert('قريبًا… طور الأونلاين ضد لاعبين من كل مكان');
window.chooseMode = m => { stopBarcodeScanner(); mode = m; joinScreen = false; renderCategory(); };
window.chooseJoin = () => {
  mode = 'online'; joinScreen = true; joinPreview = null;
  joinForm.code = joinCodePrefill.toUpperCase();
  renderSetup();
  if (joinForm.code.length === 8) fetchJoinPreview();
};
window.renderFriend = () => {
  stopBarcodeScanner();
  mode = 'online'; joinScreen = false; errorMsg = '';
  app.innerHTML = `
  <div class="home">
    <p class="home-title" style="margin-top:26px">العب مع صديقك</p>
    <p class="home-sub">أنشئ غرفة وخلّ صاحبك يدخلها، أو ادخل غرفة صاحبك بالكود أو الباركود</p>
    <button class="create-btn" onclick="chooseMode('online')">
      <span class="btn-icon">${ICONS.users}</span>
      <span class="btn-text">إنشاء غرفة<small>تختار الطور والإعداد، ويطلع لك باركود وكود لصاحبك</small></span>
    </button>
    <button class="menu-card" onclick="chooseJoin()">
      <span class="btn-icon">${ICONS.barcode}</span>
      <span class="btn-text">الدخول بكود أو باركود<small>عندك كود من صاحبك؟ ادخل لعبته من هنا</small></span>
    </button>
    <p class="muted" style="margin-top:16px">عندك باركود صاحبك؟ امسحه بكاميرا جوالك وبيدخّلك غرفته على طول.</p>
    <button class="ghost" onclick="renderHome()" style="width:100%">رجوع</button>
  </div>`;
};

// ---------- Category ----------
function renderCategory() {
  stopBarcodeScanner();
  applyTheme(null, null);
  errorMsg = '';
  const cards = [
    { id: 'football', icon: ICONS.ball, title: 'كورة', sub: 'دوريات ونجوم وتشكيلة من خمسة لاعبين', cls: 'cat-football' },
    { id: 'cities', icon: ICONS.city, title: 'مدن ومعالم', sub: 'ابنِ مدينتك من أشهر المعالم والأبراج', cls: 'cat-cities' },
    { id: 'sea', icon: ICONS.wave, title: 'بحر', sub: 'مخلوقات وسفن وجزر لطاقمك', cls: 'cat-sea' },
  ];
  app.innerHTML = `
    <h1>اختر طور اللعب</h1>
    <p class="muted">نفس المزاد، بس اختر وش تسوم عليه</p>
    <div class="category-list">${cards.map(c => `
      <button class="category-card ${c.cls}" onclick="setCategory('${c.id}')">
        <span class="btn-icon">${c.icon}</span>
        <span class="btn-text">${c.title}<small>${c.sub}</small></span>
      </button>`).join('')}
    </div>
    <button class="ghost" onclick="renderHome()">رجوع</button>`;
}
window.setCategory = c => {
  category = c;
  setup.pool = 'random';
  setup.names = [savedName(c, 0), savedName(c, 1)];
  renderSetup();
};
window.nameTyped = (seat, value) => { setup.names[seat] = value; persistName(category, seat, value); };
window.joinNameTyped = value => { joinForm.name = value; if (category) persistName(category, 0, value); };

// ---------- Setup ----------
function formationPitch(f) {
  const parts = f.split('-').map(Number);
  const rows = [1, ...parts];
  const W = 90, H = 64, dots = [];
  rows.forEach((count, r) => {
    const y = H - 9 - r * ((H - 18) / Math.max(1, rows.length - 1));
    for (let i = 0; i < count; i++) {
      const x = W * (i + 1) / (count + 1);
      dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6" fill="${r === 0 ? '#f5c542' : '#ffffff'}" stroke="#0b3d22" stroke-width="1.2"/>`);
    }
  });
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect x="1" y="1" width="${W-2}" height="${H-2}" rx="6" fill="#159a4c"/><line x1="1" y1="${H/2}" x2="${W-1}" y2="${H/2}" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/><circle cx="${W/2}" cy="${H/2}" r="9" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/><rect x="${W/2-16}" y="1" width="32" height="9" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/><rect x="${W/2-16}" y="${H-10}" width="32" height="9" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>${dots.join('')}</svg>`;
}
function formationBanner(f) {
  return `<div class="formation-banner">${formationPitch(f)}<span>تشكيلة المباراة: <b>${esc(f)}</b><small>نفسها للفريقين</small></span></div>`;
}
function formationGrid() {
  return `<div class="grid formation-grid">${L.FORMATIONS.map(f => `
    <button class="formation-btn ${setup.formation === f ? 'selected' : ''}" onclick="setFormation('${f}')" aria-label="تشكيلة ${f}">
      ${formationPitch(f)}
      <span class="formation-num">${f}</span>
    </button>`).join('')}</div>
  <p class="muted">تشكيلة وحدة للفريقين، وكل جولة لمركزها من الهجوم إلى الحارس.</p>`;
}
const POOL_SHORT = { saudi:'السعودي', asia:'آسيا', europe:'أوروبا', england:'الإنجليزي', spain:'الإسباني', italy:'الإيطالي', germany:'الألماني', france:'الفرنسي', random:'عشوائي' };
// Big source cards in the Space style Asir approved: coloured top strip,
// large white logo/photo box and full name (no example names: Asir asked
// for a clean card).
// The six leagues in two columns, then Asia / all Europe / random smaller.
const LEAGUE_CARDS = [
  { id: 'saudi',   strip: '#16a34a' },
  { id: 'england', strip: '#6d28d9' },
  { id: 'spain',   strip: '#dc2626' },
  { id: 'italy',   strip: '#0284c7' },
  { id: 'germany', strip: '#b91c1c' },
  { id: 'france',  strip: '#1e3a8a' },
];
const LEAGUE_ALT = [
  { id: 'asia',   label: 'آسيا',       strip: '#0d9488' },
  { id: 'europe', label: 'أوروبا كلها', strip: '#1d4ed8' },
  { id: 'random', label: 'عشوائي',     strip: '#d97706' },
];
function itemPhoto(kind, name) {
  const found = (kind === 'cities' ? ITEMS.cities : ITEMS.sea).find(x => x.name === name);
  return found ? found.photo : null;
}
// Same big-card style for cities and sea sources.
function modeSourceCards() {
  if (category === 'cities') return [
    { id: 'saudi',  label: 'معالم السعودية', strip: '#b45309', photo: itemPhoto('cities', 'برج المملكة') },
    { id: 'gulf',   label: 'معالم الخليج',   strip: '#a16207', photo: itemPhoto('cities', 'برج خليفة') },
    { id: 'world',  label: 'معالم العالم',   strip: '#92400e', photo: itemPhoto('cities', 'برج إيفل') },
    { id: 'random', label: 'عشوائي',         strip: '#d97706', shuffle: true },
  ];
  return [
    { id: 'creatures', label: 'مخلوقات البحر', strip: '#0369a1', photo: itemPhoto('sea', 'الحوت الأزرق') },
    { id: 'ships',     label: 'سفن وجزر',      strip: '#0e7490', photo: itemPhoto('sea', 'جزر المالديف') },
    { id: 'random',    label: 'الكل',          strip: '#d97706', shuffle: true, wide: true },
  ];
}
const CHECK_BADGE = '<span class="pick-check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>';
function sourceCard(c, small) {
  const selected = setup.pool === c.id;
  const visual = c.shuffle
    ? `<span class="league-logo-box shuffle-box">${ICONS.shuffle}</span>`
    : c.photo
      ? `<span class="league-logo-box photo-box"><img src="${esc(c.photo)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('fallback-box');this.outerHTML=window.__anaFallbackIcon||''"></span>`
      : `<span class="league-logo-box has-badge"><span class="pool-badge" style="background:${c.strip}">${esc(c.badge || '')}</span>${c.logo ? `<img src="${esc(c.logo)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>`;
  return `<button class="league-card ${small ? 'alt-card' : ''} ${c.wide ? 'wide-card' : ''} ${selected ? 'selected' : ''}" style="--strip:${c.strip}" onclick="setPool('${c.id}')" aria-pressed="${selected}">
      ${selected ? CHECK_BADGE : ''}
      ${visual}
      <span class="league-name">${esc(c.label)}</span>
    </button>`;
}
window.__anaFallbackIcon = ICONS.city;
function sourceGrid() {
  if (category === 'football') {
    const byId = Object.fromEntries(pools.map(p => [p.id, p]));
    const big = LEAGUE_CARDS.map(c => sourceCard({ ...c, label: byId[c.id].label, logo: byId[c.id].logo, badge: byId[c.id].badge })).join('');
    const alt = LEAGUE_ALT.map(c => sourceCard({ ...c, logo: byId[c.id].logo, badge: byId[c.id].badge, shuffle: c.id === 'random' }, true)).join('');
    return `<div class="league-grid">${big}</div>
      <h3 class="alt-title">أو اختر طور ثاني</h3>
      <div class="league-alt-grid">${alt}</div>`;
  }
  window.__anaFallbackIcon = category === 'cities' ? ICONS.city : ICONS.wave;
  return `<div class="league-grid">${modeSourceCards().map(c => sourceCard(c)).join('')}</div>`;
}
function chosenSourceLabel() {
  if (category === 'football') {
    const alt = LEAGUE_ALT.find(c => c.id === setup.pool);
    if (alt) return alt.label;
    const p = pools.find(x => x.id === setup.pool);
    return p ? p.label : setup.pool;
  }
  const c = modeSourceCards().find(x => x.id === setup.pool);
  return c ? c.label : setup.pool;
}
window.setupNext = () => {
  const el = document.getElementById('name0');
  if (!el) return;
  if (el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (el.focus) setTimeout(() => el.focus({ preventScroll: true }), 350);
};

function renderSetup() {
  const joinOnly = mode === 'online' && joinScreen;
  if (joinOnly) return renderJoin();
  applyTheme(category, setup.pool);
  const meta = modeMeta(category);
  const twoNames = mode === 'same';
  const sourceHead = category === 'football'
    ? ['اختر الدوري', 'نجوم المزاد بيجون من الدوري اللي تختاره']
    : category === 'cities'
      ? ['اختر المعالم', 'معالم المزاد بتجيك من المكان اللي تختاره']
      : ['اختر طور البحر', 'عناصر المزاد بتجيك من اللي تختاره'];
  const nextLabel = category === 'football' ? 'التالي: فريقي' : category === 'cities' ? 'التالي: مدينتي' : 'التالي: سفينتي';
  const nameLabel = i => twoNames ? (category === 'football' ? (i === 0 ? 'الفريق الأول' : 'الفريق الثاني') : (i === 0 ? 'الأول' : 'الثاني')) : meta.teamLabel;
  app.innerHTML = `
    <h1>${mode === 'online' ? 'إنشاء غرفة' : mode === 'computer' ? 'ضد الكمبيوتر' : 'نفس الجهاز'} · ${esc(meta.label)}</h1>
    ${errorMsg ? `<p class="error">${esc(errorMsg)}</p>` : ''}
    <div class="panel">
      <div class="league-head"><h2>${sourceHead[0]}</h2><p>${sourceHead[1]}</p></div>
      ${sourceGrid()}
      ${category === 'football' ? `<h2>2 · التشكيلة (نفسها للفريقين)</h2>
      ${formationGrid()}` : ''}
      <h2>${category === 'football' ? '3' : '2'} · ${nameLabel(0)}</h2>
      <input type="text" id="name0" maxlength="24" placeholder="${esc(meta.teamLabel)}" value="${esc(setup.names[0])}" oninput="nameTyped(0,this.value)">
      ${twoNames ? `<h2>${category === 'football' ? '4' : '3'} · ${nameLabel(1)}</h2>
      <input type="text" id="name1" maxlength="24" placeholder="${esc(meta.teamLabel)}" value="${esc(setup.names[1])}" oninput="nameTyped(1,this.value)">` : ''}
      <h2>${(category === 'football' ? 4 : 3) + (twoNames ? 1 : 0)} · الميزانية</h2>
      <div class="chips">
        <button class="${setup.budget === 20 ? 'selected' : ''}" onclick="setBudget(20)">20 ريال</button>
        <button class="${setup.budget === 25 ? 'selected' : ''}" onclick="setBudget(25)">25 ريال</button>
      </div>
      <p></p>
      <button class="primary" onclick="startGame()">${mode === 'online' ? 'إنشاء الغرفة' : 'ابدأ المزاد'}</button>
    </div>
    <button class="ghost" onclick="renderCategory()">رجوع</button>
    <div class="setup-bar-space"></div>
    <div class="setup-bar">
      <div class="setup-chosen"><small>اخترت</small><b>${esc(chosenSourceLabel())}</b></div>
      <button class="setup-next" onclick="setupNext()">${nextLabel}</button>
    </div>`;
}

function renderJoin() {
  const cat = joinPreview ? joinPreview.category : null;
  applyTheme(cat, joinPreview ? joinPreview.pool : null);
  const meta = cat ? modeMeta(cat) : null;
  app.innerHTML = `
    <h1>الدخول بكود أو باركود</h1>
    ${errorMsg ? `<p class="error">${esc(errorMsg)}</p>` : ''}
    <div class="panel"><h2>ادخل لعبة صاحبك</h2>
      <label>كود الغرفة (8 حروف وأرقام)</label>
      <input type="text" id="joinCode" maxlength="8" style="direction:ltr;letter-spacing:3px" value="${esc((joinForm.code || joinCodePrefill).toUpperCase())}" placeholder="XXXXXXXX" oninput="joinCodeChanged(this.value)">
      ${joinPreview ? `
        <p class="status-pill">طور اللعب: <b>${esc(meta.label)}</b> · الميزانية ${joinPreview.budget} ريال</p>
        <label>${esc(meta.teamLabel)}</label>
        <input type="text" id="joinName" maxlength="24" placeholder="${esc(meta.teamLabel)}" value="${esc(joinForm.name)}" oninput="joinNameTyped(this.value)">
        ${cat === 'football' ? formationBanner(joinPreview.formation || '1-2-1') : ''}
        <p></p><button class="primary" onclick="joinRoom()">دخول اللعبة</button>`
      : `<p></p><button class="primary" onclick="fetchJoinPreview()">التالي</button>`}
      ${scanOpen ? `
      <div class="scanner">
        <div class="scanner-view">
          <video id="scanVideo" autoplay muted playsinline></video>
          <div class="scanner-frame" aria-hidden="true"></div>
        </div>
        <p class="scanner-msg" id="scanMsg">${esc(scanMsg)}</p>
        <button class="ghost scanner-cancel" onclick="cancelBarcodeScanner()">إلغاء المسح</button>
      </div>`
      : `<button class="menu-card scan-btn" onclick="startBarcodeScanner()">
        <span class="btn-icon">${ICONS.barcode}</span>
        <span class="btn-text">امسح الباركود<small>افتح الكاميرا هنا ووجّهها لباركود صاحبك</small></span>
      </button>`}
      <p class="muted">أو امسح باركود صاحبك بكاميرا جوالك وبيفتح رابط الغرفة هنا على طول.</p>
    </div>
    <button class="ghost" onclick="leaveJoin()">رجوع</button>`;
}
window.joinCodeChanged = v => {
  joinForm.code = v.toUpperCase();
  if (joinPreview && joinForm.code.length !== 8) { stopBarcodeScanner(); joinPreview = null; renderJoin(); }
};
window.fetchJoinPreview = async () => {
  stopBarcodeScanner();
  errorMsg = '';
  const el = document.getElementById('joinCode');
  const code = ((el && el.value) || joinForm.code || '').trim().toUpperCase();
  joinForm.code = code;
  if (code.length !== 8) { errorMsg = 'الكود 8 حروف وأرقام'; return renderJoin(); }
  try {
    joinPreview = await api(`/api/rooms/${code}/preview`, { body: {} });
    category = joinPreview.category;
    if (!joinForm.name) joinForm.name = savedName(category, 0);
  } catch (e) { errorMsg = e.message; joinPreview = null; }
  renderJoin();
};

// ---------- In-page barcode scanner (jsQR + rear camera) ----------
function stopBarcodeScanner() {
  if (!scanner) { scanOpen = false; return; }
  if (scanner.timer) clearTimeout(scanner.timer);
  if (scanner.stream) scanner.stream.getTracks().forEach(t => { try { t.stop(); } catch { /* already stopped */ } });
  scanner = null;
  scanOpen = false;
}
window.leaveJoin = () => { stopBarcodeScanner(); renderHome(); };
window.cancelBarcodeScanner = () => { stopBarcodeScanner(); errorMsg = ''; renderJoin(); };
function setScanMsg(msg) {
  scanMsg = msg;
  const el = document.getElementById('scanMsg');
  if (el) el.textContent = msg;
}
window.startBarcodeScanner = async () => {
  if (scanner && scanner.starting) return;
  saveSetupInputs();
  errorMsg = '';
  if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    errorMsg = 'الكاميرا ما تشتغل هنا. اكتب الكود يدويًا، أو امسح الباركود بكاميرا جوالك.';
    return renderJoin();
  }
  if (typeof window.jsQR !== 'function') {
    errorMsg = 'ما تحمّل قارئ الباركود. اكتب الكود يدويًا، أو امسح الباركود بكاميرا جوالك.';
    return renderJoin();
  }
  scanner = { stream: null, timer: null, starting: true, lastBad: '', lastBadAt: 0 };
  scanOpen = true;
  scanMsg = 'وجّه الكاميرا لباركود صاحبك…';
  renderJoin();
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false,
    });
  } catch (e) {
    const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
    stopBarcodeScanner();
    errorMsg = denied
      ? 'ما سمحت للكاميرا. اسمح لها من إعدادات المتصفح وحاول مرة ثانية، أو اكتب الكود يدويًا، أو امسح الباركود بكاميرا جوالك.'
      : 'ما لقينا كاميرا تشتغل هنا. اكتب الكود يدويًا، أو امسح الباركود بكاميرا جوالك.';
    return renderJoin();
  }
  if (!scanner || !scanOpen) { // cancelled while permission was pending
    stream.getTracks().forEach(t => { try { t.stop(); } catch { /* already stopped */ } });
    return;
  }
  scanner.stream = stream;
  scanner.starting = false;
  const video = document.getElementById('scanVideo');
  if (!video) return stopBarcodeScanner();
  video.muted = true;
  video.setAttribute('playsinline', '');
  video.srcObject = stream;
  try { await video.play(); } catch { /* iOS may need a beat; frames still arrive */ }
  scanFrame(video, document.createElement('canvas'));
};
function scanFrame(video, canvas) {
  if (!scanner || !scanOpen) return;
  if (video.readyState >= 2 && video.videoWidth > 0) {
    const scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx2d = canvas.getContext('2d', { willReadFrequently: true });
    ctx2d.drawImage(video, 0, 0, canvas.width, canvas.height);
    let decoded = null;
    try {
      const img = ctx2d.getImageData(0, 0, canvas.width, canvas.height);
      decoded = window.jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' });
    } catch { decoded = null; }
    if (decoded && decoded.data) {
      const code = L.parseRoomCode(decoded.data);
      if (code) {
        stopBarcodeScanner();
        joinForm.code = code;
        joinCodePrefill = code;
        joinPreview = null;
        errorMsg = '';
        renderJoin();
        fetchJoinPreview(); // same path as typing the code and pressing التالي
        return;
      }
      const now = Date.now();
      if (decoded.data !== scanner.lastBad || now - scanner.lastBadAt > 2500) {
        scanner.lastBad = decoded.data;
        scanner.lastBadAt = now;
        setScanMsg('هذا مو باركود غرفة ANA. وجّه الكاميرا لباركود صاحبك، أو ألغِ واكتب الكود يدويًا.');
      }
    }
  }
  if (scanner && scanOpen) scanner.timer = setTimeout(() => scanFrame(video, canvas), 120);
}
// Never leave the camera running when the page is hidden or closed.
if (typeof document.addEventListener === 'function') {
  if (document.addEventListener) document.addEventListener('visibilitychange', () => {
    if (document.hidden && scanOpen) { stopBarcodeScanner(); renderJoin(); }
  });
}
if (typeof window.addEventListener === 'function') {
  window.addEventListener('pagehide', stopBarcodeScanner);
}

window.setPool = id => { saveSetupInputs(); setup.pool = id; renderSetup(); };
window.setFormation = f => { saveSetupInputs(); if (L.FORMATIONS.includes(f)) setup.formation = f; renderSetup(); };
window.setBudget = b => { saveSetupInputs(); setup.budget = b; renderSetup(); };
function saveSetupInputs() {
  const n0 = document.getElementById('name0'); if (n0 && n0.value.trim()) { setup.names[0] = n0.value; persistName(category, 0, n0.value); }
  const n1 = document.getElementById('name1'); if (n1 && n1.value.trim()) { setup.names[1] = n1.value; persistName(category, 1, n1.value); }
  const jc = document.getElementById('joinCode'); if (jc) joinForm.code = jc.value;
  const jn = document.getElementById('joinName'); if (jn) joinForm.name = jn.value;
}

// ---------- Local game ----------
function startLocal() {
  const defaults = category === 'football' ? ['فريقي', mode === 'computer' ? 'الكمبيوتر' : 'الفريق الثاني']
    : category === 'cities' ? ['مدينتي', mode === 'computer' ? 'مدينة الكمبيوتر' : 'المدينة الثانية']
    : ['سفينتي', mode === 'computer' ? 'سفينة الكمبيوتر' : 'السفينة الثانية'];
  const formation = L.FORMATIONS.includes(setup.formation) ? setup.formation : '1-2-1';
  game = {
    category, pool: setup.pool, budget: setup.budget, formation, roundPos: null, phase: 'auction', round: 1,
    turn: 0, currentBid: 0, highBidder: null, star: null, usedIds: [],
    lastRound: null, result: null,
    teams: [0, 1].map(i => ({
      name: (setup.names[i] || '').trim() || defaults[i],
      formation, money: setup.budget, spent: 0, squad: [],
    })),
  };
  localStartRound();
  renderGame();
}
function localStartRound() {
  const pool = itemsFor(game.category, game.pool);
  game.roundPos = game.category === 'football' ? L.roundPosition(game.formation, game.round) : null;
  const star = game.roundPos
    ? L.pickStarForPosition(pool, players, new Set(game.usedIds), game.roundPos)
    : L.pickStar(pool, new Set(game.usedIds));
  game.star = star; game.usedIds.push(star.id);
  game.currentBid = 0; game.highBidder = null;
  game.turn = game.round % 2 === 0 ? 1 : 0;
  game.phase = 'auction';
  maybeComputerTurn();
}
function localFinishRound(buyer, price) {
  const pool = itemsFor(game.category, game.pool);
  const free = game.roundPos
    ? L.pickRandomFreeForPosition(pool, players, new Set(game.usedIds), game.roundPos)
    : L.pickRandomFree(pool, new Set(game.usedIds));
  const freeTo = 1 - buyer;
  const paid = Math.min(price, game.teams[buyer].money);
  game.teams[buyer].money -= paid; game.teams[buyer].spent += paid;
  game.teams[buyer].squad.push(game.star);
  if (free) { game.teams[freeTo].squad.push(free); game.usedIds.push(free.id); }
  game.lastRound = { bought: game.star, price: paid, buyer, free, freeTo, pos: game.roundPos };
  game.phase = 'roundEnd';
  if (game.round >= 5) game.result = L.matchResult(game.teams[0].squad, game.teams[1].squad);
}
function maybeComputerTurn() {
  if (mode !== 'computer' || !game || game.phase !== 'auction' || game.turn !== 1) return;
  setTimeout(() => {
    if (!game || game.phase !== 'auction' || game.turn !== 1) return;
    const d = L.aiDecision({ star: game.star, currentBid: game.currentBid, money: game.teams[1].money, roundsLeft: 6 - game.round });
    if (d.action === 'bid') { game.currentBid = d.amount; game.highBidder = 1; game.turn = 0; }
    else localFinishRound(game.highBidder === null ? 0 : game.highBidder, game.highBidder === null ? 1 : game.currentBid);
    renderGame();
  }, 900);
}

// ---------- Online ----------
async function api(path, opts) {
  const res = await fetch(path, {
    method: opts && opts.body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(online ? { 'X-Player-Token': online.token } : {}) },
    body: opts && opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'صار خطأ، حاول مرة ثانية');
  return data;
}
window.startGame = async () => {
  stopBarcodeScanner();
  saveSetupInputs(); errorMsg = '';
  if (mode !== 'online') return startLocal();
  try {
    const data = await api('/api/rooms', { body: { name: setup.names[0], category, pool: setup.pool, budget: setup.budget, formation: setup.formation } });
    online = { code: data.code, token: data.token, poll: null };
    localStorage.setItem('ana-token-' + data.code, data.token);
    game = data.room;
    renderGame(); startPoll();
  } catch (e) { errorMsg = e.message; renderSetup(); }
};
window.joinRoom = async () => {
  stopBarcodeScanner();
  errorMsg = '';
  const code = joinForm.code.trim().toUpperCase();
  const nameEl = document.getElementById('joinName');
  const name = nameEl ? nameEl.value : joinForm.name;
  joinForm = { code, name };
  persistName(category, 0, name);
  try {
    // Host picked the room's shared formation; guest sends only the name.
    const data = await api(`/api/rooms/${code}/join`, { body: { name } });
    online = { code: data.code, token: data.token, poll: null };
    localStorage.setItem('ana-token-' + data.code, data.token);
    game = data.room;
    category = game.category;
    history.replaceState(null, '', location.pathname);
    renderGame(); startPoll();
  } catch (e) { errorMsg = e.message; renderJoin(); }
};
function startPoll() {
  stopPoll();
  online.poll = setInterval(async () => {
    if (!online) return;
    try {
      const data = await api(`/api/rooms/${online.code}`);
      const before = JSON.stringify(game);
      game = data.room;
      if (JSON.stringify(game) !== before) renderGame();
    } catch { /* keep polling quietly */ }
  }, 1500);
}
function stopPoll() { if (online && online.poll) clearInterval(online.poll); }

// ---------- Auction actions ----------
window.doBid = async delta => {
  const amount = game.currentBid + delta;
  if (mode === 'online') {
    try { game = (await api(`/api/rooms/${online.code}/bid`, { body: { amount } })).room; renderGame(); }
    catch (e) { alert(e.message); }
    return;
  }
  if (amount > game.teams[game.turn].money) return;
  game.currentBid = amount; game.highBidder = game.turn; game.turn = 1 - game.turn;
  renderGame(); maybeComputerTurn();
};
window.doPass = async () => {
  if (mode === 'online') {
    try { game = (await api(`/api/rooms/${online.code}/pass`, { body: {} })).room; renderGame(); }
    catch (e) { alert(e.message); }
    return;
  }
  localFinishRound(game.highBidder === null ? 1 - game.turn : game.highBidder,
                   game.highBidder === null ? 1 : game.currentBid);
  renderGame();
};
window.doNext = async () => {
  if (mode === 'online') {
    try { game = (await api(`/api/rooms/${online.code}/next`, { body: {} })).room; renderGame(); }
    catch (e) { alert(e.message); }
    return;
  }
  if (game.round >= 5) { game.phase = 'finished'; return renderGame(); }
  game.round += 1; game.lastRound = null;
  localStartRound(); renderGame();
};
window.copyInvite = async () => {
  const link = `${location.origin}${location.pathname}?room=${online.code}`;
  try { await navigator.clipboard.writeText(link); alert('اننسخ رابط الدخول'); }
  catch { prompt('انسخ رابط الدخول:', link); }
};

// ---------- Game screens ----------
function renderGame() {
  const g = game;
  if (!g) return renderHome();
  applyTheme(g.category, g.pool);
  if (g.phase === 'waiting') return renderWaiting(g);
  if (g.phase === 'roundEnd') return renderRoundEnd(g);
  if (g.phase === 'finished') return renderResult(g);
  renderAuction(g);
}
function renderWaiting(g) {
  const link = `${location.origin}${location.pathname}?room=${online.code}`;
  app.innerHTML = `
    <h1>غرفتك جاهزة</h1>
    <p class="muted">طور اللعب: <b>${esc(modeMeta(g.category).label)}</b> · خلّ صاحبك يمسح الباركود بكاميرا جواله، أو يفتح رابط الدخول، أو يكتب الكود في اللعبة</p>
    ${g.category === 'football' ? formationBanner(g.formation || g.teams[0].formation) : ''}
    <div class="code-big">${esc(online.code)}</div>
    <div id="qr"></div>
    <button class="primary" onclick="copyInvite()">نسخ رابط الدخول</button>
    <div class="spinner"></div><p class="muted">ننتظر صاحبك يدخل…</p>
    <button class="ghost" onclick="renderHome()">إلغاء</button>`;
  const qrEl = document.getElementById('qr');
  if (window.QRCode) new QRCode(qrEl, { text: link, width: 220, height: 220 });
  else qrEl.innerHTML = `<p class="muted" style="direction:ltr;word-break:break-all">${esc(link)}</p>`;
}
function myTurn(g) {
  if (mode === 'online') return g.turn === g.you;
  if (mode === 'computer') return g.turn === 0;
  return true;
}
function renderAuction(g) {
  const turnTeam = g.teams[g.turn];
  const mine = myTurn(g);
  const deltas = [1, 2, 3];
  app.innerHTML = `
    ${moneyBar(g)}
    ${poolBanner(g)}
    ${g.category === 'football' ? formationBanner(g.formation || g.teams[0].formation) : ''}
    <h1>الجولة ${g.round} من 5${g.roundPos ? ': ' + ROUND_POS_AR[g.roundPos] : ''}</h1>
    ${itemCard(g.star)}
    <p class="status-pill">${g.currentBid
      ? `أعلى سومة <b>${g.currentBid} ريال</b> من ${esc(g.teams[g.highBidder].name)}`
      : 'لسه ما أحد سام'} · ${mine ? `دورك يا ${esc(turnTeam.name)}` : `ننتظر ${esc(turnTeam.name)}`}</p>
    ${mine ? `
    <div class="bidrow">${deltas.map(d => {
      const amount = g.currentBid + d;
      const left = turnTeam.money - amount;
      return `<button ${left < 0 ? 'disabled' : ''} onclick="doBid(${d})"><span class="bid-amount">سوم ${amount}</span><small>يبقى لك ${left} ريال</small></button>`;
    }).join('')}</div>
    <button class="pass" onclick="doPass()">${g.highBidder === null ? 'ما أبيه، خله لصاحبي' : 'انسحب، خله ياخذه'}</button>`
    : '<div class="spinner"></div>'}
    <div class="panel">${squadsHtml(g)}</div>`;
}
function renderRoundEnd(g) {
  const lr = g.lastRound;
  const meta = modeMeta(g.category);
  app.innerHTML = `
    ${moneyBar(g)}
    ${poolBanner(g)}
    <h1>نهاية الجولة ${g.round}${lr.pos ? ': ' + ROUND_POS_AR[lr.pos] : ''}</h1>
    <div class="two">
      ${itemCard(lr.bought, `<div class="price">اشتراه ${esc(g.teams[lr.buyer].name)} بـ ${lr.price} ريال</div>`)}
      ${itemCard(lr.free, `<div class="price">${meta.noun} عشوائي مجانًا لـ ${esc(g.teams[lr.freeTo].name)}</div>`)}
    </div>
    <p></p>
    <button class="primary" onclick="doNext()">${g.round >= 5 ? 'شوف النتيجة' : 'الجولة اللي بعدها'}</button>
    <div class="panel">${squadsHtml(g)}</div>`;
}
function renderResult(g) {
  const r = g.result;
  const meta = modeMeta(g.category);
  const winnerName = r.winner === null ? null : g.teams[r.winner].name;
  const strengthWord = g.category === 'football' ? 'قوة التشكيلة' : g.category === 'cities' ? 'قوة المدينة' : 'قوة السفينة';
  app.innerHTML = `
    <h1>النتيجة النهائية</h1>
    <div class="two">${g.teams.map((t, i) => `
      <div class="result-card ${r.winner === i ? 'winner' : ''}">
        <div class="tname">${esc(t.name)}</div>
        <div class="goals">${i === 0 ? r.goalsA : r.goalsB}</div>
        <div>${strengthWord}: <b>${i === 0 ? r.strengthA : r.strengthB}</b></div>
        <div class="muted">بقي معه ${t.money} ريال</div>
        ${r.winner === i ? '<div class="badge">★ الفائز</div>' : ''}
      </div>`).join('')}</div>
    <div class="panel"><h2>ليش ${winnerName ? 'فاز ' + esc(winnerName) : 'تعادلوا'}؟</h2>
      <p>${r.winner === null
        ? `${strengthWord} عند الاثنين متساوية تمامًا (${r.strengthA})، فانتهت النتيجة تعادل 1-1.`
        : `${strengthWord} ${esc(winnerName)} (${r.winner === 0 ? r.strengthA : r.strengthB}) أعلى من ${esc(g.teams[1 - r.winner].name)} (${r.winner === 0 ? r.strengthB : r.strengthA})، والأقوى يفوز دائمًا بدون حظ. النقاط تزيد كل ما كبر فرق القوة.`}</p>
    </div>
    ${g.teams.map(t => `<h2 style="text-align:center">${esc(t.name)}${g.category === 'football' ? ` <span class="muted">(${esc(t.formation)})</span>` : ''}</h2>${scene(g, t)}`).join('')}
    <button class="primary" onclick="renderHome()">العب مرة ثانية</button>`;
}

// Auto-update: check the server version on open and whenever the app
// returns to the foreground. Reload once per new version, and never
// interrupt a live room/auction: if a game is on screen the reload is
// deferred until the player is back on a menu/setup screen.
let pendingVersion = null;
function maybeReloadForUpdate() {
  if (!pendingVersion || pendingVersion <= APP_VERSION) return;
  if (game || online) return; // live room/auction: wait
  try {
    if (sessionStorage.getItem('ana-reloaded-for') === String(pendingVersion)) return;
    sessionStorage.setItem('ana-reloaded-for', String(pendingVersion));
  } catch { /* private mode: still reload once via the check below */ }
  location.reload();
}
async function checkForUpdate() {
  try {
    const res = await fetch('/api/version', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (Number(data.version) > APP_VERSION) { pendingVersion = Number(data.version); maybeReloadForUpdate(); }
  } catch { /* offline: keep playing this version */ }
}
if (document.addEventListener) document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
if (window.addEventListener) window.addEventListener('focus', checkForUpdate);
setInterval(() => { if (pendingVersion) maybeReloadForUpdate(); }, 5000);

renderHome();
checkForUpdate();
if (joinCodePrefill) { mode = 'online'; joinScreen = true; joinForm.code = joinCodePrefill.toUpperCase(); renderJoin(); fetchJoinPreview(); }
