'use strict';
const { players, categories, pools, poolPlayers } = window.ANA_PLAYERS;
const L = window.ANA_LOGIC;
const app = document.getElementById('app');
const POS_AR = { GK: 'حارس', DEF: 'مدافع', MID: 'وسط', FWD: 'مهاجم' };

let mode = null;            // computer | same | online
let setup = { pool: 'random', budget: 25, names: ['', ''], formations: ['1-2-1', '1-2-1'] };
let game = null;            // local game state (same shape as server room view)
let online = null;          // { code, token, poll }
let joinCodePrefill = new URLSearchParams(location.search).get('room') || '';
let joinScreen = false;     // true: show only the code-entry screen
let joinForm = { code: '', name: '' };
let errorMsg = '';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = id => players.find(p => p.id === id);

const ANA_LOGO = `
<svg viewBox="0 0 360 158" role="img" aria-label="ANA" direction="ltr">
  <defs>
    <linearGradient id="anaN" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f5c542"/><stop offset=".55" stop-color="#a8b83a"/><stop offset="1" stop-color="#159a4c"/>
    </linearGradient>
  </defs>
  <polygon points="180,4 186.5,22 205,22.5 190.5,33.5 195.5,52 180,41.5 164.5,52 169.5,33.5 155,22.5 173.5,22" fill="#f5c542" stroke="#d9a400" stroke-width="2" stroke-linejoin="round"/>
  <g font-family="'IBM Plex Sans Arabic',system-ui,sans-serif" font-size="96" font-weight="700" font-style="italic" letter-spacing="2">
    <text x="34" y="122" fill="currentColor">A</text>
    <text x="126" y="122" fill="url(#anaN)">N</text>
    <text x="224" y="122" fill="currentColor">A</text>
  </g>
  <line x1="26" y1="140" x2="334" y2="140" stroke="#159a4c" stroke-width="4" stroke-linecap="round"/>
  <circle cx="180" cy="140" r="11" fill="none" stroke="#159a4c" stroke-width="3.5"/>
  <g>
    <circle cx="322" cy="128" r="15" fill="#ffffff" stroke="#14261b" stroke-width="2.5"/>
    <polygon points="322,120 329,125 326.5,133 317.5,133 315,125" fill="#14261b"/>
    <path d="M322 113v7M337 122l-8 3M332 139l-5.5-6M312 139l5.5-6M307 122l8 3" stroke="#14261b" stroke-width="2"/>
  </g>
</svg>`;

const ICONS = {
  formation: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/><circle cx="8.5" cy="19" r="2.2"/><circle cx="15.5" cy="19" r="2.2"/></svg>',
  gavel: '<svg viewBox="0 0 24 24"><path d="m13.5 4.5 6 6M11 7l6 6M8.5 9.5l6 6M12.8 13.2 5 21M3 21h7"/></svg>',
  trophy: '<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 5H4.5a2.5 2.5 0 0 0 2.6 4.4M17 5h2.5a2.5 2.5 0 0 1-2.6 4.4M12 14v3M8.5 20.5h7M10 17h4l.7 3.5H9.3L10 17Z"/></svg>',
  users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4"/><path d="M3.5 19.5c.7-3 2.8-4.5 5.5-4.5s4.8 1.5 5.5 4.5M16 5.2a3.4 3.4 0 0 1 0 5.9M17.8 15.3c1.6.7 2.5 2.1 2.9 4.2"/></svg>',
  barcode: '<svg viewBox="0 0 24 24"><path d="M4 7V5.5A1.5 1.5 0 0 1 5.5 4H7M17 4h1.5A1.5 1.5 0 0 1 20 5.5V7M20 17v1.5a1.5 1.5 0 0 1-1.5 1.5H17M7 20H5.5A1.5 1.5 0 0 1 4 18.5V17M7.5 8v8M11 8v8M14 8v8M16.8 8v8"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M10.8 18.8h2.4"/></svg>',
  cpu: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 6V3M15 6V3M9 21v-3M15 21v-3M6 9H3M6 15H3M21 9h-3M21 15h-3"/></svg>',
};

