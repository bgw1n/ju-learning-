/* kinder/play.js - plays one round after another of a kindergarten activity (kinder.html?a=letters | build).
   JU.kinderPlay(activity, profileId, mount, { preview, home }).
   The runner does everything the two activities share: a start screen, 4 items per round (plus one comeback for each item he missed, at most 2),
   the screen frame (Hear it again, a gentle voice, Ask a grown-up, a big Next picture), saving each answer under Dorian's own profile, the earned hint
   (js/hints.js, the same gate as the money activities and Julianna's games), and the sticker at the end of a round.
   An activity (js/kinder/letters.js, build.js, and in v12 sight.js, count.js, add.js) registers itself in JU.kinderGames with:
     { id, code (1 to 5, used by the flags), title, icon, intro (spoken on the start screen), plan(env) -> items, redo(env, item) -> item, draw(item, ctl) -> [nodes],
       and for the round 2 games: load() -> its own data (put on env), rules(env) -> { roundItems, maxRoundItems }, hintNoun }
   An item is { id, text (spoken), hint (spoken once the hint opens), right, sound?, ... }.
   env = { letters, cvc, answers (all saved answers plus this visit's), session, + whatever the activity's load() returned }
   ctl = { gate (the earned hint, or null), say(text), miss(guess, spoken), finish({ wrongs, extra }) }
   Rules: no timers and no progress bars; no score on his screen; a wrong tap is "Let's try again" or "Listen again", never "wrong".
   A grown-up preview (preview: true) saves nothing. */
