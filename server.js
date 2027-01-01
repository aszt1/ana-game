// ANA standalone server — plain Node.js, zero dependencies.
// Free-host friendly (Render free tier): binds 0.0.0.0:$PORT, rooms kept in a
// JSON file. On free hosts the filesystem is ephemeral, so rooms may be lost
// on restart/redeploy; that is acceptable for short private games.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { players, poolPlayers } = require('./public/players.js');
const itemsData = require('./public/items.js');
const ALL_ITEMS = players.concat(itemsData.cities, itemsData.sea);
const MODE_POOLS = {
  football: ['saudi','asia','europe','england','spain','italy','germany','france','random'],
  cities: ['saudi','gulf','world','random'],
  sea: ['creatures','ships','random'],
};
function roomPoolItems(room) {
  return room.category === 'football' ? poolPlayers(room.pool) : itemsData.modeItems(room.category, room.pool);
}
const logic = require('./public/logic.js');
const questionsBank = require('./public/questions.js');
const squares = require('./public/squares.js');

const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_FILE = process.env.ANA_DATA_FILE || path.join(__dirname, 'data', 'rooms.json');
const ROOM_TTL_MS = 7 * 24 * 60 * 60 * 1000;       // delete rooms older than 7 days
const FINISHED_TTL_MS = 24 * 60 * 60 * 1000;      // delete finished rooms after 1 day
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no confusing chars

let rooms = new Map();
let lastCleanup = 0;
const joinAttempts = new Map(); // ip -> [timestamps]

function loadRooms() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    rooms = new Map(Object.entries(JSON.parse(raw)));
  } catch { rooms = new Map(); }
}
function saveRooms() {
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    const tmp = DATA_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(rooms)));
    fs.renameSync(tmp, DATA_FILE);
  } catch (e) { console.error('save failed:', e.message); }
}
function cleanupRooms(now) {
  now = now || Date.now();
  let removed = 0;
  for (const [code, room] of rooms) {
    const age = now - room.createdAt;
    const finishedAge = room.finishedAt ? now - room.finishedAt : 0;
    if (age > ROOM_TTL_MS || (room.finishedAt && finishedAge > FINISHED_TTL_MS)) {
      rooms.delete(code); removed++;
    }
  }
  if (removed) saveRooms();
  lastCleanup = now;
  return removed;
}
function maybeCleanup() {
  if (Date.now() - lastCleanup > 60 * 60 * 1000) cleanupRooms();
}

