'use strict';
const APP_VERSION = 19; // bump with every publish; shown as النسخة 19 and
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
// Second game name, fixed by Asir with the supplied logo artwork.
const SQUARES_NAME = 'تحدي المربعات';
const QBANK = window.ANA_QUESTIONS;
const SQ = window.ANA_SQUARES;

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

// Platform logo: Asir's own «ألعاب ANA» artwork (green controller +
// ألعاب + ANA, white/green N, swoosh, gold star) with the black brush
// background removed to real transparency, so it blends into the page
// background instead of looking like a pasted picture.
const PLATFORM_LOGO = `<img class="platform-logo-img" src="assets/ana-games-logo-light.webp?v=19" alt="ألعاب ANA" width="1054" height="248">`;

// Asir's supplied «مزاد النجوم» artwork, used as-is (cropped/compressed
// only) on the platform card + its info sheet. Inside the auction game
// the ANA logo is back on top, like before (v19).
function auctionLogo() {
  return `<img class="auction-logo-img" src="auction-logo.jpg?v=19" alt="مزاد النجوم" width="900" height="649">`;
}

function squaresLogo() {
  // Asir's supplied artwork, used as-is (cropped/compressed only).
  return `<img class="squares-logo-img" src="squares-logo.jpg?v=19" alt="${esc(SQUARES_NAME)}" width="900" height="784">`;
}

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
  car: '<svg viewBox="0 0 24 24"><path d="M4 16 5.6 9.5A2 2 0 0 1 7.5 8h9a2 2 0 0 1 1.9 1.5L20 16M4 16h16M4 16v3.5h2.5V17h11v2.5H20V16"/><circle cx="7.5" cy="13.5" r="1" fill="currentColor" stroke="none"/><circle cx="16.5" cy="13.5" r="1" fill="currentColor" stroke="none"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-6.5-5.4-6.5-10.4a6.5 6.5 0 0 1 13 0C18.5 15.6 12 21 12 21Z"/><circle cx="12" cy="10.5" r="2.4"/></svg>',
  cross: '<svg viewBox="0 0 24 24"><path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5V4Z"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
  paw: '<svg viewBox="0 0 24 24"><circle cx="5.5" cy="10" r="1.9"/><circle cx="9.5" cy="6.5" r="2"/><circle cx="14.5" cy="6.5" r="2"/><circle cx="18.5" cy="10" r="1.9"/><path d="M12 12.5c3.2 0 5.8 2.4 5.8 5 0 1.8-1.4 3-3.2 3-1 0-1.7-.4-2.6-.4s-1.6.4-2.6.4c-1.8 0-3.2-1.2-3.2-3 0-2.6 2.6-5 5.8-5Z"/></svg>',
  food: '<svg viewBox="0 0 24 24"><path d="M7 3v7M4.5 3v4a2.5 2.5 0 0 0 5 0V3M7 10v11M17 3c-1.8 1.6-2.6 4-2.6 6.4 0 2 .9 3.1 2.6 3.1V21M17 3v9.5"/></svg>',
  question: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.2A2.6 2.6 0 1 1 12 13.4v1.2"/><circle cx="12" cy="17.4" r="1" fill="currentColor" stroke="none"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17"/></svg>',
  trophy: '<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 5H4.5a2.5 2.5 0 0 0 2.6 4.4M17 5h2.5a2.5 2.5 0 0 1-2.6 4.4M12 14v3M8.5 20.5h7M10 17h4l.7 3.5H9.3L10 17Z"/></svg>',
  gamepad: '<svg viewBox="0 0 24 24"><path d="M7 8h10a5 5 0 0 1 4.9 6.1c-.3 1.7-1.5 2.9-3 2.9-1 0-1.8-.5-2.5-1.3H7.6C6.9 16.5 6.1 17 5.1 17c-1.5 0-2.7-1.2-3-2.9A5 5 0 0 1 7 8Z"/><path d="M7.5 11v3M6 12.5h3"/><circle cx="15.8" cy="11.6" r=".9" fill="currentColor" stroke="none"/><circle cx="18" cy="13.8" r=".9" fill="currentColor" stroke="none"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1.1" fill="currentColor" stroke="none"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z"/></svg>',
  cards: '<svg viewBox="0 0 24 24"><rect x="3.5" y="6" width="12" height="15" rx="2" transform="rotate(-8 9.5 13.5)"/><rect x="9" y="3.5" width="12" height="15" rx="2" transform="rotate(8 15 11)"/></svg>',
  swap: '<svg viewBox="0 0 24 24"><path d="M4 8h13M13.5 4.5 17 8l-3.5 3.5M20 16H7M10.5 12.5 7 16l3.5 3.5"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="m4 11 8-7 8 7M6.5 9.5V20h11V9.5M10 20v-5h4v5"/></svg>',
  calc: '<svg viewBox="0 0 24 24"><rect x="5.5" y="3" width="13" height="18" rx="2"/><path d="M8.5 7h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01"/></svg>',
  quote: '<svg viewBox="0 0 24 24"><path d="M5 17c-1.2-1-1.8-2.4-1.8-4.2C3.2 9 5.6 6.2 9 5l.8 1.8c-2 .9-3.1 2.2-3.3 4H9v6.2H5Zm10 0c-1.2-1-1.8-2.4-1.8-4.2C13.2 9 15.6 6.2 19 5l.8 1.8c-2 .9-3.1 2.2-3.3 4H19v6.2h-4Z"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M20 15.5A8.5 8.5 0 1 1 8.5 4a7 7 0 0 0 11.5 11.5Z"/></svg>',
  map: '<svg viewBox="0 0 24 24"><path d="m9 4-5 2v14l5-2 6 2 5-2V4l-5 2-6-2ZM9 4v14M15 6v14"/></svg>',
  medal: '<svg viewBox="0 0 24 24"><circle cx="12" cy="15" r="5.5"/><path d="m12 12.2 1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3 1-2ZM8.5 10.5 5 3.5h5l2 4 2-4h5l-3.5 7"/></svg>',
  hand: '<svg viewBox="0 0 24 24"><path d="M8 12V6.5a1.6 1.6 0 0 1 3.2 0V11m0-5.5v-1a1.6 1.6 0 0 1 3.2 0V11m0-5.2a1.6 1.6 0 0 1 3.2 0V13m0-3.5a1.6 1.6 0 0 1 3.2.6c.4 4.3-.7 7.6-3.3 9.3-2.8 1.9-6.6 1.4-8.9-1.2C6.4 15.7 5 13 4.6 10.6c-.2-1.3 1.5-2 2.4-1L8 10.6"/></svg>',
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
  delete document.body.dataset.platform;
  delete document.body.dataset.game;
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

