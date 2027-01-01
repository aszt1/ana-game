'use strict';
// تحدي المربعات tests: question bank, board logic, action cards, win
// lines, and a full online room between two clients incl. privacy.
process.env.ANA_DATA_FILE = require('path').join(__dirname, 'tmp-squares-rooms.json');
const fs = require('fs');
try { fs.unlinkSync(process.env.ANA_DATA_FILE); } catch {}
const assert = require('assert');
const bank = require('../public/questions.js');
const SQ = require('../public/squares.js');
const { createServer, _rooms } = require('../server.js');

const CATS5 = ['general', 'sports', 'capitals', 'math', 'seerah'];
function freshGame(rnd) {
  return SQ.newGame({ names: ['أزرق', 'أحمر'], colors: ['blue', 'red'], times: [30, 10], categories: CATS5 }, bank, rnd);
}
function answerOf(state) { return bank.byId[state.question.id].answer; }
// Play one square the v19 verbal way: starter picks first available,
// both answer out loud on their timers, reveal, then press the
// correct team's name (or both-wrong for a new question).
function playSquare(state, starterCorrect, otherCorrect, now) {
  const cell = SQ.availableCells(state.board)[0];
  const starter = state.starter;
  SQ.chooseCell(state, bank, starter, cell, now);
  assert.strictEqual(state.phase, 'answer');
  assert.strictEqual(state.turn, starter, 'starter answers first');
  assert.strictEqual(SQ.view(state, 0).question.answer, null, 'no answer before reveal');
  SQ.finishAnswering(state, starter, now + 100);
  assert.strictEqual(state.turn, 1 - starter, 'second team answers next');
  assert.strictEqual(SQ.view(state, 1).question.answer, null, 'still hidden');
  SQ.finishAnswering(state, 1 - starter, now + 200);
  assert.strictEqual(state.phase, 'awaitReveal');
  assert.strictEqual(SQ.view(state, 0).question.answer, null, 'hidden until إظهار الإجابة');
  SQ.revealAnswer(state);
  assert.strictEqual(state.phase, 'reveal');
  assert(SQ.view(state, 0).question.answer, 'answer shown after reveal');
  if (!starterCorrect && !otherCorrect) SQ.bothWrong(state, bank, now + 300);
  else SQ.awardSquare(state, starterCorrect ? starter : 1 - starter, now + 300);
  return cell;
}

