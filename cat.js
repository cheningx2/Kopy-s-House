/* The cat: sprite rendering, accessories, behaviour AI, interactions and petting. */
(function () {
  const D = window.GameData, G = window.GameState;
  const A = D.ATLAS;
  const S = 0.75; // sprite scale in the room
  const WALK = 90, RUN = 230;

  const LINES = {
    calm: ['mrrp?', '*slow blink*', 'meow~', '...', '*tail flick*'],
    happy: ['meow!', 'life is good~', '*tail swish*', 'mrrrow~', 'hehe'],
    loving: ['I like you~', '*purrs*', 'stay here~', 'you\'re my human'],
    hungry: ['I\'m hungry...', 'food?', '*stares at bowl*', 'feed me pls'],
    grumpy: ['hmph.', 'bored...', 'play with me?', '...'],
    sleepy: ['*yawn*', 'so sleepy...', 'nap time?'],
    sick: ['I don\'t feel good...', '*sniff*', '*achoo*'],
    dirty: ['I feel itchy...', '*scratch scratch*', 'bath? no thanks', 'brush me?']
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rand = (a, b) => a + Math.random() * (b - a);

  // ---------- sprite helpers ----------
  function framePos(i) { return `-${(i % A.cols) * A.cw}px -${Math.floor(i / A.cols) * A.ch}px`; }

  function accHTML(id, frame) {
    if (!id) return '';
    const it = D.ITEMS[id]; const an = D.ANCHORS[frame]; if (!an) return '';
    const [w, h] = PixelArt.size(it.icon); const sc = it.scale || 3;
    const W = w * sc, H = h * sc;
    let x, y, rot = 0, origin = '50% 100%';
    if (it.slot === 'neck') {
      if (!an[1]) return '';
      x = an[1][0] - W / 2; y = an[1][1] - 6;
    } else if (it.slot === 'face') {
      const e = D.EYES[frame]; if (!e) return '';
      x = e[0] - W / 2; y = e[1] - H / 2 - 2; rot = e[2];
      origin = '50% 50%';
      if (e[3]) return `<img class="px acc" src="${PixelArt.url(it.icon)}" style="left:${x}px;top:${y}px;width:${W}px;height:${H}px;transform:rotate(${rot}deg) scaleX(.45);transform-origin:50% 50%" alt="">`;
    } else {
      const [hx, hy, r] = an[0]; rot = r;
      if (it.pos === 'ear') { x = hx + 22 - W / 2; y = hy - H + 10; }
      else { x = hx - W / 2; y = hy - H + 8; }
    }
    return `<img class="px acc" src="${PixelArt.url(it.icon)}" style="left:${x}px;top:${y}px;width:${W}px;height:${H}px;transform:rotate(${rot}deg);transform-origin:${origin}" alt="">`;
  }

  // static portrait renderer (profile / UI)
  function portrait(frame = 9, scale = 0.6) {
    const eq = G.s.cat.equipped;
    return `<div class="portrait" style="width:${A.cw * scale}px;height:${A.ch * scale}px">
      <div class="sprite" style="transform:scale(${scale});background-image:url(${A.src});background-position:${framePos(frame)}">
        ${accHTML(eq.neck, frame)}${accHTML(eq.face, frame)}${accHTML(eq.head, frame)}
      </div></div>`;
  }

  // ---------- cat instance ----------
  const cat = {
    x: 480, y: 520, face: -1, anim: 'idle', fi: 0, ft: 0,
    move: null, hop: null, elev: null, bob: 0,
    task: null, idleUntil: 0, lastFrame: -1, lastEquip: '',
    bubbleUntil: 0, petting: null, lastGift: 0, lastSpeak: 0
  };
  let el, sprite, bubble, hit;

  function init() {
    const layer = Room.el.querySelector('.furn-layer');
    el = document.createElement('div'); el.id = 'cat'; el.className = 'cat';
    el.innerHTML = `<div class="sprite" style="background-image:url(${A.src})"><div class="acc-wrap"></div></div><div class="cat-hit" title="Pet me! Click or stroke"></div>`;
    layer.appendChild(el);
    sprite = el.querySelector('.sprite');
    hit = el.querySelector('.cat-hit');
    bubble = document.createElement('div'); bubble.className = 'bubble'; layer.appendChild(bubble);

    // spawn: sleeping cats resume in bed
    if (G.s.cat.sleeping) setTimeout(() => sleep(false), 50);

    hit.addEventListener('pointerdown', petStart);
    window.addEventListener('pointermove', petMove);
    window.addEventListener('pointerup', petEnd);
    G.on('equip', () => { cat.lastFrame = -1; });
    requestAnimationFrame(loop);
  }

  // ---------- task system ----------
  function newToken() {
    const t = { dead: false, waits: new Set(), kill() { this.dead = true; this.waits.forEach(r => r(false)); this.waits.clear(); } };
    return t;
  }
  function run(fn, name) {
    if (cat.task) cat.task.kill();
    cat.move = null;
    const t = newToken(); t.name = name; cat.task = t;
    Promise.resolve().then(() => fn(t)).catch(e => console.error(e)).finally(() => {
      if (cat.task === t) { cat.task = null; cat.idleUntil = performance.now() + rand(1200, 3500); setAnim(moodIdle()); }
    });
    return t;
  }
  function stop() { if (cat.task) { cat.task.kill(); cat.task = null; } cat.move = null; }

  function wait(t, ms) {
    return new Promise(res => {
      if (t.dead) return res(false);
      const done = v => { t.waits.delete(done); res(v); };
      t.waits.add(done);
      setTimeout(() => done(!t.dead), ms);
    });
  }
  async function pose(t, anim, ms, say) {
    if (t.dead) return false;
    setAnim(anim); if (say) speak(say);
    return wait(t, ms);
  }
  // target may be {x,y} or a function returning {x,y}
  function walkTo(t, target, opts = {}) {
    return new Promise(async res => {
      if (t.dead) return res(false);
      if (cat.elev) { const ok = await hopDown(t); if (!ok) return res(false); }
      const done = v => { t.waits.delete(done); cat.move = null; res(v); };
      t.waits.add(done);
      cat.move = { target, speed: opts.run ? RUN : WALK, stop: opts.stop || 2, done, run: !!opts.run, maxT: performance.now() + (opts.timeout || 12000) };
    });
  }
  function hopTo(t, x, y, z, ms = 480) {
    return new Promise(res => {
      if (t.dead) return res(false);
      const done = v => {
        t.waits.delete(done);
        const h = cat.hop;
        // interrupted mid-air: land on whichever end is the floor
        if (!v && h) { if (h.z) { cat.x = h.x0; cat.y = h.y0; } else { cat.x = h.x1; cat.y = h.y1; } }
        cat.hop = null; res(v);
      };
      t.waits.add(done);
      if (x !== cat.x) cat.face = x > cat.x ? 1 : -1;
      cat.hop = { x0: cat.x, y0: cat.y, x1: x, y1: y, t0: performance.now(), ms, z, done };
      setAnim('jump');
    });
  }
  async function hopDown(t) {
    const e = cat.elev; cat.elev = null;
    const y = Math.min(Room.FLOOR_MAX, Math.max(Room.FLOOR_MIN + 20, e.floorY));
    return hopTo(t, cat.x + (Math.random() < 0.5 ? -30 : 30), y, null);
  }

  // ---------- animation ----------
  function setAnim(a) { if (cat.anim !== a) { cat.anim = a; cat.fi = 0; cat.ft = 0; } }
  function moodIdle() {
    if (G.s.cat.sleeping) return 'sleep';
    const m = G.mood();
    if (m === 'hungry' || m === 'sick') return 'sad';
    if (m === 'grumpy') return Math.random() < 0.5 ? 'sad' : 'idle';
    return 'idle';
  }

  function speak(text, ms = 2600) {
    bubble.textContent = text; bubble.classList.add('show');
    cat.bubbleUntil = performance.now() + ms; cat.lastSpeak = performance.now();
  }

  let lastT = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    update(dt, now); render(now); Room.follow(cat.x);
    requestAnimationFrame(loop);
  }

  function update(dt, now) {
    // movement
    if (cat.hop) {
      const h = cat.hop, k = Math.min(1, (now - h.t0) / h.ms);
      cat.x = h.x0 + (h.x1 - h.x0) * k;
      cat.y = h.y0 + (h.y1 - h.y0) * k - Math.sin(k * Math.PI) * 50;
      if (k >= 1) { cat.y = h.y1; h.done(true); }
    } else if (cat.move) {
      const m = cat.move;
      const tg = typeof m.target === 'function' ? m.target() : m.target;
      if (!tg) { m.done(true); }
      else {
        const tx = Math.max(60, Math.min(Room.W - 60, tg.x));
        const ty = Math.max(Room.FLOOR_MIN, Math.min(Room.FLOOR_MAX, tg.y));
        const dx = tx - cat.x, dy = ty - cat.y, dist = Math.hypot(dx, dy);
        if (dist <= m.stop || now > m.maxT) m.done(true);
        else {
          const step = Math.min(dist, m.speed * dt);
          cat.x += dx / dist * step; cat.y += dy / dist * step;
          if (Math.abs(dx) > 2) cat.face = dx > 0 ? 1 : -1;
          setAnim(dy < 0 && -dy > Math.abs(dx) * 1.3 && !m.run ? 'away' : (m.run ? 'run' : 'walk'));
        }
      }
    }
    // frames
    const an = D.ANIMS[cat.anim] || D.ANIMS.idle;
    cat.ft += dt;
    if (cat.ft > 1 / an.fps) { cat.ft = 0; cat.fi = (cat.fi + 1) % an.f.length; }

    // idle AI
    if (!cat.task && !cat.petting && !cat.hidden && !cat.locked && now > cat.idleUntil && !Room.decorating) think(now);
    if (cat.bubbleUntil && now > cat.bubbleUntil) { bubble.classList.remove('show'); cat.bubbleUntil = 0; }
  }

  function render(now) {
    const an = D.ANIMS[cat.anim] || D.ANIMS.idle;
    const frame = an.f[cat.fi % an.f.length];
    const flip = cat.face !== an.face ? -1 : 1;
    let bob = 0;
    if (cat.anim === 'eat') bob = Math.sin(now / 110) * 1.5;
    if (cat.anim === 'away') bob = -Math.abs(Math.sin(now / 120)) * 3;
    if (cat.bobJump) bob = -Math.abs(Math.sin(now / 160)) * 34;
    el.style.left = (cat.x - A.cw / 2) + 'px';
    el.style.top = (cat.y - A.ch + bob) + 'px';
    sprite.style.transform = `scale(${S * flip}, ${S})`;
    el.style.zIndex = cat.elev ? cat.elev.z : (cat.hop && cat.hop.z ? cat.hop.z : Math.round(cat.y) + 1);
    const eq = G.s.cat.equipped; const eqKey = eq.head + '|' + eq.neck + '|' + eq.face;
    if (frame !== cat.lastFrame || eqKey !== cat.lastEquip) {
      sprite.style.backgroundPosition = framePos(frame);
      sprite.querySelector('.acc-wrap').innerHTML = accHTML(eq.neck, frame) + accHTML(eq.face, frame) + accHTML(eq.head, frame);
      cat.lastFrame = frame; cat.lastEquip = eqKey;
    }
    // bubble follows head
    const eqH = G.s.cat.equipped.head, tall = eqH && D.ITEMS[eqH].pos === 'top' ? 26 : 0;
    const headY = cat.y - (175 + tall) * S + bob;
    bubble.style.left = cat.x + 'px'; bubble.style.top = headY + 'px';
    el.classList.toggle('is-sleeping', !!G.s.cat.sleeping);
    el.style.display = cat.hidden ? 'none' : '';
    el.classList.toggle('dirty', G.s.cat.stats.clean < 30);
    el.classList.toggle('sick', !!G.s.cat.sick);
    el.classList.toggle('brushing', !!cat.brushing);
    el.classList.toggle('wet', !!cat.wet);
    if (cat.hidden) bubble.classList.remove('show');
  }

  // ---------- autonomous behaviour ----------
  function floorPoint() { return { x: rand(90, Room.W - 90), y: rand(Room.FLOOR_MIN + 10, Room.FLOOR_MAX - 5) }; }
  function placedOf(id) { return Room.placed().filter(f => f.id === id || (D.ITEMS[f.id].spot && D.ITEMS[f.id].spot.act === id)); }
  function spotOf(f) { const sp = D.ITEMS[f.id].spot; return { x: f.x + sp.dx * (f.flip && sp.act !== 'bed' && sp.act !== 'high' ? -1 : 1), y: f.y + sp.dy }; }

  function think(now) {
    const st = G.s.cat.stats, m = G.mood(), rank = G.levelRank();
    if (st.energy < 18) return sleep(false);
    if ((G.s.cat.need || 0) >= 1 && Room.scene === 'home' && window.Care) return Care.goLitter();
    const opts = [];
    const add = (w, f) => { if (w > 0) opts.push([w, f]); };
    add(30, wander);
    add(14, () => run(async t => { await pose(t, 'idle', rand(2500, 5000)); }));
    add(m === 'dirty' ? 20 : 9, () => run(async t => { if (await pose(t, 'groom', rand(2200, 3500), Math.random() < 0.4 ? '*lick lick*' : null)) G.addStats({ clean: 0.5 }); }));
    add(st.energy < 60 ? 10 : 4, () => run(async t => { await pose(t, 'stretch', 1600); await pose(t, 'yawn', 1300, Math.random() < 0.5 ? '*yawn*' : null); }));
    add(7, () => run(async t => { await pose(t, 'lie', rand(4000, 7000)); }));
    add(7, () => run(async t => {
      if (!await walkTo(t, { x: rand(640, 760), y: Room.FLOOR_MIN + 15 })) return;
      cat.face = 1; await pose(t, 'lookup', 2600, pick(['birds!', 'ooh, a butterfly', '*chirp chirp*']));
    }));
    add(8, () => run(async t => { await pose(t, emoteFor(m), 2200, pick(LINES[m] || LINES.calm)); }));
    // furniture use
    const furn = Room.placed().filter(f => D.ITEMS[f.id].spot && !['bowl', 'litter'].includes(D.ITEMS[f.id].spot.act));
    furn.forEach(f => { const a = D.ITEMS[f.id].spot.act; if (a === 'bed' && st.energy > 55) return; add(a === 'bed' ? 12 : 6, () => useFurniture(f, false)); });
    // mood-driven
    if (m === 'hungry') add(30, () => run(async t => {
      const b = placedOf('bowl')[0];
      if (b && !await walkTo(t, spotOf(b))) return;
      cat.face = -1; await pose(t, 'sad', 2500, pick(LINES.hungry));
    }));
    if (m === 'grumpy') add(14, () => run(async t => { await pose(t, Math.random() < 0.4 ? 'angry' : 'sad', 2500, pick(LINES.grumpy)); }));
    // relationship behaviours
    add(4 + rank * 5, approach);
    if (rank >= 1 && Room.pointer && now - Room.pointerAt < 4000) add(10 + rank * 4, followCursor);
    if (rank >= 2 && now - cat.lastGift > 120000) add(5, gift);
    // choose
    const total = opts.reduce((s, o) => s + o[0], 0); let r = Math.random() * total;
    for (const [w, f] of opts) { r -= w; if (r <= 0) { f(); return; } }
  }
  function emoteFor(m) {
    return { loving: 'love', happy: pick(['happy', 'content']), calm: pick(['curious', 'idle', 'content']), hungry: 'sad', grumpy: 'angry', sleepy: 'yawn', sick: 'sad', dirty: 'groom' }[m] || 'idle';
  }
  function wander() {
    return run(async t => {
      const p = floorPoint();
      if (!await walkTo(t, p, { run: Math.random() < 0.15 && G.stat('energy') > 50 })) return;
      await pose(t, Math.random() < 0.5 ? 'sit' : 'idle', rand(1500, 3500));
    }, 'wander');
  }
  function approach() {
    return run(async t => {
      if (!await walkTo(t, { x: rand(400, 560), y: Room.FLOOR_MAX })) return;
      const rank = G.levelRank();
      await pose(t, rank >= 2 ? 'happy' : 'curious', 2500, pick(rank >= 3 ? LINES.loving : ['mrrp?', 'hi!', 'meow?', 'pet me?']));
    }, 'approach');
  }
  function followCursor() {
    return run(async t => {
      const end = performance.now() + rand(4000, 7000);
      speak(pick(['what\'s that?', 'mrrp!', '*follows*']), 1800);
      while (performance.now() < end && !t.dead) {
        const p = Room.pointer;
        if (!p) break;
        const ok = await walkTo(t, () => Room.pointer ? { x: Room.pointer.x, y: Math.max(Room.FLOOR_MIN, Room.pointer.y + 30) } : null, { stop: 60, timeout: 1500 });
        if (!ok) return;
        await pose(t, 'curious', 400);
      }
      await pose(t, 'sit', 1500);
    }, 'follow');
  }
  function gift() {
    return run(async t => {
      cat.lastGift = performance.now();
      const p = floorPoint();
      if (!await walkTo(t, p)) return;
      Room.dropGift(cat.x + (cat.face > 0 ? 50 : -50), cat.y, Math.round(rand(10, 26)));
      await pose(t, 'happy', 2400, 'a gift for you!');
    }, 'gift');
  }

  // ---------- furniture ----------
  async function goToSpot(t, f) {
    const it = D.ITEMS[f.id], sp = spotOf(f);
    const z = (it.place === 'wall' ? 3 : Math.round(f.y)) + 1;
    if (it.spot.act === 'high' || it.spot.act === 'sofa') {
      const floorY = it.place === 'wall' ? Room.FLOOR_MIN + 20 : Math.min(Room.FLOOR_MAX, f.y + 12);
      if (!await walkTo(t, { x: sp.x + 30, y: floorY })) return false;
      if (!await hopTo(t, sp.x, sp.y, z, it.spot.act === 'high' ? 600 : 420)) return false;
      cat.elev = { z, floorY, uid: f.uid };
      return true;
    }
    if (it.spot.act === 'bed') {
      if (!await walkTo(t, { x: sp.x + 40, y: Math.min(Room.FLOOR_MAX, f.y + 8) })) return false;
      if (!await hopTo(t, sp.x, sp.y, z, 300)) return false;
      cat.elev = { z, floorY: Math.min(Room.FLOOR_MAX, f.y + 10), uid: f.uid };
      return true;
    }
    return walkTo(t, sp);
  }

  function useFurniture(f, user) {
    const it = D.ITEMS[f.id]; if (!it.spot) return;
    const act = it.spot.act;
    if (G.s.cat.sleeping && user) { speak('zzz...'); return; }
    if (user && (act === 'tunnel' || act === 'scratch')) { window.Game && Game.play(f.id); return; }
    if (act === 'litter') { if (user) Care.scoop(); return; }
    if (act === 'bed') { if (user && G.stat('energy') > 85) { speak('not sleepy!'); return; } return user ? Game.sleep() : sleep(false); }
    if (act === 'bowl') {
      return run(async t => { if (!await walkTo(t, spotOf(f))) return; cat.face = -1; await pose(t, G.stat('hunger') < 60 ? 'sad' : 'curious', 2000, G.stat('hunger') < 60 ? 'food?' : 'sniff sniff'); });
    }
    if (act === 'tunnel' || act === 'scratch') return run(t => toyFurniture(t, f, false));
    if (act === 'warm') return run(async t => { if (!await walkTo(t, spotOf(f))) return; cat.face = -1; await pose(t, 'lie', 2500, 'so warm~'); await pose(t, Math.random() < 0.5 ? 'sleep' : 'content', rand(4000, 7000)); });
    return run(async t => {
      if (!await goToSpot(t, f)) return;
      if (act === 'sofa') { await pose(t, 'lie', rand(5000, 9000), user ? 'comfy~' : null); return; }
      if (f.id === 'perch') { cat.face = 1; await pose(t, 'lookup', 3000, 'birds outside!'); await pose(t, 'sit', rand(3000, 5000)); return; }
      await pose(t, 'sit', 2000, user ? 'I\'m the queen!' : null);
      await pose(t, Math.random() < 0.5 ? 'lie' : 'groom', rand(3000, 6000));
    }, 'furniture');
  }

  async function toyFurniture(t, f, user) {
    const it = D.ITEMS[f.id], sp = spotOf(f);
    if (!await walkTo(t, sp, { run: user })) return;
    if (it.spot.act === 'tunnel') {
      cat.face = f.flip ? 1 : -1;
      cat.elev = { z: Math.round(f.y) + 1, floorY: f.y + 14 };
      await pose(t, 'hide', 2400, user ? 'peek-a-boo!' : null);
      await pose(t, 'peek', 1400);
      cat.elev = null; cat.y = Math.min(Room.FLOOR_MAX, f.y + 14);
      await pose(t, 'happy', 1400);
    } else {
      cat.face = f.flip ? 1 : -1;
      const postEl = Room.furnEl(f.uid);
      if (postEl) postEl.style.visibility = 'hidden';
      Room.fx('scratch', f.x, f.y - 90, { n: 4, stagger: 0.4, spread: 20 });
      await pose(t, 'scratch', 2600, user ? 'scratch scratch!' : null);
      if (postEl) postEl.style.visibility = '';
      await pose(t, 'content', 1400);
    }
  }

  // ---------- sleeping ----------
  function sleep(user) {
    return run(async t => {
      G.s.cat.sleeping = true; G.save(); G.emit('sleep', true);
      const bed = placedOf('bed')[0];
      if (bed) { if (!await goToSpot(t, bed)) { G.s.cat.sleeping = false; G.emit('sleep', false); return; } }
      cat.face = -1;
      if (user) speak('good night~', 1800);
      setAnim('sleep');
      while (!t.dead && G.stat('energy') < 100) {
        Room.fx('z', cat.x + 10, cat.y - 90, { life: 2200 });
        if (!await wait(t, 1600)) break;
      }
      const finished = !t.dead;
      G.s.cat.sleeping = false; G.save(); G.emit('sleep', false);
      if (finished) {
        await pose(t, 'stretch', 1400); await pose(t, 'yawn', 1200, 'that was a good nap');
      }
    }, 'sleep');
  }
  function wake() {
    if (!G.s.cat.sleeping) return;
    stop(); G.s.cat.sleeping = false; G.save(); G.emit('sleep', false);
    run(async t => { await pose(t, 'yawn', 1200, '*yawn* ...huh?'); await pose(t, 'stretch', 1200); }, 'wake');
  }
  function isSleeping() { return !!G.s.cat.sleeping; }

  // ---------- eating ----------
  function eat(foodId) {
    const it = D.ITEMS[foodId];
    const wasSleeping = G.s.cat.sleeping;
    if (wasSleeping) { G.s.cat.sleeping = false; G.emit('sleep', false); }
    return run(async t => {
      if (wasSleeping) await pose(t, 'yawn', 800, 'food?!');
      // the eating pose has its own bowl drawn in, so the room's bowl hides while she eats
      const b = placedOf('bowl')[0];
      const spot = b ? spotOf(b) : { x: Math.max(160, Math.min(820, cat.x)), y: Math.max(Room.FLOOR_MIN + 30, Math.min(Room.FLOOR_MAX, cat.y)) };
      if (!await walkTo(t, spot, { run: G.stat('hunger') < 40 })) return;
      const bowlEl = b ? Room.furnEl(b.uid) : null;
      if (bowlEl) bowlEl.style.visibility = 'hidden';
      cat.face = -1;
      speak('nom nom nom', 2400);
      setAnim('eat');
      for (let i = 0; i < 5; i++) {
        Room.fx('crumb', cat.x - 40, cat.y - 25, { n: 2, life: 700 });
        if (!await wait(t, 500)) break;
      }
      if (bowlEl) bowlEl.style.visibility = '';
      if (t.dead) return;
      const rank = G.levelRank();
      await pose(t, it.treat ? (rank >= 3 ? 'love' : 'happy') : 'content', 1800, it.treat ? pick(['yummy!!', 'best treat ever', 'more?']) : pick(['yum!', 'tasty~', '*licks lips*']));
      if (it.treat) Room.fx('heart', cat.x, cat.y - 120, { n: 3, spread: 50 });
    }, 'eat');
  }

  // ---------- playing ----------
  function refuse(reason) {
    const lines = { sleepy: ['too sleepy...', '*yawn* later...'], ignore: ['not now.', '...', '*ignores you*', 'hmph.'], full: ['I\'m full!', 'no more food pls'] }[reason];
    run(async t => {
      if (reason === 'ignore' && Math.random() < 0.5) { await pose(t, 'angry', 1500, pick(lines)); await walkTo(t, floorPoint()); return; }
      await pose(t, reason === 'sleepy' ? 'yawn' : reason === 'full' ? 'content' : 'angry', 2000, pick(lines));
    }, 'refuse');
  }

  function play(toyId) {
    if (toyId === 'tunnel' || toyId === 'scratch') {
      const f = Room.placed().find(o => o.id === toyId);
      return run(t => toyFurniture(t, f, true), 'play');
    }
    const fns = { yarn: playYarn, feather: playFeather, laser: playLaser, mouse: playMouse };
    return run(fns[toyId], 'play');
  }

  async function playYarn(t) {
    const yarn = Room.prop('yarn', cat.x + 60, cat.y, 3, 'rolling');
    const clean = () => yarn.remove();
    try {
      for (let round = 0; round < 2 && !t.dead; round++) {
        const to = floorPoint();
        // roll the yarn
        const from = { x: yarn._x, y: yarn._y }, t0 = performance.now(), ms = 900;
        const roll = () => { const k = Math.min(1, (performance.now() - t0) / ms); yarn.moveTo(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k); if (k < 1 && !t.dead) requestAnimationFrame(roll); };
        roll();
        if (!await pose(t, 'surprised', 350, round === 0 ? '!!' : null)) return clean();
        if (!await walkTo(t, () => ({ x: yarn._x + 45 * (cat.x < yarn._x ? -1 : 1), y: yarn._y }), { run: true, stop: 12 })) return clean();
        cat.face = yarn._x < cat.x ? -1 : 1;
        yarn.style.visibility = 'hidden';
        if (!await pose(t, 'playful', 1500)) return clean();
        yarn.moveTo(cat.x + (cat.face < 0 ? -64 : 64), cat.y); yarn.style.visibility = '';
      }
      await pose(t, 'happy', 1500, pick(['again! again!', 'got it~', 'mine!']));
    } finally { clean(); }
  }

  async function playFeather(t) {
    const wand = Room.prop('feather', cat.x + 50, cat.y - 120, 4, 'wand');
    wand.style.zIndex = 900;
    try {
      speak('!!', 900);
      cat.bobJump = true;
      setAnim('jump');
      for (let i = 0; i < 6 && !t.dead; i++) {
        wand.moveTo(cat.x + rand(20, 80) * (i % 2 ? -1 : 1), cat.y - rand(110, 150), 900);
        cat.face = wand._x > cat.x ? 1 : -1;
        if (i % 2) Room.fx('star', cat.x, cat.y - 110, { life: 800 });
        if (!await wait(t, 450)) break;
      }
      cat.bobJump = false;
      if (!t.dead) { await pose(t, 'lookup', 800); await pose(t, 'happy', 1500, pick(['so fun!', 'I almost had it!', 'more!'])); }
    } finally { cat.bobJump = false; wand.remove(); }
  }

  async function playLaser(t) {
    const dot = document.createElement('div'); dot.className = 'laser-dot';
    Room.el.querySelector('.furn-layer').appendChild(dot);
    let auto = floorPoint(), autoT = 0;
    const pos = { x: cat.x + 120, y: cat.y };
    let alive = true;
    const step = () => {
      if (!alive) return;
      const p = Room.pointer && performance.now() - Room.pointerAt < 1500 ? Room.pointer : null;
      if (p) { pos.x = p.x; pos.y = Math.max(Room.FLOOR_MIN, Math.min(Room.FLOOR_MAX, p.y)); }
      else {
        if (performance.now() > autoT) { auto = floorPoint(); autoT = performance.now() + rand(500, 1100); }
        pos.x += (auto.x - pos.x) * 0.08; pos.y += (auto.y - pos.y) * 0.08;
      }
      dot.style.left = pos.x + 'px'; dot.style.top = pos.y + 'px';
      requestAnimationFrame(step);
    };
    step();
    try {
      speak('a red dot!!', 1500);
      const end = performance.now() + 6500;
      while (performance.now() < end && !t.dead) {
        if (!await walkTo(t, () => ({ x: pos.x, y: pos.y }), { run: true, stop: 26, timeout: 900 })) return;
        if (Math.hypot(pos.x - cat.x, pos.y - cat.y) < 40) { if (!await pose(t, 'jump', 450)) return; }
      }
      alive = false; dot.remove();
      await pose(t, 'curious', 1600, 'where did it go?');
    } finally { alive = false; dot.remove(); }
  }

  async function playMouse(t) {
    const fromLeft = cat.x > Room.W / 2;
    const y = rand(Room.FLOOR_MIN + 30, Room.FLOOR_MAX - 10);
    const mouse = Room.prop('mouse', fromLeft ? 40 : Room.W - 40, y, 3, 'scurry');
    if (!fromLeft) mouse.querySelector('img').style.transform = 'scaleX(-1)';
    let alive = true; const t0 = performance.now();
    const target = { x: fromLeft ? Room.W * 0.45 : Room.W * 0.55, y };
    const move = () => { if (!alive) return; const k = Math.min(1, (performance.now() - t0) / 2600); mouse.moveTo((fromLeft ? 40 : Room.W - 40) + (target.x - (fromLeft ? 40 : Room.W - 40)) * k, y + Math.sin(k * 12) * 6); if (k < 1) requestAnimationFrame(move); };
    move();
    try {
      cat.face = fromLeft ? -1 : 1;
      if (!await pose(t, 'hide', 1300, '...')) return;
      if (!await walkTo(t, () => ({ x: mouse._x + (fromLeft ? 40 : -40), y: mouse._y }), { run: true, stop: 14 })) return;
      if (!await pose(t, 'jump', 500)) return;
      alive = false; mouse.remove();
      Room.fx('star', cat.x, cat.y - 60, { n: 3, spread: 50 });
      await pose(t, 'happy', 1600, pick(['got it!', 'I am a hunter', 'squeak?']));
    } finally { alive = false; mouse.remove(); }
  }

  // ---------- petting ----------
  function petStart(ev) {
    if (Room.decorating || cat.locked) return;
    ev.preventDefault();
    const p = Room.toRoom(ev);
    cat.petting = { last: p, dist: 0, moved: 0, ignored: false, lastStroke: 0 };
    if (cat.brushing) { stop(); setAnim('content'); speak(pick(['*purr*', 'ahh, that spot~', 'mmm~']), 1600); stroke(true); return; }
    if (!G.s.cat.sleeping) {
      const ignoreChance = Math.max(0, [0.3, 0.16, 0.07, 0.02][G.levelRank()] + (G.mood() === 'grumpy' ? 0.2 : 0) - (G.s.att ? G.s.att.discipline * 0.03 : 0));
      if (Math.random() < ignoreChance) { cat.petting.ignored = true; refuse('ignore'); return; }
      stop();
      setAnim(G.levelRank() >= 3 ? 'love' : 'content');
      speak(pick(['purr~', '*purrrr*', 'prrrt', 'mmm~']), 2000);
    }
    stroke(true);
  }
  function petMove(ev) {
    const pt = cat.petting; if (!pt || pt.ignored) return;
    const p = Room.toRoom(ev);
    const d = Math.hypot(p.x - pt.last.x, p.y - pt.last.y);
    pt.last = p; pt.moved += d;
    // must stay roughly over the cat
    if (Math.abs(p.x - cat.x) < 110 && p.y > cat.y - 170 && p.y < cat.y + 20) {
      pt.dist += d;
      if (pt.dist > 140) { pt.dist = 0; stroke(false); }
    }
  }
  function petEnd() {
    const pt = cat.petting; if (!pt) return;
    cat.petting = null;
    if (pt.ignored || G.s.cat.sleeping) return;
    run(async t => { await pose(t, G.levelRank() >= 2 ? 'happy' : 'content', 1300); }, 'afterpet');
  }
  function stroke(first) {
    const pt = cat.petting, now = performance.now();
    if (now - (pt.lastStroke || 0) < (first ? 0 : 450)) return;
    if (first && now - (cat.lastPat || 0) < 900) return; // click spam guard
    pt.lastStroke = now; if (first) cat.lastPat = now;
    if (cat.brushing) { if (!first) setAnim('content'); if (window.Care) Care.brushed(); return; }
    if (!G.s.cat.sleeping) setAnim(G.levelRank() >= 3 ? 'love' : 'content');
    Room.fx('heart', cat.x + rand(-30, 30), cat.y - 110, { life: 1400 });
    if (!first && Math.random() < 0.3) speak(pick(['purr~', '*purrrr*', 'more~']), 1200);
    window.Game && Game.petted();
  }

  // scripted scenes (minigames, park) drive the cat through these
  const api = { run, stop, wait, pose, walkTo, hopTo, setAnim, floorPoint };
  function setBrush(b) { cat.brushing = b; }
  function setHidden(h) { cat.hidden = h; if (h) stop(); }
  function lock(on) { cat.locked = on; if (on) stop(); }
  function teleport(x, y) { cat.x = x; cat.y = y; cat.elev = null; cat.hop = null; cat.move = null; }

  window.Cat = { init, portrait, speak, sleep, wake, isSleeping, eat, play, refuse, useFurniture, api, setHidden, setBrush, lock, teleport, framePos, get state() { return cat; } };
})();
