/* kinder/daily.js - Dorian's daily map, token ledger and skills grid (Plan D).
   Five stops in order, 2 coins each, 10 a day. The chest adds none.
   Saved under his profile as ju_dorian_plan_v1 and copied in the backup file (version 9).
   A new day builds a fresh map. The same day reloads the saved one.
   Fix-it and Work on this next use the skills grid: a skill that was red on 2 or more of the last 3 days he played, most-missed item first, then amber if fewer than 3 are red.
   On math days the New skill stop rotates Ten frames, Groups of 10, and Count by 10s.
   Pure helpers hang off JU.daily so tests can call them. */
(function () {
  const K = JU.kinder;
  const STOP_COINS = 2;
  const DAY_COINS = 10;
  const GOAL = 100;
  const GAMES = {
    warmup: { icon: '\u2600\uFE0F', title: 'Warm-up', subject: 'mix' },
    letters: { icon: '\uD83D\uDD24', title: 'Letter sounds', subject: 'reading' },
    build: { icon: '\uD83E\uDDF1', title: 'Build a word', subject: 'reading' },
    sight: { icon: '\uD83D\uDC40', title: 'Sight words', subject: 'reading' },
    rhyme: { icon: '\uD83C\uDFB5', title: 'Rhyme', subject: 'reading' },
    rsort: { icon: '\uD83E\uDD8B', title: 'Rhyme sort', subject: 'reading' },
    who: { icon: '\uD83D\uDC3B', title: 'Who is it?', subject: 'reading' },
    look: { icon: '\uD83D\uDD0E', title: 'Look and tap', subject: 'reading' },
    count: { icon: '\uD83D\uDD22', title: 'Count', subject: 'math' },
    add: { icon: '\uD83E\uDDEE', title: 'Add it up', subject: 'math' },
    more: { icon: '\u2696\uFE0F', title: 'Which has more?', subject: 'math' },
    take: { icon: '\uD83C\uDF88', title: 'Take away', subject: 'math' },
    shapes: { icon: '\uD83D\uDD3A', title: 'Shapes', subject: 'math' },
    sort: { icon: '\uD83D\uDCE6', title: 'Sort', subject: 'math' },
    graph: { icon: '\uD83D\uDCCA', title: 'Picture graph', subject: 'math' },
    cal: { icon: '\uD83D\uDCC5', title: 'Yesterday and tomorrow', subject: 'math' },
    hundred: { icon: '\uD83D\uDCAF', title: 'Missing number', subject: 'math' },
    frames: { icon: '\uD83D\uDD1F', title: 'Ten frames', subject: 'math' },
    groups: { icon: '\uD83E\uDDFA', title: 'Groups of 10', subject: 'math' },
    tens: { icon: '\u2B50', title: 'Count by 10s', subject: 'math' },
    push: { icon: '\uD83D\uDEAA', title: 'Push or pull', subject: 'move' }
  };
  const EARLIER_READING = ['letters', 'build', 'rhyme', 'rsort', 'who', 'look'];
  const EARLIER_MATH = ['count', 'more', 'take', 'shapes', 'sort'];
  const ADVICE = {
    sight: 'Say the word, then he taps it.',
    letters: 'Play the sound. He taps the picture.',
    build: 'He taps the letters to build the word.',
    count: 'He counts the pictures, then taps how many.',
    add: 'He counts both groups, then taps how many.',
    take: 'Some pictures fly away. He counts what is left.',
    more: 'He counts each box, then taps the one with more.',
    look: 'He listens, then taps the picture.',
    rhyme: 'He listens, then taps the picture that rhymes.',
    rsort: 'He listens, then taps the rhyme family.',
    who: 'He listens to the story, then taps who it is about.',
    shapes: 'He taps the matching shape.',
    sort: 'He taps the bin the picture belongs in.',
    graph: 'He counts a row of pictures.',
    cal: 'He taps yesterday or tomorrow.',
    hundred: 'He taps the missing number. The blank stays blank.',
    frames: 'He taps the empty spots in the ten frame, then taps how many more make ten.',
    groups: 'He taps each full group, then taps how many groups.',
    tens: 'He taps each group. The voice counts by tens, then he taps the number.',
    push: 'He taps push or pull.',
    warmup: 'A short mix of sounds, words and counting.'
  };
  let clock = null;

  function now() {
    if (clock) return clock();
    try {
      const s = sessionStorage.getItem('ju_test_clock');
      if (s) return new Date(s);
    } catch (e) { /* a private window has no sessionStorage: use the real date */ }
    return new Date();
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  /* The laptop's calendar day, not the UTC day. Sunday 11pm stays Sunday, and a new map starts at local midnight. */
  function dateKey(d) {
    d = d || now();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function parseDate(key) {
    const p = String(key || '').split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function addDays(d, n) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n);
    return x;
  }
  function packetOf(dateStr) {
    const wd = parseDate(dateStr).getDay();
    const packet = wd === 0 ? 7 : wd;
    const math = packet === 2 || packet === 4;
    return { packet: packet, subject: math ? 'math' : 'reading', weekday: wd };
  }
  function gameTitle(id) { return (GAMES[id] && GAMES[id].title) || id; }

  function lastPlayed(kinder, activity) {
    let ts = '';
    (kinder.rounds || []).forEach(r => {
      if (r && r.activity === activity && !r.warmup && r.ts > ts) ts = r.ts;
    });
    return ts;
  }
  function playCounts(kinder) {
    const c = {};
    (kinder.rounds || []).forEach(r => {
      if (!r || r.warmup || r.activity === 'warmup' || !GAMES[r.activity]) return;
      c[r.activity] = (c[r.activity] || 0) + 1;
    });
    return c;
  }
  function starCounts(kinder) {
    const c = {};
    (kinder.stars || []).forEach(s => { if (s && GAMES[s.activity]) c[s.activity] = (c[s.activity] || 0) + 1; });
    return c;
  }

  function spotLabel(s) {
    if (s.activity === 'sight') return 'Sight word: ' + s.item;
    if (s.activity === 'letters') return 'Letter sound: ' + s.item;
    if (s.activity === 'build') return 'Word: ' + s.item;
    if (s.activity === 'count') return 'Count ' + s.item;
    if (s.activity === 'add') {
      const p = String(s.item).split('-');
      if (p.length === 2) return p[0] + ' and ' + p[1] + ' more';
    }
    if (s.activity === 'take') {
      const m = /^t(\d+)-(\d+)$/.exec(String(s.item));
      if (m) return m[1] + ' take away ' + m[2];
    }
    if (s.activity === 'frames') {
      const m = /^10-(\d+)$/.exec(String(s.item));
      if (m) return (10 - Number(m[1])) + ' more to make ten';
    }
    if (s.activity === 'groups') {
      const m = /^g-(\d+)$/.exec(String(s.item));
      if (m) return m[1] + ' full groups';
    }
    if (s.activity === 'tens') {
      const m = /^tens-(\d+)$/.exec(String(s.item));
      if (m) return 'Count by tens to ' + m[1];
    }
    return gameTitle(s.activity) + ': ' + s.item;
  }

  /* Weak spots from missed first tries. Not known, and at least two misses inside the last three answers. */
  function weakSpots(answers, known) {
    known = known || {};
    const acts = ['letters', 'build', 'sight', 'count', 'add', 'more', 'look', 'rhyme', 'shapes', 'push', 'take', 'rsort', 'who', 'sort', 'graph', 'cal', 'hundred'];
    const spots = [];
    acts.forEach(activity => {
      if (!K.itemStats) return;
      const skip = activity === 'count' ? function (a) { return a.kind === 'along'; } : null;
      const sessions = known[activity] || (activity === 'letters' ? 3 : 2);
      const stats = K.itemStats(answers || [], activity, sessions, skip);
      Object.keys(stats).forEach(item => {
        const s = stats[item];
        const recent = s.recent || [];
        const recentMisses = recent.filter(ok => !ok).length;
        if (s.known || recentMisses < 2) return;
        spots.push({ activity: activity, item: item, misses: s.misses, recentMisses: recentMisses, recent: recent.slice() });
      });
    });
    spots.sort((a, b) => b.recentMisses - a.recentMisses || b.misses - a.misses || (a.activity < b.activity ? -1 : a.activity > b.activity ? 1 : (a.item < b.item ? -1 : 1)));
    return spots.map(s => Object.assign({ label: spotLabel(s), advice: ADVICE[s.activity] || 'Play this game. It brings back what he missed.', game: gameTitle(s.activity) }, s));
  }

  function allowed(activity, lettersReady) {
    if (!GAMES[activity]) return false;
    if (!lettersReady && (activity === 'letters' || activity === 'build')) return false;
    return true;
  }

  function pickReview(kinder, subject, avoid, lettersReady) {
    const pool = (subject === 'math' ? EARLIER_READING : EARLIER_MATH).filter(a => allowed(a, lettersReady) && avoid.indexOf(a) < 0);
    const ranked = pool.slice().sort((a, b) => {
      const ta = lastPlayed(kinder, a), tb = lastPlayed(kinder, b);
      if (ta === tb) return a < b ? -1 : 1;
      if (!ta) return -1;
      if (!tb) return 1;
      return ta < tb ? -1 : 1;
    });
    const stale = ranked.filter(a => {
      const ts = lastPlayed(kinder, a);
      if (!ts) return true;
      return (now() - new Date(ts).getTime()) >= 3 * 86400000;
    });
    const activity = (stale[0] || ranked[0] || (subject === 'math' ? 'rhyme' : 'count'));
    return { activity: activity, detail: gameTitle(activity) };
  }

  function pickBonus(kinder, avoid, lettersReady) {
    const counts = playCounts(kinder);
    const ranked = Object.keys(counts).filter(a => allowed(a, lettersReady) && avoid.indexOf(a) < 0)
      .sort((a, b) => counts[b] - counts[a] || (a < b ? -1 : 1));
    const fill = ['rhyme', 'shapes', 'push', 'take', 'more', 'look', 'sort', 'who', 'count', 'sight'];
    const choices = ranked.slice();
    fill.forEach(a => { if (choices.length < 3 && allowed(a, lettersReady) && avoid.indexOf(a) < 0 && choices.indexOf(a) < 0) choices.push(a); });
    return choices.slice(0, 3);
  }

  function bestGame(kinder, avoid, lettersReady) {
    const stars = starCounts(kinder), counts = playCounts(kinder);
    const pool = Object.keys(GAMES).filter(a => a !== 'warmup' && allowed(a, lettersReady) && avoid.indexOf(a) < 0);
    pool.sort((a, b) => (stars[b] || 0) - (stars[a] || 0) || (counts[b] || 0) - (counts[a] || 0) || (a < b ? -1 : 1));
    return pool[0] || 'rhyme';
  }

  /* Tuesday Jan 6, 2026 is the first Ten frames day. Each later math day (packet 2, then packet 4) takes the next game. */
  function mathActivity(date) {
    const d = parseDate(date || dateKey());
    const epoch = new Date(2026, 0, 6);
    const days = Math.round((d.getTime() - epoch.getTime()) / 86400000);
    const info = packetOf(date || dateKey(d));
    const idx = Math.floor(days / 7) * 2 + (info.packet === 4 ? 1 : 0);
    const games = ['frames', 'groups', 'tens'];
    return games[((idx % 3) + 3) % 3];
  }

  function newSkill(info, focusWords, date) {
    const words = (focusWords && focusWords.length) ? focusWords.join(', ') : 'Sight words';
    if (info.packet === 2 || info.packet === 4) {
      const id = mathActivity(date);
      return { activity: id, detail: gameTitle(id) };
    }
    if (info.packet === 6) return { activity: 'sight', detail: words };
    return { activity: 'sight', detail: words };
  }

  function stop(id, slot, activity, title, detail, icon, extra) {
    return Object.assign({
      id: id, slot: slot, activity: activity || '', title: title, detail: detail || '', icon: icon,
      item: '', choices: [], done: false, right: 0, total: 0, tokens: 0
    }, extra || {});
  }

  /* Build today's five stops. Example numbers are not used: the picks come from his saved answers. */
  function pickStops(ctx) {
    ctx = ctx || {};
    const kinder = ctx.kinder || { answers: [], rounds: [], stars: [] };
    const date = ctx.date || dateKey();
    const info = packetOf(date);
    const lettersReady = ctx.lettersReady !== false;
    const skill = newSkill(info, ctx.focusWords || [], date);
    const ranked = workNext(kinder.answers || []).filter(s => s.activity && allowed(s.activity, lettersReady));
    let fix;
    if (ranked.length) {
      const top = ranked[0];
      fix = stop('fix', 'fix', top.activity, 'Fix-it', top.label, '\uD83D\uDD27', { item: top.item });
    } else {
      const g = bestGame(kinder, [skill.activity], lettersReady);
      fix = stop('fix', 'fix', g, 'Fix-it', 'Challenge: ' + gameTitle(g), '\uD83D\uDD27', { item: '' });
    }
    const review = pickReview(kinder, info.subject, [skill.activity, fix.activity], lettersReady);
    const choices = pickBonus(kinder, [skill.activity, fix.activity, review.activity], lettersReady);
    return {
      date: date,
      packetDay: info.packet,
      subject: info.subject,
      stops: [
        stop('warmup', 'warmup', 'warmup', 'Warm-up', 'A mixed round', '\u2600\uFE0F'),
        stop('new', 'new', skill.activity, 'New skill', skill.detail, '\uD83C\uDF31'),
        stop('review', 'review', review.activity, 'Review', review.detail, '\uD83C\uDFB5'),
        fix,
        stop('bonus', 'bonus', '', 'Bonus', 'You pick', '\uD83C\uDFAE', { choices: choices })
      ],
      chest: false,
      openedThrough: 0,
      freePlay: false,
      tokens: 0
    };
  }

  function isUnlocked(day, i) {
    if (!day || !day.stops || i < 0 || i >= day.stops.length) return false;
    if (i <= (Number(day.openedThrough) || 0)) return true;
    for (let j = 0; j < i; j++) if (!day.stops[j].done) return false;
    return true;
  }
  function nextIndex(day) {
    if (!day) return -1;
    for (let i = 0; i < day.stops.length; i++) if (!day.stops[i].done && isUnlocked(day, i)) return i;
    return -1;
  }
  function stopState(day, i) {
    const s = day.stops[i];
    if (s.done) return 'done';
    if (!isUnlocked(day, i)) return 'locked';
    if (i === nextIndex(day)) return 'next';
    return 'open';
  }
  function chestState(day) {
    if (day.chest) return 'done';
    if (day.stops.every(s => s.done)) return 'next';
    return 'locked';
  }
  function doneCount(day) { return day && day.stops ? day.stops.filter(s => s.done).length : 0; }

  function totals(plan, today) {
    let earned = 0, given = 0;
    (plan && plan.ledger || []).forEach(e => {
      if (e.kind === 'earn') earned += Number(e.amount) || 0;
      if (e.kind === 'given') given += Number(e.amount) || 0;
    });
    const day = plan && plan.days && today ? plan.days[today] : null;
    return { earned: earned, given: given, pending: Math.max(0, earned - given), goal: GOAL, today: day ? (Number(day.tokens) || 0) : 0 };
  }

  function ledgerRows(plan) {
    const earned = {}, givenOn = {};
    (plan.ledger || []).forEach(e => {
      if (e.kind === 'earn') earned[e.date] = (earned[e.date] || 0) + (Number(e.amount) || 0);
    });
    const dates = Object.keys(earned).sort();
    let cover = totals(plan).given;
    const rows = dates.map(date => {
      const amount = earned[date];
      const give = Math.min(amount, Math.max(0, cover));
      cover -= give;
      return { date: date, amount: amount, given: give, pending: amount - give };
    });
    (plan.ledger || []).forEach(e => { if (e.kind === 'given') givenOn[e.date] = (givenOn[e.date] || 0) + (Number(e.amount) || 0); });
    return rows.reverse();
  }

  function missionDone(day) { return !!(day && day.stops && day.stops.length && day.stops.every(s => s.done)); }

  function streak(plan, today) {
    today = today || dateKey();
    let d = parseDate(today);
    if (!missionDone(plan.days && plan.days[dateKey(d)])) d = addDays(d, -1);
    let n = 0;
    while (n < 400 && missionDone(plan.days && plan.days[dateKey(d)])) { n++; d = addDays(d, -1); }
    return n;
  }

  function weekStrip(plan, today) {
    today = today || dateKey();
    const start = parseDate(today);
    const wd = start.getDay();
    const monday = addDays(start, wd === 0 ? -6 : 1 - wd);
    const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Test'];
    const out = [];
    for (let i = 0; i < 6; i++) {
      const dt = addDays(monday, i);
      const key = dateKey(dt);
      const day = plan.days && plan.days[key];
      const n = doneCount(day);
      let mark = '\u00B7';
      if (key > today) mark = '\u00B7';
      else if (day && missionDone(day)) mark = '\u2B50';
      else if (n > 0) mark = n + '/5';
      else if (key === today) mark = '0/5';
      out.push({ d: names[i], date: key, v: mark, today: key === today, done: n });
    }
    return out;
  }

  function daysThisWeek(plan, today) {
    return weekStrip(plan, today).filter(x => x.date <= today && x.done > 0).length;
  }

  /* Same map as data/kinder/skills.json, used if that file has not loaded yet. */
  const SKILL_FALLBACK = {
    skills: [
      { id: 'sight', name: 'Sight words' },
      { id: 'letters', name: 'Letters and sounds' },
      { id: 'build', name: 'Word building' },
      { id: 'rhyme', name: 'Rhyme' },
      { id: 'count', name: 'Counting' },
      { id: 'add', name: 'Adding and taking away' },
      { id: 'shapes', name: 'Shapes and sorting' },
      { id: 'time', name: 'Time and calendar' }
    ],
    games: {
      sight: 'sight', look: 'sight', who: 'sight', warmup: 'sight',
      letters: 'letters', build: 'build', rhyme: 'rhyme', rsort: 'rhyme',
      count: 'count', more: 'count', graph: 'count', hundred: 'count', groups: 'count', tens: 'count',
      add: 'add', take: 'add', frames: 'add',
      shapes: 'shapes', sort: 'shapes', push: 'shapes',
      cal: 'time'
    }
  };
  let skillMap = null;
  async function loadSkills() {
    if (skillMap) return skillMap;
    try {
      const r = await fetch('data/kinder/skills.json');
      if (r.ok) {
        const j = await r.json();
        if (j && Array.isArray(j.skills) && j.games) skillMap = j;
      }
    } catch (e) { /* the fallback map still colors the grid */ }
    if (!skillMap) skillMap = SKILL_FALLBACK;
    return skillMap;
  }
  function currentSkills() { return skillMap || SKILL_FALLBACK; }

  /* Same local day as dateKey. Stored timestamps are UTC instants; the grid files them on the laptop's day. */
  function answerDate(a) {
    if (!a || !a.ts) return '';
    const d = new Date(a.ts);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function playedDates(answers) {
    const set = {};
    (answers || []).forEach(a => { const d = answerDate(a); if (d && a.activity) set[d] = true; });
    return Object.keys(set).sort();
  }

  /* First-try color for one skill on one day. Green is 85% or more, amber is 60 to 84%, red is under 60% or the same item missed twice. No answers: not played. */
  function skillCell(answers, skillId, date, map) {
    map = map || currentSkills();
    const games = map.games || {};
    const day = (answers || []).filter(a => a && games[a.activity] === skillId && answerDate(a) === date);
    if (!day.length) return { color: 'n', played: 0, right: 0, misses: [] };
    const byItem = {};
    let right = 0;
    day.forEach(a => {
      if (a.correct) { right++; return; }
      const item = String(a.item || '');
      const key = a.activity + '|' + item;
      if (!byItem[key]) byItem[key] = { activity: a.activity, item: item, n: 0 };
      byItem[key].n++;
    });
    const misses = Object.keys(byItem).map(k => byItem[k]).sort((a, b) => b.n - a.n || (a.item < b.item ? -1 : 1));
    const double = misses.some(m => m.n >= 2);
    const pct = right / day.length;
    let color = 'r';
    if (double) color = 'r';
    else if (pct >= 0.85 - 1e-9) color = 'g';
    else if (pct >= 0.60 - 1e-9) color = 'a';
    return { color: color, played: day.length, right: right, misses: misses };
  }

  function skillGrid(answers, today) {
    today = today || dateKey();
    const map = currentSkills();
    const start = addDays(parseDate(today), -13);
    const dates = [];
    for (let i = 0; i < 14; i++) dates.push(dateKey(addDays(start, i)));
    const rows = (map.skills || []).map(sk => ({
      id: sk.id, name: sk.name,
      cells: dates.map(date => {
        const cell = skillCell(answers, sk.id, date, map);
        return { date: date, color: cell.color, played: cell.played, right: cell.right, misses: cell.misses };
      })
    }));
    return { dates: dates, rows: rows, today: today };
  }

  function skillStatus(grid) {
    if (!grid || !grid.rows) return 'Nothing yet';
    let red = 0, amber = 0, played = false;
    grid.rows.forEach(row => {
      const cells = (row.cells || []).filter(c => c.date <= grid.today && c.color !== 'n');
      if (!cells.length) return;
      played = true;
      const last = cells[cells.length - 1];
      if (last.color === 'r') red++;
      else if (last.color === 'a') amber++;
    });
    if (!played) return 'Nothing yet';
    if (!red && !amber) return 'All strong';
    const parts = [];
    if (red) parts.push(red + ' red');
    if (amber) parts.push(amber + ' amber');
    return parts.join(', ');
  }

  function rankSkill(sk, days, tone) {
    const tally = {};
    days.forEach(c => (c.misses || []).forEach(m => {
      const key = m.activity + '|' + m.item;
      if (!tally[key]) tally[key] = { activity: m.activity, item: m.item, n: 0 };
      tally[key].n += m.n;
    }));
    const top = Object.keys(tally).map(k => tally[k]).sort((a, b) => b.n - a.n || (a.item < b.item ? -1 : a.item > b.item ? 1 : 0))[0];
    const spot = { activity: top ? top.activity : '', item: top ? top.item : '' };
    return {
      skill: sk.id, name: sk.name, tone: tone, activity: spot.activity, item: spot.item,
      misses: top ? top.n : 0, label: spot.item ? spotLabel(spot) : sk.name
    };
  }

  /* Skills that were red on 2 or more of the last 3 days he played, most-missed item first. Amber fills the list when fewer than 3 are red. */
  function workNext(answers) {
    const map = currentSkills();
    const window = playedDates(answers).slice(-3);
    if (!window.length) return [];
    const reds = [], ambers = [];
    (map.skills || []).forEach(sk => {
      const cells = window.map(date => skillCell(answers, sk.id, date, map));
      const redDays = cells.filter(c => c.color === 'r');
      const amberDays = cells.filter(c => c.color === 'a');
      if (redDays.length >= 2) reds.push(rankSkill(sk, redDays, 'red'));
      else if (!redDays.length && amberDays.length) ambers.push(rankSkill(sk, amberDays, 'amber'));
    });
    const byMiss = (a, b) => b.misses - a.misses || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0);
    reds.sort(byMiss);
    ambers.sort(byMiss);
    return reds.concat(ambers).slice(0, 3);
  }

  const store = () => JU.storage.profile('dorian');

  async function load() { return store().getPlan(); }
  async function save(plan) { return store().setPlan(plan); }

  async function focusWords() {
    try {
      if (K.loadSight) {
        const sight = await K.loadSight();
        return (sight.words || []).filter(w => w.focus).map(w => w.word);
      }
    } catch (e) { /* the map still builds */ }
    return [];
  }
  async function knownSessions() {
    const known = { letters: 3, build: 2, sight: 2, count: 2, add: 2 };
    try {
      const [letters, cvc] = await Promise.all([K.loadLetters(), K.loadWords()]);
      if (letters.rules && letters.rules.knownSessions) known.letters = letters.rules.knownSessions;
      if (cvc.rules && cvc.rules.knownSessions) known.build = cvc.rules.knownSessions;
      if (K.loadSight) { const s = await K.loadSight(); if (s.rules && s.rules.knownSessions) known.sight = s.rules.knownSessions; }
      if (K.loadCounting) { const c = await K.loadCounting(); if (c.rules && c.rules.knownSessions) known.count = c.rules.knownSessions; }
      if (K.loadAdding) { const a = await K.loadAdding(); if (a.rules && a.rules.knownSessions) known.add = a.rules.knownSessions; }
    } catch (e) { /* defaults above */ }
    return known;
  }

  async function ensureToday() {
    await loadSkills();
    const plan = await load();
    const date = dateKey();
    if (plan.days[date] && plan.days[date].stops && plan.days[date].stops.length === 5) return plan.days[date];
    const kinder = await store().getKinder();
    let lettersReady = false;
    try { lettersReady = !!(JU.recordings && (await JU.recordings.letterProgress()).ready); } catch (e) { lettersReady = false; }
    const day = pickStops({ date: date, kinder: kinder, focusWords: await focusWords(), lettersReady: lettersReady, known: await knownSessions() });
    plan.days[date] = day;
    await save(plan);
    return day;
  }

  async function mutate(fn) {
    const plan = await load();
    const date = dateKey();
    if (!plan.days[date]) plan.days[date] = await ensureToday();
    const result = fn(plan, plan.days[date]);
    if (result && result.save === false) return result;
    plan.days[date].tokens = plan.days[date].stops.reduce((a, s) => a + (s.done ? STOP_COINS : 0), 0);
    await save(plan);
    result.day = plan.days[date];
    result.plan = plan;
    return result;
  }

  async function finishStop(stopId, result) {
    result = result || {};
    return mutate(plan => {
      const day = plan.days[dateKey()];
      const stop = (day.stops || []).filter(s => s.id === stopId)[0];
      if (!stop) return { ok: false, reason: 'missing', save: false };
      const idx = day.stops.indexOf(stop);
      if (!isUnlocked(day, idx)) return { ok: false, reason: 'locked', save: false };
      if (!stop.activity && result.activity && GAMES[result.activity]) stop.activity = result.activity;
      if (stop.activity && result.activity && stop.activity !== result.activity) return { ok: false, reason: 'activity', save: false };
      if (stop.done) return { ok: true, already: true, tokens: 0, save: false };
      if ((Number(day.tokens) || 0) >= DAY_COINS) return { ok: false, reason: 'day', save: false };
      stop.done = true;
      stop.right = Number(result.right) || 0;
      stop.total = Number(result.total) || 0;
      stop.tokens = STOP_COINS;
      plan.ledger.push({ id: JU.ui.uid(), ts: new Date().toISOString(), date: day.date, kind: 'earn', amount: STOP_COINS, stop: stop.id });
      return { ok: true, tokens: STOP_COINS };
    });
  }

  async function chooseBonus(activity) {
    if (!GAMES[activity]) return { ok: false, reason: 'game' };
    return mutate((plan, day) => {
      const stop = day.stops.filter(s => s.id === 'bonus')[0];
      if (!stop) return { ok: false, reason: 'missing', save: false };
      const idx = day.stops.indexOf(stop);
      if (!isUnlocked(day, idx)) return { ok: false, reason: 'locked', save: false };
      if (stop.done) return { ok: true, already: true, save: false };
      stop.activity = activity;
      if ((stop.choices || []).indexOf(activity) < 0) stop.choices = [activity].concat(stop.choices || []).slice(0, 3);
      return { ok: true, tokens: 0 };
    });
  }

  async function openChest() {
    return mutate((plan, day) => {
      if (!day.stops.every(s => s.done)) return { ok: false, reason: 'locked', save: false };
      if (day.chest) return { ok: true, already: true, tokens: 0, save: false };
      day.chest = true;
      day.freePlay = true;
      return { ok: true, tokens: 0 };
    });
  }

  async function openNext() {
    return mutate((plan, day) => {
      for (let i = 0; i < day.stops.length; i++) {
        if (!isUnlocked(day, i)) { day.openedThrough = i; return { ok: true, index: i }; }
      }
      return { ok: false, reason: 'open', save: false };
    });
  }

  async function openFreePlay() {
    return mutate((plan, day) => {
      day.freePlay = true;
      return { ok: true };
    });
  }

  async function markGiven() {
    const plan = await load();
    const pending = totals(plan, dateKey()).pending;
    if (pending <= 0) return { ok: true, amount: 0, totals: totals(plan, dateKey()) };
    plan.ledger.push({ id: JU.ui.uid(), ts: new Date().toISOString(), date: dateKey(), kind: 'given', amount: pending, stop: '' });
    await save(plan);
    return { ok: true, amount: pending, totals: totals(plan, dateKey()) };
  }

  JU.daily = {
    STOP_COINS: STOP_COINS, DAY_COINS: DAY_COINS, GOAL: GOAL, GAMES: GAMES, ADVICE: ADVICE,
    setClock: fn => { clock = fn || null; },
    now: now, dateKey: dateKey, packetOf: packetOf, gameTitle: gameTitle,
    weakSpots: weakSpots, pickStops: pickStops, spotLabel: spotLabel,
    loadSkills: loadSkills, skillCell: skillCell, skillGrid: skillGrid, skillStatus: skillStatus, workNext: workNext, mathActivity: mathActivity,
    isUnlocked: isUnlocked, nextIndex: nextIndex, stopState: stopState, chestState: chestState, doneCount: doneCount,
    totals: totals, ledgerRows: ledgerRows, streak: streak, weekStrip: weekStrip, daysThisWeek: daysThisWeek, missionDone: missionDone,
    load: load, save: save, ensureToday: ensureToday,
    finishStop: finishStop, chooseBonus: chooseBonus, openChest: openChest, openNext: openNext, openFreePlay: openFreePlay, markGiven: markGiven
  };
})();
