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
  // each lane has its own colour and icon; notes are little bubbles with that icon
  const LANES = [['A', '←', 'ArrowLeft', 'a', 'j'], ['S', '↓', 'ArrowDown', 's', 'k'], ['D', '→', 'ArrowRight', 'd', 'l']];
  const LANE_ICON = ['heart', 'star', 'paw'];
  const DANCE = [15, 20, 13, 19, 14, 16];
  const SONG_LEN = 45, TRAVEL = 1.5, PERFECT = 0.07, GOOD = 0.14;
  const stars = n => [1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('');
  const LEVEL = ['', 'Easy', 'Normal', 'Hard'];

  function rhythmIntro() {
    const a = el(); a.className = 'arcade menu open cute';
    const best = G.s.games.trackBest || {};
    a.innerHTML = `<div class="arc-card cute-card">
      <div class="arc-head"><h3>${PA.img('note', 3)} Rhythm Tap</h3><button class="x" data-close>✕</button></div>
      <div class="muted">Catch the bubbles when they reach the paw pads. Tap a lane or press A S D / ← ↓ →. Keep a streak and ${name()} dances harder!</div>
      <div class="song-list">${Music.RHYTHM.map(t => `<button class="song" data-track="${t.id}" style="--sc:${t.color}">
        <span class="song-disc"><span></span></span>
        <span class="song-txt"><b>${t.name}</b><span class="song-stars">${stars(t.level)} <em>${LEVEL[t.level]}</em></span></span>
        <span class="song-best">${best[t.id] ? `best<br><b>${best[t.id]}</b>` : 'new!'}</span></button>`).join('')}</div></div>`;
    a.querySelector('[data-close]').onclick = close;
    a.querySelectorAll('[data-track]').forEach(b => b.onclick = () => {
      G.addStats({ energy: -D.MINIGAMES.rhythm.energy, clean: -2 });
      rhythmTap(b.dataset.track);
    });
  }

  function buildChart(track, level) {
    const beats = (D.BEATS[track] || []).filter(t => t <= SONG_LEN - 0.5);
    const notes = []; let lastLane = -1, same = 0;
    const lane = () => { let l = Math.floor(Math.random() * 3); if (l === lastLane && ++same >= 2) { l = (l + 1 + Math.floor(Math.random() * 2)) % 3; same = 0; } else if (l !== lastLane) same = 0; lastLane = l; return l; };
    const gap = beats.length > 1 ? beats[1] - beats[0] : 0.6;
    // off-beat chance by level; fast songs get fewer so they stay playable
    const off = [0, 0.12, 0.32, 0.22][level] * (gap < 0.5 ? 0.8 : 1);
    const from = level === 1 ? 30 : 22;
    beats.forEach((t, i) => {
      if (t < 2) return;
      if (t < 14 && i % 2) return;                 // warm-up: every other beat
      notes.push({ t, lane: lane() });
      const next = beats[i + 1];
      if (t > from && next && Math.random() < off) notes.push({ t: (t + next) / 2, lane: lane() });
    });
    return notes;
  }

  function rhythmTap(track) {
    const tr = Music.RHYTHM.find(t => t.id === track);
    const a = el(); a.className = 'arcade open game-rhythm cute';
    const WORDS = IS_DOG ? ['Pawfect!', 'Good boy!', 'Woof!'] : ['Purrfect!', 'Nice!', 'Meow!'];
    a.innerHTML = `<div class="arc-bar cute-bar"><b class="cb-title">${PA.img('note', 2)} ${tr.name}</b>
        <span class="chip">Score <b class="arc-score">0</b></span><span class="chip combo-chip">Combo <b class="arc-combo">0</b></span>
        <span class="rh-prog"><i></i><em>${PA.img('paw', 2)}</em></span><span class="chip arc-time">${SONG_LEN}s</span><button class="x" data-quit>✕</button></div>
      <div class="rh-stage">
        <div class="rh-sky"><span class="fl f1">♪</span><span class="fl f2">♥</span><span class="fl f3">✦</span><span class="fl f4">♫</span><span class="fl f5">♥</span><span class="fl f6">✦</span></div>
        <img class="rh-lights" src="assets/furn/lights.png" alt=""><img class="rh-lights r" src="assets/furn/lights.png" alt="">
        <div class="rh-dancer"><div class="rh-beam"></div><div class="rh-spot"></div>${spriteDiv(15, 0.95)}<div class="rh-judge"></div></div>
        <div class="rh-field">${LANES.map((l, i) => `<div class="rh-lane l${i}" data-l="${i}"><div class="rh-hit"><span class="rh-pad">${PA.img(LANE_ICON[i], 3)}</span><b>${l[0]}</b></div></div>`).join('')}<div class="rh-count"></div></div>
      </div>`;
    a.querySelector('[data-quit]').onclick = close;
    const field = a.querySelector('.rh-field'), lanes = [...a.querySelectorAll('.rh-lane')], dancer = a.querySelector('.rh-dancer'), judge = a.querySelector('.rh-judge');
    const prog = a.querySelector('.rh-prog');
    const notes = buildChart(track, tr.level).map(n => ({ ...n, el: null, done: false }));
    const st = { score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0, run: true, beat: -1, missUntil: 0 };
    Music.suspend();
    const audio = new Audio(tr.src); audio.volume = Math.max(0.15, G.s.settings.musicVol ?? 0.35);
    let started = false;
    const now = () => started ? audio.currentTime : -1;

    const H = () => field.clientHeight, HIT = () => H() - 58;
    function show(text, cls) { judge.textContent = text; judge.className = 'rh-judge show ' + cls; clearTimeout(judge._t); judge._t = setTimeout(() => judge.className = 'rh-judge', 420); }
    function burst(lane, perfect) {
      const n = perfect ? 6 : 3, cx = lane.clientWidth / 2, cy = HIT() - 2;
      for (let k = 0; k < n; k++) {
        const s = document.createElement('i'); s.className = 'rh-spark l' + lane.dataset.l;
        const ang = (k / n) * Math.PI * 2 + Math.random() * 0.6, d = perfect ? 46 : 30;
        s.style.left = cx + 'px'; s.style.top = cy + 'px';
        s.style.setProperty('--dx', Math.cos(ang) * d + 'px'); s.style.setProperty('--dy', Math.sin(ang) * d + 'px');
        s.textContent = perfect ? (k % 2 ? '✦' : '♥') : '•';
        lane.appendChild(s); setTimeout(() => s.remove(), 520);
      }
    }
    function hitLane(i) {
      if (!st.run || !started) return;
      const lane = lanes[i]; lane.classList.remove('flash'); void lane.offsetWidth; lane.classList.add('flash');
      const t = now();
      let best = null, bd = 9;
      notes.forEach(n => { if (!n.done && n.lane === i) { const d = Math.abs(n.t - t); if (d < bd) { bd = d; best = n; } } });
      if (best && bd <= GOOD) {
        best.done = true;
        if (best.el) { const e = best.el; e.classList.add('popped'); setTimeout(() => e.remove(), 180); }
        const perfect = bd <= PERFECT;
        st.combo++; st.maxCombo = Math.max(st.maxCombo, st.combo);
        st[perfect ? 'perfect' : 'good']++;
        st.score += (perfect ? 100 : 50) + Math.min(st.combo, 30) * 2;
        show(perfect ? WORDS[0] : WORDS[1], perfect ? 'p' : 'g');
        burst(lane, perfect);
        if (st.combo % 10 === 0) { show(`${st.combo} combo!`, 'p'); UI.sfx('coin'); a.classList.add('party'); clearTimeout(st.pt); st.pt = setTimeout(() => a.classList.remove('party'), 900); }
      } else if (best && bd < 0.3) { breakCombo(); show('Too early', 'm'); }
      updateBar();
    }
    function breakCombo() { st.combo = 0; st.missUntil = performance.now() + 450; }
    function updateBar() {
      a.querySelector('.arc-score').textContent = st.score; a.querySelector('.arc-combo').textContent = st.combo;
      a.querySelector('.combo-chip').classList.toggle('hot', st.combo >= 10);
    }

    lanes.forEach((l, i) => l.addEventListener('pointerdown', e => { e.preventDefault(); hitLane(i); }));
    const kd = e => { const i = LANES.findIndex(l => l.slice(2).includes(e.key)); if (i >= 0 && !e.repeat) { e.preventDefault(); hitLane(i); } };
    window.addEventListener('keydown', kd);

    function loop() {
      if (!st.run) return;
      const t = now();
      if (started) {
        a.querySelector('.arc-time').textContent = Math.max(0, Math.ceil(SONG_LEN - t)) + 's';
        prog.style.setProperty('--p', Math.min(1, t / SONG_LEN));
      }
      notes.forEach(n => {
        if (n.done) return;
        const dt = n.t - t;
        if (dt > TRAVEL) return;
        if (!n.el) { n.el = document.createElement('div'); n.el.className = 'rh-note l' + n.lane; n.el.innerHTML = PA.img(LANE_ICON[n.lane], 3); lanes[n.lane].appendChild(n.el); }
        n.el.style.transform = `translateY(${HIT() - dt / TRAVEL * HIT() - 22}px)`;
        if (dt < -GOOD) { n.done = true; n.el.classList.add('missed'); const e = n.el; setTimeout(() => e.remove(), 250); st.miss++; breakCombo(); show('Oops!', 'm'); updateBar(); }
      });
      // dance on the beat
      const beats = D.BEATS[track]; let bi = -1;
      for (let i = 0; i < beats.length && beats[i] <= t; i++) bi = i;
      if (bi !== st.beat) {
        st.beat = bi;
        const hype = st.combo >= 20 ? 3 : st.combo >= 10 ? 2 : 1;
        if (performance.now() > st.missUntil) setFrame(dancer, DANCE[(bi * hype) % DANCE.length]);
        dancer.classList.remove('bop', 'bop2', 'bop3'); void dancer.offsetWidth; dancer.classList.add(['bop', 'bop', 'bop2', 'bop3'][hype]);
        a.classList.toggle('beat', bi % 2 === 0);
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
      const tb = G.s.games.trackBest || (G.s.games.trackBest = {});
      if (raw > (tb[track] || 0)) tb[track] = raw;
      setTimeout(() => { Music.resumeBg(); finish('rhythm', raw, `Rank ${grade}!`, `${tr.name}<br>${WORDS[0].replace('!', '')} ${st.perfect} · ${WORDS[1].replace('!', '')} ${st.good} · Oops ${st.miss}<br>Best combo <b>${st.maxCombo}</b> · ${Math.round(acc * 100)}% accuracy`); }, 900);
    }
    active = { stop() { st.run = false; audio.pause(); window.removeEventListener('keydown', kd); Music.resumeBg(); } };

    // 3-2-1 then start the track
    const cnt = a.querySelector('.rh-count');
    (async () => {
      for (const n of ['3', '2', '1', 'Go!']) { cnt.textContent = n; cnt.classList.remove('tick'); void cnt.offsetWidth; cnt.classList.add('tick'); await sleep(n === 'Go!' ? 300 : 550); if (!st.run) return; }
      cnt.textContent = '';
      audio.currentTime = 0;
      audio.play().then(() => { started = true; }).catch(() => { started = true; });
    })();
    requestAnimationFrame(loop);
  }

  // ---------- Pet Chef ----------
  const TILE = ['#ffd6e4', '#fff0b8', '#d4f3e8', '#e2dbff', '#ffe0cc', '#d6ecff', '#f4e1ff', '#e3f6c8'];
  function petChef() {
    const ING = D.CHEF, TIME = 60;
    const a = el(); a.className = 'arcade open game-chef cute';
    a.innerHTML = `<div class="arc-bar cute-bar"><b class="cb-title">${PA.img('chef', 2) || ''} Pet Chef</b>
        <span class="chip">Served <b class="arc-served">0</b></span><span class="chip">Score <b class="arc-score">0</b></span>
        <span class="chef-timer"><i></i></span><span class="chip arc-time">${TIME}s</span><button class="x" data-quit>✕</button></div>
      <div class="chef-stage">
        <div class="chef-wall"><div class="chef-bunting">${'<i></i>'.repeat(14)}</div>
          <div class="chef-window"><span></span></div><div class="chef-sign">${IS_DOG ? 'Woof Diner' : 'Kitty Kitchen'}</div>
          <div class="chef-shelf">${ING.slice(0, 3).map(g => PA.img(g.id, ING_SCALE(g.id) * 0.7)).join('')}</div></div>
        <div class="chef-counter"></div>
        <div class="chef-customer"><div class="chef-cushion"></div>${spriteDiv(17, 0.85)}<div class="chef-order"></div></div>
        <div class="chef-bowl"><div class="chef-in"></div><div class="dish"><div class="dish-rim"></div><div class="dish-body">${PA.img('paw', 3)}</div></div></div>
      </div>
      <div class="chef-pantry">${ING.map((g, i) => `<button class="chef-ing" data-i="${i}" style="--tc:${TILE[i % TILE.length]}"><span class="ing-ic">${PA.img(g.id, ING_SCALE(g.id))}</span><span>${g.name}</span><em>${i + 1}</em></button>`).join('')}</div>`;
    a.querySelector('[data-quit]').onclick = close;
    const cust = a.querySelector('.chef-customer'), orderEl = a.querySelector('.chef-order'), bowl = a.querySelector('.chef-bowl'), inEl = a.querySelector('.chef-in');
    const timerBar = a.querySelector('.chef-timer');
    const st = { t: TIME, order: [], step: 0, served: 0, score: 0, run: true, t0: performance.now() };
    const lines = IS_DOG ? { hungry: ['arf! I want...', 'chef! chef!', '*drool*'], yum: ['yum!!', '*happy wiggle*', 'best chef!'], no: ['not that!', '*whine*', 'arf?!'] }
      : { hungry: ['I want...', 'chef, please~', '*stares*'], yum: ['yum!', 'purrfect~', 'delicious'], no: ['not that!', 'hmph!', '...no.'] };
    function newOrder() {
      const len = Math.min(5, 2 + Math.floor(st.served / 2));
      const pool = ING.map((_, i) => i).sort(() => Math.random() - 0.5);
      st.order = pool.slice(0, len); st.step = 0; st.t0 = performance.now();
      inEl.innerHTML = '';
      orderEl.innerHTML = `<div class="chef-say">${pick(lines.hungry)}</div><div class="chef-items">${st.order.map((i, k) => `<span class="oi" data-k="${k}" style="--tc:${TILE[i % TILE.length]}">${PA.img(ING[i].id, ING_SCALE(ING[i].id))}<em>${k + 1}</em></span>`).join('<i class="oi-arrow">›</i>')}</div>`;
      orderEl.classList.remove('in'); void orderEl.offsetWidth; orderEl.classList.add('in');
      setFrame(cust, 17);
    }
    function tap(i) {
      if (!st.run) return;
      const btn = a.querySelector(`.chef-ing[data-i="${i}"]`); btn.classList.remove('tapped'); void btn.offsetWidth; btn.classList.add('tapped');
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
          for (let k = 0; k < 5; k++) pop(cust, rand(40, 160), rand(20, 90), '♥', 'heart');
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
      timerBar.style.setProperty('--p', Math.max(0, st.t) / TIME);
      a.querySelector('.arc-time').classList.toggle('low', st.t <= 10); timerBar.classList.toggle('low', st.t <= 10);
      if (st.t <= 0) { st.run = false; clearInterval(timer); finish('chef', Math.round(st.score / 3), 'Kitchen closed!', `You served <b>${st.served}</b> meal${st.served === 1 ? '' : 's'} for ${st.score} points.`); }
    }, 1000);
    active = { stop() { st.run = false; clearInterval(timer); window.removeEventListener('keydown', kd); } };
    newOrder();
  }
  // scale ingredient icons to roughly the same size
  function ING_SCALE(id) { const [w, h] = PA.size(id); return Math.max(2, 48 / Math.max(w, h)); }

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