async function main() {
  // --- question bank ---
  assert.strictEqual(bank.CATEGORIES.length, 10, 'ten categories');
  assert.deepStrictEqual(bank.CATEGORIES.map(c => c.label),
    ['أسئلة عامة','طب','رياضيات','رياضة','أمثال','سيرة نبوية','عواصم ومدن','خرائط','تاريخ','سيارات'],
    'the ten types Asir named');
  for (const cat of bank.CATEGORIES) {
    const qs = bank.questions.filter(q => q.cat === cat.id);
    assert.strictEqual(qs.length, 32, cat.id + ' needs 32 questions, got ' + qs.length);
    console.log(cat.id, qs.length, 'questions');
  }
  const seenQ = new Set();
  for (const q of bank.questions) {
    assert(q.q && q.answer && q.wrongs.length === 3, 'complete row ' + q.id);
    const opts = [q.answer, ...q.wrongs].map(SQ.normalize);
    assert.strictEqual(new Set(opts).size, 4, 'four distinct options ' + q.id);
    const key = SQ.normalize(q.q);
    assert(!seenQ.has(key), 'duplicate question ' + q.id);
    seenQ.add(key);
  }

  // --- judging normalization ---
  const riyadh = { answer: 'الرياض', alts: [] };
  assert(SQ.judge('رياض', riyadh) && SQ.judge('الرِّياض', riyadh) && SQ.judge('  الرياض  ', riyadh));
  assert(!SQ.judge('جدة', riyadh) && !SQ.judge('', riyadh));
  assert(SQ.judge('٦٠', { answer: '60', alts: [] }), 'arabic-indic digits');
  assert(SQ.judge('70', { answer: '70 مرة', alts: [] }), 'bare number');
  assert(SQ.judge('البقره', { answer: 'البقرة', alts: [] }), 'taa marbuta');

  // --- distribution 5x5 ---
  {
    const st = freshGame();
    assert.strictEqual(st.cellCats.length, 25);
    for (const c of CATS5) {
      assert.strictEqual(st.cellCats.filter(x => x === c).length, 5, c + ' five squares');
    }
    assert.strictEqual(st.phase, 'choose');
    assert.strictEqual(st.starter, 0);
  }

  // --- gravity: only lowest empty per column ---
  {
    const st = freshGame();
    assert.deepStrictEqual(SQ.availableCells(st.board), [0, 1, 2, 3, 4], 'bottom row first');
    assert.throws(() => SQ.chooseCell(st, bank, 0, 5, 1000), /مقفل/, 'cannot start above');
    assert.throws(() => SQ.chooseCell(st, bank, 1, 0, 1000), /مو دورك/, 'only starter chooses');
    playSquare(st, true, false, 1000); // square 1 -> blue
    assert.strictEqual(st.board[0], 0);
    assert(SQ.availableCells(st.board).includes(5), 'square 6 opens above 1');
    assert(!SQ.availableCells(st.board).includes(10), 'square 11 still locked');
    assert.strictEqual(st.starter, 1, 'starter alternates');
  }

  // --- verbal flow: order, reveal gate, press team name ---
  {
    const st = freshGame();
    SQ.chooseCell(st, bank, 0, 2, 1000);
    assert.throws(() => SQ.finishAnswering(st, 1, 1100), /مو دورك/, 'second cannot answer first');
    assert.throws(() => SQ.revealAnswer(st), /لسه/, 'no reveal before both answer');
    assert.throws(() => SQ.awardSquare(st, 0, 1100), /أظهر/, 'no award before reveal');
    SQ.finishAnswering(st, 0, 1200);
    assert.strictEqual(st.deadline, 1200 + 10000, 'second team gets own 10s');
    SQ.finishAnswering(st, 1, 1300);
    assert.strictEqual(st.phase, 'awaitReveal');
    assert.throws(() => SQ.awardSquare(st, 0, 1350), /أظهر/, 'award waits for reveal');
    SQ.revealAnswer(st);
    SQ.awardSquare(st, 1, 1400); // press red's name
    assert.strictEqual(st.board[2], 1, 'pressed team takes the square');
    assert.deepStrictEqual(st.teams.map(t => t.points), [0, 1], 'one point to that team only');
    assert.strictEqual(st.starter, 1, 'starter alternates after award');
  }

  // --- both wrong: new question, same square, no repeat ---
  {
    const st = freshGame();
    SQ.chooseCell(st, bank, 0, 0, 1000);
    const firstQ = st.question.id;
    SQ.finishAnswering(st, 0, 1100);
    SQ.finishAnswering(st, 1, 1200);
    SQ.revealAnswer(st);
    SQ.bothWrong(st, bank, 1300);
    assert.strictEqual(st.phase, 'answer', 'new question same square');
    assert.strictEqual(st.cell, 0);
    assert.notStrictEqual(st.question.id, firstQ, 'question changed');
    assert.strictEqual(st.board[0], null);
    assert.deepStrictEqual(st.teams.map(t => t.points), [0, 0]);
    assert.strictEqual(new Set(st.usedQ).size, st.usedQ.length, 'no repeated questions');
  }

  // --- timeout = wrong ---
  {
    const st = freshGame();
    SQ.chooseCell(st, bank, 0, 0, 1000); // blue has 30s
    assert.strictEqual(st.deadline, 1000 + 30000, 'deadline = start + team time');
    assert.strictEqual(SQ.view(st, null).deadline, st.deadline, 'deadline reaches the timer UI');
    SQ.finishAnswering(st, 0, 1000 + 31000); // late
    assert.strictEqual(st.answers[0].timeout, true);
    SQ.finishAnswering(st, 1, 1000 + 32000);
    SQ.revealAnswer(st);
    SQ.awardSquare(st, 1, 1000 + 33000);
    assert.strictEqual(st.board[0], 1, 'red takes it after blue timeout');
  }

  // --- team colours: 10 known colours, never the same for both ---
  {
    assert.strictEqual(SQ.TEAM_COLORS.length, 10, 'ten colours');
    assert.throws(() => SQ.newGame(
      { names: ['أ', 'ب'], colors: ['purple', 'purple'], times: [30, 30], categories: CATS5 }, bank),
      /نفس اللون/, 'same colour refused at creation');
    const st = SQ.newGame(
      { names: ['أ', 'ب'], colors: ['purple', 'yellow'], times: [30, 30], categories: CATS5 }, bank);
    assert.deepStrictEqual(st.teams.map(t => t.color), ['purple', 'yellow']);
    assert.throws(() => SQ.setTeamColor(st, 1, 'purple'), /مأخوذ/, 'taken colour locked');
    SQ.setTeamColor(st, 1, 'cyan');
    assert.strictEqual(st.teams[1].color, 'cyan');
    // Square categories are secret: the view carries no cellCats.
    const v = SQ.view(st, 0);
    assert(!('cellCats' in v), 'view hides what is inside each number');
    assert(!JSON.stringify(v).includes('cellCats'));
  }

  // --- action cards: chosen BEFORE the number, starter only, once ---
  {
    const st = freshGame();
    // Not enough points yet, and only the starter may arm a card.
    assert.throws(() => SQ.useOptions(st, 0), /ما تكفي/, 'options needs 2 points');
    st.teams[0].points = 5; st.teams[1].points = 5;
    assert.throws(() => SQ.useOptions(st, 1), /بيبدأ/, 'non-starter cannot arm');
    assert.throws(() => SQ.useSteal(st, 1, 0, 1000), /بيبدأ/, 'non-starter cannot steal');
    // Arm options before the number; nothing is paid until it opens.
    SQ.useOptions(st, 0);
    assert.strictEqual(st.teams[0].points, 5, 'arming is free until applied');
    assert.deepStrictEqual(SQ.view(st, 1).pendingCard, { card: 'options', team: 0 });
    assert.throws(() => SQ.useOptions(st, 0), /مختار/, 'cannot arm twice');
    // Cancel, re-arm, then pick the number: card applies + pays.
    SQ.disarmCard(st, 0);
    assert.strictEqual(st.pendingCard, null);
    SQ.useOptions(st, 0);
    SQ.chooseCell(st, bank, 0, 0, 1000);
    assert.strictEqual(st.teams[0].points, 3, 'options cost 2 on apply');
    assert.strictEqual(st.teams[0].cards.options, false, 'options spent');
    assert.strictEqual(st.choices.length, 4, 'choices shown for starter');
    assert(st.choices.includes(answerOf(st)), 'choices contain the answer');
    // After choosing the number nobody can arm/use a card any more.
    assert.throws(() => SQ.useOptions(st, 0), /قبل اختيار الرقم/, 'no card after number');
    assert.throws(() => SQ.useChange(st, bank, 0, 1100), /قبل اختيار الرقم/);
    assert.throws(() => SQ.useSteal(st, 0, 1, 1100), /قبل اختيار/, 'no steal after number');
    // Privacy: choices only for buyer, answer hidden pre-reveal.
    const vOther = SQ.view(st, 1);
    assert.strictEqual(vOther.choices, null, 'choices hidden from opponent');
    assert.strictEqual(vOther.question.answer, null, 'answer hidden pre-reveal');
    assert.strictEqual(SQ.view(st, 0).choices.length, 4, 'buyer sees choices');
    SQ.finishAnswering(st, 0, 1200);
    const vOpp = SQ.view(st, 1);
    assert.strictEqual(vOpp.answers[0].answered, true);
    assert(!('text' in vOpp.answers[0]), 'no typed answer exists to leak');
    assert.strictEqual(vOpp.choices, null, 'choices hidden once buyer finished');
    assert.strictEqual(SQ.view(st, 0).choices, null, 'choices only during buyer turn');
    SQ.finishAnswering(st, 1, 1300);
    SQ.revealAnswer(st);
    SQ.awardSquare(st, 0, 1400);
    // Second square starts with team 1; team 0 must wait for their turn.
    assert.strictEqual(st.starter, 1);
    assert.throws(() => SQ.useChange(st, bank, 0, 2000), /بيبدأ/, 'must wait for own start');
    // Options is once only even on a later own start.
    playSquare(st, true, false, 3000); // team1 square, starter back to 0
    assert.throws(() => SQ.useOptions(st, 0), /استُخدم/, 'options once only');
  }
  {
    // change (4) armed before the number swaps that square's question,
    // and steal (6) executes before the number; both once only.
    const seeded = seed => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const plain = freshGame(seeded(42));
    const changed = freshGame(seeded(42));
    changed.teams[0].points = 10;
    SQ.useChange(changed, bank, 0, 1000);
    SQ.chooseCell(plain, bank, 0, 0, 1000);
    SQ.chooseCell(changed, bank, 0, 0, 1000);
    assert.notStrictEqual(changed.question.id, plain.question.id, 'change swaps the question');
    assert.strictEqual(changed.teams[0].points, 6, 'change cost 4');
    assert.strictEqual(changed.teams[0].cards.change, false);
    SQ.finishAnswering(changed, 0, 1100);
    SQ.finishAnswering(changed, 1, 1200);
    SQ.revealAnswer(changed);
    SQ.awardSquare(changed, 1, 1300); // red owns square 1, red starts
    playSquare(changed, false, true, 2000); // red wrong, blue correct
    while (changed.starter !== 0) playSquare(changed, true, false, 3000 + changed.usedQ.length * 100);
    assert.throws(() => SQ.useChange(changed, bank, 0, 4000), /استُخدم/, 'change once only');
    const redCell = changed.board.findIndex(x => x === 1);
    assert(redCell >= 0 && changed.teams[0].points >= 6, 'steal setup');
    const before = changed.teams[0].points;
    SQ.useSteal(changed, 0, redCell, 9000);
    assert.strictEqual(changed.board[redCell], 0, 'stolen square flips colour');
    assert.strictEqual(changed.teams[0].points, before - 6, 'steal cost 6');
    assert.throws(() => SQ.useSteal(changed, 0, changed.board.findIndex(x => x === 1), 9100),
      /استُخدم/, 'steal once only');
  }

  // --- win lines: horizontal, vertical, diagonal; full board ---
  {
    const b = Array(25).fill(null);
    [0, 1, 2, 3, 4].forEach(i => { b[i] = 0; });
    assert.deepStrictEqual(SQ.checkWin(b), { winner: 0, line: [0, 1, 2, 3, 4] }, 'horizontal');
    const b2 = Array(25).fill(null);
    [2, 7, 12, 17, 22].forEach(i => { b2[i] = 1; });
    assert.strictEqual(SQ.checkWin(b2).winner, 1, 'vertical');
    const b3 = Array(25).fill(null);
    [4, 8, 12, 16, 20].forEach(i => { b3[i] = 0; });
    assert.strictEqual(SQ.checkWin(b3).winner, 0, 'diagonal');
    assert.strictEqual(SQ.checkWin(Array(25).fill(null)), null);
  }
  {
    // Full local match: starter always correct, other wrong.
    const st = freshGame();
    let now = 1000, guard = 0;
    while (st.phase !== 'finished' && guard++ < 60) {
      playSquare(st, true, false, now);
      now += 1000;
    }
    assert.strictEqual(st.phase, 'finished', 'full local match finishes');
    assert(st.winner === 0 || st.winner === 1 || st.winner === null);
    assert.strictEqual(new Set(st.usedQ).size, st.usedQ.length, 'no repeated questions in match');
    console.log('local full match: winner', st.winner,
      'squares', SQ.countSquares(st.board, 0), '-', SQ.countSquares(st.board, 1),
      'points', st.teams.map(t => t.points).join('-'));
  }

  // --- online room: two clients, privacy, full match ---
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
    assert.strictEqual((await call('POST', '/api/rooms',
      { game: 'squares', name: 'آسر', categories: ['general'], times: [30, 30] })).status, 400,
      'must pick exactly 5 categories');
    const created = await call('POST', '/api/rooms',
      { game: 'squares', name: 'آسر', color: 'purple', categories: CATS5, times: [40, 10] });
    assert.strictEqual(created.status, 201);
    const { code, token: hostToken } = created.data;
    assert.strictEqual(code.length, 8);
    assert.strictEqual(created.data.room.gameType, 'squares');
    assert.strictEqual(created.data.room.phase, 'waiting');
    assert.deepStrictEqual(created.data.room.times, [40, 10]);

    // Privacy: no list, no data without/with wrong token.
    assert.strictEqual((await call('GET', '/api/rooms')).status, 404);
    assert.strictEqual((await call('GET', `/api/rooms/${code}`)).status, 403);
    const wrong = await call('GET', `/api/rooms/${code}`, null, 'deadbeef'.repeat(6));
    assert.strictEqual(wrong.status, 403);
    assert(!JSON.stringify(wrong.data).includes('آسر'), 'no leak to wrong token');

    const preview = await call('POST', `/api/rooms/${code}/preview`, {});
    assert.strictEqual(preview.status, 200);
    assert.strictEqual(preview.data.gameType, 'squares');
    assert.deepStrictEqual(preview.data.categories, CATS5);
    assert.deepStrictEqual(preview.data.times, [40, 10]);
    assert.strictEqual(preview.data.hostColor, 'purple', 'preview shows host colour only');
    assert(!JSON.stringify(preview.data).includes('آسر'), 'preview leaks no names');
    // Guest cannot take the host's colour (race-safe server check).
    const sameColor = await call('POST', `/api/rooms/${code}/join`,
      { name: 'حسن', color: 'purple' });
    assert.strictEqual(sameColor.status, 409, 'same colour refused at join');

    const joined = await call('POST', `/api/rooms/${code}/join`, { name: 'حسن', color: 'yellow' });
    assert.strictEqual(joined.status, 200);
    const guestToken = joined.data.token;
    let view = joined.data.room;
    assert.strictEqual(view.phase, 'choose');
    assert.strictEqual(view.teams[0].name, 'آسر');
    assert.strictEqual(view.teams[1].name, 'حسن');
    assert.deepStrictEqual(view.teams.map(t => t.color), ['purple', 'yellow'],
      'each player picked their own colour');
    assert(!('cellCats' in view), 'online view hides square categories');
    // Action card timing online: non-starter refused, starter may arm,
    // and after choosing the number arming is refused.
    assert.strictEqual((await call('POST', `/api/rooms/${code}/sq`,
      { action: 'options' }, guestToken)).status, 409, 'non-starter card refused online');
    _rooms().get(code).squares.teams[0].points = 5; // test-only top-up
    const armed = await call('POST', `/api/rooms/${code}/sq`,
      { action: 'options' }, hostToken);
    assert.strictEqual(armed.status, 200, JSON.stringify(armed.data));
    assert.deepStrictEqual(armed.data.room.pendingCard, { card: 'options', team: 0 });
    const unarmed = await call('POST', `/api/rooms/${code}/sq`,
      { action: 'unarm' }, hostToken);
    assert.strictEqual(unarmed.status, 200);
    assert.strictEqual(unarmed.data.room.pendingCard, null);
    view = unarmed.data.room;
    assert.strictEqual((await call('POST', `/api/rooms/${code}/join`, { name: 'ثالث' })).status, 409,
      'third person cannot join');

    const tokens = [hostToken, guestToken];
    const answerFor = v => bank.questions.find(q => q.q === v.question.q).answer;
    let guard = 0;
    while (view.phase !== 'finished' && guard++ < 200) {
      if (view.phase === 'choose') {
        const starter = view.starter;
        // Non-starter cannot choose; locked square rejected.
        assert.strictEqual((await call('POST', `/api/rooms/${code}/sq`,
          { action: 'choose', cell: view.available[0] }, tokens[1 - starter])).status, 409);
        const r = await call('POST', `/api/rooms/${code}/sq`,
          { action: 'choose', cell: view.available[0] }, tokens[starter]);
        assert.strictEqual(r.status, 200, JSON.stringify(r.data));
        view = r.data.room;
        assert(view.question && view.question.q, 'question presented');
        if (guard === 1) {
          assert.strictEqual((await call('POST', `/api/rooms/${code}/sq`,
            { action: 'change' }, tokens[starter])).status, 409,
            'no card after choosing the number online');
        }
        assert.strictEqual(view.question.answer, null, 'answer not leaked online');
      } else if (view.phase === 'answer') {
        const turn = view.turn;
        // Only the answering team may end its turn; answer never leaks.
        assert.strictEqual(view.question.answer, null, 'no early answer leak online');
        assert.strictEqual((await call('POST', `/api/rooms/${code}/sq`,
          { action: 'done' }, tokens[1 - turn])).status, 409, 'not your answering turn');
        assert.strictEqual((await call('POST', `/api/rooms/${code}/sq`,
          { action: 'reveal' }, tokens[0])).status, 409, 'no reveal before both answer');
        const r = await call('POST', `/api/rooms/${code}/sq`,
          { action: 'done' }, tokens[turn]);
        assert.strictEqual(r.status, 200, JSON.stringify(r.data));
        view = r.data.room;
      } else if (view.phase === 'awaitReveal') {
        assert.strictEqual(view.question.answer, null, 'hidden until host reveals');
        // Guest cannot reveal or adjudicate; host reveals.
        assert.strictEqual((await call('POST', `/api/rooms/${code}/sq`,
          { action: 'reveal' }, tokens[1])).status, 409, 'guest cannot reveal');
        const r = await call('POST', `/api/rooms/${code}/sq`,
          { action: 'reveal' }, tokens[0]);
        assert.strictEqual(r.status, 200, JSON.stringify(r.data));
        view = r.data.room;
      } else if (view.phase === 'reveal') {
        assert(view.question.answer, 'answer revealed at reveal');
        // Guest cannot press a team name or both-wrong; host awards
        // the square to the starter (who "answered correctly").
        assert.strictEqual((await call('POST', `/api/rooms/${code}/sq`,
          { action: 'award', team: view.starter }, tokens[1])).status, 409,
          'guest cannot adjudicate');
        assert.strictEqual((await call('POST', `/api/rooms/${code}/sq`,
          { action: 'bothWrong' }, tokens[1])).status, 409,
          'guest cannot call both-wrong');
        const r = await call('POST', `/api/rooms/${code}/sq`,
          { action: 'award', team: view.starter }, tokens[0]);
        assert.strictEqual(r.status, 200, JSON.stringify(r.data));
        view = r.data.room;
      } else break;
    }
    assert.strictEqual(view.phase, 'finished', 'online match finishes');
    assert(view.winner === 0 || view.winner === 1 || view.winner === null);
    console.log('online squares match: winner', view.winner,
      'squares', view.teams.map(t => t.squares).join('-'),
      'points', view.teams.map(t => t.points).join('-'));
    _rooms().delete(code);
  } finally {
    server.close();
    try { fs.unlinkSync(process.env.ANA_DATA_FILE); } catch {}
  }
  console.log('SQUARES TESTS PASSED — questions:', bank.questions.length);
}
main().catch(e => { console.error('SQUARES TEST FAILED:', e); process.exit(1); });
