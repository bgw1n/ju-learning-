/* kinder/focus.js - Fix-it focus rounds (Plan D, release 2).
   When env.focus is { activity, item }, that game's round puts at least 5 of 10 questions on the weak item and its look-alikes.
   Hints are turned on by the player (js/kinder/play.js) when the map's Fix-it stop starts the round.
   Games that know how to build one item expose focusItem(env, id). The others are hunted from a normal plan. */
(function () {
  const K = JU.kinder;
  const games = JU.kinderGames || {};

  function likesOf(activity, item, env) {
    env = env || {};
    item = String(item || '');
    if (activity === 'sight' && env.sight) {
      const pool = env.sight.words.map(w => w.word);
      return (K.LOOKS[item] || []).filter(w => w !== item && pool.indexOf(w) >= 0).slice(0, 3);
    }
    if (activity === 'letters' && env.letters && env.letters.letters[item]) {
      const L = env.letters.letters[item];
      const extra = { b: 'd', d: 'b', p: 'q', q: 'p' };
      return (L.sameSound || []).concat(extra[item] || []).filter(l => l !== item && env.letters.letters[l]).slice(0, 3);
    }
    if (activity === 'build' && env.cvc) {
      return env.cvc.words.map(w => w.word).filter(w => w !== item && w.length === item.length && w.slice(-2) === item.slice(-2)).slice(0, 3);
    }
    if (activity === 'count') {
      const n = Number(item);
      return [n - 1, n + 1].filter(x => x >= 1 && x <= 30).map(String);
    }
    if (activity === 'add') {
      const m = /^(\d+)-(\d+)$/.exec(item);
      if (!m) return [];
      const a = Number(m[1]), b = Number(m[2]);
      return [[a, b + 1], [a + 1, b], [a, Math.max(0, b - 1)]].filter(p => p[0] + p[1] <= 10 && p[1] >= 0).map(p => p[0] + '-' + p[1]);
    }
    if (activity === 'take') {
      const m = /^t(\d+)-(\d+)$/.exec(item);
      if (!m) return [];
      const a = Number(m[1]), b = Number(m[2]);
      return [[a, b + 1], [a, Math.max(1, b - 1)], [Math.min(5, a + 1), b]].filter(p => p[1] < p[0] && p[0] <= 5).map(p => 't' + p[0] + '-' + p[1]);
    }
    if (activity === 'frames') {
      const m = /^10-(\d+)$/.exec(item);
      if (!m) return [];
      const f = Number(m[1]);
      return [f - 1, f + 1].filter(x => x >= 1 && x <= 9).map(x => '10-' + x);
    }
    if (activity === 'groups') {
      const m = /^g-(\d+)$/.exec(item);
      if (!m) return [];
      const n = Number(m[1]);
      return [n - 1, n + 1].filter(x => x >= 1 && x <= 10).map(x => 'g-' + x);
    }
    if (activity === 'tens') {
      const m = /^tens-(\d+)$/.exec(item);
      if (!m) return [];
      const n = Number(m[1]);
      return [n - 10, n + 10].filter(x => x >= 10 && x <= 100).map(x => 'tens-' + x);
    }
    return [];
  }

  function makeOne(activity, env, id) {
    const g = games[activity];
    let it = null;
    if (g && g.focusItem) {
      try { it = g.focusItem(env, id); } catch (e) { it = null; }
    }
    if (!it && activity === 'sight' && env.sight) {
      const w = env.sight.words.find(x => x.word === id);
      if (w) it = K.sightItem(env.sight, w, 'hunt');
    }
    if (!it && activity === 'letters' && env.letters && env.letters.letters[id]) {
      const active = env.active || Object.keys(env.letters.letters);
      it = K.letterItem(env.letters, id, active, (env.level || 1) >= 2 ? 4 : 3);
    }
    if (!it && activity === 'build' && env.cvc && env.letters) {
      const w = env.cvc.words.find(x => x.word === id);
      if (w) it = K.wordItem(env.cvc, env.letters, w, env.answers || []);
    }
    if (!it && activity === 'count' && env.counting && Number(id) >= 1) it = K.countItem(env.counting, Number(id), 'howmany');
    if (!it && activity === 'add' && env.adding && /^\d+-\d+$/.test(id)) {
      const p = id.split('-');
      it = K.addItem(env.adding, { a: Number(p[0]), b: Number(p[1]), tier: 1 });
    }
    if (!it && activity === 'take' && env.adding && /^t\d+-\d+$/.test(id)) {
      const m = /^t(\d+)-(\d+)$/.exec(id);
      it = K.addItem(env.adding, { a: Number(m[1]), b: Number(m[2]), take: true, tier: 1 });
    }
    if (it) { it.focusOf = id; it.focusFamily = true; }
    return it;
  }

  function hunt(orig, env, id) {
    for (let i = 0; i < 16; i++) {
      let items = null;
      try { items = orig(env); } catch (e) { return null; }
      const hit = (items || []).filter(it => it && (it.id === id || it.word === id || it.letter === id))[0];
      if (hit) return Object.assign({}, hit, { focusOf: id, focusFamily: true });
    }
    return null;
  }

  K.focusLikes = likesOf;
  K.mixFocus = function (activity, env, items, orig) {
    const focus = env && env.focus;
    if (!focus || !focus.item || (focus.activity && focus.activity !== activity)) return items;
    const id = String(focus.item);
    const likes = likesOf(activity, id, env).filter(x => x !== id);
    const make = want => makeOne(activity, env, want) || (want === id ? hunt(orig, env, want) : null);
    const made = [];
    const seeds = [id, likes[0] || id, id, likes[1] || likes[0] || id, id];
    seeds.forEach(want => { const it = make(want); if (it) made.push(it); });
    while (made.length < 5) { const it = make(id); if (!it) break; made.push(it); }
    if (made.length < 5) return items;
    const family = {};
    family[id] = true;
    likes.forEach(x => { family[x] = true; });
    const rest = (items || []).filter(it => it && !family[it.id]);
    let out = made.concat(rest);
    while (out.length < 10) { const it = make(id); if (!it) break; out.push(it); }
    out = out.slice(0, Math.max(10, (items || []).length || 10));
    if (out.length > 10) out = out.slice(0, 10);
    out = K.shuffle(out);
    const exact = out.filter(it => it && (it.id === id || it.word === id));
    const others = out.filter(it => exact.indexOf(it) < 0);
    if (!exact.length) return out;
    return [exact[0]].concat(K.shuffle(exact.slice(1).concat(others)));
  };

  Object.keys(games).forEach(id => {
    const g = games[id];
    if (!g || g._focusWrapped || typeof g.plan !== 'function') return;
    const orig = g.plan.bind(g);
    g.plan = function (env) {
      const items = orig(env);
      if (!env || !env.focus || !env.focus.item) return items;
      return K.mixFocus(id, env, items, orig);
    };
    g._focusWrapped = true;
  });
})();