(function () {
  const h = JU.ui.h;
  const K = JU.kinder;
  const SPEED = 0.9, SLOW = 0.65;             // on top of the saved voice speed (which is already slow)
  const SPEAKER = '\uD83D\uDD0A', TURTLE = '\uD83D\uDC22', EAR = '\uD83D\uDC42', HOME = '\uD83C\uDFE0', PLAY = '\u25B6\uFE0F', NEXT = '\u27A1\uFE0F', AGAIN = '\uD83D\uDD01';
  const say = (t, f) => JU.moneyUI.say(t, { factor: f || SPEED });
  const games = JU.kinderGames = JU.kinderGames || {};

  /* the sticker picture for round n of an activity (the same every time, so it can be shown again later) */
  const STICKER_START = { letters: 0, build: 6, sight: 3, count: 9, add: 1, warmup: 5, more: 7, look: 10, rhyme: 2, shapes: 4, push: 8, take: 11, rsort: 1, who: 5, sort: 8, graph: 3, cal: 10, hundred: 0, frames: 2, groups: 4, tens: 6 };
  JU.kinderSticker = (activity, n) => K.STICKERS[(n - 1 + (STICKER_START[activity] || 0)) % K.STICKERS.length];

  /* v15: a soft two-note chime when the answers light up (Web Audio, about a quarter second; silent where there is no audio) */
  JU.kinderChime = function () {
    window.__juChimes = (window.__juChimes || 0) + 1;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ac = JU.kinderChime.ac || (JU.kinderChime.ac = new AC()), t = ac.currentTime;
      [880, 1318.5].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * 0.09); g.gain.exponentialRampToValueAtTime(0.12, t + i * 0.09 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.25);
        o.connect(g); g.connect(ac.destination); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.27); });
    } catch (e) { /* no sound: the light-up and the Go! badge still show */ }
  };
  JU.kinderPlay = async function (activity, profileId, mount, opts) {
    opts = opts || {};
    const preview = !!opts.preview, game = games[activity];
    if (!game) throw new Error('unknown activity ' + activity);
    const [letters, cvc] = await Promise.all([K.loadLetters(), K.loadWords()]);
    const store = JU.storage.profile(profileId);
    const saved = await store.getKinder();
    const answers = saved.answers.slice();
    let roundsDone = saved.rounds.filter(r => r.activity === activity).length;
    const session = JU.ui.uid();
    const own = game.load ? await game.load() : {};
    const env = Object.assign({ letters, cvc, answers, session }, own);
    if (opts.focus && opts.focus.item) env.focus = { activity: String(opts.focus.activity || activity), item: String(opts.focus.item), hints: opts.focus.hints !== false };
    /* v14: the game's level. The first v14 visit seeds it from his saved answers (the old rule), so nothing already open closes. */
    const lv = await K.loadLevels();
    const leveled = K.LEVELED.indexOf(activity) >= 0;
    let kstate = saved;
    if (leveled) {
      if (!(saved.levels && saved.levels[activity])) {
        const seed = Math.max(1, Math.min(K.maxLevel(activity, lv), K.legacyLevel(activity, env)));
        if (!preview) { await store.setKinderLevel(activity, seed); kstate = await store.getKinder(); } else kstate = Object.assign({}, saved, { levels: Object.assign({}, saved.levels, { [activity]: seed }) });
      }
      env.level = K.levelOf(kstate, activity);
    }
    env.lv = lv;
    const rules = game.rules ? game.rules(env) : (activity === 'letters' ? letters : cvc).rules;
    const noStore = { addHint: async () => { } };
    const ctx = { game: { id: 'kinder-' + activity, hintGate: true }, week: { id: 'kinder' }, subject: 'kinder', session, hintNoun: game.hintNoun || (activity === 'letters' ? 'picture' : 'word'), kid: true,
      hintsOpen: !!(env.focus && env.focus.hints),
      store: preview ? noStore : store, speakButton: () => h('span'), hintCount: 0 };
    const home = opts.home || 'dorian.html';
    let queue = [], idx = 0, round = { no: roundsDone + 1, id: JU.ui.uid(), played: 0, clean: 0, comebacks: 0, run: 0, bestRun: 0 };     // (a new round is planned when the start button is tapped)

    const speakRow = (getText, sound) => {
      if (!JU.speech.supported && !JU.speech.canClips) return h('p', { class: 'note', 'data-no-voice': '' }, 'Sound is not available on this browser. Ask a grown-up to help.');
      return h('span', { class: 'speakers kid-speakers k-speakers' },
        h('button', { class: 'btn round big k-hear', type: 'button', 'data-hear': '', 'aria-label': 'Hear it again', onclick: () => say(getText()) }, h('span', { 'aria-hidden': 'true' }, SPEAKER)),
        sound ? h('button', { class: 'btn round big k-ear', type: 'button', 'data-sound': '', 'aria-label': 'Hear just the sound', onclick: () => say(sound) }, h('span', { 'aria-hidden': 'true' }, EAR)) : null,
        h('button', { class: 'btn round big k-slow', type: 'button', 'data-slower': '', 'aria-label': 'Say it slower', onclick: () => say(getText(), SLOW) }, h('span', { 'aria-hidden': 'true' }, TURTLE)));
    };
    const picBtn = (cls, label, pic, onclick, attrs) => h('button', Object.assign({ class: cls, type: 'button', 'aria-label': label, onclick }, attrs || {}), h('span', { 'aria-hidden': 'true' }, pic));

    function frame(number, item, kids, ask) {
      const root = h('section', { class: 'solo-screen card kidcard k-screen', 'data-screen': number, 'data-activity': activity, 'data-item': item || null, 'aria-label': game.title + ', screen ' + number }, kids, ask.note);
      return root;
    }
    function askFor(number, item) {
      return JU.moneyUI.askButton({ profile: profileId, kind: 'kinder', lesson: game.code, screen: number, extra: item ? { item, round: round ? round.no : 0 } : { round: round ? round.no : 0 }, save: !preview, kid: true });
    }
    const homeLink = () => h('a', { class: 'btn round big k-home', href: home, 'data-home-link': '', 'aria-label': 'Go home' }, h('span', { 'aria-hidden': 'true' }, HOME));

    /* ---- start of a round ---- */
    function newRound() {
      queue = game.plan(env);
      if (env.focus) { try { window.__juFocusQueue = queue.map(it => it && it.id); } catch (e) { /* the round still plays */ } }
      const cap = Number(sessionStorage.getItem('ju_round_items'));
      if (cap > 0) queue = queue.slice(0, cap);
      idx = 0;
      queue.forEach(it => JU.speech.preload([it.text, it.hint, it.right, it.done, (it.sounds || []).join(' ')].join(' ')));      // warm the cache with this round's recorded clips
      round = { no: roundsDone + 1, id: JU.ui.uid(), played: 0, clean: 0, comebacks: 0, run: 0, bestRun: 0 };
    }

    function drawStart() {
      const text = game.intro;
      const ask = askFor(1, null);
      const start = h('button', { class: 'btn primary kid-next k-start', type: 'button', 'data-next': '', 'data-start': '', 'aria-label': 'Start', onclick: () => { newRound(); go(0); } }, h('span', { 'aria-hidden': 'true' }, PLAY));
      const root = frame(1, null, [
        homeLink(),
        h('div', { class: 'k-bigpic', 'aria-hidden': 'true' }, game.icon),
        h('h1', { class: 'lesson-title', tabindex: '-1' }, game.title),
        preview ? h('p', { class: 'note preview-note' }, 'Grown-up preview: nothing you tap here is saved.') : null,
        h('div', { class: 'speakrow' }, speakRow(() => text)),
        h('div', { class: 'lesson-nav solo-nav' }, ask.el, start)], ask);
      mount.replaceChildren(root);
      root.querySelector('.lesson-title').focus({ preventScroll: true });
      say(text);
    }

    function go(i) { JU.moneyUI.stop(); idx = i; draw(); }

    /* ---- one item ---- */
    function drawItem() {
      const item = queue[idx], number = idx + 2;
      const ask = askFor(number, item.id);
      const feedback = h('p', { class: 'feedback k-feedback', role: 'status', 'aria-live': 'polite', 'data-feedback': '' });
      const next = h('button', { class: 'btn primary kid-next k-next', type: 'button', 'data-next': '', disabled: true, 'aria-label': 'Next (answer first)',
        onclick: () => { if (idx + 1 < queue.length) go(idx + 1); else go(queue.length); } }, h('span', { 'aria-hidden': 'true' }, NEXT));
      let gate = null, announced = false, finished = false;
      if (JU.speech.supported && !item.noHint) {         // (counting along has no wrong answer, so no hint)
        gate = JU.hints.gate(ctx, { word: item.id, say: item.hint }, 'Hear a hint');
        if (!gate.gated) gate = null;
      }
      const ctl = {
        gate, say,
        /* a gentle wrong tap: the gate counts it (or not, when it is quick or a repeat), and the voice says what to do */
        miss(guess, spoken) {
          if (finished) return;
          const opened = gate ? gate.miss(guess) : false;
          let msg = spoken;
          if (opened && !announced) { announced = true; msg += ' ' + JU.hints.KID_READY; }       // the lock turns into a light bulb: he hears it, he does not have to read it
          feedback.textContent = JU.speech.plain(spoken);
          say(msg);
        },
        async finish(o) {
          if (finished) return;
          finished = true;
          o = o || {};
          const hinted = !!(gate && gate.used());
          const wrongs = o.wrongs || 0;
          const rec = Object.assign({ session, round: round.no, activity: item.activity || activity, item: item.id, correct: wrongs === 0 && !hinted, tries: wrongs + 1, hinted }, o.extra || {});
          if (activity === 'warmup') rec.warmup = true;          // (v14: a warm-up answer, saved under its own game)
          if (!preview) { const r = await store.addKinderAnswer(rec); answers.push(r); } else answers.push(Object.assign({ ts: new Date().toISOString(), id: JU.ui.uid() }, rec));
          round.played++;
          if (rec.correct) { round.clean++; round.run = (round.run || 0) + 1; if (round.run > (round.bestRun || 0)) round.bestRun = round.run; }
          else round.run = 0;
          /* a missed item comes back once, two screens later (at most 2 comebacks, so a round is 4 to 6 items) */
          if (!rec.correct && !item.comeback && round.comebacks < (rules.maxRoundItems - rules.roundItems) && queue.length < rules.maxRoundItems) {
            round.comebacks++;
            const again = Object.assign(game.redo(env, item), { comeback: true });
            queue.splice(Math.min(idx + 3, queue.length), 0, again);
          }
          if (gate) gate.close();
          feedback.textContent = JU.speech.plain(o.message || '');
          next.disabled = false; next.setAttribute('aria-label', 'Next');
          const last = idx === queue.length - 1;
          if (last) next.setAttribute('aria-label', 'Finish');
          JU.moneyUI.reveal(feedback, next);
        }
      };
      /* v15 READY CUE (replaces v14 "Listen first"). While the voice asks the question, the answers are dimmed with a small speaker on them;
         a tap on an answer then is simply ignored (nothing is said, nothing counts). When the voice finishes, the answers light up with a short bounce,
         a soft chime and a "Go!" badge. Tapping the small speaker says the question again. No clock: it follows the voice.
         (Older tests turn the cue off with window.__JU_LISTEN_FIRST = false or window.__JU_READY_CUE = false.) */
      const cueOn = () => window.__JU_LISTEN_FIRST !== false && window.__JU_READY_CUE !== false;
      let talking = false, talkToken = 0;
      let rootEl = null;
      const setWaiting = on => { if (!rootEl) return; rootEl.setAttribute('data-talking', on ? '1' : '0');
        if (!cueOn()) return;
        rootEl.classList.toggle('k-waiting', on);
        if (on) rootEl.classList.remove('k-ready');
        else if (!finished) { rootEl.classList.remove('k-ready'); void rootEl.offsetWidth; rootEl.classList.add('k-ready'); rootEl.setAttribute('data-ready', String((Number(rootEl.getAttribute('data-ready')) || 0) + 1)); JU.kinderChime(); } };
      const sayPrompt = (f, pre) => { const my = ++talkToken; talking = true; setWaiting(true);
        const done = () => { if (my === talkToken) { talking = false; setWaiting(false); } };
        const p = Promise.resolve(say((pre || '') + item.text, f)).then(done, done);
        if (!ctl.firstPrompt) ctl.firstPrompt = p;
        return p; };
      ctl.sayPrompt = sayPrompt;
      const nodes = game.draw(item, ctl);
      const waitSpk = h('button', { class: 'k-wait-spk', type: 'button', 'data-ready-speaker': '', 'aria-label': 'Hear the question again', onclick: () => sayPrompt(SPEED) }, h('span', { 'aria-hidden': 'true' }, SPEAKER));
      const goBadge = h('span', { class: 'k-go', 'data-go': '', 'aria-hidden': 'true' }, 'Go!');
      const root = frame(number, item.id, [
        homeLink(),
        h('div', { class: 'speakrow' }, speakRow(() => item.text, item.sound)),
        h('div', { class: 'k-cue' }, waitSpk, goBadge),
        ...nodes, gate ? gate.el : null, feedback,
        h('div', { class: 'lesson-nav solo-nav' }, ask.el, next)], ask);
      root.setAttribute('data-comeback', item.comeback ? '1' : '0');
      if (env.focus) root.setAttribute('data-focus', '1');
      rootEl = root; setWaiting(talking);
      if (item.warmupOf) root.setAttribute('data-warmup-of', item.warmupOf);
      root.addEventListener('click', e => {
        if (!talking || !cueOn() || finished) return;
        const t = e.target.closest('[data-opt], [data-obj], [data-tile], [data-word-tile], [data-side], [data-pick]');
        if (!t || !root.contains(t)) return;
        const n = (Number(root.getAttribute('data-early')) || 0) + 1;
        root.setAttribute('data-early', String(n));
        if (n > 6) return;               // (in case the voice ever gets stuck, the 7th tap goes through)
        e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();       // ignored silently: no nag
      }, true);
      root.querySelectorAll('[data-hear]').forEach(b => { b.onclick = () => sayPrompt(SPEED); });
      root.querySelectorAll('[data-slower]').forEach(b => { b.onclick = () => sayPrompt(SLOW); });
      mount.replaceChildren(root);
      const f = root.querySelector('.k-focus'); if (f) f.focus({ preventScroll: true });
      sayPrompt(SPEED);
      if (game.afterDraw) game.afterDraw(item, root, ctl);
    }

    /* ---- end of a round: save the round, give the sticker ---- */
    let doneSaved = false;
    async function drawDone() {
      JU.moneyUI.stop();
      const number = queue.length + 2;
      let isNew = false, star = null, coins = 0;
      const pic = JU.kinderSticker(activity, round.no);
      if (!preview && !doneSaved) {
        doneSaved = true;
        const rrec = { session, activity, items: round.played, clean: round.clean, run: round.bestRun || 0 };
        if (leveled) { rrec.level = env.level; rrec.good = K.roundGood(rrec, lv); }
        if (activity === 'warmup') rrec.warmup = true;
        await store.addKinderRound(rrec);
        isNew = await store.earnSticker('kinder', activity + '-' + round.no);
        if (opts.mapStop && window.JU.daily) {
          try {
            const awarded = await JU.daily.finishStop(opts.mapStop, { right: round.clean, total: round.played, activity: activity });
            if (awarded && awarded.tokens) {
              coins = awarded.tokens;
              try { sessionStorage.setItem('ju_map_celebrate', String(coins)); } catch (e) { /* the map still shows the new total */ }
            }
          } catch (e) { /* the round is saved even if the map coin could not be */ }
        }
        roundsDone++;
        /* v16: a star after 2 good rounds in a row, OR 5 right answers in a row inside this round (K.UNLOCK). It opens the next level. */
        if (leveled) {
          const k = await store.getKinder();
          const byRounds = K.streak(k, activity, env.level, lv) >= lv.roundsForStar;
          const byRun = (round.bestRun || 0) >= (lv.rightInARow || K.UNLOCK.rightInARow);
          if (byRounds || byRun) {
            const from = env.level, max = K.maxLevel(activity, lv);
            await store.addKinderStar({ activity, level: from, by: byRun ? 'run' : 'rounds' });
            if (from < max) { await store.setKinderLevel(activity, from + 1); env.level = from + 1; }
            star = { level: from, opened: from < max, by: byRun ? 'run' : 'rounds' };
          }
        }
      }
      const good = leveled && K.roundGood({ items: round.played, clean: round.clean }, lv);
      const RUNW = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
      const runLine = star && star.by === 'run' ? ((RUNW[lv.rightInARow] || (lv.rightInARow + '')) + ' right in a row! ') : '';
      const coinLine = coins ? ' Two coins!' : '';
      const msg = 'You did it! ' + (preview ? 'This was a preview, so nothing was saved.' : star ? runLine + (star.opened ? 'You earned a big star! A new level is open!' : 'You earned a big star!') : 'You earned a sticker!' + (good ? ' Great listening!' : '')) + coinLine;
      const ask = askFor(number, null);
      const again = h('button', { class: 'btn primary kid-next k-again', type: 'button', 'data-again': '', 'aria-label': 'Play one more round', onclick: () => { doneSaved = false; newRound(); go(0); } }, h('span', { 'aria-hidden': 'true' }, AGAIN));
      const root = frame(number, null, [
        h('div', { class: 'sticker-pop k-sticker', 'aria-hidden': 'true', 'data-sticker': pic }, pic),
        star ? h('div', { class: 'k-bigstar', 'aria-hidden': 'true', 'data-star': star.level, 'data-opened': star.opened ? '1' : '0', 'data-by': star.by }, '\u2B50') : null,
        h('h2', { class: 'lesson-title', tabindex: '-1', 'data-done-title': '' }, 'You did it!'),
        coins ? h('div', { class: 'map-award', 'data-map-coins': String(coins), 'aria-label': coins + ' coins' }, '\uD83E\uDE99'.repeat(coins)) : null,
        h('p', { class: 'k-donemsg', 'data-done-msg': '' }, JU.speech.plain(msg).replace(/^You did it!\s*/, '')),
        preview ? h('p', { class: 'note preview-note' }, 'Grown-up preview: nothing was saved.') : null,
        h('div', { class: 'row center k-donebtns' }, again, h('a', { class: 'btn primary kid-next k-gohome', href: home, 'data-home': '', 'aria-label': 'Go home' }, h('span', { 'aria-hidden': 'true' }, HOME))),
        h('div', { class: 'speakrow' }, speakRow(() => msg)),
        h('div', { class: 'lesson-nav solo-nav' }, ask.el, h('span'))], ask);
      root.classList.add('done');
      mount.replaceChildren(root);
      root.querySelector('.lesson-title').focus({ preventScroll: true });
      say(msg);
    }

    function draw() {
      window.scrollTo(0, 0);
      if (idx < queue.length) drawItem(); else drawDone();
    }
    drawStart();
  };
})();