function makeCode() {
  let code;
  do {
    code = Array.from(crypto.randomBytes(8))
      .map(b => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
  } while (rooms.has(code));
  return code;
}
function makeToken() { return crypto.randomBytes(24).toString('hex'); }
function hashToken(t) { return crypto.createHash('sha256').update(String(t)).digest('hex'); }
function playerById(id) { return ALL_ITEMS.find(p => p.id === id); }

function publicPlayer(p) {
  return p ? { id: p.id, name: p.name, en: p.en, pos: p.pos || null, sub: p.sub || null, kind: p.kind || 'football', rating: p.rating, cat: p.cat, photo: p.photo } : null;
}
function roomView(room, viewerIdx) {
  if (room.gameType === 'squares') {
    squares.applyTimeout(room.squares, Date.now(), 2000);
    return { code: room.code, ...squares.view(room.squares, viewerIdx) };
  }
  return {
    code: room.code,
    gameType: 'auction',
    category: room.category || 'football',
    pool: room.pool,
    formation: room.formation || (room.teams[0] && room.teams[0].formation) || '1-2-1',
    roundPos: room.roundPos || null,
    budget: room.budget,
    phase: room.phase, // waiting | auction | roundEnd | finished
    round: room.round,
    you: viewerIdx,
    turn: room.turn,
    currentBid: room.currentBid,
    highBidder: room.highBidder,
    star: publicPlayer(playerById(room.starId)),
    lastRound: room.lastRound ? {
      bought: publicPlayer(playerById(room.lastRound.boughtId)),
      price: room.lastRound.price,
      buyer: room.lastRound.buyer,
      free: publicPlayer(playerById(room.lastRound.freeId)),
      freeTo: room.lastRound.freeTo,
      pos: room.lastRound.pos || null,
    } : null,
    result: room.result,
    teams: room.teams.map(t => ({
      name: t.name, formation: t.formation, money: t.money, spent: t.spent,
      squad: t.squad.map(id => publicPlayer(playerById(id))),
    })),
  };
}

function newTeam(setup, budget, formation) {
  return {
    name: String(setup.name || 'فريق').slice(0, 24),
    formation: formation || '1-2-1',
    money: budget, spent: 0, squad: [], tokenHash: null,
  };
}
function startRound(room) {
  const pool = roomPoolItems(room);
  const used = new Set(room.usedIds);
  // Football: both teams share the room's random formation and each round is locked
  // to one position (attack -> goalkeeper). Cities/sea stay position-free.
  room.roundPos = room.category === 'football'
    ? logic.roundPosition(room.formation, room.round) : null;
  const star = room.roundPos
    ? logic.pickStarForPosition(pool, players, used, room.roundPos)
    : logic.pickStar(pool, used);
  room.starId = star.id;
  room.usedIds.push(star.id);
  room.currentBid = 0;
  room.highBidder = null;
  room.turn = room.round % 2 === 0 ? 0 : 1; // alternate who opens bidding
  room.phase = 'auction';
}
function finishRound(room, buyerIdx, price) {
  const pool = roomPoolItems(room);
  const used = new Set(room.usedIds);
  const free = room.roundPos
    ? logic.pickRandomFreeForPosition(pool, players, used, room.roundPos)
    : logic.pickRandomFree(pool, used);
  const freeTo = 1 - buyerIdx;
  const buyer = room.teams[buyerIdx];
  const paid = Math.min(price, buyer.money);
  buyer.money -= paid; buyer.spent += paid;
  buyer.squad.push(room.starId);
  if (free) { room.teams[freeTo].squad.push(free.id); room.usedIds.push(free.id); }
  room.lastRound = { boughtId: room.starId, price: paid, buyer: buyerIdx, freeId: free ? free.id : null, freeTo, pos: room.roundPos || null };
  room.phase = 'roundEnd';
  if (room.round >= 5) {
    const a = room.teams[0].squad.map(playerById);
    const b = room.teams[1].squad.map(playerById);
    room.result = logic.matchResult(a, b);
    room.finishedAt = Date.now();
  }
}
function nextRound(room) {
  if (room.round >= 5) { room.phase = 'finished'; return; }
  room.round += 1;
  room.lastRound = null;
  startRound(room);
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > 16384) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => {
      try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
      catch { reject(new Error('bad json')); }
    });
    req.on('error', reject);
  });
}
function authPlayer(room, req) {
  const token = req.headers['x-player-token'];
  if (!token) return -1;
  const h = hashToken(token);
  return room.teams.findIndex(t => t.tokenHash && crypto.timingSafeEqual(Buffer.from(t.tokenHash), Buffer.from(h)));
}
function rateLimited(ip) {
  const now = Date.now();
  const list = (joinAttempts.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  list.push(now);
  joinAttempts.set(ip, list);
  return list.length > 30;
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json; charset=utf-8' };
function serveStatic(req, res, urlPath) {
  let rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { // SPA fallback for /?room=CODE style links
      return fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (e2, html) => {
        if (e2) { res.writeHead(404); return res.end('Not found'); }
        res.writeHead(200, { 'Content-Type': MIME['.html'], 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' });
        res.end(html);
      });
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      // HTML/JS/CSS/manifest must revalidate so home-screen installs pick
      // up updates immediately; images/icons may cache for an hour.
      'Cache-Control': ['.html', '.js', '.css', '.webmanifest', '.json'].includes(path.extname(file))
        ? 'no-cache' : 'public, max-age=3600',
    });
    res.end(data);
  });
}

