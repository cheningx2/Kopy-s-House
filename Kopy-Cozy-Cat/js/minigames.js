/* Minigames: Rhythm Tap, Pet Chef, Memory Match. Each costs energy and pays coins
   (full pay for the first few plays each day, half after that). */
(function () {
  const D = window.GameData, G = window.GameState, PA = window.PixelArt, A = D.ATLAS;
  const $ = s => document.querySelector(s);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const IS_DOG = A.src.includes('dog');
  const name = () => G.s.cat.name;
  let arcade, active = null;

  function el() {
    if (!arcade) { arcade = document.createElement('div'); arcade.id = 'arcade'; arcade.className = 'arcade'; $('#room-wrap').appendChild(arcade); }
    return arcade;
  }
  function spriteDiv(frame, scale, extra = '') {
    return `<div class="mini-sprite" style="width:${A.cw * scale}px;height:${A.ch * scale}px;${extra}"><div class="sprite" style="transform:scale(${scale});background-image:url(${A.src});background-position:${Cat.framePos(frame)}"></div></div>`;
  }
  const setFrame = (wrap, f) => { const s = wrap.querySelector('.sprite'); if (s) s.style.backgroundPosition = Cat.framePos(f); };

  // ---------- menu ----------
  function menu() {
    const a = el(); a.className = 'arcade menu open';
    const left = G.gamesLeftFull();
    a.innerHTML = `<div class="arc-card">
      <div class="arc-head"><h3>Minigames</h3><button class="x" data-close>✕</button></div>
      <div class="muted">${left ? `Full coin rewards for ${left} more game${left > 1 ? 's' : ''} today` : 'Half coin rewards for the rest of today'}</div>
      <div class="arc-list">${Object.keys(D.MINIGAMES).map(id => {
        const g = D.MINIGAMES[id], best = G.s.games.best[id];
        return `<button class="arc-game" data-game="${id}">${PA.img(g.icon, 4)}<div><b>${g.name}</b><span>${g.desc}</span><em>Up to ${g.max} coins · −${g.energy} energy${best ? ` · best ${best}` : ''}</em></div></button>`;
      }).join('')}</div></div>`;
    a.querySelector('[data-close]').onclick = close;
    a.querySelectorAll('[data-game]').forEach(b => b.onclick = () => start(b.dataset.game));
  }

  function close() {
    if (active && active.stop) active.stop();
    active = null;
    if (arcade) { arcade.className = 'arcade'; arcade.innerHTML = ''; }
    Cat.lock(false);
  }

  function start(id) {
    if (window.Care && Care.bathing) return UI.toast('Finish the bath first!', 'bad');
    const g = D.MINIGAMES[id];
    if (Cat.isSleeping()) return UI.toast(`${name()} is sleeping. Let her wake up first.`, 'bad');
    if (G.s.cat.sick) return UI.toast(`${name()} has a cold. Cure it first (Care menu).`, 'bad');
    if (G.stat('energy') < g.energy + 5) return UI.toast('Too tired for games. Let her nap or eat first!', 'bad');
    if (id === 'rhythm') return rhythmIntro();
    G.addStats({ energy: -g.energy, clean: -2 });
    UI.sfx('meow');
    ({ chef: petChef, memory: memoryMatch })[id]();
  }

  function finish(id, raw, title, line) {
    const r = G.gameReward(id, raw);
    G.addStats({ happiness: 8, affection: 1 });
    const best = G.s.games.best[id] || 0; const isBest = raw > best;
    if (isBest) { G.s.games.best[id] = raw; G.save(true); }
    if (active && active.stop) active.stop();
    active = null;
    Cat.lock(false);
    const a = el(); a.className = 'arcade menu open';
    a.innerHTML = `<div class="arc-card result">
      ${spriteDiv(raw > 40 ? 15 : 16, 0.5)}
      <h3>${title}</h3><div>${line}</div>
      <div class="arc-reward">${PA.img('coin', 3)} +${r.coins}${r.full ? '' : ' <span class="muted">(half pay today)</span>'}${isBest ? '<span class="best">New best!</span>' : ''}</div>
      <div class="modal-btns"><button class="btn ghost" data-close>Done</button><button class="btn" data-again>Play again</button></div></div>`;
    UI.sfx('coin');
    a.querySelector('[data-close]').onclick = close;
    a.querySelector('[data-again]').onclick = () => start(id);
  }
  function pop(parent, x, y, text, cls = '') {
    const p = document.createElement('div'); p.className = 'mini-pop ' + cls; p.textContent = text; p.style.left = x + 'px'; p.style.top = y + 'px';
    parent.appendChild(p); setTimeout(() => p.remove(), 800);
  }

  // ---------- Rhythm Tap ----------
  const LANES = [['A', '←', 'ArrowLeft', 'a', 'j'], ['S', '↓', 'ArrowDown', 's', 'k'], ['D', '→', 'ArrowRight', 'd', 'l']];
  const DANCE = [15, 20, 13, 19, 14, 16];
  const SONG_LEN = 45, TRAVEL = 1.5, PERFECT = 0.07, GOOD = 0.14;

  function rhythmIntro() {
    const a = el(); a.className = 'arcade menu open';
    a.innerHTML = `<div class="arc-card">
      <div class="arc-head"><h3>Rhythm Tap</h3><button class="x" data-close>✕</button></div>
      <div class="muted">Notes fall down 3 lanes. Tap the lane (or press A S D / ← ↓ →) when a note reaches the line. Keep a streak and ${name()} dances harder!</div>
      <div class="arc-list">${Music.TRACKS.map(t => `<button class="arc-game" data-track="${t.id}">${PA.img('note', 4)}<div><b>${t.name}</b><span>${t.id === 'pecan' ? 'Faster · harder' : 'Easier tempo'}</span><em>45 seconds${G.s.games.best.rhythm ? ` · best ${G.s.games.best.rhythm}` : ''}</em></div></button>`).join('')}</div></div>`;
    a.querySelector('[data-close]').onclick = close;
    a.querySelectorAll('[data-track]').forEach(b => b.onclick = () => {
      G.addStats({ energy: -D.MINIGAMES.rhythm.energy, clean: -2 });
      rhythmTap(b.dataset.track);
    });
  }

  function buildChart(track) {
    const beats = (D.BEATS[track] || []).filter(t => t <= SONG_LEN - 0.5);
    const notes = []; let lastLane = -1, same = 0;
    const lane = () => { let l = Math.floor(Math.random() * 3); if (l === lastLane && ++same >= 2) { l = (l + 1 + Math.floor(Math.random() * 2)) % 3; same = 0; } else if (l !== lastLane) same = 0; lastLane = l; return l; };
    beats.forEach((t, i) => {
      if (t < 2) return;
      if (t < 14 && i % 2) return;                 // warm-up: every other beat
      notes.push({ t, lane: lane() });
      const next = beats[i + 1];
      if (t > 28 && next && Math.random() < (track === 'pecan' ? 0.22 : 0.32)) notes.push({ t: (t + next) / 2, lane: lane() }); // off-beats near the end
    });
    return notes;
  }

  function rhythmTap(track) {
    const tr = Music.TRACKS.find(t => t.id === track);
    const a = el(); a.className = 'arcade open game-rhythm';
    a.innerHTML = `<div class="arc-bar"><b>Rhythm Tap</b><span>Score <b class="arc-score">0</b></span><span>Combo <b class="arc-combo">0</b></span><span class="arc-time">${SONG_LEN}s</span><button class="x" data-quit>✕</button></div>
      <div class="rh-stage">
        <div class="rh-dancer"><div class="rh-spot"></div>${spriteDiv(15, 0.95)}<div class="rh-judge"></div></div>
        <div class="rh-field">${LANES.map((l, i) => `<div class="rh-lane" data-l="${i}"><div class="rh-hit"><span>${l[0]}</span></div></div>`).join('')}<div class="rh-count"></div></div>
      </div>`;
    a.querySelector('[data-quit]').onclick = close;
    const field = a.querySelector('.rh-field'), lanes = [...a.querySelectorAll('.rh-lane')], dancer = a.querySelector('.rh-dancer'), judge = a.querySelector('.rh-judge');
    const notes = buildChart(track).map(n => ({ ...n, el: null, done: false }));
    const st = { score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0, run: true, beat: -1, missUntil: 0 };
    Music.suspend();
    const audio = new Audio(tr.src); audio.volume = Math.max(0.15, G.s.settings.musicVol ?? 0.35);
    let started = false;
    const now = () => started ? audio.currentTime : -1;

    const H = () => field.clientHeight, HIT = () => H() - 46;
    function show(text, cls) { judge.textContent = text; judge.className = 'rh-judge show ' + cls; clearTimeout(judge._t); judge._t = setTimeout(() => judge.className = 'rh-judge', 380); }
    function hitLane(i) {
      if (!st.run || !started) return;
      const lane = lanes[i]; lane.classList.remove('flash'); void lane.offsetWidth; lane.classList.add('flash');
      const t = now();
      let best = null, bd = 9;
      notes.forEach(n => { if (!n.done && n.lane === i) { const d = Math.abs(n.t - t); if (d < bd) { bd = d; best = n; } } });
      if (best && bd <= GOOD) {
        best.done = true; best.el && best.el.remove();
        const perfect = bd <= PERFECT;
        st.combo++; st.maxCombo = Math.max(st.maxCombo, st.combo);
        st[perfect ? 'perfect' : 'good']++;
        st.score += (perfect ? 100 : 50) + Math.min(st.combo, 30) * 2;
        show(perfect ? 'Perfect!' : 'Good', perfect ? 'p' : 'g');
        pop(lane, lane.clientWidth / 2, HIT() - 20, perfect ? '★' : '✓', perfect ? 'star' : '');
        if (st.combo % 10 === 0) { show(`${st.combo} combo!`, 'p'); UI.sfx('coin'); }
      } else if (best && bd < 0.3) { breakCombo(); show('Too early', 'm'); }
      updateBar();
    }
    function breakCombo() { st.combo = 0; st.missUntil = performance.now() + 450; }
    function updateBar() { a.querySelector('.arc-score').textContent = st.score; a.querySelector('.arc-combo').textContent = st.combo; }

    lanes.forEach((l, i) => l.addEventListener('pointerdown', e => { e.preventDefault(); hitLane(i); }));
    const kd = e => { const i = LANES.findIndex(l => l.slice(2).includes(e.key)); if (i >= 0 && !e.repeat) { e.preventDefault(); hitLane(i); } };
    window.addEventListener('keydown', kd);

    function loop() {
      if (!st.run) return;
      const t = now();
      if (started) a.querySelector('.arc-time').textContent = Math.max(0, Math.ceil(SONG_LEN - t)) + 's';
      notes.forEach(n => {
        if (n.done) return;
        const dt = n.t - t;
        if (dt > TRAVEL) return;
        if (!n.el) { n.el = document.createElement('div'); n.el.className = 'rh-note l' + n.lane; lanes[n.lane].appendChild(n.el); }
        n.el.style.transform = `translateY(${HIT() - dt / TRAVEL * HIT() - 14}px)`;
        if (dt < -GOOD) { n.done = true; n.el.remove(); st.miss++; breakCombo(); show('Miss', 'm'); updateBar(); }
      });
      // dance on the beat
      const beats = D.BEATS[track]; let bi = -1;
      for (let i = 0; i < beats.length && beats[i] <= t; i++) bi = i;
      if (bi !== st.beat) {
        st.beat = bi;
        const hype = st.combo >= 20 ? 3 : st.combo >= 10 ? 2 : 1;
        if (performance.now() > st.missUntil) setFrame(dancer, DANCE[(bi * hype) % DANCE.length]);
        dancer.classList.remove('bop', 'bop2', 'bop3'); void dancer.offsetWidth; dancer.classList.add(['bop', 'bop', 'bop2', 'bop3'][hype]);
        if (hype >= 2 && bi % 2 === 0) pop(dancer, rand(30, 120), 20, '♥', 'heart');
      }
      if (performance.now() < st.missUntil) setFrame(dancer, 18);
      if (started && (t >= SONG_LEN || audio.ended)) return end();
      requestAnimationFrame(loop);
    }
    function end() {
      st.run = false;
      const fade = setInterval(() => { audio.volume = Math.max(0, audio.volume - 0.05); if (audio.volume <= 0.01) { clearInterval(fade); audio.pause(); } }, 60);
      const total = notes.length || 1, acc = (st.perfect + st.good * 0.6) / total;
      const raw = Math.round(acc * 100 + Math.min(20, st.maxCombo / 3));
      const grade = acc >= 0.9 ? 'S' : acc >= 0.75 ? 'A' : acc >= 0.55 ? 'B' : 'C';
      setTimeout(() => { Music.resumeBg(); finish('rhythm', raw, `Rank ${grade}!`, `Perfect ${st.perfect} · Good ${st.good} · Miss ${st.miss}<br>Best combo <b>${st.maxCombo}</b> · ${Math.round(acc * 100)}% accuracy`); }, 900);
    }
    active = { stop() { st.run = false; audio.pause(); window.removeEventListener('keydown', kd); Music.resumeBg(); } };

    // 3-2-1 then start the track
    const cnt = a.querySelector('.rh-count');
    (async () => {
      for (const n of ['3', '2', '1']) { cnt.textContent = n; await sleep(550); if (!st.run) return; }
      cnt.textContent = '';
      audio.currentTime = 0;
      audio.play().then(() => { started = true; }).catch(() => { started = true; });
    })();
    requestAnimationFrame(loop);
  }

  // ---------- Pet Chef ----------
  function petChef() {
    const ING = D.CHEF, TIME = 60;
    const a = el(); a.className = 'arcade open game-chef';
    a.innerHTML = `<div class="arc-bar"><b>Pet Chef</b><span>Served <b class="arc-served">0</b></span><span>Score <b class="arc-score">0</b></span><span class="arc-time">${TIME}s</span><button class="x" data-quit>✕</button></div>
      <div class="chef-stage">
        <div class="chef-customer">${spriteDiv(17, 0.85)}<div class="chef-order"></div></div>
        <div class="chef-bowl"><div class="chef-in"></div>${PA.img('bowl_big', 6)}</div>
      </div>
      <div class="chef-pantry">${ING.map((g, i) => `<button class="chef-ing" data-i="${i}">${PA.img(g.id, ING_SCALE(g.id))}<span>${g.name}</span></button>`).join('')}</div>`;
    a.querySelector('[data-quit]').onclick = close;
    const cust = a.querySelector('.chef-customer'), orderEl = a.querySelector('.chef-order'), bowl = a.querySelector('.chef-bowl'), inEl = a.querySelector('.chef-in');
    const st = { t: TIME, order: [], step: 0, served: 0, score: 0, run: true, t0: performance.now() };
    const lines = IS_DOG ? { hungry: ['arf! I want...', 'chef! chef!', '*drool*'], yum: ['yum!!', '*happy wiggle*', 'best chef!'], no: ['not that!', '*whine*', 'arf?!'] }
      : { hungry: ['I want...', 'chef, please~', '*stares*'], yum: ['yum!', 'purrfect~', 'delicious'], no: ['not that!', 'hmph!', '...no.'] };
    function newOrder() {
      const len = Math.min(5, 2 + Math.floor(st.served / 2));
      const pool = ING.map((_, i) => i).sort(() => Math.random() - 0.5);
      st.order = pool.slice(0, len); st.step = 0; st.t0 = performance.now();
      inEl.innerHTML = '';
      orderEl.innerHTML = `<div class="chef-say">${pick(lines.hungry)}</div><div class="chef-items">${st.order.map((i, k) => `<span class="oi" data-k="${k}">${PA.img(ING[i].id, ING_SCALE(ING[i].id))}<em>${k + 1}</em></span>`).join('')}</div>`;
      setFrame(cust, 17);
    }
    function tap(i) {
      if (!st.run) return;
      if (i === st.order[st.step]) {
        const it = document.createElement('span'); it.innerHTML = PA.img(ING[i].id, ING_SCALE(ING[i].id)); inEl.appendChild(it);
        orderEl.querySelector(`.oi[data-k="${st.step}"]`).classList.add('ok');
        st.step++; UI.sfx('pop');
        if (st.step === st.order.length) {
          const len = st.order.length, secs = (performance.now() - st.t0) / 1000;
          const pts = len * 10 + (secs < len * 1.4 ? 10 : 0);
          st.score += pts; st.served++;
          a.querySelector('.arc-score').textContent = st.score; a.querySelector('.arc-served').textContent = st.served;
          setFrame(cust, 15); orderEl.innerHTML = `<div class="chef-say big">${pick(lines.yum)}</div>`;
          pop(bowl, bowl.clientWidth / 2, 10, `+${pts}`); UI.sfx('coin');
          bowl.classList.remove('served'); void bowl.offsetWidth; bowl.classList.add('served');
          st.lock = true; setTimeout(() => { st.lock = false; if (st.run) newOrder(); }, 700);
        }
      } else {
        st.t = Math.max(0, st.t - 2); UI.sfx('nope');
        bowl.classList.remove('shake'); void bowl.offsetWidth; bowl.classList.add('shake');
        pop(bowl, bowl.clientWidth / 2, 10, '-2s', 'bad');
        setFrame(cust, 26); clearTimeout(st.ft); st.ft = setTimeout(() => setFrame(cust, 17), 500);
        orderEl.querySelector('.chef-say').textContent = pick(lines.no);
      }
    }
    a.querySelectorAll('.chef-ing').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); if (!st.lock) tap(+b.dataset.i); }));
    const kd = e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= ING.length && !st.lock) tap(n - 1); };
    window.addEventListener('keydown', kd);
    const timer = setInterval(() => {
      if (!st.run) return;
      st.t -= 1; a.querySelector('.arc-time').textContent = Math.max(0, st.t) + 's';
      a.querySelector('.arc-time').classList.toggle('low', st.t <= 10);
      if (st.t <= 0) { st.run = false; clearInterval(timer); finish('chef', Math.round(st.score / 3), 'Kitchen closed!', `You served <b>${st.served}</b> meal${st.served === 1 ? '' : 's'} for ${st.score} points.`); }
    }, 1000);
    active = { stop() { st.run = false; clearInterval(timer); window.removeEventListener('keydown', kd); } };
    newOrder();
  }
  // scale ingredient icons to roughly the same size
  function ING_SCALE(id) { const [w, h] = PA.size(id); return Math.max(3, Math.floor(48 / Math.max(w, h))); }

  // ---------- Memory Match ----------
  const SYMBOLS = [
    { id: 'sym_heart', bg: '#ffe3ec' }, { id: 'sym_star', bg: '#fff4cc' }, { id: 'sym_diamond', bg: '#e3f0ff' },
    { id: 'sym_clover', bg: '#e4f7e8' }, { id: 'sym_moon', bg: '#efe8ff' }, { id: 'sym_note', bg: '#e0f6f3' }
  ];
  function memoryMatch() {
    const deck = SYMBOLS.concat(SYMBOLS).map((c, i) => ({ ...c, i })).sort(() => Math.random() - 0.5);
    const a = el(); a.className = 'arcade open game-memory';
    a.innerHTML = `<div class="arc-bar"><b>Memory Match</b><span>Moves <b class="arc-moves">0</b></span><span>Pairs <b class="arc-pairs">0</b>/6</span><span class="arc-time">60s</span><button class="x" data-quit>✕</button></div>
      <div class="mem-grid">${deck.map((c, k) => `<button class="mem-card" data-k="${k}"><div class="mem-back">${PA.img('paw', 4)}</div><div class="mem-front" style="background:${c.bg}">${PA.img(c.id, 6)}</div></button>`).join('')}</div>`;
    a.querySelector('[data-quit]').onclick = close;
    const st = { open: [], moves: 0, pairs: 0, t: 60, busy: false, run: true };
    const timer = setInterval(() => {
      if (!st.run) return;
      st.t--; a.querySelector('.arc-time').textContent = st.t + 's';
      if (st.t <= 0) { st.run = false; clearInterval(timer); finish('memory', st.pairs * 8, 'Out of time!', `You matched ${st.pairs} of 6 pairs.`); }
    }, 1000);
    active = { stop() { st.run = false; clearInterval(timer); } };
    a.querySelectorAll('.mem-card').forEach(b => b.onclick = () => {
      if (st.busy || !st.run || b.classList.contains('up')) return;
      b.classList.add('up'); UI.sfx('pop'); st.open.push(b);
      if (st.open.length < 2) return;
      st.moves++; a.querySelector('.arc-moves').textContent = st.moves;
      const [x, y] = st.open; st.open = [];
      if (deck[x.dataset.k].id === deck[y.dataset.k].id) {
        x.classList.add('done'); y.classList.add('done'); st.pairs++; a.querySelector('.arc-pairs').textContent = st.pairs; UI.sfx('coin');
        if (st.pairs === 6) { st.run = false; clearInterval(timer); setTimeout(() => finish('memory', Math.max(20, 90 - Math.max(0, st.moves - 6) * 4), 'All matched!', `Done in <b>${st.moves}</b> moves with ${st.t}s left.`), 500); }
      } else { st.busy = true; setTimeout(() => { x.classList.remove('up'); y.classList.remove('up'); st.busy = false; }, 750); }
    });
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  window.Games = { menu, start, close, get active() { return !!active; } };
})();