// Each game has its own colour: squares is blue everywhere (platform
// card, entry screen and its screens); the auction keeps its green.
function applySquaresTheme() {
  applyTheme(null, null);
  document.body.dataset.game = 'squares';
}

// ---------- Platform home (Lamma-style big game cards) ----------
let platformInfo = null; // 'auction' | 'squares' | null (info sheet)
let infoReturn = 'platform';
window.openGameInfo = (g, ret) => {
  platformInfo = g; infoReturn = ret || 'platform';
  if (infoReturn === 'squares') renderSquaresHome(); else renderPlatform();
};
window.closeGameInfo = () => {
  platformInfo = null;
  if (infoReturn === 'squares') renderSquaresHome(); else renderPlatform();
};

function gameInfoSheet() {
  if (!platformInfo) return '';
  const isAuction = platformInfo === 'auction';
  const title = isAuction ? 'مزاد النجوم' : SQUARES_NAME;
  const body = isAuction
    ? `<p>كل فريق معه <b>20 أو 25 ريالًا</b>، ويتناوبون السوم على النجم المعروض.</p>
       <p>اللي يكسب المزاد يدفع وينضم النجم لفريقه، والثاني ياخذ واحد <b>عشوائي مجانًا</b>.</p>
       <p>بعد 5 جولات يصير عند كل فريق خمسة، و<b>الأقوى دائمًا يفوز</b> بمتوسط الطاقة.</p>
       <p>الأطوار: <b>كورة</b> بدورياتها، أو <b>مدن ومعالم</b>، أو <b>بحر</b>. العب مع صديقك من جهازه، أو نفس الجهاز، أو ضد الكمبيوتر.</p>`
    : `<p>تختارون <b>5 أنواع أسئلة</b>، وكل فريق يختار <b>اسم فريقه ولونه</b> من 10 ألوان، وما يقدر الفريقان يختارون نفس اللون.</p>
       <p>اللوحة 25 مربعًا مرقمة بس: <b>ما أحد يعرف وش داخل الرقم</b>، تختار وحظك. اللوحة تنبني من تحت، فما تاخذ مربعًا إلا إذا اللي تحته مأخوذ.</p>
       <p>يطلع السؤال <b>في النص</b>، والفريقان يجاوبون <b>بصوتهم</b> نفس السؤال بالتناوب من يبدأ، وكل فريق بوقته. بعدها تضغطون <b>إظهار الإجابة</b>، واللي جاوب صح تضغطون <b>اسم فريقه</b> فياخذ المربع ونقطة. وإذا الاثنين غلط، يجي سؤال جديد لنفس المربع.</p>
       <p><b>أكشن كارد</b> تحت اللوحة، كل كرت مرة وحدة لكل فريق: خيارات بـ2، تغيير سؤال بـ4، أخذ مربع الخصم بـ6. ما تنختار إلا <b>قبل اختيار الرقم</b>، وفقط من الفريق اللي بيبدأ هذا المربع.</p>
       <p>اللي يكمل <b>خط 5</b> أفقي أو عمودي أو مائل يفوز.</p>`;
  // Card tags live inside the ؟ sheet now (Asir: «شيل فريقان والباقي
  // وخلها جوت التعجب»), as chips under the game logo.
  const teamsIcon = '<svg class="plat-teams-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="8" r="3.1"/><circle cx="16.5" cy="8" r="3.1"/><path d="M3.8 19.2c.6-2.7 2.1-4.1 4.2-4.1s3.6 1.4 4.2 4.1M12.3 19.2c.6-2.7 2.1-4.1 4.2-4.1s3.6 1.4 4.2 4.1"/></svg>';
  const tags = isAuction
    ? `<span>${teamsIcon}فريقان</span><span>مزاد</span><span>كورة ومدن وبحر</span>`
    : `<span>${teamsIcon}فريقان</span><span>أسئلة</span><span>أكشن كارد</span>`;
  return `<div class="info-overlay" onclick="if(event.target===this)closeGameInfo()">
    <div class="info-sheet" role="dialog" aria-label="شرح ${title}">
      <button class="info-close" onclick="closeGameInfo()" aria-label="إغلاق">✕</button>
      <div class="info-logo">${isAuction ? auctionLogo('info') : squaresLogo()}</div>
      <h2 class="sr-only">${title}</h2>
      <div class="info-tags">${tags}</div>
      ${body}
      <button class="primary" onclick="closeGameInfo()">فهمت</button>
    </div>
  </div>`;
}

