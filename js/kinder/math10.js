/* kinder/math10.js - newsletter math for the New skill stop (Plan D, release 2).
   Ten frames: how many more make 10. Groups of 10: how many full groups. Count by 10s: tap each group, the voice counts by tens, then he taps the number.
   Voice-led, pictures, tap only. 10 questions. The next level uses K.UNLOCK (js/kinder/levels.js).
   The question never says or shows the answer. Tap-to-count may say each number as he taps. The number cards are how he answers. */
(function () {
  const h = JU.ui.h, K = JU.kinder;
  const PICS = [
    { e: '\uD83C\uDF4E', one: 'apple', many: 'apples' },
    { e: '\u2B50', one: 'star', many: 'stars' },
    { e: '\uD83D\uDC1F', one: 'fish', many: 'fish' },
    { e: '\uD83C\uDF88', one: 'balloon', many: 'balloons' },
    { e: '\uD83D\uDC9B', one: 'heart', many: 'hearts' }
  ];
  const pic = () => PICS[Math.floor(K.rng() * PICS.length)];
  function choices(n, lo, hi) {
    const near = K.nearNumbers(n, 2, lo, hi);
    return K.shuffle([n].concat(near).map(x => ({ n: x, right: x === n })));
  }
  function tenChoices(total) {
    const near = [total - 20, total - 10, total + 10, total + 20].filter(x => x >= 10 && x <= 100 && x !== total);
    const pick = K.shuffle(near).slice(0, 2);
    let guard = 0;
    while (pick.length < 2 && guard++ < 20) {
      const x = 10 * (1 + Math.floor(K.rng() * 10));
      if (x !== total && pick.indexOf(x) < 0) pick.push(x);
    }
    return K.shuffle([total].concat(pick).map(n => ({ n: n, right: n === total })));
  }
  function quietCounter(clear) {
    const order = [];
    return {
      reset() { order.length = 0; if (clear) clear(); },
      count() { return order.length; },
      push(b) { if (order.indexOf(b) < 0) order.push(b); return order.length; },
      drop(b) { const i = order.indexOf(b); if (i >= 0) order.splice(i, 1); }
    };
  }

  /* ---------- Ten frames: how many more make 10 ---------- */
  K.frameItem = function (filled, scatter) {
    const need = 10 - filled;
    const o = pic();
    const text = 'How many more make ten? Tap each empty spot, then tap the number.';
    K.hidesNumber(text, need);
    const slots = [];
    for (let i = 0; i < 10; i++) slots.push(i < filled ? 1 : 0);
    return {
      id: '10-' + filled, kind: 'frames', filled, need, scatter: !!scatter, slots: scatter ? K.shuffle(slots) : slots,
      e: o.e, one: o.one, many: o.many, options: choices(need, 0, 9),
      text, hint: 'Tap each empty spot. I will count with you. Then tap that number.',
      miss: 'Count the empty spots again.', together: 'Tap each empty spot, then tap the number.',
      right: 'Yes! ' + K.numWord(need) + ' more makes ten.'
    };
  };
  K.planFrames = function (level) {
    const lv = level || 1, out = [];
    for (let i = 0; i < 10; i++) {
      let need;
      if (lv >= 2) need = 1 + Math.floor(K.rng() * 9);
      else need = 1 + Math.floor(K.rng() * 4);
      out.push(K.frameItem(10 - need, lv >= 3));
    }
    return out;
  };

  /* ---------- Groups of 10 ---------- */
  K.groupItem = function (groups, partial) {
    const o = pic();
    const text = 'How many full groups? Tap each full group, then tap the number.';
    K.hidesNumber(text, groups);
    return {
      id: 'g-' + groups, kind: 'groups', groups, partial: partial ? Math.max(1, Math.min(9, partial)) : 0,
      e: o.e, one: o.one, many: o.many, options: choices(groups, 1, 10),
      text, hint: 'Tap each full group. A group that is not full does not count. Then tap the number.',
      miss: 'Count the full groups again.', together: 'Tap each full group, then tap the number.',
      right: 'Yes! ' + K.numWord(groups) + ' full groups.'
    };
  };
  K.planGroups = function (level) {
    const lv = level || 1, out = [];
    for (let i = 0; i < 10; i++) {
      let n, partial = 0;
      if (lv >= 3) { n = 2 + Math.floor(K.rng() * 9); partial = 2 + Math.floor(K.rng() * 6); }
      else if (lv >= 2) n = 1 + Math.floor(K.rng() * 8);
      else n = 1 + Math.floor(K.rng() * 4);
      out.push(K.groupItem(n, partial));
    }
    return out;
  };

  /* ---------- Count by 10s to 100 ---------- */
  K.tensItem = function (groups, hard) {
    const total = groups * 10;
    const o = pic();
    const text = 'Count by tens. Tap each group, then tap the number.';
    K.hidesNumber(text, total);
    return {
      id: 'tens-' + total, kind: 'tens', groups, total, hard: !!hard, loose: !!hard,
      e: o.e, one: o.one, many: o.many, options: tenChoices(total),
      text, hint: 'Tap each group. I will count by tens with you. Then tap that number.',
      miss: 'Count the groups by tens again.', together: 'Tap each group, then tap the number.',
      right: 'Yes! ' + K.numWord(total) + '.'
    };
  };
  K.planTens = function (level) {
    const lv = level || 1, out = [];
    for (let i = 0; i < 10; i++) {
      let n;
      if (lv >= 2) n = 1 + Math.floor(K.rng() * 10);
      else n = 1 + Math.floor(K.rng() * 5);
      out.push(K.tensItem(n, lv >= 3));
    }
    return out;
  };

  function drawChoices(item, ctl, counter) {
    return K.numberChoices(item, ctl, counter, { kind: item.kind || '' }, item.together).box;
  }
  function sayCount(ctl, n) { ctl.say(K.numWord(n)); }

  function miniFrame(item, n) {
    const dots = [];
    for (let i = 0; i < 10; i++) dots.push(h('i', { 'aria-hidden': 'true' }, i < n ? item.e : ''));
    return h('span', { class: 'k-mini-frame', 'aria-hidden': 'true' }, dots);
  }

  JU.kinderGames = JU.kinderGames || {};
  JU.kinderGames.frames = {
    id: 'frames', code: 19, title: 'Ten frames', icon: '\uD83D\uDD1F', hintNoun: 'number',
    intro: 'Ten frames! How many more make ten? Tap the empty spots, then tap the number. Tap the green button to start.',
    rules: () => ({ roundItems: 10, maxRoundItems: 12 }),
    plan(env) { return K.planFrames(env.level); },
    redo(env, item) { return K.frameItem(item.filled, !!item.scatter); },
    focusItem(env, id) {
      const m = /^10-(\d+)$/.exec(String(id));
      if (!m) return null;
      const filled = Number(m[1]);
      if (filled < 1 || filled > 9) return null;
      return K.frameItem(filled, (env.level || 1) >= 3);
    },
    draw(item, ctl) {
      const buttons = [];
      const counter = quietCounter(() => buttons.forEach(b => { b.classList.remove('counted'); b.setAttribute('aria-pressed', 'false'); }));
      const cells = item.slots.map((full, i) => {
        if (full) return h('span', { class: 'k-cell k-full', 'aria-hidden': 'true' }, item.e);
        const b = h('button', { class: 'k-obj k-empty', type: 'button', 'data-obj': 'e' + i, 'aria-label': 'empty spot', 'aria-pressed': 'false', onclick: () => {
          if (b.disabled) return;
          if (b.classList.contains('counted')) { b.classList.remove('counted'); b.setAttribute('aria-pressed', 'false'); counter.drop(b); return; }
          const n = counter.push(b);
          b.classList.add('counted'); b.setAttribute('aria-pressed', 'true');
          sayCount(ctl, n);
        } }, h('span', { class: 'k-badge', 'aria-hidden': 'true' }, ''));
        buttons.push(b);
        return b;
      });
      const board = h('div', { class: 'k-objs k-frame k-focus', tabindex: '-1', 'data-math': 'frames', 'data-math-board': '', 'data-top': item.scatter ? '1' : null, 'data-filled': String(item.filled), role: 'group', 'aria-label': 'A ten frame. Some spots are full.' }, cells);
      return [board, drawChoices(item, ctl, counter)];
    }
  };

  JU.kinderGames.groups = {
    id: 'groups', code: 20, title: 'Groups of 10', icon: '\uD83E\uDDFA', hintNoun: 'number',
    intro: 'Groups! Tap each full group, then tap how many groups. Tap the green button to start.',
    rules: () => ({ roundItems: 10, maxRoundItems: 12 }),
    plan(env) { return K.planGroups(env.level); },
    redo(env, item) { return K.groupItem(item.groups, item.partial); },
    focusItem(env, id) {
      const m = /^g-(\d+)$/.exec(String(id));
      if (!m) return null;
      const n = Number(m[1]);
      if (n < 1 || n > 10) return null;
      return K.groupItem(n, (env.level || 1) >= 3 ? 4 : 0);
    },
    draw(item, ctl) {
      const buttons = [];
      const counter = quietCounter(() => buttons.forEach(b => { b.classList.remove('counted'); b.setAttribute('aria-pressed', 'false'); }));
      const bundles = [];
      for (let i = 0; i < item.groups; i++) {
        const b = h('button', { class: 'k-bundle', type: 'button', 'data-obj': 'g' + i, 'data-bundle': '', 'aria-label': 'a full group', 'aria-pressed': 'false', onclick: () => {
          if (b.disabled) return;
          if (b.classList.contains('counted')) { b.classList.remove('counted'); b.setAttribute('aria-pressed', 'false'); counter.drop(b); return; }
          const n = counter.push(b);
          b.classList.add('counted'); b.setAttribute('aria-pressed', 'true');
          sayCount(ctl, n);
        } }, miniFrame(item, 10));
        buttons.push(b);
        bundles.push(b);
      }
      if (item.partial) {
        bundles.push(h('button', { class: 'k-bundle k-partial', type: 'button', 'data-obj': 'part', 'data-partial': '1', 'aria-label': 'a group that is not full', onclick: () => {
          ctl.say('That group is not full yet.');
        } }, miniFrame(item, item.partial)));
      }
      const board = h('div', { class: 'k-bundles k-focus', tabindex: '-1', 'data-math': 'groups', 'data-math-board': '', 'data-top': item.partial ? '1' : null, role: 'group', 'aria-label': 'Groups of pictures' }, bundles);
      return [board, drawChoices(item, ctl, counter)];
    }
  };

  JU.kinderGames.tens = {
    id: 'tens', code: 21, title: 'Count by 10s', icon: '\u2B50', hintNoun: 'number',
    intro: 'Count by tens! Tap each group, then tap the number. Tap the green button to start.',
    rules: () => ({ roundItems: 10, maxRoundItems: 12 }),
    plan(env) { return K.planTens(env.level); },
    redo(env, item) { return K.tensItem(item.groups, !!item.hard); },
    focusItem(env, id) {
      const m = /^tens-(\d+)$/.exec(String(id));
      if (!m) return null;
      const total = Number(m[1]);
      if (total < 10 || total > 100 || total % 10) return null;
      return K.tensItem(total / 10, (env.level || 1) >= 3);
    },
    draw(item, ctl) {
      const buttons = [];
      const counter = quietCounter(() => buttons.forEach(b => { b.classList.remove('counted'); b.setAttribute('aria-pressed', 'false'); }));
      const bundles = [];
      for (let i = 0; i < item.groups; i++) {
        const b = h('button', { class: 'k-bundle', type: 'button', 'data-obj': 't' + i, 'data-bundle': '', 'aria-label': 'a group', 'aria-pressed': 'false', onclick: () => {
          if (b.disabled) return;
          if (b.classList.contains('counted')) { b.classList.remove('counted'); b.setAttribute('aria-pressed', 'false'); counter.drop(b); return; }
          const n = counter.push(b);
          b.classList.add('counted'); b.setAttribute('aria-pressed', 'true');
          sayCount(ctl, n * 10);
        } }, miniFrame(item, 10));
        buttons.push(b);
        bundles.push(b);
      }
      if (item.loose) {
        bundles.push(h('button', { class: 'k-bundle k-loose', type: 'button', 'data-obj': 'loose', 'data-loose': '1', 'aria-label': 'not a group', onclick: () => {
          ctl.say('Count the groups.');
        } }, h('span', { 'aria-hidden': 'true' }, item.e)));
      }
      const board = h('div', { class: 'k-bundles k-focus' + (item.hard ? ' is-scattered' : ''), tabindex: '-1', 'data-math': 'tens', 'data-math-board': '', 'data-top': item.hard ? '1' : null, role: 'group', 'aria-label': 'Groups to count by tens' }, K.shuffle(bundles));
      return [board, drawChoices(item, ctl, counter)];
    }
  };
})();
