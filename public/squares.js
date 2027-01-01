// Shared logic for the second ANA game (تحدي المربعات). Browser + server + tests.
//
// Board: 5x5, numbered from the bottom (bottom row 1-5, above it 6-10,
// ... top row 21-25). Index 0 = square 1 (bottom-left in data terms;
// column = index % 5, row = floor(index / 5), row 0 is the bottom).
// Gravity: only the lowest empty square of each column can be played.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ANA_SQUARES = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const CARD_COSTS = { options: 2, change: 4, steal: 6 };
  const TIMES = [10, 20, 30, 40, 60];
  // Each player picks their own team colour before play (10 known
  // colours); the two teams may never share one. `dark` = dark text on it.
  const TEAM_COLORS = [
    { id: 'red', label: 'أحمر', hex: '#dc2626', hex2: '#991b1b' },
    { id: 'blue', label: 'أزرق', hex: '#2563eb', hex2: '#1e40af' },
    { id: 'green', label: 'أخضر', hex: '#16a34a', hex2: '#166534' },
    { id: 'yellow', label: 'أصفر', hex: '#eab308', hex2: '#a16207', dark: true },
    { id: 'orange', label: 'برتقالي', hex: '#f97316', hex2: '#c2410c' },
    { id: 'purple', label: 'بنفسجي', hex: '#7c3aed', hex2: '#5b21b6' },
    { id: 'pink', label: 'وردي', hex: '#ec4899', hex2: '#be185d' },
    { id: 'cyan', label: 'سماوي', hex: '#06b6d4', hex2: '#0e7490' },
    { id: 'brown', label: 'بني', hex: '#b45309', hex2: '#78350f' },
    { id: 'gray', label: 'رمادي', hex: '#6b7280', hex2: '#374151' },
  ];
  const colorMeta = id => TEAM_COLORS.find(c => c.id === id) || TEAM_COLORS[1];
  const isColor = id => TEAM_COLORS.some(c => c.id === id);

  function shuffle(arr, rnd) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor((rnd || Math.random)() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Forgiving Arabic normalization for judging typed answers: hamzas,
  // taa marbuta, alef maqsura, diacritics, tatweel, Arabic-Indic digits,
  // punctuation, extra spaces, and the definite article ال.
  function normalize(text) {
    let s = String(text == null ? '' : text).toLowerCase();
    s = s.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    s = s.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
    s = s.replace(/[ً-ٰٟ]/g, '');       // diacritics
    s = s.replace(/ـ/g, '');                          // tatweel
    s = s.replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه')
         .replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    s = s.replace(/[%٪]/g, ' ');
    s = s.replace(/[^\p{L}\p{N}\s]/gu, ' ');
    s = s.split(/\s+/).filter(Boolean).map(w =>
      (w.length >= 4 && w.startsWith('ال')) ? w.slice(2) : w).join(' ');
    return s.trim();
  }

  function judge(text, question) {
    const given = normalize(text);
    if (!given || !question) return false;
    const accepted = [question.answer].concat(question.alts || []).map(normalize);
    if (accepted.includes(given)) return true;
    // Numeric answers: 60 = 60% = ٦٠ after normalization already; also
    // accept a bare number when the answer is like "70 مرة".
    const givenNum = given.match(/^\d+$/);
    if (givenNum) {
      return accepted.some(a => {
        const m = a.match(/^(\d+)(\s|$)/);
        return m && m[1] === givenNum[0];
      });
    }
    return false;
  }

  function availableCells(board) {
    const out = [];
    for (let col = 0; col < 5; col++) {
      for (let row = 0; row < 5; row++) {
        const idx = row * 5 + col;
        if (board[idx] === null || board[idx] === undefined) { out.push(idx); break; }
      }
    }
    return out;
  }

  const LINES = (() => {
    const lines = [];
    for (let r = 0; r < 5; r++) lines.push([0, 1, 2, 3, 4].map(c => r * 5 + c));
    for (let c = 0; c < 5; c++) lines.push([0, 1, 2, 3, 4].map(r => r * 5 + c));
    lines.push([0, 6, 12, 18, 24]);
    lines.push([4, 8, 12, 16, 20]);
    return lines;
  })();

  function checkWin(board) {
    for (const line of LINES) {
      const owner = board[line[0]];
      if (owner !== null && owner !== undefined && line.every(i => board[i] === owner)) {
        return { winner: owner, line: line.slice() };
      }
    }
    return null;
  }

  function countSquares(board, team) {
    return board.filter(x => x === team).length;
  }

  // Draw an unused question: prefer the square's own category, then any
  // of the five chosen categories, then (only after extreme both-wrong
  // loops) reuse from the chosen categories. Never repeats while unused
  // questions remain in the chosen categories.
  function drawQuestion(state, bank, cellCat, rnd) {
    const used = new Set(state.usedQ);
    const pools = [
      bank.questions.filter(q => q.cat === cellCat && !used.has(q.id)),
      bank.questions.filter(q => state.categories.includes(q.cat) && !used.has(q.id)),
      bank.questions.filter(q => state.categories.includes(q.cat)),
    ];
    for (const pool of pools) {
      if (pool.length) {
        const q = pool[Math.floor((rnd || Math.random)() * pool.length)];
        if (!used.has(q.id)) state.usedQ.push(q.id);
        return q;
      }
    }
    return null;
  }

  function newGame(opts, bank, rnd) {
    const categories = (opts.categories || []).slice(0, 5);
    // 5 questions from each chosen category, shuffled over the 25 squares.
    // The category inside each square is secret until its question opens:
    // cellCats never leaves the server / local state (see view()).
    const cellCats = shuffle(categories.flatMap(c => [c, c, c, c, c]), rnd);
    const colors = [0, 1].map(i =>
      isColor((opts.colors || [])[i]) ? opts.colors[i] : (i === 0 ? 'blue' : 'red'));
    if (colors[0] === colors[1]) throw err('ما يقدر الفريقان يختارون نفس اللون');
    return {
      gameType: 'squares',
      categories,
      times: [opts.times[0], opts.times[1]],
      teams: [0, 1].map(i => ({
        name: String((opts.names || [])[i] || (i === 0 ? 'الفريق الأول' : 'الفريق الثاني')).slice(0, 24),
        color: colors[i],
        points: 0,
        cards: { options: true, change: true, steal: true },
      })),
      board: Array(25).fill(null),
      cellCats,
      usedQ: [],
      phase: 'choose',       // waiting | choose | answer | awaitReveal | reveal | finished
      starter: 0,            // who chooses the square + answers first
      turn: 0,               // whose answer is being taken now
      cell: null,
      question: null,        // full question incl. answer (stripped in views)
      answers: [null, null], // { answered, timeout } — verbal answers, nothing typed
      revealed: false,
      choicesFor: null,
      choices: null,
      // Action card armed BEFORE choosing the number (starter only);
      // its effect applies to this turn's question when a square opens.
      pendingCard: null,     // { card: 'options'|'change', team }
      optionsForCell: false, // paid options stay for a both-wrong retry
      deadline: null,
      lastEvent: null,       // { type, ... } for UI messages
      winner: null,
      winLine: null,
      finishedAt: null,
    };
  }

  function err(msg) { const e = new Error(msg); e.isGameError = true; return e; }

  function startQuestion(state, bank, now, rnd) {
    const q = drawQuestion(state, bank, state.cellCats[state.cell], rnd);
    state.question = q;
    state.answers = [null, null];
    state.revealed = false;
    state.turn = state.starter;
    state.phase = 'answer';
    state.deadline = now + state.times[state.turn] * 1000;
    // Options paid for this square (armed before the number was chosen)
    // show for the starter, including a both-wrong retry question.
    if (state.optionsForCell && q) {
      state.choicesFor = state.starter;
      state.choices = shuffle([q.answer].concat(q.wrongs), rnd);
    } else {
      state.choicesFor = null;
      state.choices = null;
    }
  }

  function chooseCell(state, bank, team, cell, now, rnd) {
    if (state.phase !== 'choose') throw err('مو وقت اختيار مربع');
    if (team !== state.starter) throw err('مو دورك تختار');
    if (!availableCells(state.board).includes(cell)) {
      throw err('هذا المربع مقفل، ابدأ من تحت في عموده');
    }
    state.cell = cell;
    state.lastEvent = { type: 'choose', team, cell };
    startQuestion(state, bank, now, rnd);
    // Apply the action card armed before the number was chosen.
    if (state.pendingCard && state.pendingCard.team === team) {
      const card = state.pendingCard.card;
      state.pendingCard = null;
      spendCard(state, team, card);
      if (card === 'options') {
        state.optionsForCell = true;
        state.choicesFor = team;
        state.choices = shuffle(
          [state.question.answer].concat(state.question.wrongs), rnd);
        state.lastEvent = { type: 'options', team, cell };
      } else if (card === 'change') {
        state.lastEvent = { type: 'change', team, cell };
        startQuestion(state, bank, now, rnd); // brand-new question
      }
    }
    return state;
  }

  // Verbal answering (v19): nobody types. The starter answers out loud
  // inside their own timer, presses «جاوبت» (or their clock runs out),
  // then the second team answers inside theirs. Only then may the
  // answer be revealed. The server never sends the answer before that.
  function finishAnswering(state, team, now) {
    if (state.phase !== 'answer') throw err('مو وقت إجابة');
    if (team !== state.turn) throw err('مو دورك تجاوب');
    const timedOut = state.deadline !== null && now > state.deadline;
    state.answers[team] = { answered: true, timeout: timedOut };
    if (team === state.starter) {
      state.turn = 1 - state.starter;
      state.deadline = now + state.times[state.turn] * 1000;
      // Paid choices were for the starter only; hide them for team two.
      state.choicesFor = state.optionsForCell ? state.starter : null;
    } else {
      state.phase = 'awaitReveal';
      state.deadline = null;
    }
    return state;
  }
  // Backwards-compatible name for older callers/tests.
  function submitAnswer(state, team, _text, now) {
    return finishAnswering(state, team, now);
  }

  // «إظهار الإجابة»: only after both teams have answered verbally.
  function revealAnswer(state) {
    if (state.phase !== 'awaitReveal') throw err('لسه ما جاوب الفريقان');
    state.phase = 'reveal';
    state.revealed = true;
    return state;
  }

  function finishIfDone(state, now) {
    const win = checkWin(state.board);
    if (win) {
      state.phase = 'finished';
      state.winner = win.winner;
      state.winLine = win.line;
      state.finishedAt = now;
      return true;
    }
    if (state.board.every(x => x !== null)) {
      const a = countSquares(state.board, 0);
      const b = countSquares(state.board, 1);
      state.phase = 'finished';
      state.winner = a === b ? null : (a > b ? 0 : 1);
      state.winLine = null;
      state.finishedAt = now;
      return true;
    }
    return false;
  }

  function closeSquare(state, now) {
    const other = 1 - state.starter;
    state.cell = null;
    state.question = null;
    state.answers = [null, null];
    state.revealed = false;
    state.choicesFor = null;
    state.choices = null;
    state.optionsForCell = false;
    state.pendingCard = null;
    if (finishIfDone(state, now)) return state;
    state.starter = other;
    state.turn = state.starter;
    state.phase = 'choose';
    state.deadline = null;
    return state;
  }

  // Adjudication (v19): press the winning team's NAME (in its colour)
  // and that team takes the square + 1 point. No صح/غلط buttons.
  function awardSquare(state, team, now) {
    if (state.phase !== 'reveal') throw err('أظهر الإجابة أول');
    if (team !== 0 && team !== 1) throw err('اختر فريقًا');
    state.teams[team].points += 1;
    state.board[state.cell] = team;
    state.lastEvent = { type: 'award', team, cell: state.cell };
    return closeSquare(state, now);
  }

  // «الاثنين غلط — سؤال جديد لنفس المربع».
  function bothWrong(state, bank, now, rnd) {
    if (state.phase !== 'reveal') throw err('أظهر الإجابة أول');
    state.lastEvent = { type: 'bothWrong', cell: state.cell };
    startQuestion(state, bank, now, rnd);
    return state;
  }

  function spendCard(state, team, card) {
    const t = state.teams[team];
    if (!t.cards[card]) throw err('هذا الكرت استُخدم من قبل');
    if (t.points < CARD_COSTS[card]) {
      throw err('نقاطك ما تكفي، تحتاج ' + CARD_COSTS[card] + ' نقاط');
    }
    t.points -= CARD_COSTS[card];
    t.cards[card] = false;
  }

  // Action cards are chosen BEFORE the number, and only by the team
  // that starts this square. Options/change are armed here and applied
  // (and paid for) when the starter picks a number; steal executes at
  // once, still before any number is chosen. The other team must wait
  // until a square starts with them.
  function armCard(state, team, card) {
    if (state.phase !== 'choose') {
      throw err('الأكشن كارد يُختار قبل اختيار الرقم بس');
    }
    if (team !== state.starter) {
      throw err('الأكشن للفريق اللي بيبدأ هذا المربع بس، انتظر دورك');
    }
    const t = state.teams[team];
    if (!t.cards[card]) throw err('هذا الكرت استُخدم من قبل');
    if (t.points < CARD_COSTS[card]) {
      throw err('نقاطك ما تكفي، تحتاج ' + CARD_COSTS[card] + ' نقاط');
    }
    if (state.pendingCard && state.pendingCard.card === card) {
      throw err('هذا الكرت مختار أصلًا');
    }
    state.pendingCard = { card, team };
    state.lastEvent = { type: 'arm', team, card };
    return state;
  }
  function disarmCard(state, team) {
    if (state.phase !== 'choose' || team !== state.starter) {
      throw err('ما تقدر تلغي الأكشن الحين');
    }
    state.pendingCard = null;
    return state;
  }
  function useOptions(state, team) { return armCard(state, team, 'options'); }
  function useChange(state, bank, team, now, rnd) { return armCard(state, team, 'change'); }

  // Pick/change a team colour before play; never the opponent's colour.
  function setTeamColor(state, team, color) {
    if (!isColor(color)) throw err('اختر لونًا من الألوان العشرة');
    if (state.teams[1 - team].color === color) {
      throw err('هذا اللون مأخوذ من الفريق الثاني، اختر لونًا ثانيًا');
    }
    state.teams[team].color = color;
    return state;
  }

  function useSteal(state, team, cell, now) {
    if (state.phase !== 'choose') throw err('كرت أخذ مربع يُستخدم قبل اختيار الرقم');
    if (team !== state.starter) {
      throw err('الأكشن للفريق اللي بيبدأ هذا المربع بس، انتظر دورك');
    }
    if (!state.teams[team].cards.steal) throw err('هذا الكرت استُخدم من قبل');
    if (state.board[cell] !== 1 - team) throw err('اختر مربعًا للفريق الثاني');
    spendCard(state, team, 'steal');
    state.board[cell] = team;
    state.lastEvent = { type: 'steal', team, cell };
    finishIfDone(state, now);
    return state;
  }

  // Auto-submit a timeout for whoever's clock ran out (server-side guard
  // so a closed tab cannot freeze the room). Returns true if it acted.
  function applyTimeout(state, now, graceMs) {
    if (state.phase !== 'answer' || state.deadline === null) return false;
    if (now <= state.deadline + (graceMs || 0)) return false;
    finishAnswering(state, state.turn, state.deadline + 1);
    // The next answerer gets their full time from now, not from the
    // moment the previous clock expired.
    if (state.phase === 'answer') {
      state.deadline = now + state.times[state.turn] * 1000;
    }
    return true;
  }

  // What one viewer may see: never the correct answer before
  // «إظهار الإجابة», and the 4 choices only for the team that bought
  // them, only while that team is answering.
  // viewerIdx: 0 | 1 | null (same-device: both share one screen, but the
  // answer still stays hidden until reveal).
  function view(state, viewerIdx) {
    const reveal = state.phase === 'reveal' || state.phase === 'finished';
    const q = state.question;
    return {
      gameType: 'squares',
      categories: state.categories.slice(),
      times: state.times.slice(),
      teams: state.teams.map(t => ({
        name: t.name, color: t.color, points: t.points,
        cards: { ...t.cards },
        squares: countSquares(state.board, state.teams.indexOf(t)),
      })),
      board: state.board.slice(),
      // No cellCats here: nobody knows what is inside a number until
      // its question opens. Choosing a square is pure luck.
      pendingCard: state.pendingCard ? { ...state.pendingCard } : null,
      available: state.phase === 'choose' ? availableCells(state.board) : [],
      phase: state.phase,
      starter: state.starter,
      turn: state.turn,
      you: viewerIdx,
      cell: state.cell,
      question: q ? {
        id: q.id, cat: q.cat, q: q.q,
        answer: reveal ? q.answer : null,
      } : null,
      answers: state.answers.map(a => a
        ? { answered: true, timeout: !!a.timeout } : null),
      revealed: !!state.revealed,
      // Paid choices: only while their buyer is the one answering, and
      // online only on the buyer's own screen (same-device shares one).
      choices: (state.phase === 'answer' && state.choicesFor !== null &&
        state.turn === state.choicesFor &&
        (viewerIdx === state.choicesFor || viewerIdx === null))
        ? state.choices.slice() : null,
      choicesFor: state.choicesFor,
      deadline: state.deadline,
      lastEvent: state.lastEvent,
      winner: state.winner,
      winLine: state.winLine,
    };
  }

  return {
    CARD_COSTS, TIMES, TEAM_COLORS, colorMeta, isColor,
    normalize, judge, availableCells, checkWin,
    countSquares, newGame, chooseCell, finishAnswering, submitAnswer,
    revealAnswer, awardSquare, bothWrong,
    armCard, disarmCard, useOptions, useChange, useSteal,
    setTeamColor, applyTimeout, view, LINES,
  };
});