function renderPlatform() {
  stopBarcodeScanner();
  stopSqTimer();
  applyTheme(null, null);
  document.body.dataset.platform = '1';
  stopPoll();
  game = null; online = null; sqState = null; errorMsg = ''; joinScreen = false; joinPreview = null;
  // Same menu as v11 (Asir: «حلو») with his corrections: no tag pills
  // on the cards (they moved inside the ؟ sheet), a nicer glossy gold
  // ؟ button, and ابدأ اللعب + ؟ at the TOP of each card above the game
  // logo instead of below it («عشان فرق عن لمه»).
  const playIcon = '<svg class="plat-play-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="M10 8.2v7.6L16.4 12 10 8.2Z"/></svg>';
  const infoIcon = '<span class="plat-info-mark" aria-hidden="true">؟</span>';
  app.innerHTML = `
  <div class="platform">
    <header class="platform-bar">
      <div class="platform-logo">${PLATFORM_LOGO}</div>
      <span class="platform-count">لعبتان</span>
    </header>
    <section class="big-game game-auction">
      <div class="big-game-pattern" aria-hidden="true">
        <span class="pat-star" style="top:18px;inset-inline-start:26px">★</span>
        <span class="pat-star" style="top:34px;inset-inline-end:34px;font-size:38px">★</span>
        <span class="pat-star" style="bottom:96px;inset-inline-start:18px;font-size:24px">★</span>
        <span class="pat-star" style="bottom:118px;inset-inline-end:22px">★</span>
      </div>
      <div class="big-game-actions">
        <button class="start-play" onclick="renderHome()" aria-label="ابدأ اللعب: مزاد النجوم">${playIcon}<span>ابدأ اللعب</span></button>
        <button class="info-btn" onclick="openGameInfo('auction')" aria-label="طريقة لعب مزاد النجوم">${infoIcon}</button>
      </div>
      <div class="game-logo logo-auction">${auctionLogo()}</div>
    </section>
    <section class="big-game game-squares">
      <span class="new-badge">جديد</span>
      <div class="big-game-pattern" aria-hidden="true">
        <span class="pat-num" style="top:16px;inset-inline-start:24px">1</span>
        <span class="pat-num" style="top:26px;inset-inline-end:30px">7</span>
        <span class="pat-num" style="bottom:104px;inset-inline-start:18px;font-size:28px">3</span>
        <span class="pat-num" style="bottom:122px;inset-inline-end:20px;font-size:28px">8</span>
      </div>
      <div class="big-game-actions">
        <button class="start-play" onclick="renderSquaresHome()" aria-label="ابدأ اللعب: ${SQUARES_NAME}">${playIcon}<span>ابدأ اللعب</span></button>
        <button class="info-btn" onclick="openGameInfo('squares')" aria-label="طريقة لعب ${SQUARES_NAME}">${infoIcon}</button>
      </div>
      <div class="game-logo logo-squares">${squaresLogo()}</div>
    </section>
    ${gameInfoSheet()}
  </div>`;
}

// ---------- Auction home ----------
function renderHome() {
  stopBarcodeScanner();
  applyTheme(null, null);
  stopPoll();
  game = null; online = null; errorMsg = ''; joinScreen = false; joinPreview = null;
  app.innerHTML = `
  <div class="home">
    <button class="ghost back-platform" onclick="renderPlatform()">رجوع للمنصة</button>
    <div class="game-entry-logo entry-auction">${ANA_LOGO}</div>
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
    <div class="game-entry-logo entry-auction small">${ANA_LOGO}</div>
    <p class="home-title">العب مع صديقك</p>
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
window.joinNameTyped = value => {
  joinForm.name = value;
  if (joinPreview && joinPreview.gameType === 'squares') persistName('squares', 1, value);
  else if (category) persistName(category, 0, value);
};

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
  if (joinPreview && joinPreview.gameType === 'squares') return renderJoinSquares();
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
    if (joinPreview.gameType === 'squares') {
      if (!joinForm.name) joinForm.name = savedName('squares', 1);
    } else {
      category = joinPreview.category;
      if (!joinForm.name) joinForm.name = savedName(category, 0);
    }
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
window.leaveJoin = () => { stopBarcodeScanner(); renderPlatform(); };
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
  if (joinPreview && joinPreview.gameType === 'squares') persistName('squares', 1, name);
  else persistName(category, 0, name);
  try {
    // Auction: host picked the shared formation, guest sends only the
    // name. Squares: guest also sends their own team colour.
    const isSquares = joinPreview && joinPreview.gameType === 'squares';
    const data = await api(`/api/rooms/${code}/join`,
      { body: isSquares ? { name, color: joinColor } : { name } });
    online = { code: data.code, token: data.token, poll: null };
    localStorage.setItem('ana-token-' + data.code, data.token);
    game = data.room;
    if (game.gameType !== 'squares') category = game.category;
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
  if (!g) return renderPlatform();
  if (g.gameType === 'squares') return renderSquares();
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
    <button class="primary" onclick="renderHome()">العب مرة ثانية</button>
    <button class="ghost" style="width:100%" onclick="renderPlatform()">رجوع للمنصة</button>`;
}


// ---------- Second game: تحدي المربعات (name in SQUARES_NAME) ----------
let sqMode = null;          // same | online
let sqState = null;         // full local state (same-device)
function savedColor(seat, fallback) {
  try {
    const c = localStorage.getItem('ana-sq-color-' + seat);
    return SQ.isColor(c) ? c : fallback;
  } catch { return fallback; }
}
let sqSetup = {
  names: [savedName('squares', 0), savedName('squares', 1)],
  colors: [savedColor(0, 'blue'), savedColor(1, 'red')],
  times: [30, 30],
  cats: ['general', 'sports', 'capitals', 'math', 'seerah'],
};
if (sqSetup.colors[0] === sqSetup.colors[1]) sqSetup.colors[1] = sqSetup.colors[0] === 'red' ? 'blue' : 'red';
let joinColor = null; // guest's own colour pick on the join screen
let sqSteal = false;
let sqTimerInt = null;
let sqSubmitting = false;
const SQ_CAT_ICONS = {
  general: 'question', medicine: 'cross', math: 'calc', sports: 'medal',
  proverbs: 'quote', seerah: 'moon', capitals: 'pin', maps: 'map',
  history: 'clock', cars: 'car',
};
const sqCatMeta = id => QBANK.CATEGORIES.find(c => c.id === id) || QBANK.CATEGORIES[0];


function stopSqTimer() {
  if (sqTimerInt) clearInterval(sqTimerInt);
  sqTimerInt = null;
}

