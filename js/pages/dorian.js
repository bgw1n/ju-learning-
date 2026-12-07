/* Dorian's home: a spoken greeting, a few big pictures, tap-only. No reading needed.
   Reading, Math and Move each open a picture shelf. Stars (the level path) live on that shelf, under the picture, and all together behind the Stars button.
   Once the Family has finished a money lesson, a big picture button for Dorian's follow-on appears (solo.html?n=N). */
(async function () {
  const h = JU.ui.h;
  const SHELF = {
    reading: ['letters', 'build', 'sight', 'rhyme', 'rsort', 'who', 'look'],
    math: ['count', 'add', 'more', 'take', 'shapes', 'sort', 'graph', 'cal', 'hundred', 'frames', 'groups', 'tens'],
    move: ['push']
  };
  const GROUP_SAY = { reading: 'Reading', math: 'Math', move: 'Move', stars: 'Stars' };
  const params = new URLSearchParams(location.search);
  const q = params.get('g') || '';
  const group = SHELF[q] ? q : (q === 'stars' ? 'stars' : '');
  let greeting = 'Today\'s map. Tap the one that says Go!';
  if (JU.auth.role() === 'parent') document.getElementById('parent-bar').hidden = false;
  const hear = document.getElementById('hear');
  function speak() { try { return JU.speech.say(greeting); } catch (e) { /* no voice on this device: the pictures still work */ } }
  hear.addEventListener('click', speak);
  const stage = document.querySelector('.kid-stage');
  stage.addEventListener('click', speak);
  stage.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); speak(); } });
  document.getElementById('bye').addEventListener('click', () => JU.auth.logout());

  /* Each activity button says its name when he focuses it and when he taps it; the page opens once the name has been said (or after 2.5 seconds at most). */
  let spoken = null;
  function sayName(text) {
    let p; try { p = JU.speech.say(text); } catch (e) { p = Promise.resolve(); }
    spoken = { text, p, t: Date.now() };
    return p;
  }
  function nameButtons(root) {
    root.querySelectorAll('[data-say]').forEach(a => {
      a.addEventListener('focus', () => sayName(a.dataset.say));
      a.addEventListener('click', async e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
        e.preventDefault();
        const again = spoken && spoken.text === a.dataset.say && Date.now() - spoken.t < 1500;     // the focus already started saying it
        await Promise.race([again ? spoken.p : sayName(a.dataset.say), new Promise(r => setTimeout(r, 2500))]);
        location.href = a.getAttribute('href');
      });
    });
  }
  /* v13: Letter sounds and Build a word show only once every letter sound is recorded in a grown-up's voice (parent page, Record sounds) */
  try {
    const lp = await JU.recordings.letterProgress();
    document.querySelectorAll('#kid-kinder [data-act="letters"], #kid-kinder [data-act="build"]').forEach(a => { a.dataset.locked = lp.ready ? '0' : '1'; });
  } catch (e) { document.querySelectorAll('#kid-kinder [data-act="letters"], #kid-kinder [data-act="build"]').forEach(a => { a.dataset.locked = '1'; }); }
  nameButtons(document.getElementById('kid-pick'));
  nameButtons(document.getElementById('kid-shelf'));

  /* v14: the daily warm-up gets a check mark once he has done it today (it still works as a button) */
  let kin = null;
  try {
    kin = await JU.storage.profile('dorian').getKinder();
    const today = new Date().toDateString();
    const doneToday = kin.rounds.some(r => r.activity === 'warmup' && new Date(r.ts).toDateString() === today);
    const w = document.querySelector('#kid-warmup [data-act="warmup"]');
    w.dataset.state = doneToday ? 'done' : 'open';
    if (doneToday) { w.classList.add('done'); w.appendChild(h('span', { class: 'kid-check', 'aria-hidden': 'true', 'data-check': '' }, '\u2705')); w.dataset.say = 'Warm-up. You did it today! Tap to play again.'; }
  } catch (e) { /* the home still works without it */ }

  /* v14: the star path. One row per game: its picture, then one stop per level (a star once earned, a glowing circle for where he is, with dots
     for his good rounds in a row, a lock for what comes later). Pictures only; tapping a row says how he is doing.
     v18: the rows are not on the home. A short copy sits under that game's picture. The full list is behind the Stars button. */
  try {
    const lv = await JU.kinder.loadLevels();
    const ICON = { letters: '\uD83D\uDD24', build: '\uD83E\uDDF1', sight: '\uD83D\uDC40', count: '\uD83D\uDD22', add: '\uD83E\uDDEE', more: '\u2696\uFE0F', look: '\uD83D\uDD0E', rhyme: '\uD83C\uDFB5', shapes: '\uD83D\uDD3A', push: '\uD83D\uDEAA', take: '\uD83C\uDF88', rsort: '\uD83E\uDD8B', who: '\uD83D\uDC3B', sort: '\uD83D\uDCE6', graph: '\uD83D\uDCCA', cal: '\uD83D\uDCC5', hundred: '\uD83D\uDCAF', frames: '\uD83D\uDD1F', groups: '\uD83E\uDDFA', tens: '\u2B50' };
    const NUMW = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
    const shown = a => { const b = document.querySelector('#kid-kinder [data-act="' + a + '"]'); return b && b.dataset.locked !== '1'; };
    const rows = JU.kinder.starPath(kin || { rounds: [], stars: [], levels: {} }, lv).filter(r => shown(r.activity));
    const stopsFor = r => {
      const stops = [];
      for (let i = 1; i <= r.max + r.extra; i++) {
        const earned = i < r.level || i > r.max, here = i === r.level && i <= r.max;      // (past the last level, each new star is one more star on the path)
        stops.push(h('span', { class: 'k-stop ' + (earned ? 'earned' : here ? 'here' : 'later'), 'data-stop': i, 'aria-hidden': 'true' },
          earned ? '\u2B50' : here ? h('span', { class: 'k-streak' }, ...Array.from({ length: r.need }, (_, j) => h('span', { class: 'k-sdot' + (j < r.streak ? ' on' : '') }))) : '\uD83D\uDD12'));
      }
      return stops;
    };
    rows.forEach(r => {
      const mini = document.querySelector('[data-mini-path="' + r.activity + '"]');
      if (mini) mini.replaceChildren(...stopsFor(r));
    });
    if (rows.length) {
      const box = document.getElementById('kid-starpath');
      box.replaceChildren(...rows.map(r => {
        const said = r.title + '. You have ' + NUMW[Math.min(r.stars, 10)] + (r.stars === 1 ? ' star' : ' stars') + '!' + (r.streak ? ' Keep going!' : '');
        return h('button', { class: 'k-pathrow', type: 'button', 'data-path': r.activity, 'data-stars': r.stars, 'data-level': r.level, 'aria-label': said, onclick: () => { try { JU.speech.say(said); } catch (e) { } } },
          h('span', { class: 'k-pathicon', 'aria-hidden': 'true' }, ICON[r.activity]), h('span', { class: 'k-stops' }, stopsFor(r)));
      }));
    }
  } catch (e) { /* the shelf still works without the star path */ }

  /* money activities that the Family has finished: one big picture button each (locked ones are not shown to him) */
  try {
    const open = (await JU.money.soloList('dorian')).filter(l => l.open);
    if (open.length) {
      const box = document.getElementById('kid-money');
      /* a finished one keeps its picture and gets a check mark, and stays a button: tapping it plays it again as practice (nothing new is saved, see js/money/solo.js) */
      box.replaceChildren(...open.map(l => h('a', { class: 'kid-btn kid-lesson' + (l.done ? ' done' : ''), href: 'solo.html?n=' + l.id, 'data-lesson': l.id, 'data-state': l.done ? 'done' : 'open',
        'data-say': 'Money game ' + l.id + ': ' + l.title + (l.done ? '. You finished it. Tap to play again!' : ''),
        'aria-label': 'Money game ' + l.id + ': ' + l.title + (l.done ? ', finished. Tap to play again' : '') },
        h('span', { class: 'kid-pic', 'aria-hidden': 'true' }, l.icon),
        l.done ? h('span', { class: 'kid-check', 'aria-hidden': 'true', 'data-check': '' }, '\u2705') : null)));
      box.hidden = false;
      nameButtons(box);
    }
  } catch (e) { /* the home still works without the money games */ }
  /* the stickers he has earned in the kindergarten games: pictures only, no counts */
  try {
    const st = (await JU.storage.profile('dorian').getStickers()).kinder || {};
    const keys = Object.keys(st).sort((a, b) => st[a] < st[b] ? -1 : 1).slice(-12);
    if (keys.length) {
      const box = document.getElementById('kid-stickers');
      box.replaceChildren(...keys.map(k => { const m = /^(letters|build|sight|count|add|warmup|more|look|rhyme|shapes|push|take|rsort|who|sort|graph|cal|hundred|frames|groups|tens)-(\d+)$/.exec(k); return m ? h('span', { class: 'k-mini-sticker', 'data-sticker-key': k, 'aria-hidden': 'true' }, JU.kinderSticker(m[1], Number(m[2]))) : null; }));
    }
  } catch (e) { /* the shelf still works without the sticker row */ }

  /* Today's map is the first screen after his PIN. Free play (the old picture home) opens at the chest, or when a grown-up opens it early. */
  const mapBox = document.getElementById('kid-map');
  const progressBox = document.getElementById('kid-progress');
  let today = null;
  try { today = await JU.daily.ensureToday(); } catch (e) { today = null; }
  const freeOK = !today || !!(today.freePlay || today.chest);
  let screen = 'map';
  if (q === 'progress') screen = 'progress';
  else if ((q === 'free' || group) && freeOK) screen = 'free';
  else if ((q === 'free' || group) && !freeOK) { try { history.replaceState(null, '', 'dorian.html'); } catch (e) { /* stay */ } }

  function sayNow(text) { greeting = text; try { return JU.speech.say(text); } catch (e) { return Promise.resolve(); } }

  function paintMap(day) {
    const D = JU.daily;
    const done = D.doneCount(day);
    const coins = Math.min(D.DAY_COINS, Number(day.tokens) || 0);
    const head = h('div', { class: 'map-top' },
      h('h1', { class: 'map-title' }, 'Today\'s Map'),
      h('button', { type: 'button', class: 'map-chip', id: 'map-coins', 'data-today-coins': String(coins), 'aria-label': coins + ' of 10 coins today. Tap for your stars.', onclick: () => { location.href = 'dorian.html?g=progress'; } }, '\uD83E\uDE99 ' + coins + ' of 10'),
      day.freePlay ? h('a', { class: 'map-free', href: 'dorian.html?g=free', 'data-free-play': '', 'aria-label': 'Free play' }, '\uD83C\uDFE0') : null,
      h('button', { type: 'button', class: 'map-hear', id: 'map-hear', 'aria-label': 'Hear it again', onclick: () => sayNow(mapLine(day)) }, '\uD83D\uDD0A'));
    const mission = day.chest ? h('div', { class: 'map-mission', 'data-mission': 'done' },
      h('div', { class: 'map-chest-open', 'aria-hidden': 'true' }, '\uD83C\uDF81'),
      h('p', { class: 'map-mission-title' }, 'Mission done'),
      h('p', { class: 'map-mission-note' }, 'No extra coins. Free play is open.'),
      h('a', { class: 'map-free-big', href: 'dorian.html?g=free', 'data-free-play': '' }, h('span', { 'aria-hidden': 'true' }, '\uD83C\uDFE0'), ' Free play')) : null;
    const stops = day.stops.map((s, i) => stopButton(day, s, i));
    stops.push(chestButton(day));
    const line = JU.ui.svg('polyline', { class: 'map-trail-line', fill: 'none', 'vector-effect': 'non-scaling-stroke' });
    const scene = h('div', { class: 'map-scene', 'data-map': '', 'data-done': String(done) },
      h('div', { class: 'map-sky', 'aria-hidden': 'true' },
        h('span', { class: 'map-cloud c1' }, '\u2601\uFE0F'),
        h('span', { class: 'map-cloud c2' }, '\u2601\uFE0F'),
        h('span', { class: 'map-cloud c3' }, '\u2601\uFE0F')),
      h('div', { class: 'map-river', 'aria-hidden': 'true' }),
      h('div', { class: 'map-hill hill-a', 'aria-hidden': 'true' }),
      h('div', { class: 'map-hill hill-b', 'aria-hidden': 'true' }),
      h('span', { class: 'map-tree t1', 'aria-hidden': 'true' }, '\uD83C\uDF33'),
      h('span', { class: 'map-tree t2', 'aria-hidden': 'true' }, '\uD83C\uDF32'),
      JU.ui.svg('svg', { class: 'map-trail', viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, line),
      day.chest && !JU.ui.reduced() ? confetti() : null,
      h('div', { class: 'map-stops' }, stops));
    const bonus = bonusPicker(day);
    const foot = h('p', { class: 'map-foot' }, 'Each stop is 2 coins. The chest gives none.');
    mapBox.replaceChildren.apply(mapBox, [head, mission, bonus, scene, foot].filter(Boolean));
    drawTrail();
    flyCoins();
    if (!window.__juMapTrail) {
      window.__juMapTrail = function () { drawTrail(); };
      window.addEventListener('resize', window.__juMapTrail);
    }
  }

  function confetti() {
    const bits = ['\u2B50', '\uD83E\uDE99', '\u2728', '\uD83C\uDF89', '\uD83D\uDC9B'];
    const kids = [];
    for (let i = 0; i < 14; i++) kids.push(h('span', { class: 'map-bit', style: { left: (4 + (i * 7) % 92) + '%', animationDelay: (i * 0.18) + 's' } }, bits[i % bits.length]));
    return h('div', { class: 'map-confetti', 'aria-hidden': 'true' }, kids);
  }

  function drawTrail() {
    const scene = mapBox.querySelector('.map-scene');
    const line = mapBox.querySelector('.map-trail-line');
    if (!scene || !line) return;
    const box = scene.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const pts = [];
    scene.querySelectorAll('.map-stop').forEach(btn => {
      const orb = btn.querySelector('.map-orb') || btn;
      const r = orb.getBoundingClientRect();
      pts.push((((r.left + r.width / 2 - box.left) / box.width) * 100).toFixed(1) + ',' + (((r.top + r.height / 2 - box.top) / box.height) * 100).toFixed(1));
    });
    line.setAttribute('points', pts.join(' '));
  }

  function flyCoins() {
    let n = 0;
    try { n = Number(sessionStorage.getItem('ju_map_celebrate') || 0); sessionStorage.removeItem('ju_map_celebrate'); } catch (e) { n = 0; }
    if (!n || JU.ui.reduced() || !document.body.animate) return;
    const chip = document.getElementById('map-coins');
    const fromEl = mapBox.querySelector('.map-stop.map-done .map-orb') || chip;
    if (!chip || !fromEl) return;
    const from = fromEl.getBoundingClientRect();
    const to = chip.getBoundingClientRect();
    const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    for (let i = 0; i < Math.min(n, 4); i++) {
      const bit = h('span', { class: 'map-fly', 'aria-hidden': 'true' }, '\uD83E\uDE99');
      bit.style.left = (from.left + from.width / 2) + 'px';
      bit.style.top = (from.top + from.height / 2) + 'px';
      document.body.appendChild(bit);
      const run = bit.animate([
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        { transform: 'translate(' + (dx - 8) + 'px, ' + (dy - 8) + 'px) scale(0.45)', opacity: 0.15 }
      ], { duration: 720, delay: i * 110, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
      run.onfinish = function () { bit.remove(); };
    }
  }

  function mapLine(day) {
    if (day.chest) return 'Mission done. Free play is open. The chest gives no extra coins.';
    const D = JU.daily;
    const i = D.nextIndex(day);
    if (i < 0) return 'Tap the treasure chest.';
    const s = day.stops[i];
    return s.title + '. ' + (s.detail || '') + '. Tap Go!';
  }

  function stopButton(day, s, i) {
    const state = JU.daily.stopState(day, i);
    const btn = h('button', {
      type: 'button', class: 'map-stop map-' + state, 'data-stop': s.id, 'data-index': String(i), 'data-state': state, 'data-activity': s.activity || '',
      'aria-label': s.title + '. ' + (state === 'done' ? 'Done.' : state === 'locked' ? 'Locked.' : 'Go!')
    },
      h('span', { class: 'map-orb' },
        state === 'next' ? h('span', { class: 'map-hero', 'aria-hidden': 'true' }, '\uD83D\uDE80') : null,
        state === 'next' ? h('span', { class: 'map-go', 'data-go': '' }, 'Go!') : null,
        state === 'done' ? h('span', { class: 'map-check', 'aria-hidden': 'true' }, '\u2713') : null,
        state === 'locked' ? h('span', { class: 'map-lock', 'aria-hidden': 'true' }, '\uD83D\uDD12') : null,
        h('span', { class: 'map-emoji', 'aria-hidden': 'true' }, s.icon || '\u2B50'),
        h('span', { class: 'map-coin', 'aria-hidden': 'true' }, '2')),
      h('span', { class: 'map-name' }, s.title),
      h('span', { class: 'map-detail' }, s.detail || ''));
    btn.addEventListener('click', () => onStop(day, s, state));
    return btn;
  }

  function chestButton(day) {
    const state = JU.daily.chestState(day);
    const btn = h('button', {
      type: 'button', class: 'map-stop map-chest map-' + state, 'data-stop': 'chest', 'data-state': state,
      'aria-label': state === 'done' ? 'Treasure open. Mission done.' : state === 'next' ? 'Treasure. Go!' : 'Treasure. Locked.'
    },
      h('span', { class: 'map-orb' },
        state === 'next' ? h('span', { class: 'map-hero', 'aria-hidden': 'true' }, '\uD83D\uDE80') : null,
        state === 'next' ? h('span', { class: 'map-go', 'data-go': '' }, 'Go!') : null,
        state === 'done' ? h('span', { class: 'map-check', 'aria-hidden': 'true' }, '\u2713') : null,
        state === 'locked' ? h('span', { class: 'map-lock', 'aria-hidden': 'true' }, '\uD83D\uDD12') : null,
        h('span', { class: 'map-emoji', 'aria-hidden': 'true' }, '\uD83C\uDF81')),
      h('span', { class: 'map-name' }, 'Treasure'),
      h('span', { class: 'map-detail' }, state === 'done' ? 'Mission done' : 'Free play'));
    btn.addEventListener('click', async () => {
      if (state === 'locked') { wobble(btn); sayNow('Not yet. The chest opens at the end.'); return; }
      if (state === 'done') { location.href = 'dorian.html?g=free'; return; }
      await JU.daily.openChest();
      location.href = 'dorian.html';
    });
    return btn;
  }

  function bonusPicker(day) {
    const stop = day.stops.filter(s => s.id === 'bonus')[0];
    const i = day.stops.indexOf(stop);
    if (!stop || stop.done || JU.daily.stopState(day, i) === 'locked') return null;
    if (JU.daily.nextIndex(day) !== i && JU.daily.stopState(day, i) === 'locked') return null;
    const show = JU.daily.isUnlocked(day, i) && !stop.done;
    if (!show) return null;
    return h('div', { class: 'map-bonus', 'data-bonus': '' },
      h('p', { class: 'map-bonus-title' }, 'Pick a game'),
      h('div', { class: 'map-bonus-row' }, (stop.choices || []).map(id => {
        const g = JU.daily.GAMES[id] || { icon: '\u2B50', title: id };
        return h('button', { type: 'button', class: 'map-choice', 'data-choice': id, 'aria-label': g.title, onclick: async () => {
          const r = await JU.daily.chooseBonus(id);
          if (!r || !r.ok) return;
          location.href = 'kinder.html?a=' + encodeURIComponent(id) + '&map=bonus';
        } }, h('span', { class: 'map-emoji', 'aria-hidden': 'true' }, g.icon), h('span', { class: 'map-name' }, g.title));
      })));
  }

  function wobble(btn) { btn.classList.remove('map-wiggle'); void btn.offsetWidth; btn.classList.add('map-wiggle'); }

  function onStop(day, s, state) {
    if (state === 'locked') { const btn = mapBox.querySelector('[data-stop="' + s.id + '"]'); if (btn) wobble(btn); sayNow('Not yet.'); return; }
    if (s.slot === 'bonus' && !s.done) { sayNow('Pick a game.'); const row = mapBox.querySelector('[data-bonus]'); if (row) row.scrollIntoView({ block: 'nearest' }); return; }
    const activity = s.activity;
    if (!activity) { sayNow('Pick a game.'); return; }
    let href = 'kinder.html?a=' + encodeURIComponent(activity) + '&map=' + encodeURIComponent(s.id);
    if (s.slot === 'fix' && s.item) href += '&focus=' + encodeURIComponent(s.item);
    location.href = href;
  }

  function paintProgress(plan, day) {
    const D = JU.daily;
    const today = D.dateKey();
    const strip = D.weekStrip(plan, today);
    const n = D.streak(plan, today);
    const earned = D.totals(plan, today).earned;
    const filled = Math.min(D.GOAL, earned);
    const cells = [];
    for (let i = 0; i < D.GOAL; i++) cells.push(h('span', { class: 'coin-cell' + (i < filled ? ' on' : ''), 'data-coin': String(i + 1) }));
    const dots = strip.slice(0, 5).map(x => x.v === '\u2B50' ? '\u25CF' : '\u25CB').join(' ');
    progressBox.replaceChildren(
      h('div', { class: 'map-top' },
        h('h1', { class: 'map-title' }, 'My Stars'),
        h('a', { class: 'map-free', href: 'dorian.html', 'aria-label': 'Back to the map' }, '\u2B05\uFE0F'),
        h('button', { type: 'button', class: 'map-hear', 'aria-label': 'Hear it again', onclick: () => sayNow(progressLine(n, filled, day)) }, '\uD83D\uDD0A')),
      h('div', { class: 'week-strip', 'data-week-strip': '' }, strip.map(x => h('div', { class: 'week-day' + (x.today ? ' is-today' : ''), 'data-week-day': x.date },
        h('span', { class: 'week-mark' }, x.v), h('span', { class: 'week-name' }, x.d)))),
      h('div', { class: 'streak-row' },
        h('span', { class: 'streak-count', 'data-streak': String(n) }, '\uD83D\uDD25 ' + n + (n === 1 ? ' day' : ' days') + ' in a row'),
        h('span', { class: 'streak-dots', 'aria-hidden': 'true' }, dots)),
      h('div', { class: 'coin-wrap' },
        h('div', { class: 'coin-grid', 'data-coin-grid': String(filled), 'aria-label': filled + ' coins toward 100' }, cells),
        h('div', { class: 'coin-copy' },
          h('div', { class: 'coin-total', 'data-earned': String(earned) }, '\uD83E\uDE99 ' + Math.min(filled, earned)),
          h('p', null, 'Each row is 10 coins. Fill all 10 rows to open the big treasure!'),
          h('p', { 'data-today-line': '' }, 'Today: \uD83E\uDE99 ' + (day ? day.tokens : 0) + ' so far'),
          filled >= D.GOAL ? h('p', { class: 'map-mission-title' }, 'Treasure!') : h('div', { class: 'map-chest-open' }, '\uD83C\uDFC6'))));
  }

  function progressLine(n, filled, day) {
    return 'My stars. ' + n + (n === 1 ? ' day' : ' days') + ' in a row. ' + filled + ' coins toward 100. Today, ' + (day ? day.tokens : 0) + ' so far.';
  }

  function showFree() {
    const home = !group;
    document.getElementById('kid-hello').hidden = !home;
    document.getElementById('kid-stage').hidden = !home;
    document.getElementById('kid-pick').hidden = !home;
    document.getElementById('kid-shelf').hidden = home;
    const moneyBox = document.getElementById('kid-money');
    if (!home) moneyBox.hidden = true;
    const kinder = document.getElementById('kid-kinder');
    const path = document.getElementById('kid-starpath');
    const stick = document.getElementById('kid-stickers');
    if (group === 'stars') {
      kinder.hidden = true;
      path.hidden = path.childElementCount === 0;
      stick.hidden = stick.childElementCount === 0;
    } else if (group) {
      kinder.hidden = false;
      path.hidden = true;
      stick.hidden = true;
      document.querySelectorAll('.kid-game').forEach(g => {
        const a = g.querySelector('[data-act]');
        g.hidden = a.dataset.locked === '1' || SHELF[group].indexOf(a.dataset.act) < 0;
      });
    }
    greeting = group ? GROUP_SAY[group] : 'Hi Dorian! I am so happy you are here. Tap a picture to play!';
  }

  mapBox.hidden = screen !== 'map';
  progressBox.hidden = screen !== 'progress';
  if (screen === 'free') showFree();
  else {
    document.getElementById('kid-hello').hidden = true;
    document.getElementById('kid-stage').hidden = true;
    document.getElementById('kid-pick').hidden = true;
    document.getElementById('kid-shelf').hidden = true;
    document.getElementById('kid-money').hidden = true;
  }
  if (screen === 'map' && today) { paintMap(today); greeting = mapLine(today); }
  else if (screen === 'map') { mapBox.replaceChildren(h('p', { class: 'kid-soon' }, 'Ask a grown-up.')); }
  else if (screen === 'progress') {
    const plan = today ? await JU.daily.load() : { days: {}, ledger: [] };
    paintProgress(plan, today);
    greeting = progressLine(JU.daily.streak(plan, JU.daily.dateKey()), Math.min(100, JU.daily.totals(plan, JU.daily.dateKey()).earned), today);
  }
  speak();       // some browsers wait for a tap before they will talk; the big speaker button always works
})();
