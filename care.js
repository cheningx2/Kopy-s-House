/* Care: cleanliness, litter box & accidents, brushing, baths, sickness, medicine, vitamins and vet visits. */
(function () {
  const D = window.GameData, G = window.GameState, PA = window.PixelArt;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const name = () => G.s.cat.name;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let brushTimer = null, messEls = [], fxClock = 0;

  const litterBox = () => Room.placed().find(f => f.id === 'litter');
  function busyCheck(home) {
    if (Cat.isSleeping()) { UI.toast(`${name()} is sleeping.`, 'bad'); return false; }
    if (Cat.state.locked) { UI.toast('Finish what you\'re doing first.', 'bad'); return false; }
    if (home && Room.scene !== 'home') { UI.toast('Do this at home.', 'bad'); return false; }
    return true;
  }

  // ---------- litter box ----------
  function goLitter() {
    const box = litterBox(), ca = Cat.api;
    return ca.run(async t => {
      const s = G.s;
      if (box && s.litter.dirt < 3) {
        if (!await ca.walkTo(t, { x: box.x, y: box.y + 2 })) return;
        Cat.state.face = -1;
        // the pose has its own litter box drawn in; hide the room's box meanwhile
        const boxEl = Room.furnEl(box.uid); if (boxEl) boxEl.style.visibility = 'hidden';
        await ca.pose(t, 'litterpose', 1600, pick(['*digging*', '...privacy please', '*scratch scratch*']));
        Room.fx('crumb', box.x, box.y - 30, { n: 5, life: 700 });
        await ca.pose(t, 'litterpose', 700);
        if (boxEl) boxEl.style.visibility = '';
        await ca.walkTo(t, { x: box.x + 90, y: box.y + 4 });
        s.litter.dirt++; s.cat.need = 0; G.save(true); G.emit('litter');
        return;
      }
      // accident: no box, or the box is too dirty
      if (box) {
        if (!await ca.walkTo(t, { x: box.x + 70, y: box.y - 2 })) return;
        await ca.pose(t, 'angry', 1600, 'the box is dirty!!');
      } else await ca.pose(t, 'sad', 1600, 'where is my litter box?');
      const p = ca.floorPoint();
      if (!await ca.walkTo(t, p)) return;
      addMess(Cat.state.x + (Cat.state.x > 480 ? -110 : 110), Cat.state.y);
      s.cat.need = 0;
      G.addStats({ clean: -8, happiness: -6 });
      await ca.pose(t, 'sad', 1500, 'oops...');
      UI.toast(`${name()} had an accident. Click the mess to clean it${box ? ', and scoop the litter box!' : '. She needs a litter box (Inventory → Furniture).'}`, 'bad');
    }, 'litter');
  }
  function scoop() {
    const s = G.s, box = litterBox();
    if (!box) return UI.toast('Place the litter box first (Inventory → Furniture).', 'bad');
    if (!s.litter.dirt) { UI.toast('The litter box is already clean.'); return; }
    s.litter.dirt = 0; G.save(true); G.emit('litter');
    Room.fx('star', box.x, box.y - 40, { n: 3, spread: 60 }); UI.sfx('pop');
    G.progress('scoop'); G.addStats({ happiness: 3 });
    UI.toast('Litter box scooped. So fresh!', 'good');
  }

  // ---------- messes ----------
  function addMess(x, y) {
    x = Math.max(60, Math.min(Room.W - 60, x)); y = Math.max(Room.FLOOR_MIN + 10, Math.min(Room.FLOOR_MAX, y));
    G.s.messes.push({ id: 'm' + Date.now(), x: Math.round(x), y: Math.round(y) });
    G.save(true); renderMesses();
  }
  function renderMesses() {
    messEls.forEach(e => e.remove()); messEls = [];
    G.s.messes.forEach(m => {
      const e = Room.prop('poop', m.x, m.y, 4, 'mess');
      e.title = 'Click to clean';
      e.addEventListener('pointerdown', ev => {
        ev.stopPropagation();
        G.s.messes = G.s.messes.filter(o => o.id !== m.id);
        Room.fx('star', m.x, m.y - 30, { n: 2, spread: 30 }); UI.sfx('pop');
        G.addStats({ happiness: 2 }); G.save(true); renderMesses();
      });
      messEls.push(e);
    });
  }

  // ---------- brushing ----------
  let brushEl = null, brushBar = null, brushRAF = 0, lastScrub = 0;
  const STROKES = 12;
  function brush() {
    if (!busyCheck(false)) return;
    strokes = 0;
    Cat.setBrush(true);
    Room.el.classList.add('brushing');
    Cat.speak(pick(['ooh, the brush?', 'brushies!', '*leans in*']));
    // the brush itself, following the pointer (or resting beside her on touch screens)
    brushEl = document.createElement('div');
    brushEl.className = 'brush-tool';
    brushEl.innerHTML = PA.img('brush', 5);
    Room.el.querySelector('.furn-layer').appendChild(brushEl);
    const follow = () => {
      if (!brushEl) return;
      const c = Cat.state, p = Room.pointer;
      const x = p ? p.x : c.x + 70, y = p ? p.y : c.y - 70;
      brushEl.style.left = (x - 10) + 'px'; brushEl.style.top = (y - 30) + 'px';
      brushEl.classList.toggle('scrub', performance.now() - lastScrub < 250);
      brushRAF = requestAnimationFrame(follow);
    };
    follow();
    // progress bar with a Done button
    brushBar = document.createElement('div');
    brushBar.className = 'brush-bar';
    brushBar.innerHTML = `<span>Brushing: click and drag over ${name()}</span><div class="bar small"><i style="width:0%"></i></div><b>0/${STROKES}</b><button class="btn small">Done</button>`;
    document.getElementById('room-wrap').appendChild(brushBar);
    brushBar.querySelector('button').onclick = endBrush;
    clearTimeout(brushTimer);
    brushTimer = setTimeout(endBrush, 30000);
  }
  let strokes = 0;
  function brushed() {
    const s = G.s;
    if (s.care.brushDate !== G.today()) { s.care.brushDate = G.today(); s.care.brushGain = 0; }
    const gain = s.care.brushGain < 60 ? 5 : 1;
    s.care.brushGain += gain;
    G.addStats({ clean: gain, happiness: 1, affection: 0.3 });
    Room.fx('fur', Cat.state.x + rand(-40, 40), Cat.state.y - 70, { n: 2, spread: 30, life: 900 });
    Room.fx('star', Cat.state.x + rand(-40, 40), Cat.state.y - 100, { life: 700 });
    UI.sfx('pop');
    lastScrub = performance.now();
    strokes++;
    if (brushBar) { brushBar.querySelector('i').style.width = Math.min(100, strokes / STROKES * 100) + '%'; brushBar.querySelector('b').textContent = `${strokes}/${STROKES}`; }
    clearTimeout(brushTimer); brushTimer = setTimeout(endBrush, 30000);
    if (strokes === 4) G.progress('brush');
    if (strokes >= STROKES) setTimeout(endBrush, 400);
  }
  function endBrush() {
    clearTimeout(brushTimer);
    cancelAnimationFrame(brushRAF);
    if (brushEl) { brushEl.remove(); brushEl = null; }
    if (brushBar) { brushBar.remove(); brushBar = null; }
    if (!Cat.state.brushing) return;
    Cat.setBrush(false); Room.el.classList.remove('brushing');
    if (strokes) { Cat.speak(strokes >= 6 ? 'so fluffy~' : 'more brushies later?'); UI.toast(`Brushed! Clean ${Math.round(G.s.cat.stats.clean)}`, 'good'); }
    strokes = 0;
  }

  // ---------- bath ----------
  // Bath minigame: wet → scrub the mud spots off → rinse → dry. Click and drag over the pet.
  const IS_DOG = D.ATLAS.src.includes('dog');
  const BATH_LINES = IS_DOG ? {
    wet: ['splash!', 'bath time!', '*wiggle wiggle*'], scrub: ['ooh, that spot~', 'I\'m a cloud~', '*happy wiggle*'],
    rinse: ['*splash splash*', 'hehe, tickles'], dry: ['towel time!', '*shake shake*', 'so warm~'], done: 'I\'m fluffy again!',
    anim: { wet: 'surprised', scrub: 'happy', rinse: 'content', dry: 'happy' }
  } : {
    wet: ['NOOOO', 'wet!! WET!!', '*betrayal*'], scrub: ['...ok, that spot is nice', 'how did I get so muddy?', '*bubbles*'],
    rinse: ['more water?!', '*glares at you*'], dry: ['warm towel~', '*shake shake*', 'fine. thank you.'], done: '...fine. I\'m clean.',
    anim: { wet: 'wet', scrub: 'wet', rinse: 'wet', dry: 'content' }
  };
  const STAGES = [
    { id: 'wet', tool: 'shower', label: 'Wet', hint: 'Spray her with the shower', need: 500 },
    { id: 'scrub', tool: 'sponge', label: 'Scrub', hint: 'Scrub the mud spots until they fall off' },
    { id: 'rinse', tool: 'shower', label: 'Rinse', hint: 'Rinse off the suds and dirty water', need: 1000 },
    { id: 'dry', tool: 'towel', label: 'Dry', hint: 'Rub her dry with the towel', need: 900 }
  ];
  const SPOT_HP = 160;
  let bath = null;

  async function startBath() {
    if (bath) return;
    if (!busyCheck(true)) return;
    if (!G.s.inv.care.shampoo) return UI.toast(`You need ${D.ITEMS.shampoo.name} (Shop → Care).`, 'bad');
    G.useCare('shampoo');
    UI.closeTray && UI.closeTray();
    const ca = Cat.api, tx = 480, ty = 565;
    Cat.lock(true);
    const tub = Room.prop('tub', tx, ty, 5, 'tub'); tub.style.zIndex = 2000;
    const water = document.createElement('div'); water.className = 'tub-water';
    water.style.cssText = `left:${tx - 84}px;top:${ty - 96}px`;
    Room.el.querySelector('.furn-layer').appendChild(water);
    bath = { tub, water, tx, ty, stage: -1, prog: 0, t0: 0, bubbles: [], spots: [], fallen: 0, murk: 0, down: false, last: null, tool: null, bar: null, said: 0, done: false };
    await new Promise(res => ca.run(async t => {
      await ca.walkTo(t, { x: tx + 130, y: ty });
      await ca.pose(t, 'surprised', 700, IS_DOG ? 'bath time?' : 'wait... is that water?!');
      await ca.hopTo(t, tx, ty - 52, 1999, 500);
      Cat.state.elev = { z: 1999, floorY: ty };
      res();
    }, 'bath'));
    if (!bath) return;
    addSpots();
    const bar = document.createElement('div'); bar.className = 'bath-bar';
    bar.innerHTML = `<div class="bath-steps">${STAGES.map((s, i) => `<span data-i="${i}">${PA.img(s.tool, 2)} ${s.label}</span>`).join('')}</div>
      <div class="bath-row"><span class="bath-hint"></span><div class="bar small"><i></i></div><span class="bath-time">0s</span><button class="btn small ghost" data-stop>Stop</button></div>`;
    document.getElementById('room-wrap').appendChild(bar);
    bar.querySelector('[data-stop]').onclick = () => finishBath(false);
    bath.bar = bar;
    bath.tool = document.createElement('div'); bath.tool.className = 'bath-tool';
    Room.el.querySelector('.furn-layer').appendChild(bath.tool);
    Room.el.classList.add('bathing'); document.getElementById('room-wrap').classList.add('bathing');
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    bath.t0 = performance.now();
    nextStage();
    loop();
  }

  // mud splotches on her coat; dirtier pet = more spots
  function addSpots() {
    const c = Cat.state, n = Math.max(4, Math.min(10, Math.round((100 - G.stat('clean')) / 9)));
    for (let i = 0; i < n; i++) {
      let x, y, tries = 0;
      do { x = c.x + rand(-55, 55); y = c.y + rand(-100, -42); tries++; }
      while (tries < 20 && bath.spots.some(s => Math.hypot(s.x - x, s.y - y) < 26));
      const sz = rand(20, 30);
      const el = document.createElement('div'); el.className = 'mud';
      el.style.cssText = `left:${x - sz / 2}px;top:${y - sz / 2}px;width:${sz}px;height:${sz * rand(0.75, 0.95)}px;transform:rotate(${rand(-40, 40)}deg)`;
      Room.el.querySelector('.furn-layer').appendChild(el);
      bath.spots.push({ x, y, sz, hp: SPOT_HP, el, gone: false });
    }
  }
  const spotsLeft = () => bath.spots.filter(s => !s.gone).length;

  function nextStage() {
    const b = bath; b.stage++; b.prog = 0;
    if (b.stage >= STAGES.length) return finishBath(true);
    const st = STAGES[b.stage];
    b.tool.innerHTML = PA.img(st.tool, 5); b.tool.dataset.tool = st.tool;
    b.bar.querySelectorAll('.bath-steps span').forEach((sp, i) => { sp.classList.toggle('on', i === b.stage); sp.classList.toggle('done', i < b.stage); });
    Cat.api.setAnim(BATH_LINES.anim[st.id]);
    Cat.speak(pick(BATH_LINES[st.id]), 1800);
    if (st.id === 'wet') { Cat.state.wet = true; b.water.classList.add('on'); }
    Room.el.classList.toggle('scrubbing', st.id === 'scrub');
    UI.sfx('pop');
    updateBar();
  }
  function updateBar() {
    const b = bath; if (!b || !b.bar) return;
    const st = STAGES[b.stage];
    const pct = st.id === 'scrub' ? b.fallen / b.spots.length : b.prog / st.need;
    b.bar.querySelector('.bar i').style.width = Math.min(100, pct * 100) + '%';
    b.bar.querySelector('.bath-hint').textContent = st.id === 'scrub' ? `${st.hint} (${spotsLeft()} left)` : st.hint;
  }
  function setMurk(m) { bath.murk = Math.max(0, m); bath.water.style.setProperty('--murk', Math.min(0.75, bath.murk)); }

  const overPet = p => { const c = Cat.state; return Math.abs(p.x - c.x) < 105 && p.y > c.y - 165 && p.y < c.y + 15; };
  function onDown(e) { if (!bath || e.target.closest('.bath-bar')) return; bath.down = true; bath.last = Room.toRoom(e); }
  function onUp() { if (bath) { bath.down = false; bath.last = null; } }
  function onMove(e) {
    const b = bath; if (!b || b.stage < 0 || b.done) return;
    const p = Room.toRoom(e);
    if (!b.down) { b.last = p; return; }
    const d = b.last ? Math.hypot(p.x - b.last.x, p.y - b.last.y) : 0; b.last = p;
    if (!overPet(p) || d > 200) return;
    b.scrubAt = performance.now();
    const st = STAGES[b.stage].id, c = Cat.state;
    if (st === 'wet') {
      b.prog += d;
      if (Math.random() < 0.35) Room.fx('drop', p.x + rand(-20, 20), p.y + 10, { life: 700 });
    } else if (st === 'scrub') {
      // loosen the mud spots under the sponge
      b.spots.forEach(s => {
        if (s.gone || Math.hypot(s.x - p.x, s.y - p.y) > s.sz * 0.6 + 26) return;
        s.hp -= d;
        const k = Math.max(0, s.hp / SPOT_HP);
        s.el.style.opacity = 0.35 + 0.65 * k;
        s.el.classList.remove('wob'); void s.el.offsetWidth; s.el.classList.add('wob');
        if (Math.random() < 0.25) Room.fx('crumb', s.x, s.y, { life: 600 });
        if (s.hp <= 0) dropSpot(s);
      });
      if (b.bubbles.length < 18 && Math.random() < 0.18) addBubble(p);
    } else if (st === 'rinse') {
      b.prog += d;
      if (Math.random() < 0.35) Room.fx('drop', p.x + rand(-20, 20), p.y + 10, { life: 700 });
      const k = Math.min(1, b.prog / STAGES[2].need);
      const keep = Math.ceil(b.rinseStart * (1 - k));
      while (b.bubbles.length > keep) { const i = nearest(p); const bb = b.bubbles.splice(i, 1)[0]; Room.fx('bubble', bb._x, bb._y, { life: 700 }); bb.remove(); }
      setMurk(b.murkStart * (1 - k));
    } else if (st === 'dry') {
      b.prog += d;
      if (Math.random() < 0.25) Room.fx('drop', c.x + rand(-60, 60), c.y - rand(40, 120), { life: 800 });
      if (b.prog > STAGES[3].need * 0.5 && !b.shook) { b.shook = true; Cat.api.setAnim(IS_DOG ? 'stretch' : 'shake'); Cat.speak('*shake shake*', 1200); Room.fx('drop', c.x, c.y - 90, { n: 8, spread: 120, stagger: 0.03, life: 800 }); setTimeout(() => bath && Cat.api.setAnim(BATH_LINES.anim.dry), 700); }
    }
    if (performance.now() - b.said > 3500 && Math.random() < 0.02) { b.said = performance.now(); Cat.speak(pick(BATH_LINES[st]), 1500); }
    updateBar();
    const S = STAGES[b.stage];
    if (S.id !== 'scrub' && b.prog >= S.need) {
      Room.fx('star', c.x, c.y - 130, { n: 3, spread: 70 });
      if (S.id === 'wet') { b.water.classList.add('on'); }
      nextStage();
      if (STAGES[b.stage] && STAGES[b.stage].id === 'rinse') { b.rinseStart = b.bubbles.length; b.murkStart = b.murk; }
    }
  }
  // a loosened clump falls off her coat into the bath water
  function dropSpot(s) {
    const b = bath; s.gone = true; s.el.remove(); b.fallen++;
    const bit = document.createElement('div'); bit.className = 'mud-bit';
    bit.style.cssText = `left:${s.x - s.sz / 3}px;top:${s.y - s.sz / 3}px;width:${s.sz * 0.66}px;height:${s.sz * 0.55}px;--fall:${b.ty - 86 - s.y}px`;
    Room.el.querySelector('.furn-layer').appendChild(bit);
    setTimeout(() => { bit.remove(); Room.fx('drop', s.x, b.ty - 92, { n: 3, spread: 30, life: 500 }); setMurk(b.murk + 0.08); }, 520);
    UI.sfx('pop');
    if (spotsLeft() === 0) {
      setTimeout(() => {
        if (!bath || bath.done) return;
        Room.fx('star', Cat.state.x, Cat.state.y - 130, { n: 4, spread: 80 });
        Cat.speak(IS_DOG ? 'no more mud!' : 'all the mud is gone...', 1500);
        nextStage();
        bath.rinseStart = bath.bubbles.length; bath.murkStart = bath.murk;
      }, 600);
    }
  }
  function addBubble(p) {
    const c = Cat.state;
    const el = document.createElement('div'); el.className = 'suds';
    const x = Math.max(c.x - 75, Math.min(c.x + 75, p.x + rand(-30, 30))), y = Math.max(c.y - 140, Math.min(c.y - 30, p.y + rand(-25, 25)));
    const sz = rand(14, 26);
    el.style.cssText = `left:${x - sz / 2}px;top:${y - sz / 2}px;width:${sz}px;height:${sz}px`;
    el._x = x; el._y = y;
    Room.el.querySelector('.furn-layer').appendChild(el);
    bath.bubbles.push(el);
  }
  function nearest(p) { let bi = 0, bd = 1e9; bath.bubbles.forEach((b, i) => { const d = Math.hypot(b._x - p.x, b._y - p.y); if (d < bd) { bd = d; bi = i; } }); return bi; }

  function loop() {
    const b = bath; if (!b || b.done) return;
    const p = Room.pointer, c = Cat.state;
    const x = p ? p.x : c.x + 80, y = p ? p.y : c.y - 90;
    b.tool.style.left = (x - 30) + 'px'; b.tool.style.top = (y - 40) + 'px';
    b.tool.classList.toggle('scrub', performance.now() - (b.scrubAt || 0) < 200);
    if (b.tool.dataset.tool === 'shower' && performance.now() - (b.scrubAt || 0) < 200 && Math.random() < 0.5) Room.fx('drop', x + rand(-14, 14), y + 18, { life: 500 });
    b.bar.querySelector('.bath-time').textContent = Math.floor((performance.now() - b.t0) / 1000) + 's';
    requestAnimationFrame(loop);
  }

  async function finishBath(complete) {
    const b = bath; if (!b || b.done) return; b.done = true;
    window.removeEventListener('pointerdown', onDown, true);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    b.bubbles.forEach(x => x.remove()); b.spots.forEach(s => s.el.remove()); b.tool.remove(); b.bar.remove();
    Room.el.classList.remove('bathing', 'scrubbing'); document.getElementById('room-wrap').classList.remove('bathing');
    Cat.state.wet = false;
    const secs = Math.round((performance.now() - b.t0) / 1000), rank = G.levelRank(), n = b.spots.length;
    const stars = !complete ? 0 : secs <= 25 + n * 2 ? 3 : secs <= 45 + n * 3 ? 2 : 1;
    const ca = Cat.api;
    await new Promise(res => ca.run(async t => {
      Cat.state.elev = null;
      await ca.hopTo(t, b.tx + 140, b.ty, null, 500);
      if (complete && !IS_DOG) { Room.fx('drop', Cat.state.x, Cat.state.y - 80, { n: 8, spread: 110, stagger: 0.03, life: 800 }); await ca.pose(t, 'shake', 800, '*shake shake*'); }
      if (complete) {
        Room.fx('star', Cat.state.x, Cat.state.y - 120, { n: 5, spread: 100 });
        await ca.pose(t, 'happy', 1600, BATH_LINES.done);
      } else await ca.pose(t, 'sad', 1200, 'still a bit muddy...');
      res();
    }, 'bath'));
    b.tub.remove(); b.water.remove();
    Cat.lock(false);
    bath = null;
    if (complete) {
      const unhappy = IS_DOG ? [0, -4, -2, 0][stars] : [0, -10, -6, -3][stars];
      G.addStats({ clean: 100, health: 3, happiness: rank >= 3 ? Math.round(unhappy / 2) : unhappy, affection: 1 });
      G.s.totals.baths++; G.save(true);
      const coins = stars * 5; if (coins) G.earn(coins, 'bath');
      UI.modal(`${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} Spa day!`,
        `${Cat.portrait(15, 0.5)}<br>You scrubbed off <b>${n}</b> mud spot${n > 1 ? 's' : ''} in <b>${secs}s</b>.<br>${stars === 3 ? 'Speedy groomer!' : stars === 2 ? 'Nice and thorough.' : 'Next time try to be quicker. Long baths are stressful.'}<br>${PA.img('coin', 2)} +${coins} coins`,
        [{ label: 'Yay!' }]);
      UI.sfx('level');
    } else {
      G.addStats({ clean: Math.round(b.fallen / Math.max(1, n) * 50), happiness: -3 });
      UI.toast('Bath stopped early. She\'s only partly clean.', 'bad');
    }
  }
  const startBathPublic = startBath;

  // ---------- medicine / vitamins ----------
  function medicine() {
    if (!busyCheck(false)) return;
    if (!G.s.inv.care.medicine) return UI.toast('You need Cold Medicine (Shop → Care).', 'bad');
    if (!G.s.cat.sick) return UI.toast(`${name()} isn't sick. Save the medicine for when she is.`);
    G.useCare('medicine');
    G.s.cat.sick = null; G.addStats({ health: 15 }); G.save(true); G.emit('stats');
    Cat.api.run(async t => { await Cat.api.pose(t, 'angry', 1200, 'bleh! bitter!'); await Cat.api.pose(t, 'content', 1400, 'feeling better...'); }, 'med');
    UI.toast('Cold cured!', 'good'); UI.sfx('level');
  }
  function vitamins() {
    if (!busyCheck(false)) return;
    if (!G.s.inv.care.vitamins) return UI.toast('You need Vitamins (Shop → Care).', 'bad');
    G.useCare('vitamins'); G.s.care.vitDate = G.today();
    G.addStats({ health: 10, energy: 5 });
    Cat.api.run(async t => { await Cat.api.pose(t, 'happy', 1400, 'crunchy!'); }, 'vit');
    UI.sfx('pop');
  }

  // ---------- vet ----------
  async function vet() {
    if (!busyCheck(false)) return;
    if (!G.canAfford(D.VET_COST)) return UI.toast(`A vet visit costs ${D.VET_COST} coins.`, 'bad');
    G.s.coins -= D.VET_COST; G.emit('coins', { delta: -D.VET_COST });
    Cat.lock(true); Cat.setHidden(true);
    const st = { ...G.s.cat.stats }, wasSick = !!G.s.cat.sick, dirt = G.s.litter.dirt, messes = G.s.messes.length;
    const ov = document.createElement('div'); ov.className = 'arcade menu open vet-ov';
    const doc = PA.ICONS.vet ? PA.canvas('vet') : null;
    ov.innerHTML = `<div class="arc-card vet-card"><h3>Dr. Hana's Clinic</h3>
      <div class="vet-scene"><img class="px" src="${PA.url('vet')}" width="${PA.size('vet')[0] * 4}" height="${PA.size('vet')[1] * 4}" alt="">${Cat.portrait(9, 0.55)}<div class="vet-table"></div></div>
      <div class="vet-step">Checking in...</div><div class="bar"><i class="vet-prog" style="width:0%"></i></div></div>`;
    document.getElementById('room-wrap').appendChild(ov);
    const steps = ['Listening to her heartbeat...', 'Checking ears and teeth...', 'Weighing her (she wiggled)...', wasSick ? 'Treating her cold...' : 'A quick vitamin shot...'];
    for (let i = 0; i < steps.length; i++) {
      ov.querySelector('.vet-step').textContent = steps[i];
      ov.querySelector('.vet-prog').style.width = ((i + 1) / steps.length * 100) + '%';
      await sleep(900);
    }
    G.s.cat.sick = null; G.addStats({ health: 100 }); G.s.totals.vet++; G.save(true);
    const line = (ok, warn, txt) => `<li class="${ok ? 'ok' : warn ? 'warn' : 'bad'}">${txt}</li>`;
    const r = [];
    r.push(line(true, 0, wasSick ? 'Cold treated. She\'s healthy again.' : 'Healthy. Heart and lungs sound great.'));
    r.push(st.hunger >= 60 ? line(1, 0, 'Well fed.') : st.hunger >= 30 ? line(0, 1, 'A bit hungry. Feed her soon.') : line(0, 0, 'Underfed! Feed her right away.'));
    r.push(st.clean >= 60 ? line(1, 0, 'Clean, shiny coat.') : st.clean >= 30 ? line(0, 1, 'Coat is a little dusty. Try brushing.') : line(0, 0, 'Very dirty coat. A bath or brushing will help, and stops colds.'));
    r.push(st.energy >= 50 ? line(1, 0, 'Good energy.') : line(0, 1, 'Tired. Let her nap in her bed.'));
    r.push(st.happiness >= 60 ? line(1, 0, 'Happy and playful.') : line(0, 1, 'A bit low. More play and petting!'));
    r.push(dirt >= 2 || messes ? line(0, 1, 'Keep the litter box scooped. A dirty box causes accidents.') : line(1, 0, 'Litter habits are fine.'));
    ov.querySelector('.arc-card').innerHTML = `<h3>Health report</h3>${Cat.portrait(15, 0.5)}<ul class="vet-report">${r.join('')}</ul>
      <div class="muted">Dr. Hana: "${pick(['She\'s a sweetheart. Bring her back anytime!', 'What a shiny black coat!', 'She tried to steal my stethoscope.'])}"</div>
      <div class="modal-btns"><button class="btn" data-close>Go home</button></div>`;
    UI.sfx('level');
    ov.querySelector('[data-close]').onclick = () => { ov.remove(); Cat.setHidden(false); Cat.lock(false); Cat.speak('home!'); };
  }

  // ---------- per-tick effects (called every second with elapsed minutes) ----------
  function tick(minutes) {
    const s = G.s, st = s.cat.stats;
    if (!Cat.isSleeping() && Room.scene === 'home') s.cat.need = Math.min(1.5, (s.cat.need || 0) + minutes / 10);
    // catching a cold
    if (!s.cat.sick) {
      let risk = 0;
      if (st.clean < 20) risk += 0.02;
      if (st.hunger < 15) risk += 0.02;
      if (st.health < 40) risk += 0.03;
      if (s.care.vitDate === G.today()) risk /= 2;
      if (risk && Math.random() < risk * minutes) {
        s.cat.sick = { since: Date.now() }; G.save(true); G.emit('stats');
        UI.toast(`${name()} caught a cold! Give her Cold Medicine or visit the vet (Care menu).`, 'bad');
      }
    }
    // little visual cues
    fxClock += minutes * 60;
    if (fxClock > 4) {
      fxClock = 0;
      const box = litterBox();
      if (box && s.litter.dirt >= 2 && Room.scene === 'home') Room.fx('stink', box.x, box.y - 50, { life: 1600 });
      if (Room.scene === 'home') s.messes.forEach(m => Math.random() < 0.5 && Room.fx('stink', m.x, m.y - 30, { life: 1600 }));
      const c = Cat.state;
      if (s.cat.sick && !Cat.isSleeping() && !c.hidden && Math.random() < 0.3) {
        Room.fx('text', c.x, c.y - 140, { text: 'achoo!' });
        if (!c.task && !c.locked && !c.petting) Cat.api.run(async t => { await Cat.api.pose(t, 'sneeze', 900); }, 'sneeze');
      }
      else if (st.clean < 30 && !c.hidden && Math.random() < 0.4) Room.fx('dust', c.x + rand(-30, 30), c.y - 40, { life: 1200 });
    }
  }

  function init() {
    renderMesses();
    G.on('scene', sc => { messEls.forEach(e => e.style.display = sc === 'home' ? '' : 'none'); });
    if (G.s.newLitter) {
      delete G.s.newLitter; G.save(true);
      setTimeout(() => UI.toast('New: care update! Place your free Litter Box from Inventory → Furniture.', 'good'), 1500);
    }
  }

  window.Care = { init, tick, goLitter, scoop, brush, brushed, endBrush, bath: startBathPublic, get bathing() { return !!bath; }, medicine, vitamins, vet, renderMesses };
})();