window.renderSquaresHome = () => {
  stopBarcodeScanner(); stopSqTimer(); stopPoll();
  applySquaresTheme();
  game = null; online = null; sqState = null; errorMsg = '';
  const nums = [1, 7, 13, 19, 25, 3, 11, 17, 23, 5, 9, 15].map((n, i) =>
    `<span class="pat-num" style="inset-inline-start:${(i * 41) % 90}%;top:${(i * 47) % 88}%">${n}</span>`).join('');
  app.innerHTML = `
  <div class="sq-entry">
    <div class="big-game-pattern" aria-hidden="true">${nums}</div>
    <button class="entry-home-btn" onclick="renderPlatform()" aria-label="رجوع للمنصة">${ICONS.home}</button>
    <div class="sq-entry-logo">${squaresLogo()}</div>
    <div class="entry-actions">
      <button class="entry-btn entry-start" onclick="renderSquaresStart()">ابدأ لعبة</button>
      <button class="entry-btn" onclick="chooseJoin()">انضم للعبة</button>
      <button class="entry-btn" onclick="openGameInfo('squares','squares')">طريقة اللعب</button>
    </div>
    <p class="entry-ana">أحد ألعاب <b>ANA</b></p>
    ${gameInfoSheet()}
  </div>`;
};
window.renderSquaresStart = () => {
  stopBarcodeScanner(); applySquaresTheme();
  app.innerHTML = `
  <div class="home">
    <div class="game-entry-logo entry-squares small">${squaresLogo()}</div>
    <p class="home-title">ابدأ لعبة</p>
    <p class="home-sub">فريقان على نفس الجهاز، أو غرفة لصديقك يدخلها من جهازه</p>
    <button class="create-btn" onclick="sqChooseMode('same')">
      <span class="btn-icon">${ICONS.phone}</span>
      <span class="btn-text">نفس الجهاز<small>الفريق الأول والثاني هنا، كل واحد يختار اسمه ولونه</small></span>
    </button>
    <button class="menu-card" onclick="sqChooseMode('online')">
      <span class="btn-icon">${ICONS.users}</span>
      <span class="btn-text">إنشاء غرفة لصديق<small>تكتب اسمك ولونك وتختار الأسئلة، ويطلع لك باركود وكود</small></span>
    </button>
    <button class="ghost" onclick="renderSquaresHome()" style="width:100%">رجوع</button>
  </div>`;
};
let sqSetupStep = 1;
window.sqChooseMode = m => { sqMode = m; sqSetupStep = 1; errorMsg = ''; renderSquaresSetup(); };
window.sqSetupNext = () => { sqSaveNames(); sqSetupStep = 2; renderSquaresSetup(); };
window.sqSetupBack = () => { sqSaveNames(); sqSetupStep = 1; renderSquaresSetup(); };

function sqTimeChips(team) {
  return `<div class="chips">${SQ.TIMES.map(t =>
    `<button class="${sqSetup.times[team] === t ? 'selected' : ''}" onclick="sqSetTime(${team},${t})">${t} ثانية</button>`).join('')}</div>`;
}
window.sqSetTime = (team, t) => { sqSaveNames(); sqSetup.times[team] = t; renderSquaresSetup(); };
window.sqToggleCat = id => {
  sqSaveNames();
  const i = sqSetup.cats.indexOf(id);
  if (i >= 0) sqSetup.cats.splice(i, 1);
  else if (sqSetup.cats.length < 5) sqSetup.cats.push(id);
  renderSquaresSetup();
};
window.sqNameTyped = (i, v) => { sqSetup.names[i] = v; persistName('squares', i, v); };
function sqSaveNames() {
  for (const i of [0, 1]) {
    const el = document.getElementById('sqName' + i);
    if (el) { sqSetup.names[i] = el.value; persistName('squares', i, el.value); }
  }
}
// 10-colour picker. The other team's colour is locked (disabled),
// so the two teams can never end up with the same colour.
function sqColorPicker(selected, taken, handler) {
  return `<div class="sq-color-grid">${SQ.TEAM_COLORS.map(c => {
    const isTaken = c.id === taken;
    const isSel = c.id === selected;
    return `<button type="button" class="sq-color ${isSel ? 'selected' : ''} ${isTaken ? 'taken' : ''}"
      ${isTaken ? 'disabled' : `onclick="${handler}('${c.id}')"`}
      aria-pressed="${isSel}" aria-label="لون ${c.label}${isTaken ? '، مأخوذ' : ''}">
      <span class="sq-color-dot" style="background:linear-gradient(150deg,${c.hex},${c.hex2});color:${c.dark ? '#3a2a00' : '#fff'}">${isSel ? '✓' : isTaken ? '✕' : ''}</span>
      <span class="sq-color-name">${c.label}</span>
      ${isTaken ? '<span class="sq-color-taken">مأخوذ</span>' : ''}
    </button>`;
  }).join('')}</div>`;
}
window.sqSetColor = (team, color) => {
  sqSaveNames();
  if (sqSetup.colors[1 - team] === color) return; // locked for the other team
  sqSetup.colors[team] = color;
  try { localStorage.setItem('ana-sq-color-' + team, color); } catch { /* ignore */ }
  renderSquaresSetup();
};
window.sqSetColor0 = c => sqSetColor(0, c);
window.sqSetColor1 = c => sqSetColor(1, c);
window.sqJoinColor = color => { joinColor = color; renderJoinSquares(); };
const sqDot = colorId => {
  const c = SQ.colorMeta(colorId);
  return `<span class="sq-dot" style="background:${c.hex}"></span>`;
};

// Rich glossy 3D picture for each question category (v19 redo):
// generated artwork in-repo, no text in the images.
function catArt(id) {
  // Rich glossy 3D picture per category (generated artwork, no text).
  const known = ['general','medicine','math','sports','proverbs','seerah','capitals','maps','history','cars'];
  const file = known.includes(id) ? id : 'general';
  return `<img class="sq-cat-art" src="assets/cat-${file}.webp?v=19" alt="" width="440" height="343" loading="lazy">`;
}

