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
let errorMsg = '';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = id => players.find(p => p.id === id);

function playerCard(p, extra) {
  if (!p) return '<div class="card" style="background:#374151">—</div>';
  const cat = categories[p.cat] || categories.europe;
  const initials = p.en.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const avatar = p.photo
    ? `<div class="avatar"><img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy" onerror="this.parentNode.textContent='${esc(initials)}'"></div>`
    : `<div class="avatar" aria-hidden="true">${esc(initials)}</div>`;
  return `<div class="card" style="background:linear-gradient(160deg,${cat.color},${cat.color2})">
    <div class="cat">${esc(cat.label)}</div><div class="rating">${p.rating}</div>
    ${avatar}
    <div class="pname">${esc(p.name)}</div>
    <div class="pen">${esc(p.en)}</div>
    <div class="pos">${POS_AR[p.pos] || p.pos}</div>
    ${extra || ''}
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
  game = null; online = null; errorMsg = '';
  app.innerHTML = `
    <div class="logo"><div class="star">★</div><div class="ana">A<span class="n">N</span>A</div><div class="pitch"></div></div>
    <p class="tagline">كوّن تشكيلتك من خمسة لاعبين بالمزاد… والأقوى يفوز</p>
    <div class="steps">
      <div class="step"><div class="num">1</div><div>اختر فريقك وتشكيلتك</div></div>
      <div class="step"><div class="num">2</div><div>سوم على النجوم بميزانيتك</div></div>
      <div class="step"><div class="num">3</div><div>الأقوى يفوز بالمباراة</div></div>
    </div>
    <button class="mode-btn" onclick="chooseMode('online')">🌐 غرفة أونلاين<small>العب مع صاحبك من جهاز ثاني بكود أو باركود</small></button>
    <button class="mode-btn" onclick="chooseMode('computer')">🤖 ضد الكمبيوتر<small>العب لحالك الحين</small></button>
    <button class="mode-btn" onclick="chooseMode('same')">👥 لاعبان على نفس الجهاز<small>تتناوبون السوم من نفس الجوال</small></button>
    <div class="panel"><h2>كيف تفوز؟</h2>
      <p>قوة تشكيلتك هي <b>متوسط طاقة لاعبينك الخمسة</b>. بعد خمس جولات مزاد تلعب التشكيلتان مباراة، و<b>الأقوى يفوز دائمًا</b> بدون حظ. كل ما كبر فرق القوة زادت أهداف الفائز، وإذا تساوت القوة تمامًا تنتهي 1-1. الفلوس المتبقية ما تأثر على الفوز، فاصرفها بحكمة على النجوم.</p>
      <p class="muted">اللي يكسب السوم يدفع من ميزانيته، والثاني ياخذ لاعب عشوائي مجانًا.</p>
    </div>`;
}
window.chooseMode = m => { mode = m; renderSetup(); };

// ---------- Setup ----------
function renderSetup() {
  const joinOnly = mode === 'online' && joinCodePrefill;
  const twoNames = mode === 'same';
  app.innerHTML = `
    <h1>${mode === 'online' ? 'غرفة أونلاين' : mode === 'computer' ? 'ضد الكمبيوتر' : 'لاعبان على نفس الجهاز'}</h1>
    ${errorMsg ? `<p class="error">${esc(errorMsg)}</p>` : ''}
    ${mode === 'online' ? `
      <div class="panel"><h2>عندك كود غرفة؟ ادخل لعبة صاحبك</h2>
        <label>كود الغرفة (8 حروف وأرقام)</label>
        <input type="text" id="joinCode" maxlength="8" style="direction:ltr;letter-spacing:3px" value="${esc(joinCodePrefill.toUpperCase())}" placeholder="XXXXXXXX">
        <label>اسم فريقك</label>
        <input type="text" id="joinName" maxlength="24" placeholder="اسم فريقك">
        <label>تشكيلتك</label>
        <div class="chips" id="joinFormation">${L.FORMATIONS.map(f => `<button class="${setup.formations[1] === f ? 'selected' : ''}" onclick="setFormation(1,'${f}')">${f}</button>`).join('')}</div>
        <p></p><button class="primary" onclick="joinRoom()">دخول اللعبة بالكود</button>
      </div>
      <h2 style="text-align:center">أو سوّ غرفة جديدة</h2>` : ''}
    ${!joinOnly || mode !== 'online' ? `
    <div class="panel">
      <h2>1) اختر مصدر اللاعبين</h2>
      <div class="grid">${pools.map(p => `
        <button class="pool-btn ${setup.pool === p.id ? 'selected' : ''}" onclick="setPool('${p.id}')">
          ${p.logo ? `<span class="pool-logo big"><img src="${esc(p.logo)}" alt="${esc(p.label)}" onerror="this.parentNode.remove()"></span>` : `<span class="pool-badge" style="background:${p.color}">${p.badge}</span>`}<br>${p.label}
        </button>`).join('')}</div>
      <h2>2) اسم ${twoNames ? 'الفريق الأول' : 'فريقك'} وتشكيلته</h2>
      <input type="text" id="name0" maxlength="24" placeholder="اسم الفريق" value="${esc(setup.names[0])}">
      <label>التشكيلة</label>
      <div class="chips">${L.FORMATIONS.map(f => `<button class="${setup.formations[0] === f ? 'selected' : ''}" onclick="setFormation(0,'${f}')">${f}</button>`).join('')}</div>
      ${twoNames ? `<h2>3) اسم الفريق الثاني وتشكيلته</h2>
      <input type="text" id="name1" maxlength="24" placeholder="اسم الفريق الثاني" value="${esc(setup.names[1])}">
      <label>التشكيلة</label>
      <div class="chips">${L.FORMATIONS.map(f => `<button class="${setup.formations[1] === f ? 'selected' : ''}" onclick="setFormation(1,'${f}')">${f}</button>`).join('')}</div>` : ''}
      <h2>${twoNames ? '4' : '3'}) الميزانية لكل فريق</h2>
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
  if (code.length !== 8) { errorMsg = 'الكود 8 حروف وأرقام'; return renderSetup(); }
  try {
    const data = await api(`/api/rooms/${code}/join`, { body: { name, formation: setup.formations[1] } });
    online = { code: data.code, token: data.token, poll: null };
    localStorage.setItem('ana-token-' + data.code, data.token);
    game = data.room; game.you = 1;
    history.replaceState(null, '', location.pathname);
    renderGame(); startPoll();
  } catch (e) { errorMsg = e.message; joinCodePrefill = code; renderSetup(); }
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
    <p class="muted">ننتظر صاحبك يدخل…</p>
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
    : '<p class="muted">⏳</p>'}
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
        ${r.winner === i ? '<div class="badge">🏆 الفائز</div>' : ''}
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
if (joinCodePrefill) { mode = 'online'; renderSetup(); }
