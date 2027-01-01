'use strict';
// Local smoke test: online room flow, privacy isolation, full match,
// cleanup, and a full simulated match vs the computer logic.
process.env.ANA_DATA_FILE = require('path').join(__dirname, 'tmp-rooms.json');
const fs = require('fs');
try { fs.unlinkSync(process.env.ANA_DATA_FILE); } catch {}
const assert = require('assert');
const { createServer, cleanupRooms, _rooms } = require('../server.js');
const { players, poolPlayers } = require('../public/players.js');
const itemsData = require('../public/items.js');
const L = require('../public/logic.js');

async function main() {
  // --- data checks ---
  assert(players.length >= 250, 'need 250+ players, got ' + players.length);
  assert.strictEqual(players.find(p => p.en === 'Lionel Messi').rating, 99);
  assert.strictEqual(players.find(p => p.en === 'Neymar').rating, 94);
  assert(players.find(p => p.en === 'Mohammad Noor'), 'Mohammad Noor exists');
  for (const pool of ['saudi','asia','europe','england','spain','italy','germany','france','random']) {
    assert(poolPlayers(pool).length >= 20, pool + ' pool too small: ' + poolPlayers(pool).length);
  }
  // --- non-football modes data ---
  assert(itemsData.cities.length >= 40, 'need 40+ landmarks, got ' + itemsData.cities.length);
  assert(itemsData.sea.length >= 40, 'need 40+ sea items, got ' + itemsData.sea.length);
  // every card has a photo: zero letter cards in all three modes
  assert(players.every(p => p.photo), 'all players have photos');
  assert(itemsData.cities.every(x => x.photo), 'all landmarks have photos');
  assert(itemsData.sea.every(x => x.photo), 'all sea items have photos');
  for (const h of ['إثراء','جدة التاريخية (البلد)','قصر شبرا','قرية رجال ألمع','بيت نصيف','قصر المربع','سوق عكاظ','قصر المصمك','حي الطريف بالدرعية','العلا والحجر'])
    assert(itemsData.cities.find(x => x.name === h), 'heritage present: ' + h);
  for (const src of ['saudi','gulf','world','random']) {
    assert(itemsData.modeItems('cities', src).length >= 10, 'cities/' + src + ' too small');
  }
  for (const src of ['creatures','ships','random']) {
    assert(itemsData.modeItems('sea', src).length >= 10, 'sea/' + src + ' too small');
  }
  const appSrc = fs.readFileSync(require('path').join(__dirname, '..', 'public', 'app.js'), 'utf8');
  assert(!appSrc.includes('نفس الجوال'), 'old same-phone label must be gone');
  assert(appSrc.includes('نفس الجهاز'), 'same-device label present');
  assert(appSrc.includes('العب ضد العالم'), 'locked world mode present');
  // full simulated sea match (client logic)
  {
    const pool = itemsData.modeItems('sea', 'random');
    const used = new Set();
    const squads = [[], []];
    for (let round = 1; round <= 5; round++) {
      const star = L.pickStar(pool, used); used.add(star.id);
      squads[round % 2].push(star);
      const free = L.pickRandomFree(pool, used); used.add(free.id);
      squads[1 - (round % 2)].push(free);
    }
    assert.strictEqual(squads[0].length, 5);
    assert.strictEqual(squads[1].length, 5);
    console.log('sea simulation:', L.matchResult(squads[0], squads[1]));
  }

  // --- one shared formation, position-locked rounds (all six formations) ---
  assert.deepStrictEqual(L.formationPositions('1-2-1'), ['FWD','MID','MID','DEF','GK']);
  assert.deepStrictEqual(L.formationPositions('2-1-1'), ['FWD','MID','DEF','DEF','GK']);
  assert.deepStrictEqual(L.formationPositions('1-1-2'), ['FWD','FWD','MID','DEF','GK']);
  assert.deepStrictEqual(L.formationPositions('2-2'), ['FWD','FWD','DEF','DEF','GK']);
  assert.deepStrictEqual(L.formationPositions('3-1'), ['FWD','DEF','DEF','DEF','GK']);
  assert.deepStrictEqual(L.formationPositions('1-3'), ['FWD','FWD','FWD','DEF','GK']);
  for (const formation of L.FORMATIONS) {
    for (const poolId of ['saudi','asia','europe','england','spain','italy','germany','france','random']) {
      const pool = poolPlayers(poolId);
      const used = new Set();
      const squads = [[], []];
      for (let round = 1; round <= 5; round++) {
        const pos = L.roundPosition(formation, round);
        const star = L.pickStarForPosition(pool, players, used, pos);
        assert(star && star.pos === pos, `${formation}/${poolId} round ${round} star pos`);
        assert(!used.has(star.id), 'star repeated'); used.add(star.id);
        const free = L.pickRandomFreeForPosition(pool, players, used, pos);
        assert(free && free.pos === pos, `${formation}/${poolId} round ${round} free pos`);
        assert(!used.has(free.id), 'free repeated'); used.add(free.id);
        squads[round % 2].push(star); squads[1 - (round % 2)].push(free);
      }
      // Each squad's positions exactly match the shared formation.
      const want = L.formationPositions(formation).slice().sort().join(',');
      for (const sqd of squads) {
        assert.strictEqual(sqd.map(x => x.pos).sort().join(','), want,
          `${formation}/${poolId} squad positions`);
      }
    }
  }
  console.log('shared formation + position rounds ok for all 6 formations x 9 pools');
  // randomFormation is kept for the future online tournament / stranger
  // mode only; current modes pick one shared formation by hand.
  assert.deepStrictEqual(
    [0, 0.17, 0.34, 0.5, 0.67, 0.84, 0.999].map(v => L.randomFormation(() => v)),
    [...L.FORMATIONS, L.FORMATIONS[5]], 'randomFormation covers exactly the six');
  assert(appSrc.includes('setFormation') && appSrc.includes('formation-btn'),
    'manual shared formation choice in UI');
  assert(!appSrc.includes('L.randomFormation()'),
    'random formation not used in current modes');
  assert(appSrc.includes('تشكيلة المباراة'), 'match formation announced in UI');

  // --- in-page barcode scanner: QR text parsing + scan button wiring ---
  assert.strictEqual(L.parseRoomCode('NA46HFNM'), 'NA46HFNM', 'bare code');
  assert.strictEqual(L.parseRoomCode(' na46hfnm '), 'NA46HFNM', 'bare code lower/space');
  assert.strictEqual(L.parseRoomCode('https://ana-game-h9qz.onrender.com/?room=NA46HFNM'), 'NA46HFNM', 'invite link');
  assert.strictEqual(L.parseRoomCode('https://ana-game-h9qz.onrender.com/?room=na46hfnm&x=1'), 'NA46HFNM', 'invite link lower + extra param');
  assert.strictEqual(L.parseRoomCode('?room=ABCD2345'), 'ABCD2345', 'partial link');
  assert.strictEqual(L.parseRoomCode('https://example.com/hello'), null, 'foreign QR rejected');
  assert.strictEqual(L.parseRoomCode('SHORT'), null, 'short text rejected');
  assert.strictEqual(L.parseRoomCode('TOOLONGCODE9'), null, 'long text rejected');
  assert.strictEqual(L.parseRoomCode('https://x.test/?room=SHORT'), null, 'short room param rejected');
  assert.strictEqual(L.parseRoomCode(''), null, 'empty rejected');
  assert.strictEqual(L.parseRoomCode(null), null, 'null rejected');
  assert(appSrc.includes('امسح الباركود'), 'scan button label present');
  assert(appSrc.includes('startBarcodeScanner') && appSrc.includes('getUserMedia'), 'camera scanner wired');
  assert(appSrc.includes('window.jsQR') && appSrc.includes('parseRoomCode'), 'jsQR decode + parse wired');
  assert(appSrc.includes('cancelBarcodeScanner') && appSrc.includes('stopBarcodeScanner'), 'scanner cancel/stop present');
  const indexSrc = fs.readFileSync(require('path').join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert(indexSrc.includes('jsqr@1.4.0/dist/jsQR.min.js'), 'jsQR CDN pinned in index');
  console.log('barcode scanner parse + wiring ok');

  // --- result logic: stronger always wins, tie draws ---
  const sq = r => Array.from({ length: 5 }, () => ({ rating: r }));
  assert.strictEqual(L.matchResult(sq(90.2), sq(90)).winner, 0);
  assert.deepStrictEqual(
    (({ goalsA, goalsB }) => [goalsA, goalsB])(L.matchResult(sq(90.2), sq(90))), [2, 1]);
  assert.strictEqual(L.matchResult(sq(90), sq(90)).winner, null);
  assert.deepStrictEqual(
    (({ goalsA, goalsB }) => [goalsA, goalsB])(L.matchResult(sq(93), sq(90))), [3, 1]);
  assert.deepStrictEqual(
    (({ goalsA, goalsB }) => [goalsA, goalsB])(L.matchResult(sq(95), sq(85))), [7, 0]);

  // --- full simulated match vs computer (client logic) ---
  {
    const pool = poolPlayers('random');
    const used = new Set();
    const teams = [{ money: 25, squad: [] }, { money: 25, squad: [] }];
    for (let round = 1; round <= 5; round++) {
      const star = L.pickStar(pool, used); used.add(star.id);
      let bid = 0, high = null, turn = round % 2 ? 0 : 1, guard = 0;
      while (guard++ < 100) {
        const d = turn === 1
          ? L.aiDecision({ star, currentBid: bid, money: teams[1].money, roundsLeft: 6 - round })
          : (bid < 3 && bid + 1 <= teams[0].money ? { action: 'bid', amount: bid + 1 } : { action: 'pass' });
        if (d.action === 'pass') break;
        bid = d.amount; high = turn; turn = 1 - turn;
      }
      const buyer = high === null ? 1 - turn : high;
      const price = Math.min(high === null ? 1 : bid, teams[buyer].money);
      teams[buyer].money -= price; teams[buyer].squad.push(star);
      const free = L.pickRandomFree(pool, used); used.add(free.id);
      teams[1 - buyer].squad.push(free);
      assert(teams.every(t => t.money >= 0), 'money went negative');
    }
    assert.strictEqual(teams[0].squad.length, 5);
    assert.strictEqual(teams[1].squad.length, 5);
    const res = L.matchResult(teams[0].squad, teams[1].squad);
    console.log('vs computer simulation:', res);
  }

  // --- online room flow over HTTP ---
  const server = createServer();
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, path, body, token) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { 'X-Player-Token': token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, data: await res.json().catch(() => ({})) };
  };
  try {
    const home = await fetch(base + '/');
    assert.strictEqual(home.status, 200);
    const homeText = await home.text();
    assert(homeText.includes('ANA'));
    assert(homeText.includes('النسخة 18'), 'version footer shown');
    assert.strictEqual(home.headers.get('cache-control'), 'no-cache', 'HTML revalidates');
    for (const f of ['/app.js', '/style.css', '/players.js', '/items.js', '/questions.js', '/squares.js', '/manifest.webmanifest']) {
      const r = await fetch(base + f);
      assert.strictEqual(r.headers.get('cache-control'), 'no-cache', f + ' revalidates');
      await r.text();
    }
    const logo = await fetch(base + '/squares-logo.jpg?v=18');
    assert.strictEqual(logo.status, 200, 'squares logo served');
    assert((logo.headers.get('content-type') || '').includes('image/jpeg'), 'squares logo is jpeg');
    await logo.arrayBuffer();
    const auctionLogo = await fetch(base + '/auction-logo.jpg?v=18');
    assert.strictEqual(auctionLogo.status, 200, 'auction logo served');
    assert((auctionLogo.headers.get('content-type') || '').includes('image/jpeg'), 'auction logo is jpeg');
    await auctionLogo.arrayBuffer();
    const ver = await fetch(base + '/api/version');
    assert.strictEqual((await ver.json()).version, 18, 'version endpoint');
    assert.strictEqual(ver.headers.get('cache-control'), 'no-store');

    // Host hand-picks one shared formation for both teams.
    const created = await call('POST', '/api/rooms', { name: 'آسر', formation: '2-1-1', pool: 'saudi', budget: 25 });
    const matchFormation = created.data.room.formation;
    assert.strictEqual(matchFormation, '2-1-1', 'room uses the host-picked shared formation');
    assert.deepStrictEqual(created.data.room.teams.map(t => t.formation),
      [matchFormation, matchFormation], 'waiting room: same formation for both teams');
    assert.strictEqual(created.status, 201);
    const { code, token: hostToken } = created.data;
    assert.strictEqual(code.length, 8);
    assert.strictEqual(created.data.room.phase, 'waiting');

    // Privacy: no list endpoint, no data without/with wrong token.
    assert.strictEqual((await call('GET', '/api/rooms')).status, 404);
    assert.strictEqual((await call('GET', `/api/rooms/${code}`)).status, 403);
    const wrong = await call('GET', `/api/rooms/${code}`, null, 'deadbeef'.repeat(6));
    assert.strictEqual(wrong.status, 403);
    assert(!JSON.stringify(wrong.data).includes('آسر'), 'room data leaked to wrong token');

    const hostPreview = await call('POST', `/api/rooms/${code}/preview`, {});
    assert.strictEqual(hostPreview.data.formation, matchFormation, 'preview shows the host-picked shared formation');
    // Guest tries a different formation: server must force the room's.
    const joined = await call('POST', `/api/rooms/${code}/join`, { name: 'حسن', formation: '1-3' });
    assert.strictEqual(joined.status, 200);
    const guestToken = joined.data.token;
    let room = joined.data.room;
    assert.strictEqual(room.phase, 'auction');
    assert(room.star && room.star.name, 'star presented');
    assert.strictEqual(room.formation, matchFormation, 'formation unchanged by joining');
    assert.deepStrictEqual(room.teams.map(t => t.formation), [matchFormation, matchFormation],
      'both teams share the host-picked formation online');

    // A third person cannot join a started room.
    assert.strictEqual((await call('POST', `/api/rooms/${code}/join`, { name: 'ثالث' })).status, 409);

    // Play all 5 rounds: opener bids 2, other passes; then next.
    const tokens = [hostToken, guestToken];
    for (let round = 1; round <= 5; round++) {
      let view = (await call('GET', `/api/rooms/${code}`, null, hostToken)).data.room;
      assert.strictEqual(view.phase, 'auction');
      const wantPos = L.roundPosition(matchFormation, round);
      assert.strictEqual(view.roundPos, wantPos, 'round position announced');
      assert.strictEqual(view.star.pos, wantPos, 'star from round position');
      const opener = view.turn;
      const bid = await call('POST', `/api/rooms/${code}/bid`, { amount: 2 }, tokens[opener]);
      assert.strictEqual(bid.status, 200, JSON.stringify(bid.data));
      // Out-of-turn bid is rejected.
      assert.strictEqual((await call('POST', `/api/rooms/${code}/bid`, { amount: 3 }, tokens[opener])).status, 409);
      const passed = await call('POST', `/api/rooms/${code}/pass`, {}, tokens[1 - opener]);
      assert.strictEqual(passed.status, 200);
      room = passed.data.room;
      assert.strictEqual(room.phase, 'roundEnd');
      assert(room.lastRound.bought && room.lastRound.free, 'both round cards present');
      assert.strictEqual(room.lastRound.bought.pos, wantPos, 'bought from round position');
      assert.strictEqual(room.lastRound.free.pos, wantPos, 'random free from round position');
      assert.notStrictEqual(room.lastRound.bought.id, room.lastRound.free.id, 'no repeat in round');
      assert.strictEqual(room.lastRound.price, 2);
      assert.strictEqual(room.teams[0].squad.length, round);
      assert.strictEqual(room.teams[1].squad.length, round);
      assert(room.teams.every(t => t.money >= 0));
      const nxt = await call('POST', `/api/rooms/${code}/next`, {}, hostToken);
      assert.strictEqual(nxt.status, 200);
      room = nxt.data.room;
    }
    assert.strictEqual(room.phase, 'finished');
    for (const t of room.teams) {
      assert.strictEqual(t.squad.map(x => x.pos).sort().join(','),
        L.formationPositions(matchFormation).slice().sort().join(','), 'final squad positions match formation');
    }
    assert(room.result && typeof room.result.strengthA === 'number');
    const stronger = room.result.strengthA === room.result.strengthB ? null
      : (room.result.strengthA > room.result.strengthB ? 0 : 1);
    assert.strictEqual(room.result.winner, stronger, 'stronger must win');
    console.log('online match result:', room.result,
      room.teams.map(t => `${t.name} money=${t.money} spent=${t.spent}`).join(' | '));

    // Second room isolation: its token cannot read the first room.
    const other = await call('POST', '/api/rooms', { name: 'غرفة ثانية', pool: 'random', budget: 20 });
    assert.strictEqual((await call('GET', `/api/rooms/${code}`, null, other.data.token)).status, 403);

    // Cities online room: guest preview sees same category, joins, full match.
    const cityRoom = await call('POST', '/api/rooms', { name: 'مدينة آسر', category: 'cities', pool: 'gulf', budget: 25 });
    assert.strictEqual(cityRoom.status, 201);
    assert.strictEqual(cityRoom.data.room.category, 'cities');
    const preview = await call('POST', `/api/rooms/${cityRoom.data.code}/preview`, {});
    assert.strictEqual(preview.status, 200);
    assert.strictEqual(preview.data.category, 'cities');
    assert(!JSON.stringify(preview.data).includes('مدينة آسر'), 'preview leaked host name');
    const cityJoin = await call('POST', `/api/rooms/${cityRoom.data.code}/join`, { name: 'مدينة حسن' });
    assert.strictEqual(cityJoin.status, 200);
    assert.strictEqual(cityJoin.data.room.category, 'cities');
    const cityTokens = [cityRoom.data.token, cityJoin.data.token];
    let cityView = cityJoin.data.room;
    for (let round = 1; round <= 5; round++) {
      assert.strictEqual(cityView.phase, 'auction');
      assert(cityView.star && cityView.star.kind === 'cities', 'landmark presented');
      const opener = cityView.turn;
      assert.strictEqual((await call('POST', `/api/rooms/${cityRoom.data.code}/bid`, { amount: 2 }, cityTokens[opener])).status, 200);
      const passed = await call('POST', `/api/rooms/${cityRoom.data.code}/pass`, {}, cityTokens[1 - opener]);
      assert.strictEqual(passed.status, 200);
      assert(passed.data.room.lastRound.bought && passed.data.room.lastRound.free, 'both landmark cards');
      cityView = (await call('POST', `/api/rooms/${cityRoom.data.code}/next`, {}, cityTokens[0])).data.room;
    }
    assert.strictEqual(cityView.phase, 'finished');
    assert.strictEqual(cityView.teams[0].squad.length, 5);
    assert.strictEqual(cityView.teams[1].squad.length, 5);
    console.log('cities online match:', cityView.result,
      cityView.teams.map(t => `${t.name}: ${t.squad.map(p => p.name).join('، ')}`).join(' | '));
    _rooms().delete(cityRoom.data.code);

    // Cleanup: age the other room past 7 days, finished room past 1 day.
    const roomsMap = _rooms();
    roomsMap.get(other.data.code).createdAt = Date.now() - 8 * 24 * 3600 * 1000;
    roomsMap.get(code).finishedAt = Date.now() - 2 * 24 * 3600 * 1000;
    const removed = cleanupRooms();
    assert.strictEqual(removed, 2);
    assert.strictEqual(roomsMap.size, 0);
    console.log('cleanup removed', removed, 'rooms; remaining', roomsMap.size);
  } finally {
    server.close();
    try { fs.unlinkSync(process.env.ANA_DATA_FILE); } catch {}
  }
  console.log('ALL TESTS PASSED — players:', players.length);
}
main().catch(e => { console.error('TEST FAILED:', e); process.exit(1); });