function renderSquaresSetup() {
  applySquaresTheme();
  const onlineCreate = sqMode === 'online';
  const catsOk = sqSetup.cats.length === 5;
  if (sqSetupStep === 1) {
    app.innerHTML = `
    <h1>${SQUARES_NAME} · ${onlineCreate ? 'إنشاء غرفة' : 'نفس الجهاز'}</h1>
    ${errorMsg ? `<p class="error">${esc(errorMsg)}</p>` : ''}
    <div class="panel">
      <h2>${onlineCreate ? 'اسم فريقك ولونه' : 'الفريق الأول: الاسم واللون'}</h2>
      <input type="text" id="sqName0" maxlength="24" placeholder="الفريق الأول" value="${esc(sqSetup.names[0])}" oninput="sqNameTyped(0,this.value)">
      ${sqColorPicker(sqSetup.colors[0], onlineCreate ? null : sqSetup.colors[1], 'sqSetColor0')}
      ${onlineCreate ? '<p class="muted">صاحبك يختار اسمه ولونه بنفسه لما يدخل، وما يقدر ياخذ لونك</p>' : `<h2>الفريق الثاني: الاسم واللون</h2>
      <input type="text" id="sqName1" maxlength="24" placeholder="الفريق الثاني" value="${esc(sqSetup.names[1])}" oninput="sqNameTyped(1,this.value)">
      ${sqColorPicker(sqSetup.colors[1], sqSetup.colors[0], 'sqSetColor1')}
      <p class="muted">لون كل فريق مقفل على الثاني، ما يقدرون يختارون نفس اللون</p>`}
      <h2>وقت الإجابة لكل فريق</h2>
      <label>${sqDot(sqSetup.colors[0])}${onlineCreate ? 'وقتك' : 'وقت الفريق الأول'}</label>
      ${sqTimeChips(0)}
      <label>${onlineCreate ? '' : sqDot(sqSetup.colors[1])}وقت الفريق الثاني</label>
      ${sqTimeChips(1)}
      <p></p>
      <button class="primary" onclick="sqSetupNext()">ابدأ</button>
    </div>
    <button class="ghost" onclick="renderSquaresStart()">رجوع</button>`;
    return;
  }
  app.innerHTML = `
    <h1>قوائم الأسئلة</h1>
    ${errorMsg ? `<p class="error">${esc(errorMsg)}</p>` : ''}
    <div class="panel">
      <h2>اختر 5 أنواع أسئلة <span class="muted">(${sqSetup.cats.length}/5)</span></h2>
      <div class="sq-cat-grid">${QBANK.CATEGORIES.map(c => {
        const sel = sqSetup.cats.includes(c.id);
        return `<button class="sq-cat-card ${sel ? 'selected' : ''}" style="--strip:${c.color}" onclick="sqToggleCat('${c.id}')" aria-pressed="${sel}">
          ${sel ? CHECK_BADGE : ''}
          <span class="sq-cat-pic">${catArt(c.id)}</span>
          <span class="sq-cat-name">${esc(c.label)}</span>
        </button>`;
      }).join('')}</div>
      <p class="muted">تتوزع 5 أسئلة من كل نوع على المربعات الـ25، وما أحد يعرف وش داخل الرقم</p>
      <button class="primary" ${catsOk ? '' : 'disabled'} onclick="sqStart()">${onlineCreate ? 'إنشاء الغرفة' : 'ابدأ اللعب'}</button>
      ${catsOk ? '' : '<p class="muted">اختر 5 أنواع عشان تبدأ</p>'}
    </div>
    <button class="ghost" onclick="sqSetupBack()">رجوع للأسماء والألوان</button>`;
}

window.sqStart = async () => {
  sqSaveNames(); errorMsg = '';
  if (sqSetup.cats.length !== 5) return;
  if (sqMode === 'same') {
    sqState = SQ.newGame({
      names: [(sqSetup.names[0] || '').trim() || 'الفريق الأول',
              (sqSetup.names[1] || '').trim() || 'الفريق الثاني'],
      colors: sqSetup.colors,
      times: sqSetup.times, categories: sqSetup.cats,
    }, QBANK);
    sqSteal = false;
    return renderSquares();
  }
  try {
    const data = await api('/api/rooms', { body: {
      game: 'squares',
      name: (sqSetup.names[0] || '').trim() || 'الفريق الأول',
      color: sqSetup.colors[0],
      categories: sqSetup.cats, times: sqSetup.times,
    } });
    online = { code: data.code, token: data.token, poll: null };
    try { localStorage.setItem('ana-token-' + data.code, data.token); } catch { /* ignore */ }
    game = data.room;
    sqSteal = false;
    renderGame(); startPoll();
  } catch (e) { errorMsg = e.message; renderSquaresSetup(); }
};