async function handleApi(req, res, url) {
  maybeCleanup();
  const parts = url.pathname.split('/').filter(Boolean); // api, rooms, [code], [action]
  if (parts[1] !== 'rooms') return sendJson(res, 404, { error: 'not found' });

  // POST /api/rooms — create a private room. No endpoint lists rooms, ever.
  if (req.method === 'POST' && parts.length === 2) {
    const body = await readBody(req).catch(() => null);
    if (!body) return sendJson(res, 400, { error: 'bad request' });
    if (body.game === 'squares') {
      const validCats = questionsBank.CATEGORIES.map(c => c.id);
      const cats = Array.isArray(body.categories)
        ? [...new Set(body.categories.filter(c => validCats.includes(c)))] : [];
      if (cats.length !== 5) return sendJson(res, 400, { error: 'اختر 5 أنواع أسئلة' });
      const times = [body.times && body.times[0], body.times && body.times[1]]
        .map(t => squares.TIMES.includes(Number(t)) ? Number(t) : 30);
      const code = makeCode();
      const token = makeToken();
      // Host picks their own colour; the guest picks theirs on joining
      // and can never take the host's (checked again at join time).
      const hostColor = squares.isColor(body.color) ? body.color : 'blue';
      const guestDefault = hostColor === 'red' ? 'blue' : 'red';
      const state = squares.newGame(
        { names: [body.name, ''], times, categories: cats, colors: [hostColor, guestDefault] },
        questionsBank);
      state.phase = 'waiting';
      const room = {
        code, gameType: 'squares', phase: 'waiting', squares: state,
        createdAt: Date.now(), finishedAt: null,
        teams: [{ tokenHash: hashToken(token) }, { tokenHash: null }],
      };
      rooms.set(code, room); saveRooms();
      return sendJson(res, 201, { code, token, room: roomView(room, 0) });
    }
    const budget = body.budget === 20 ? 20 : 25;
    const category = MODE_POOLS[body.category] ? body.category : 'football';
    const pool = MODE_POOLS[category].includes(body.pool) ? body.pool : 'random';
    const code = makeCode();
    const token = makeToken();
    // One shared formation picked by the room host; both teams play on it
    // and the guest cannot change it. (Random formation is reserved for
    // the future online tournament / play-vs-stranger mode.)
    const formation = logic.FORMATIONS.includes(body.formation) ? body.formation : '1-2-1';
    const host = newTeam(body, budget, formation);
    host.tokenHash = hashToken(token);
    const room = {
      code, gameType: 'auction', category, pool, budget, formation, roundPos: null, phase: 'waiting', round: 1, turn: 0,
      currentBid: 0, highBidder: null, starId: null, usedIds: [],
      lastRound: null, result: null, createdAt: Date.now(), finishedAt: null,
      teams: [host, newTeam({ name: '' }, budget, formation)],
    };
    rooms.set(code, room); saveRooms();
    return sendJson(res, 201, { code, token, room: roomView(room, 0) });
  }

  const code = String(parts[2] || '').toUpperCase();
  const room = rooms.get(code);
  const action = parts[3];

  // POST /api/rooms/:code/preview — with the secret code only, reveal just
  // the game category/pool so the guest setup matches (no names or data).
  if (req.method === 'POST' && action === 'preview') {
    if (rateLimited(req.socket.remoteAddress || 'unknown')) return sendJson(res, 429, { error: 'محاولات كثيرة، انتظر شوي' });
    if (!room) return sendJson(res, 404, { error: 'ما لقينا غرفة بهذا الكود' });
    if (room.phase !== 'waiting') return sendJson(res, 409, { error: 'الغرفة بدأت أو امتلأت' });
    if (room.gameType === 'squares') {
      return sendJson(res, 200, {
        gameType: 'squares',
        categories: room.squares.categories,
        times: room.squares.times,
        // Only the host's colour, so the guest cannot pick the same one.
        hostColor: room.squares.teams[0].color,
      });
    }
    return sendJson(res, 200, { gameType: 'auction', category: room.category || 'football', pool: room.pool, budget: room.budget, formation: room.formation || room.teams[0].formation });
  }

  // POST /api/rooms/:code/join — only while waiting for the second player.
  if (req.method === 'POST' && action === 'join') {
    if (rateLimited(req.socket.remoteAddress || 'unknown')) return sendJson(res, 429, { error: 'محاولات كثيرة، انتظر شوي' });
    if (!room) return sendJson(res, 404, { error: 'ما لقينا غرفة بهذا الكود' });
    if (room.phase !== 'waiting') return sendJson(res, 409, { error: 'الغرفة بدأت أو امتلأت' });
    const body = await readBody(req).catch(() => null);
    if (!body) return sendJson(res, 400, { error: 'bad request' });
    const token = makeToken();
    if (room.gameType === 'squares') {
      // Guest writes their own team name and picks their own colour;
      // categories/times are the host's. Same colour as the host is
      // refused here (single-threaded check, so no race can slip past).
      const guestColor = squares.isColor(body.color) ? body.color : null;
      if (guestColor && guestColor === room.squares.teams[0].color) {
        return sendJson(res, 409, { error: 'هذا اللون مأخوذ من الفريق الثاني، اختر لونًا ثانيًا' });
      }
      if (guestColor) squares.setTeamColor(room.squares, 1, guestColor);
      room.squares.teams[1].name =
        String(body.name || 'الفريق الثاني').slice(0, 24) || 'الفريق الثاني';
      room.teams[1] = { tokenHash: hashToken(token) };
      room.phase = 'playing';
      room.squares.phase = 'choose';
      saveRooms();
      return sendJson(res, 200, { code, token, room: roomView(room, 1) });
    }
    // Guest always gets the host's shared formation, whatever they sent.
    const guest = newTeam(body, room.budget, room.formation || room.teams[0].formation);
    guest.tokenHash = hashToken(token);
    room.teams[1] = guest;
    startRound(room);
    saveRooms();
    return sendJson(res, 200, { code, token, room: roomView(room, 1) });
  }

  if (!room) return sendJson(res, 404, { error: 'not found' });
  const me = authPlayer(room, req);
  if (me === -1) return sendJson(res, 403, { error: 'forbidden' }); // no room data leaks

  if (req.method === 'GET' && parts.length === 3) {
    return sendJson(res, 200, { room: roomView(room, me) });
  }
  if (req.method === 'POST' && action === 'sq') {
    if (room.gameType !== 'squares') return sendJson(res, 409, { error: 'هذي مو غرفة تحدي المربعات' });
    const body = await readBody(req).catch(() => null);
    if (!body) return sendJson(res, 400, { error: 'bad request' });
    const st = room.squares;
    const now = Date.now();
    squares.applyTimeout(st, now, 2000);
    try {
      switch (body.action) {
        case 'choose': squares.chooseCell(st, questionsBank, me, Number(body.cell), now); break;
        // Verbal flow: each team ends its own answering turn; revealing
        // and adjudication (pressing a team name / both-wrong) are the
        // room host's job, the guest sees a waiting state.
        case 'done': squares.finishAnswering(st, me, now); break;
        case 'reveal':
          if (me !== 0) return sendJson(res, 409, { error: 'صاحب الغرفة هو اللي يظهر الإجابة' });
          squares.revealAnswer(st); break;
        case 'award':
          if (me !== 0) return sendJson(res, 409, { error: 'صاحب الغرفة هو اللي يحدد من ياخذ المربع' });
          squares.awardSquare(st, Number(body.team), now); break;
        case 'bothWrong':
          if (me !== 0) return sendJson(res, 409, { error: 'صاحب الغرفة هو اللي يحدد من ياخذ المربع' });
          squares.bothWrong(st, questionsBank, now); break;
        case 'options': squares.useOptions(st, me); break;
        case 'change': squares.useChange(st, questionsBank, me, now); break;
        case 'unarm': squares.disarmCard(st, me); break;
        case 'steal': squares.useSteal(st, me, Number(body.cell), now); break;
        default: return sendJson(res, 400, { error: 'حركة غير معروفة' });
      }
    } catch (e) {
      if (e.isGameError) return sendJson(res, 409, { error: e.message });
      throw e;
    }
    if (st.phase === 'finished' && !room.finishedAt) room.finishedAt = st.finishedAt || now;
    saveRooms();
    return sendJson(res, 200, { room: roomView(room, me) });
  }
  if (req.method === 'POST' && action === 'bid') {
    const body = await readBody(req).catch(() => null);
    if (!body) return sendJson(res, 400, { error: 'bad request' });
    if (room.phase !== 'auction') return sendJson(res, 409, { error: 'مو وقت سوم' });
    if (room.turn !== me) return sendJson(res, 409, { error: 'مو دورك' });
    const amount = Math.floor(Number(body.amount));
    if (!Number.isFinite(amount) || amount <= room.currentBid || amount > room.currentBid + 5) {
      return sendJson(res, 400, { error: 'سومة غير صحيحة' });
    }
    if (amount > room.teams[me].money) return sendJson(res, 400, { error: 'ما عندك فلوس كفاية' });
    room.currentBid = amount;
    room.highBidder = me;
    room.turn = 1 - me;
    saveRooms();
    return sendJson(res, 200, { room: roomView(room, me) });
  }
  if (req.method === 'POST' && action === 'pass') {
    if (room.phase !== 'auction') return sendJson(res, 409, { error: 'مو وقت سوم' });
    if (room.turn !== me) return sendJson(res, 409, { error: 'مو دورك' });
    if (room.highBidder === null) {
      // Nobody bid yet: the other player takes the star for 1 (or free if broke).
      finishRound(room, 1 - me, 1);
    } else {
      finishRound(room, room.highBidder, room.currentBid);
    }
    saveRooms();
    return sendJson(res, 200, { room: roomView(room, me) });
  }
  if (req.method === 'POST' && action === 'next') {
    if (room.phase !== 'roundEnd') return sendJson(res, 409, { error: 'الجولة ما خلصت' });
    nextRound(room);
    saveRooms();
    return sendJson(res, 200, { room: roomView(room, me) });
  }
  return sendJson(res, 404, { error: 'not found' });
}

function createServer() {
  loadRooms();
  cleanupRooms();
  const timer = setInterval(cleanupRooms, 60 * 60 * 1000);
  timer.unref();
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    try {
      if (url.pathname === '/api/version') { res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify({ version: 19 })); }
      if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
      if (url.pathname === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
      return serveStatic(req, res, url.pathname);
    } catch (e) {
      console.error(e);
      if (!res.headersSent) sendJson(res, 500, { error: 'server error' });
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, '0.0.0.0', () => {
    console.log(`ANA running on http://0.0.0.0:${port}`);
  });
}
module.exports = { createServer, cleanupRooms, _rooms: () => rooms };
