// Shared ANA game logic (browser + server + tests).
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ANA_LOGIC = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const FORMATIONS = ['1-2-1', '2-1-1', '1-1-2', '2-2', '3-1', '1-3'];

  // Formation positions from attack to goalkeeper. Three-part formations are
  // DEF-MID-FWD (1-2-1); two-part ones are DEF-FWD with no midfield (2-2).
  // The goalkeeper is always the fifth player. Both teams share one formation,
  // and auction round N is played for formationPositions(formation)[N - 1]:
  // the star and the random free player are both from that round's position.
  function formationPositions(formation) {
    const parts = String(formation || '1-2-1').split('-').map(Number);
    const [def, mid, fwd] = parts.length === 2
      ? [parts[0], 0, parts[1]]
      : [parts[0] || 1, parts[1] || 0, parts[2] || 1];
    return [
      ...Array(fwd).fill('FWD'),
      ...Array(mid).fill('MID'),
      ...Array(def).fill('DEF'),
      'GK',
    ];
  }
  function roundPosition(formation, round) {
    return formationPositions(formation)[round - 1] || null;
  }
  // Reserved for the future online tournament / play-vs-stranger mode,
  // where the match formation will be drawn at random (same for both
  // teams). Current modes (friend room, same device, vs computer) pick
  // one shared formation by hand instead, so this is not used yet.
  function randomFormation(rnd) {
    return FORMATIONS[Math.floor((rnd || Math.random)() * FORMATIONS.length)];
  }

  // Extract an ANA room code from scanned QR text: either the bare
  // 8-character code, or an invite link carrying ?room=CODE (the form the
  // waiting-room barcode encodes). Anything else returns null.
  function parseRoomCode(text) {
    const raw = String(text == null ? '' : text).trim();
    if (!raw) return null;
    const bare = raw.replace(/[\s-]/g, '').toUpperCase();
    if (/^[A-Z0-9]{8}$/.test(bare)) return bare;
    try {
      const fromUrl = new URL(raw).searchParams.get('room');
      if (fromUrl && /^[A-Za-z0-9]{8}$/.test(fromUrl.trim())) return fromUrl.trim().toUpperCase();
    } catch { /* not a full URL: fall through to the pattern below */ }
    const m = raw.match(/[?&#]room=([A-Za-z0-9]{8})(?![A-Za-z0-9])/i);
    return m ? m[1].toUpperCase() : null;
  }

  function strength(squad) {
    if (!squad.length) return 0;
    return Math.round((squad.reduce((s, p) => s + p.rating, 0) / squad.length) * 10) / 10;
  }

  // Stronger squad always wins (no luck). Exact tie = 1-1 draw.
  function matchResult(squadA, squadB) {
    const a = strength(squadA), b = strength(squadB);
    const diff = Math.abs(a - b);
    if (diff === 0) return { strengthA: a, strengthB: b, goalsA: 1, goalsB: 1, winner: null };
    const winnerGoals = Math.min(7, 2 + Math.floor(diff / 2));
    const loserGoals = diff < 5 ? 1 : 0;
    const aWins = a > b;
    return {
      strengthA: a, strengthB: b,
      goalsA: aWins ? winnerGoals : loserGoals,
      goalsB: aWins ? loserGoals : winnerGoals,
      winner: aWins ? 0 : 1,
    };
  }

  function shuffle(arr, rnd) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor((rnd || Math.random)() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Pick the auction star: prefer stronger players so bidding matters.
  function pickStar(pool, usedIds, rnd) {
    const avail = pool.filter(p => !usedIds.has(p.id));
    if (!avail.length) return null;
    const sorted = avail.slice().sort((x, y) => y.rating - x.rating);
    const top = sorted.slice(0, Math.max(10, Math.floor(sorted.length * 0.45)));
    return top[Math.floor((rnd || Math.random)() * top.length)];
  }

  function pickRandomFree(pool, usedIds, rnd) {
    const avail = pool.filter(p => !usedIds.has(p.id));
    if (!avail.length) return null;
    return avail[Math.floor((rnd || Math.random)() * avail.length)];
  }

  // Position-locked picks for football rounds. Draw from the chosen
  // league/source pool first; only if that pool has no unused player left in
  // the round's position, widen to the fallback pool (all players) — still
  // the same position, never a different one.
  function pickStarForPosition(pool, fallbackPool, usedIds, pos, rnd) {
    const inPool = pool.filter(p => p.pos === pos);
    return pickStar(inPool, usedIds, rnd)
      || pickStar((fallbackPool || []).filter(p => p.pos === pos), usedIds, rnd);
  }
  function pickRandomFreeForPosition(pool, fallbackPool, usedIds, pos, rnd) {
    const inPool = pool.filter(p => p.pos === pos);
    return pickRandomFree(inPool, usedIds, rnd)
      || pickRandomFree((fallbackPool || []).filter(p => p.pos === pos), usedIds, rnd);
  }

  // Computer bidding: value-based, respects remaining budget and rounds left.
  function aiDecision(state, rnd) {
    const { star, currentBid, money, roundsLeft } = state;
    const r = rnd || Math.random;
    // Rough fair price: rating 78 -> ~1, 88 -> ~5, 96+ -> ~9 (of 20-25 budget)
    let fair = Math.max(1, Math.round((star.rating - 76) / 2.2));
    fair += Math.floor(r() * 3) - 1;
    const reserve = Math.max(0, roundsLeft - 1); // keep at least 1 per later round
    const maxBid = Math.max(0, money - reserve);
    const next = currentBid + 1;
    if (next > fair || next > maxBid) return { action: 'pass' };
    const jump = r() < 0.25 && next + 1 <= Math.min(fair, maxBid) ? 2 : 1;
    return { action: 'bid', amount: currentBid + jump };
  }

  return { FORMATIONS, formationPositions, roundPosition, randomFormation, parseRoomCode, strength, matchResult, shuffle, pickStar, pickRandomFree, pickStarForPosition, pickRandomFreeForPosition, aiDecision };
});