function renderJoinSquares() {
  applySquaresTheme();
  const cats = (joinPreview.categories || []).map(id => sqCatMeta(id).label).join('، ');
  const hostColor = joinPreview.hostColor || 'blue';
  if (!joinColor || joinColor === hostColor) {
    joinColor = (SQ.TEAM_COLORS.find(c => c.id !== hostColor) || {}).id || 'red';
  }
  app.innerHTML = `
    <h1>الدخول بكود أو باركود</h1>
    ${errorMsg ? `<p class="error">${esc(errorMsg)}</p>` : ''}
    <div class="panel"><h2>ادخل لعبة صاحبك · ${SQUARES_NAME}</h2>
      <label>كود الغرفة (8 حروف وأرقام)</label>
      <input type="text" id="joinCode" maxlength="8" style="direction:ltr;letter-spacing:3px" value="${esc((joinForm.code || joinCodePrefill).toUpperCase())}" placeholder="XXXXXXXX" oninput="joinCodeChanged(this.value)">
      <p class="status-pill">أنواع الأسئلة: <b>${esc(cats)}</b><br>وقت صاحب الغرفة ${joinPreview.times[0]} ثانية · وقتك ${joinPreview.times[1]} ثانية</p>
      <label>اسم فريقك</label>
      <input type="text" id="joinName" maxlength="24" placeholder="الفريق الثاني" value="${esc(joinForm.name)}" oninput="joinNameTyped(this.value)">
      <label>لون فريقك</label>
      ${sqColorPicker(joinColor, hostColor, 'sqJoinColor')}
      <p class="muted">لون صاحب الغرفة (${esc(SQ.colorMeta(hostColor).label)}) مقفل، اختر لونًا ثانيًا</p>
      <p></p><button class="primary" onclick="joinRoom()">دخول اللعبة</button>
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

function sqView() {
  if (sqState) return SQ.view(sqState, null);
  return game;
}
function sqActor(v) {
  // Who may act now: chooser, then each answerer in turn. Revealing
  // and adjudication (team name / both-wrong) belong to the room
  // host online; on the same device either player presses them.
  if (v.phase === 'choose') return v.starter;
  if (v.phase === 'answer') return v.turn;
  if (v.phase === 'awaitReveal' || v.phase === 'reveal') return 0;
  return null;
}
function sqCanAct(v) {
  const actor = sqActor(v);
  if (actor === null) return false;
  if (sqState) return true;
  return v.you === actor;
}

async function sqAct(action, payload) {
  if (sqSubmitting) return;
  sqSubmitting = true;
  try {
    if (sqState) {
      const now = Date.now();
      if (action === 'choose') SQ.chooseCell(sqState, QBANK, sqState.starter, payload.cell, now);
      else if (action === 'done') SQ.finishAnswering(sqState, sqState.turn, now);
      else if (action === 'reveal') SQ.revealAnswer(sqState);
      else if (action === 'award') SQ.awardSquare(sqState, payload.team, now);
      else if (action === 'bothWrong') SQ.bothWrong(sqState, QBANK, now);
      else if (action === 'options') SQ.useOptions(sqState, sqState.starter);
      else if (action === 'change') SQ.useChange(sqState, QBANK, sqState.starter, now);
      else if (action === 'unarm') SQ.disarmCard(sqState, sqState.starter);
      else if (action === 'steal') SQ.useSteal(sqState, sqState.starter, payload.cell, now);
    } else {
      game = (await api(`/api/rooms/${online.code}/sq`, { body: { action, ...payload } })).room;
    }
    if (action !== 'options' && action !== 'change' && action !== 'unarm') sqSteal = false;
  } catch (e) {
    alert(e.message);
  } finally {
    sqSubmitting = false;
  }
  renderSquares();
}
window.sqCell = cell => {
  const v = sqView();
  if (!sqCanAct(v)) return;
  if (sqSteal) return sqAct('steal', { cell });
  if (v.phase === 'choose') return sqAct('choose', { cell });
};
// Verbal flow: «جاوبت» ends my turn, then إظهار الإجابة, then the
// winning team's name (in its colour) takes the square.
window.sqDone = () => sqAct('done', {});
window.sqReveal = () => sqAct('reveal', {});
window.sqAward = team => sqAct('award', { team });
window.sqBothWrong = () => sqAct('bothWrong', {});
window.sqCard = card => {
  const v = sqView();
  if (!v || v.phase !== 'choose' || !sqCanAct(v)) return;
  if (card === 'steal') { sqSteal = !sqSteal; return renderSquares(); }
  sqSteal = false;
  if (v.pendingCard && v.pendingCard.card === card) return sqAct('unarm', {});
  sqAct(card, {});
};

function sqTeamBox(v, i) {
  const t = v.teams[i];
  const c = SQ.colorMeta(t.color);
  const isStarter = v.phase === 'choose' && v.starter === i;
  return `<div class="sq-team ${isStarter ? 'turn' : ''}" style="border-top:6px solid ${c.hex}">
    <div class="sq-team-head"><span class="sq-team-name">${sqDot(t.color)}<span class="tname">${esc(t.name)}</span></span>
    ${isStarter ? '<span class="turn-badge">يبدأ</span>' : ''}</div>
    <div class="sq-team-points"><b>${t.points}</b><span>نقطة</span></div>
  </div>`;
}

function sqBoard(v) {
  const canAct = sqCanAct(v);
  let cells = '';
  for (let row = 4; row >= 0; row--) {
    for (let col = 0; col < 5; col++) {
      const idx = row * 5 + col;
      const owner = v.board[idx];
      const isAvail = v.phase === 'choose' && v.available.includes(idx);
      const isStealTarget = sqSteal && owner !== null && owner !== v.starter;
      const clickable = canAct && ((isAvail && !sqSteal) || isStealTarget);
      const ownerStyle = owner !== null
        ? `style="background:linear-gradient(150deg,${SQ.colorMeta(v.teams[owner].color).hex},${SQ.colorMeta(v.teams[owner].color).hex2});color:${SQ.colorMeta(v.teams[owner].color).dark ? '#3a2a00' : '#fff'};border-color:${SQ.colorMeta(v.teams[owner].color).hex2}"`
        : '';
      const cls = [
        'sq-cell',
        owner !== null ? 'owned' : '',
        isAvail && !sqSteal ? 'avail' : '',
        owner === null && v.phase === 'choose' && !isAvail ? 'locked' : '',
        isStealTarget ? 'steal-target' : '',
        v.cell === idx ? 'current' : '',
        v.winLine && v.winLine.includes(idx) ? 'win' : '',
      ].join(' ');
      cells += `<button class="${cls}" ${ownerStyle} ${clickable ? `onclick="sqCell(${idx})"` : 'disabled'} aria-label="مربع ${idx + 1}">
        <span class="sq-num">${idx + 1}</span>
      </button>`;
    }
  }
  return `<div class="sq-board">${cells}</div>`;
}

const SQ_CARDS = [
  ['options', 'خيارات', 'تطلع لك 4 خيارات في سؤالك', 'question'],
  ['change', 'تغيير سؤال', 'يتبدل سؤال الرقم اللي تختاره', 'swap'],
  ['steal', 'أخذ مربع', 'تاخذ مربعًا من الخصم', 'hand'],
];
function sqActionBar(v) {
  if (v.phase === 'finished' || v.phase === 'waiting') return '';
  const starter = v.starter;
  const t = v.teams[starter];
  const c = SQ.colorMeta(t.color);
  const beforeNumber = v.phase === 'choose';
  const mine = sqCanAct(v);
  const oppSquares = v.teams[1 - starter].squares;
  const cards = SQ_CARDS.map(([card, label, desc, icon]) => {
    const cost = SQ.CARD_COSTS[card];
    const used = !t.cards[card];
    const armed = (v.pendingCard && v.pendingCard.card === card) || (card === 'steal' && sqSteal);
    const afford = t.points >= cost;
    let state, enabled = false;
    if (used) state = 'استُخدم ✗';
    else if (!beforeNumber) state = 'قبل اختيار الرقم بس';
    else if (!mine) state = 'دور الفريق الثاني';
    else if (armed) { state = card === 'steal' ? 'اختر مربع الخصم' : 'مختار ✓ اضغط للإلغاء'; enabled = true; }
    else if (!afford) state = 'نقاطك ما تكفي';
    else if (card === 'steal' && oppSquares === 0) state = 'الخصم ما عنده مربعات';
    else { state = 'اضغط للاختيار'; enabled = true; }
    return `<button class="sq-action-card ${used ? 'used' : ''} ${armed ? 'armed' : ''}"
      style="--team:${c.hex};--team2:${c.hex2}" ${enabled ? `onclick="sqCard('${card}')"` : 'disabled'}
      aria-pressed="${!!armed}">
      <span class="sq-action-icon">${ICONS[icon]}</span>
      <span class="sq-action-name">${label}</span>
      <span class="sq-action-cost">${cost} نقاط</span>
      <span class="sq-action-desc">${desc}</span>
      <span class="sq-action-state">${state}</span>
    </button>`;
  }).join('');
  return `<div class="sq-actions-wrap">
    <p class="sq-actions-title">${sqDot(t.color)}أكشن كارد ${esc(t.name)}${beforeNumber ? ' — اختر كرتًا (اختياري) ثم اختر الرقم' : ''}</p>
    <div class="sq-actions">${cards}</div>
  </div>`;
}

function sqEventLine(v) {
  const e = v.lastEvent;
  if (!e) return '';
  if (e.type === 'bothWrong' && v.phase === 'answer') return 'الاثنين غلط! سؤال جديد لنفس المربع';
  if (e.type === 'steal') return `${v.teams[e.team].name} أخذ مربع ${e.cell + 1} من الخصم`;
  if (e.type === 'change' && v.phase === 'answer') return `${v.teams[e.team].name} غيّر السؤال`;
  if (e.type === 'options' && v.phase === 'answer') return `${v.teams[e.team].name} فعّل كرت الخيارات`;
  return '';
}

// Question modal (v19): choosing a square opens the question in the
// CENTER over the board. No typing — teams answer out loud on their
// own timers, then «إظهار الإجابة», then press the winning team's
// name in its colour to give them the square.
function sqQuestionModal(v) {
  if (!v.question) return '';
  if (!['answer', 'awaitReveal', 'reveal'].includes(v.phase)) return '';
  const cat = sqCatMeta(v.question.cat);
  const mine = sqCanAct(v);
  const hostOnly = !sqState && v.you !== 0;
  let body = '';
  if (v.phase === 'answer') {
    const turnTeam = v.teams[v.turn];
    const first = v.answers[v.starter];
    const isSecond = v.turn !== v.starter;
    body = `
      <div class="sq-timer-wrap">
        <div class="sq-timer-ring" id="sqTimerRing"><span id="sqTimerNum"></span></div>
        <div class="sq-timer-side">
          <div class="sq-timer"><div class="sq-timer-bar" id="sqTimerBar"></div></div>
          <p class="sq-timer-num">دور <b style="color:${SQ.colorMeta(turnTeam.color).hex}">${esc(turnTeam.name)}</b> يجاوب بصوته${first ? ` · ${esc(v.teams[v.starter].name)} جاوب خلاص` : ''}</p>
        </div>
      </div>
      ${v.choices ? `<p class="sq-choices-title">خياراتك:</p><div class="sq-choices">${v.choices.map(c =>
        `<span class="sq-choice">${esc(c)}</span>`).join('')}</div>` : ''}
      ${mine
        ? `<button class="primary sq-done-btn" onclick="sqDone()">${isSecond ? 'جاوبت' : 'جاوبت، دور ' + esc(v.teams[1 - v.turn].name)}</button>
           <p class="sq-modal-note">جاوب بصوتك قبل ما يخلص وقتك، وما تقدر تقول نفس جواب الفريق الثاني</p>`
        : `<div class="spinner"></div><p class="sq-modal-note">ننتظر ${esc(turnTeam.name)} يجاوب…</p>`}`;
  } else if (v.phase === 'awaitReveal') {
    body = `
      <p class="sq-modal-note big">جاوب الفريقان بصوتهم</p>
      ${hostOnly
        ? '<div class="spinner"></div><p class="sq-modal-note">ننتظر صاحب الغرفة يظهر الإجابة…</p>'
        : '<button class="primary sq-done-btn" onclick="sqReveal()">إظهار الإجابة</button>'}`;
  } else if (v.phase === 'reveal') {
    body = `
      <p class="sq-correct-answer">الجواب الصحيح: <b>${esc(v.question.answer)}</b></p>
      <p class="sq-modal-note big">من جاوب صح؟ اضغط اسم فريقه</p>
      <div class="sq-award-row">${v.teams.map((t, i) => {
        const c = SQ.colorMeta(t.color);
        return `<button class="sq-award-btn" ${hostOnly ? 'disabled' : `onclick="sqAward(${i})"`}
          style="background:linear-gradient(150deg,${c.hex},${c.hex2});color:${c.dark ? '#3a2a00' : '#fff'}">
          <span class="sq-award-name">${esc(t.name)}</span>
          <small>ياخذ المربع + نقطة</small>
        </button>`;
      }).join('')}</div>
      ${hostOnly
        ? '<div class="spinner"></div><p class="sq-modal-note">ننتظر صاحب الغرفة يحدد من ياخذ المربع…</p>'
        : '<button class="sq-bothwrong-btn" onclick="sqBothWrong()">الاثنين غلط — سؤال جديد لنفس المربع</button>'}`;
  }
  return `<div class="sq-modal-overlay">
    <div class="sq-modal" role="dialog" aria-modal="true" aria-label="سؤال مربع ${v.cell + 1}">
      <div class="sq-modal-head">
        <span class="sq-q-cat" style="background:${cat.color}">${esc(cat.label)}</span>
        <span class="sq-modal-cell">مربع ${v.cell + 1}</span>
      </div>
      <p class="sq-q-text">${esc(v.question.q)}</p>
      ${body}
    </div>
  </div>`;
}

function renderSquares() {
  const v = sqView();
  if (!v) return renderPlatform();
  applySquaresTheme();
  if (v.phase === 'waiting') return renderSquaresWaiting(v);
  const mine = sqCanAct(v);
  const event = sqEventLine(v);
  let panel = '';
  if (v.phase === 'choose') {
    panel = `<p class="status-pill">${sqSteal
      ? `اختر مربعًا للفريق الثاني تأخذه يا ${esc(v.teams[v.starter].name)}`
      : `دور <b>${esc(v.teams[v.starter].name)}</b> يختار رقمًا من تحت${v.pendingCard ? ' — الأكشن مختار ويتطبق على سؤاله' : ''}`}${mine ? '' : ' · ننتظره'}</p>`;
  } else if (v.phase === 'finished') {
    const w = v.winner;
    panel = `<div class="panel sq-question">
      <p class="sq-winner">${w === null ? 'تعادل!' : '★ فاز ' + esc(v.teams[w].name)}</p>
      <p class="muted">${v.winLine ? 'كمّل خط خمسة كامل' : 'امتلأت اللوحة، والفوز للأكثر مربعات'} ·
      مربعات ${v.teams[0].squares} - ${v.teams[1].squares} · نقاط ${v.teams[0].points} - ${v.teams[1].points}</p>
      <button class="primary" onclick="renderSquaresHome()">العب مرة ثانية</button>
      <button class="ghost" style="width:100%" onclick="renderPlatform()">رجوع للمنصة</button>
    </div>`;
  }
  app.innerHTML = `
    <button class="ghost back-platform" onclick="renderPlatform()">رجوع للمنصة</button>
    <h1>${SQUARES_NAME}</h1>
    <div class="sq-scorebar">${sqTeamBox(v, 0)}${sqTeamBox(v, 1)}</div>
    ${event ? `<p class="status-pill">${esc(event)}</p>` : ''}
    ${sqBoard(v)}
    ${sqActionBar(v)}
    ${panel}
    ${sqQuestionModal(v)}`;
  startSqTimer(v);
}

function startSqTimer(v) {
  stopSqTimer();
  if (!v || v.phase !== 'answer' || !v.deadline) return;
  const total = v.times[v.turn] * 1000;
  const tick = () => {
    const left = v.deadline - Date.now();
    const num = document.getElementById('sqTimerNum');
    const bar = document.getElementById('sqTimerBar');
    const secs = Math.max(0, Math.ceil(left / 1000));
    if (num) num.textContent = secs;
    const pct = Math.max(0, Math.min(100, left / total * 100));
    if (bar) {
      bar.style.width = pct + '%';
      bar.classList.toggle('low', left < 5000);
    }
    const ring = document.getElementById('sqTimerRing');
    if (ring) {
      const col = left < 5000 ? '#dc2626' : '#16a34a';
      ring.style.background = `conic-gradient(${col} ${pct}%, rgba(0,0,0,.08) ${pct}%)`;
      ring.classList.toggle('low', left < 5000);
    }
    if (left <= 0) {
      stopSqTimer();
      // Whoever's clock ran out is done; the other team answers next
      // (or the answer can be revealed). Online, the server clock is
      // the guard even if a tab is closed.
      if (sqState) sqAct('done', {});
      else if (v.you === v.turn) sqAct('done', {});
    }
  };
  tick();
  sqTimerInt = setInterval(tick, 200);
}

function renderSquaresWaiting(v) {
  stopSqTimer(); applySquaresTheme();
  const link = `${location.origin}${location.pathname}?room=${online.code}`;
  const cats = v.categories.map(id => sqCatMeta(id).label).join('، ');
  app.innerHTML = `
    <h1>غرفتك جاهزة · ${SQUARES_NAME}</h1>
    <p class="muted">أنواع الأسئلة: <b>${esc(cats)}</b> · وقتك ${v.times[0]} ثانية ووقت صاحبك ${v.times[1]} ثانية<br>
    فريقك ${sqDot(v.teams[0].color)}<b>${esc(v.teams[0].name)}</b> بلون ${esc(SQ.colorMeta(v.teams[0].color).label)}، وصاحبك يختار لونه لما يدخل<br>
    خلّ صاحبك يمسح الباركود بكاميرا جواله، أو يفتح رابط الدخول، أو يكتب الكود في اللعبة</p>
    <div class="code-big">${esc(online.code)}</div>
    <div id="qr"></div>
    <button class="primary" onclick="copyInvite()">نسخ رابط الدخول</button>
    <div class="spinner"></div><p class="muted">ننتظر صاحبك يدخل…</p>
    <button class="ghost" onclick="renderPlatform()">إلغاء</button>`;
  const qrEl = document.getElementById('qr');
  if (window.QRCode) new QRCode(qrEl, { text: link, width: 220, height: 220 });
  else qrEl.innerHTML = `<p class="muted" style="direction:ltr;word-break:break-all">${esc(link)}</p>`;
}


// Auto-update: check the server version on open and whenever the app
// returns to the foreground. Reload once per new version, and never
// interrupt a live room/auction: if a game is on screen the reload is
// deferred until the player is back on a menu/setup screen.
let pendingVersion = null;
function maybeReloadForUpdate() {
  if (!pendingVersion || pendingVersion <= APP_VERSION) return;
  if (game || online || sqState) return; // live room/game: wait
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

renderPlatform();
checkForUpdate();
if (joinCodePrefill) { mode = 'online'; joinScreen = true; joinForm.code = joinCodePrefill.toUpperCase(); renderJoin(); fetchJoinPreview(); }