function playerCard(p, extra) {
  if (!p) return '<div class="card" style="background:#374151"><div class="card-body">—</div></div>';
  const cat = categories[p.cat] || categories.europe;
  const initials = p.en.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const photo = p.photo
    ? `<span class="initials" aria-hidden="true">${esc(initials)}</span><img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="eager" fetchpriority="high" onerror="this.remove()">`
    : `<span class="initials" aria-hidden="true">${esc(initials)}</span>`;
  return `<div class="card" style="background:linear-gradient(165deg,${cat.color},${cat.color2})">
    <div class="card-photo">
      <div class="rating"><div class="num">${p.rating}</div><span class="pos">${POS_AR[p.pos] || p.pos}</span></div>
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
  const p = pools.find(x => x.id === g.pool);
  if (!p) return '';
  return `<div class="pool-banner">${p.logo ? `<span class="pool-logo"><img src="${esc(p.logo)}" alt="${esc(p.label)}" onerror="this.parentNode.remove()"></span>` : ''}<span>${esc(p.label)}</span></div>`;
}

function moneyBar(g) {
  return `<div class="moneybar">${g.teams.map((t, i) => `
    <div class="money ${g.phase === 'auction' && g.turn === i ? 'turn' : ''}">
      <div class="tname">${esc(t.name)}</div>
      <div class="big">${t.money} ريال</div>
      <div class="sub">صرف ${t.spent} • لاعبين ${t.squad.length}/5</div>
    </div>`).join('')}</div>`;
}

function pitch(t) {
  const [d, m, f] = t.formation.split('-').map(Number);
  const lines = [['FWD', f], ['MID', m], ['DEF', d], ['GK', 1]];
  const used = new Set();
  const rows = lines.map(([pos, count]) => {
    const slots = [];
    for (let i = 0; i < count; i++) {
      let p = t.squad.find(x => x.pos === pos && !used.has(x.id))
           || t.squad.find(x => !used.has(x.id));
      if (p) used.add(p.id);
      slots.push(`<div class="slot">${p ? `<b>${esc(p.name)}</b>${p.rating}` : '—'}</div>`);
    }
    return `<div class="row">${slots.join('')}</div>`;
  }).join('');
  return `<div class="pitch">${rows}</div>`;
}

function squadsHtml(g) {
  return g.teams.map(t => `<div class="squad"><h3>${esc(t.name)} <span class="muted">(${esc(t.formation)})</span></h3>
    ${t.squad.length ? t.squad.map(p => `<span class="chip">${esc(p.name)} ${p.rating}</span>`).join('') : '<span class="muted">لسه ما عنده لاعبين</span>'}
  </div>`).join('');
}

// ---------- Home ----------
function renderHome() {
  stopPoll();
  game = null; online = null; errorMsg = ''; joinScreen = false;
  app.innerHTML = `
    <div class="logo">${ANA_LOGO}</div>
    <h1>مزاد النجوم</h1>
    <p class="tagline">كوّن تشكيلتك من خمسة لاعبين بالمزاد… والأقوى يفوز</p>
    <div class="steps">
      <div class="step"><div class="icon">${ICONS.formation}</div><div>اختر فريقك وتشكيلتك</div></div>
      <div class="step"><div class="icon">${ICONS.gavel}</div><div>سوم على النجوم بميزانيتك</div></div>
      <div class="step"><div class="icon">${ICONS.trophy}</div><div>الأقوى يفوز بالمباراة</div></div>
    </div>
    <button class="create-btn" onclick="chooseMode('online')">${ICONS.users}إنشاء لعبة مع صاحبك</button>
    <button class="join-card" onclick="chooseJoin()">
      <span class="icon">${ICONS.barcode}</span>
      <span>الدخول بكود أو باركود<small>ادخل لعبة صاحبك بالكود</small></span>
      <span class="chev">‹</span>
    </button>
    <div class="mode-row">
      <button class="mode-btn" onclick="chooseMode('same')"><span class="icon">${ICONS.phone}</span><br>نفس الجوال<small>لاعبان يتناوبون السوم من نفس الجوال</small></button>
      <button class="mode-btn" onclick="chooseMode('computer')"><span class="icon">${ICONS.cpu}</span><br>ضد الكمبيوتر<small>العب لحالك الحين</small></button>
    </div>
    <div class="panel"><h2>كيف تفوز؟</h2>
      <p>قوة تشكيلتك هي <b>متوسط طاقة لاعبينك الخمسة</b>. بعد خمس جولات مزاد تلعب التشكيلتان مباراة، و<b>الأقوى يفوز دائمًا</b> بدون حظ. كل ما كبر فرق القوة زادت أهداف الفائز، وإذا تساوت القوة تمامًا تنتهي 1-1. الفلوس المتبقية ما تأثر على الفوز، فاصرفها بحكمة على النجوم.</p>
      <p class="muted">اللي يكسب السوم يدفع من ميزانيته، والثاني ياخذ لاعب عشوائي مجانًا.</p>
    </div>`;
}
window.chooseMode = m => { mode = m; joinScreen = false; renderSetup(); };
window.chooseJoin = () => { mode = 'online'; joinScreen = true; joinForm.code = joinCodePrefill.toUpperCase(); renderSetup(); };

// ---------- Setup ----------
function renderSetup() {
  const joinOnly = mode === 'online' && (joinScreen || joinCodePrefill);
  const twoNames = mode === 'same';
  app.innerHTML = `
    <h1>${joinOnly ? 'الدخول بكود أو باركود' : mode === 'online' ? 'إنشاء لعبة مع صاحبك' : mode === 'computer' ? 'ضد الكمبيوتر' : 'نفس الجوال'}</h1>
    ${errorMsg ? `<p class="error">${esc(errorMsg)}</p>` : ''}
    ${joinOnly ? `
      <div class="panel"><h2>ادخل لعبة صاحبك</h2>
        <label>كود الغرفة (8 حروف وأرقام)</label>
        <input type="text" id="joinCode" maxlength="8" style="direction:ltr;letter-spacing:3px" value="${esc((joinForm.code || joinCodePrefill).toUpperCase())}" placeholder="XXXXXXXX">
        <label>اسم فريقك</label>
        <input type="text" id="joinName" maxlength="24" placeholder="اسم فريقك" value="${esc(joinForm.name)}">
        <label>تشكيلتك</label>
        <div class="chips" id="joinFormation">${L.FORMATIONS.map(f => `<button class="${setup.formations[1] === f ? 'selected' : ''}" onclick="setFormation(1,'${f}')">${f}</button>`).join('')}</div>
        <p></p><button class="primary" onclick="joinRoom()">دخول اللعبة بالكود</button>
        <p class="muted">أو امسح باركود صاحبك بكاميرا جوالك وبيفتح رابط الغرفة هنا على طول.</p>
      </div>` : ''}
    ${!joinOnly ? `
    <div class="panel">
      <h2>الخطوة 1: اختر مصدر اللاعبين</h2>
      <div class="grid">${pools.map(p => `
        <button class="pool-btn ${setup.pool === p.id ? 'selected' : ''}" onclick="setPool('${p.id}')">
          ${p.logo ? `<span class="pool-logo big"><img src="${esc(p.logo)}" alt="${esc(p.label)}" onerror="this.parentNode.remove()"></span>` : `<span class="pool-badge" style="background:${p.color}">${p.badge}</span>`}<br>${p.label}
        </button>`).join('')}</div>
      <h2>الخطوة 2: اسم ${twoNames ? 'الفريق الأول' : 'فريقك'} وتشكيلته</h2>
      <input type="text" id="name0" maxlength="24" placeholder="اسم الفريق" value="${esc(setup.names[0])}">
      <label>التشكيلة</label>
      <div class="chips">${L.FORMATIONS.map(f => `<button class="${setup.formations[0] === f ? 'selected' : ''}" onclick="setFormation(0,'${f}')">${f}</button>`).join('')}</div>
      ${twoNames ? `<h2>الخطوة 3: اسم الفريق الثاني وتشكيلته</h2>
      <input type="text" id="name1" maxlength="24" placeholder="اسم الفريق الثاني" value="${esc(setup.names[1])}">
      <label>التشكيلة</label>
      <div class="chips">${L.FORMATIONS.map(f => `<button class="${setup.formations[1] === f ? 'selected' : ''}" onclick="setFormation(1,'${f}')">${f}</button>`).join('')}</div>` : ''}
      <h2>الخطوة ${twoNames ? '4' : '3'}: الميزانية لكل فريق</h2>
      <div class="chips">
        <button class="${setup.budget === 20 ? 'selected' : ''}" onclick="setBudget(20)">20 ريال</button>
        <button class="${setup.budget === 25 ? 'selected' : ''}" onclick="setBudget(25)">25 ريال</button>
      </div>
      <p></p>
      <button class="primary" onclick="startGame()">${mode === 'online' ? 'إنشاء الغرفة' : 'ابدأ المزاد'}</button>
    </div>` : ''}
    <button class="ghost" onclick="renderHome()">رجوع</button>`;
}
window.setPool = id => { saveSetupInputs(); setup.pool = id; renderSetup(); };
window.setBudget = b => { saveSetupInputs(); setup.budget = b; renderSetup(); };
window.setFormation = (i, f) => { saveSetupInputs(); setup.formations[i] = f; renderSetup(); };
function saveSetupInputs() {
  const n0 = document.getElementById('name0'); if (n0) setup.names[0] = n0.value;
  const n1 = document.getElementById('name1'); if (n1) setup.names[1] = n1.value;
  const jc = document.getElementById('joinCode'); if (jc) joinForm.code = jc.value;
  const jn = document.getElementById('joinName'); if (jn) joinForm.name = jn.value;
}

// ---------- Local game ----------
function startLocal() {
  const pool = poolPlayers(setup.pool);
  game = {
    pool: setup.pool, budget: setup.budget, phase: 'auction', round: 1,
    turn: 0, currentBid: 0, highBidder: null, star: null, usedIds: [],
    lastRound: null, result: null,
    teams: [0, 1].map(i => ({
      name: (setup.names[i] || '').trim() || (i === 0 ? 'فريقي' : (mode === 'computer' ? 'الكمبيوتر' : 'الفريق الثاني')),
      formation: setup.formations[i], money: setup.budget, spent: 0, squad: [],
    })),
  };
  localStartRound(pool);
  renderGame();
}
function localStartRound(pool) {
  pool = pool || poolPlayers(game.pool);
  const star = L.pickStar(pool, new Set(game.usedIds));
  game.star = star; game.usedIds.push(star.id);
  game.currentBid = 0; game.highBidder = null;
  game.turn = game.round % 2 === 0 ? 1 : 0;
  game.phase = 'auction';
  maybeComputerTurn();
}
function localFinishRound(buyer, price) {
  const pool = poolPlayers(game.pool);
  const free = L.pickRandomFree(pool, new Set(game.usedIds));
  const freeTo = 1 - buyer;
  const paid = Math.min(price, game.teams[buyer].money);
  game.teams[buyer].money -= paid; game.teams[buyer].spent += paid;
  game.teams[buyer].squad.push(game.star);
  if (free) { game.teams[freeTo].squad.push(free); game.usedIds.push(free.id); }
  game.lastRound = { bought: game.star, price: paid, buyer, free, freeTo };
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
  saveSetupInputs(); errorMsg = '';
  if (mode !== 'online') return startLocal();
  try {
    const data = await api('/api/rooms', { body: { name: setup.names[0], formation: setup.formations[0], pool: setup.pool, budget: setup.budget } });
    online = { code: data.code, token: data.token, poll: null };
    localStorage.setItem('ana-token-' + data.code, data.token);
    game = data.room; game.you = 0;
    renderGame(); startPoll();
  } catch (e) { errorMsg = e.message; renderSetup(); }
};
window.joinRoom = async () => {
  errorMsg = '';
  const code = (document.getElementById('joinCode').value || '').trim().toUpperCase();
  const name = document.getElementById('joinName').value;
  joinForm = { code, name };
  if (code.length !== 8) { errorMsg = 'الكود 8 حروف وأرقام'; joinScreen = true; return renderSetup(); }
  try {
    const data = await api(`/api/rooms/${code}/join`, { body: { name, formation: setup.formations[1] } });
    online = { code: data.code, token: data.token, poll: null };
    localStorage.setItem('ana-token-' + data.code, data.token);
    game = data.room; game.you = 1;
    history.replaceState(null, '', location.pathname);
    renderGame(); startPoll();
  } catch (e) { errorMsg = e.message; joinCodePrefill = code; joinScreen = true; renderSetup(); }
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
  if (g.phase === 'waiting') return renderWaiting(g);
  if (g.phase === 'roundEnd') return renderRoundEnd(g);
  if (g.phase === 'finished') return renderResult(g);
  renderAuction(g);
}
function renderWaiting(g) {
  const link = `${location.origin}${location.pathname}?room=${online.code}`;
  app.innerHTML = `
    <h1>غرفتك جاهزة</h1>
    <p class="muted">خلّ صاحبك يمسح الباركود بكاميرا جواله، أو يفتح رابط الدخول، أو يكتب الكود في اللعبة</p>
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
    <h1>الجولة ${g.round} من 5</h1>
    ${playerCard(g.star)}
    <p class="turn-banner">${g.currentBid
      ? `أعلى سومة ${g.currentBid} ريال من ${esc(g.teams[g.highBidder].name)}`
      : 'لسه ما أحد سام'}<br>
      ${mine ? `دورك يا ${esc(turnTeam.name)}` : `ننتظر ${esc(turnTeam.name)} يسوم…`}</p>
    ${mine ? `
    <div class="bidrow">${deltas.map(d => {
      const amount = g.currentBid + d;
      const left = turnTeam.money - amount;
      return `<button ${left < 0 ? 'disabled' : ''} onclick="doBid(${d})">سوم ${amount}<small>يبقى لك ${left} ريال لو كسبت</small></button>`;
    }).join('')}</div>
    <button class="pass" onclick="doPass()">${g.highBidder === null ? 'ما أبيه، خله لصاحبي' : 'انسحب، خله ياخذه'}</button>`
    : '<div class="spinner"></div>'}
    <div class="panel">${squadsHtml(g)}</div>`;
}
function renderRoundEnd(g) {
  const lr = g.lastRound;
  app.innerHTML = `
    ${moneyBar(g)}
    ${poolBanner(g)}
    <h1>نهاية الجولة ${g.round}</h1>
    <div class="two">
      ${playerCard(lr.bought, `<div class="price">اشتراه ${esc(g.teams[lr.buyer].name)} بـ ${lr.price} ريال</div>`)}
      ${playerCard(lr.free, `<div class="price">لاعب عشوائي مجانًا لـ ${esc(g.teams[lr.freeTo].name)}</div>`)}
    </div>
    <p></p>
    <button class="primary" onclick="doNext()">${g.round >= 5 ? 'شوف النتيجة' : 'الجولة اللي بعدها'}</button>
    <div class="panel">${squadsHtml(g)}</div>`;
}
function renderResult(g) {
  const r = g.result;
  const winnerName = r.winner === null ? null : g.teams[r.winner].name;
  app.innerHTML = `
    <h1>النتيجة النهائية</h1>
    <div class="two">${g.teams.map((t, i) => `
      <div class="result-card ${r.winner === i ? 'winner' : ''}">
        <div class="tname" style="font-weight:900;font-size:19px">${esc(t.name)}</div>
        <div class="goals">${i === 0 ? r.goalsA : r.goalsB}</div>
        <div>قوة التشكيلة: <b>${i === 0 ? r.strengthA : r.strengthB}</b></div>
        <div class="muted">بقي معه ${t.money} ريال</div>
        ${r.winner === i ? '<div class="badge">★ الفائز</div>' : ''}
      </div>`).join('')}</div>
    <div class="panel"><h2>ليش ${winnerName ? 'فاز ' + esc(winnerName) : 'تعادلوا'}؟</h2>
      <p>${r.winner === null
        ? `قوة التشكيلتين متساوية تمامًا (${r.strengthA})، فانتهت المباراة تعادل 1-1.`
        : `قوة تشكيلة ${esc(winnerName)} (${r.winner === 0 ? r.strengthA : r.strengthB}) أعلى من قوة ${esc(g.teams[1 - r.winner].name)} (${r.winner === 0 ? r.strengthB : r.strengthA})، والأقوى يفوز دائمًا بدون حظ. الأهداف تزيد كل ما كبر فرق القوة.`}</p>
    </div>
    ${g.teams.map(t => `<h2 style="text-align:center">${esc(t.name)} (${esc(t.formation)})</h2>${pitch(t)}`).join('')}
    <button class="primary" onclick="renderHome()">العب مرة ثانية</button>`;
}

renderHome();
if (joinCodePrefill) { mode = 'online'; joinScreen = true; joinForm.code = joinCodePrefill.toUpperCase(); renderSetup(); }
