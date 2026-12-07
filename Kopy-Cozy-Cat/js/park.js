/* The park: an outing scene with other cats (recoloured from the same sprite sheet) and their owners.
   Owners have friendship hearts, daily chats, gifts and playdates. */
(function () {
  const D = window.GameData, G = window.GameState, PA = window.PixelArt, P = D.PARK;
  const NC = { cw: 180, ch: 150, cols: 8 };
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const fpos = i => `-${(i % NC.cols) * NC.cw}px -${Math.floor(i / NC.cols) * NC.ch}px`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let layer, ents = [], props = [], loopOn = false, dialogOwner = null;
  const npcCats = {};

  function todaysOwners() {
    // three of the four regulars visit each day (seeded by date)
    const ids = Object.keys(P.owners);
    let h = 0; for (const ch of G.today()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const skip = ids[h % ids.length];
    return ids.filter(i => i !== skip);
  }

  // ---------- entering / leaving ----------
  function fade(fn) {
    const f = document.getElementById('fade'); f.classList.add('on');
    setTimeout(() => { fn(); setTimeout(() => f.classList.remove('on'), 120); }, 380);
  }
  function go() {
    if (window.Care && Care.bathing) return UI.toast('Finish the bath first!', 'bad');
    if (Room.scene === 'park') return;
    if (Cat.isSleeping()) return UI.toast(`${G.s.cat.name} is asleep. Let her rest first.`, 'bad');
    if (G.stat('energy') < 15) return UI.toast('Too tired for a walk. Nap first!', 'bad');
    if (G.s.cat.sick) return UI.toast(`${G.s.cat.name} has a cold. Let her get better first.`, 'bad');
    if (window.Games && Games.active) Games.close();
    UI.closeTray();
    fade(() => {
      Room.setScene('park');
      layer = Room.el.querySelector('.furn-layer');
      spawn();
      Cat.teleport(480, Room.FLOOR_MAX);
      Cat.speak(pick(['the park!!', 'so many smells!', 'outside!']));
      G.s.park.visits++; G.progress('park'); G.save(true);
      start();
    });
  }
  function leave() {
    if (Room.scene !== 'park') return;
    closeDialog();
    fade(() => {
      despawn();
      Room.setScene('home');
      Cat.teleport(480, 520);
      Cat.speak('home sweet home');
    });
  }

  // ---------- entities ----------
  function spawn() {
    despawn();
    // props
    addProp('park_bench', 840, 470, 4);
    addProp('fountain', 560, 418, 4);
    todaysOwners().forEach(o => {
      const od = P.owners[o];
      const cv = PA.person(od.look, !!od.sit);
      const e = document.createElement('div');
      e.className = 'park-ent owner'; e.dataset.owner = o;
      const W = cv.width * 4, H = cv.height * 4;
      e.style.cssText = `left:${od.spot[0] - W / 2}px;top:${od.spot[1] - H}px;width:${W}px;height:${H}px;z-index:${od.spot[1] + (od.sit ? 30 : 0)}`;
      cv.className = 'px'; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      e.appendChild(cv);
      e.insertAdjacentHTML('beforeend', `<div class="nametag">${od.name} <span>${heartsHTML(G.ownerHearts(o))}</span></div>`);
      e.addEventListener('pointerdown', ev => { ev.stopPropagation(); openDialog(o); });
      layer.appendChild(e); props.push(e);
      // their cat
      const cid = od.cat, cd = P.cats[cid];
      const c = makeCat(cid, od.spot[0] + (od.spot[0] > 480 ? -110 : 110), Math.min(Room.FLOOR_MAX, od.spot[1] + 10));
      npcCats[cid] = c;
    });
    loopOn = true;
  }
  function addProp(icon, x, y, s) {
    const e = document.createElement('div'); e.className = 'park-ent park-prop';
    const [w, h] = PA.size(icon);
    e.style.cssText = `left:${x - w * s / 2}px;top:${y - h * s}px;z-index:${y}`;
    e.innerHTML = PA.img(icon, s);
    layer.appendChild(e); props.push(e);
  }
  function despawn() {
    loopOn = false;
    props.forEach(p => p.remove()); props = [];
    ents.forEach(c => { c.el.remove(); c.bub.remove(); }); ents = [];
    Object.keys(npcCats).forEach(k => delete npcCats[k]);
  }

  function makeCat(id, x, y) {
    const cd = P.cats[id];
    const e = document.createElement('div'); e.className = 'park-ent npc-cat';
    e.innerHTML = `<div class="sprite" style="background-image:url(${cd.sheet})"></div><div class="cat-hit npc-hit" title="${cd.name}"></div>`;
    const bub = document.createElement('div'); bub.className = 'bubble npc-bubble';
    layer.appendChild(e); layer.appendChild(bub);
    const c = { id, cd, el: e, bub, spr: e.querySelector('.sprite'), x, y, face: -1, anim: cd.mood === 'sleepy' ? 'sleep' : 'idle', fi: 0, ft: 0, target: null, until: performance.now() + rand(1000, 3000), busy: false, bubUntil: 0, last: 0 };
    e.querySelector('.npc-hit').addEventListener('pointerdown', ev => { ev.stopPropagation(); meet(id); });
    ents.push(c);
    return c;
  }
  function say(c, text, ms = 2200) { c.bub.textContent = text; c.bub.classList.add('show'); c.bubUntil = performance.now() + ms; }

  function think(c, now) {
    if (c.busy || now < c.until) return;
    const m = c.cd.mood;
    const r = Math.random();
    if (m === 'sleepy') { c.anim = r < 0.75 ? 'sleep' : r < 0.9 ? 'lie' : 'yawn'; c.until = now + rand(4000, 8000); return; }
    if (r < (m === 'playful' ? 0.55 : 0.35)) {
      const own = P.owners[c.cd.owner].spot;
      const range = m === 'shy' ? 140 : 320;
      c.target = { x: Math.max(80, Math.min(880, own[0] + rand(-range, range))), y: rand(Room.FLOOR_MIN + 20, Room.FLOOR_MAX), run: m === 'playful' && Math.random() < 0.4 };
    } else {
      c.anim = pick({ playful: ['playful', 'happy', 'idle', 'curious'], grumpy: ['sit', 'groom', 'idle', 'angry'], shy: ['sit', 'idle', 'groom', 'hide'] }[m]);
      c.until = now + rand(2500, 5000);
      if (Math.random() < 0.15) say(c, pick({ playful: ['mew!', 'play?', '*zoom*'], grumpy: ['hmph', '...', 'grr'], shy: ['...', 'mew?'] }[m]));
    }
  }

  let last = performance.now();
  function loop(now) {
    if (!loopOn) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    ents.forEach(c => {
      think(c, now);
      if (c.target) {
        const dx = c.target.x - c.x, dy = c.target.y - c.y, d = Math.hypot(dx, dy);
        const sp = c.target.run ? 200 : 70;
        if (d < 4) { c.target = null; c.until = now + rand(1500, 4000); c.anim = 'idle'; if (c.onArrive) { const f = c.onArrive; c.onArrive = null; f(); } }
        else { c.x += dx / d * Math.min(d, sp * dt); c.y += dy / d * Math.min(d, sp * dt); if (Math.abs(dx) > 2) c.face = dx > 0 ? 1 : -1; c.anim = c.target.run ? 'run' : 'walk'; }
      }
      const an = D.ANIMS[c.anim] || D.ANIMS.idle;
      c.ft += dt; if (c.ft > 1 / an.fps) { c.ft = 0; c.fi = (c.fi + 1) % an.f.length; }
      const fr = an.f[c.fi % an.f.length];
      const flip = c.face !== an.face ? -1 : 1;
      c.el.style.left = (c.x - NC.cw / 2) + 'px'; c.el.style.top = (c.y - NC.ch) + 'px'; c.el.style.zIndex = Math.round(c.y);
      c.spr.style.backgroundPosition = fpos(fr); c.spr.style.transform = `scaleX(${flip})`;
      c.bub.style.left = c.x + 'px'; c.bub.style.top = (c.y - 130) + 'px';
      if (c.bubUntil && now > c.bubUntil) { c.bub.classList.remove('show'); c.bubUntil = 0; }
      if (c.anim === 'sleep' && Math.random() < dt * 0.5) Room.fx('z', c.x + 10, c.y - 70, { life: 2200 });
    });
    requestAnimationFrame(loop);
  }
  function start() { last = performance.now(); requestAnimationFrame(loop); }

  // ---------- Kopy meets a park cat ----------
  function meet(id) {
    const c = npcCats[id]; if (!c || c.busy) return;
    if (Cat.isSleeping()) return Cat.speak('zzz...');
    const fr = G.s.park.cats[id] || 0;
    const ca = Cat.api;
    c.busy = true; c.target = null;
    ca.run(async t => {
      const side = Cat.state.x < c.x ? -1 : 1;
      const ok = await ca.walkTo(t, () => ({ x: c.x + side * 95, y: c.y }), { stop: 6 });
      if (!ok) { c.busy = false; return; }
      Cat.state.face = side < 0 ? 1 : -1; c.face = -Cat.state.face;
      const m = c.cd.mood, name = c.cd.name;
      if (m === 'grumpy' && fr < 3) {
        c.anim = 'angry'; say(c, 'hiss!'); await ca.pose(t, 'surprised', 1400, '!!');
        await ca.pose(t, 'sad', 1000, fr === 2 ? 'he\'s warming up...' : 'he\'s grumpy');
      } else if (m === 'shy' && fr < 2) {
        c.anim = 'hide'; say(c, '...'); await ca.pose(t, 'curious', 1600, 'hello?');
        c.target = { x: P.owners[c.cd.owner].spot[0] + 40, y: c.y, run: true };
        await ca.pose(t, 'sit', 800);
      } else if (m === 'sleepy') {
        c.anim = 'sleep'; await ca.pose(t, 'curious', 1200, `${name} is asleep...`);
        await ca.pose(t, 'lie', 3000, 'nap buddies'); Room.fx('heart', (Cat.state.x + c.x) / 2, c.y - 100, { n: 2, spread: 40 });
      } else if (m === 'playful' && fr >= 1 && Math.random() < 0.6) {
        say(c, 'tag! you\'re it!'); await chase(t, c, 4500);
        c.anim = 'happy'; await ca.pose(t, 'happy', 1400, 'that was fun!');
      } else {
        c.anim = fr >= 3 ? 'love' : 'happy'; say(c, pick(['mew~', 'prrt!', '*sniff sniff*']));
        await ca.pose(t, fr >= 3 ? 'love' : 'content', 1800, pick(['*boop*', '*sniff sniff*', 'hi friend!']));
        Room.fx('heart', (Cat.state.x + c.x) / 2, c.y - 100, { n: 2, spread: 40 });
      }
      if (performance.now() - c.last > 15000) {
        c.last = performance.now();
        G.s.park.cats[id] = fr + 1;
        G.addStats({ happiness: 5, affection: 0.5 });
      }
      c.busy = false; c.until = performance.now() + 2000;
    }, 'meet');
  }

  // both cats run around the park together
  async function chase(t, c, ms) {
    const ca = Cat.api, end = performance.now() + ms;
    while (performance.now() < end && !t.dead) {
      const p = ca.floorPoint();
      c.target = { x: p.x, y: p.y, run: true };
      const ok = await ca.walkTo(t, () => ({ x: c.x - 70 * c.face, y: c.y }), { run: true, stop: 30, timeout: 1600 });
      if (!ok) return;
    }
    c.target = null;
  }

  // ---------- owner dialogue ----------
  const heartsHTML = n => Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'on' : ''}">♥</i>`).join('');
  function openDialog(o) {
    const od = P.owners[o], rec = G.s.park.owners[o];
    dialogOwner = o;
    let text;
    if (!rec.met) { rec.met = true; text = od.intro; G.addOwnerPts(o, 5); }
    else text = pick(od.lines[Math.min(3, Math.floor(G.ownerHearts(o) / 1.4))]);
    // once-a-day welcome gift when you're already friends
    let giftLine = '';
    if (rec.giftDate !== G.today() && G.ownerHearts(o) >= 1) {
      rec.giftDate = G.today();
      const n = 10 + G.ownerHearts(o) * 6;
      G.earn(n, 'friend'); giftLine = `<div class="dlg-gift">${PA.img('coin', 2)} ${od.name} gave you ${n} coins for treats!</div>`;
      UI.sfx('coin');
    }
    G.progress('friend');
    renderDialog(text, giftLine);
  }
  function renderDialog(text, extra = '') {
    const o = dialogOwner; if (!o) return;
    const od = P.owners[o], cd = P.cats[od.cat], rec = G.s.park.owners[o], h = G.ownerHearts(o);
    const head = PA.person(od.look, false);
    const treat = ['chicken', 'fish', 'snack'].find(id => G.s.inv.food[id] > 0);
    const playdate = rec.playDate === G.today();
    const d = document.getElementById('dialog');
    d.innerHTML = `<div class="dlg-face"><img class="px" src="${head.toDataURL()}" width="${head.width * 3}" height="${head.height * 3}" alt=""></div>
      <div class="dlg-main">
        <div class="dlg-name">${od.name} <span class="dlg-hearts">${heartsHTML(h)}</span><button class="x" data-dlg="bye">✕</button></div>
        <div class="dlg-text">${esc(text)}</div>${extra}
        <div class="dlg-opts">
          <button class="btn small" data-dlg="chat">Chat</button>
          <button class="btn small" data-dlg="cat">Ask about ${cd.name}</button>
          <button class="btn small" data-dlg="treat" ${treat ? '' : 'disabled title="Buy chicken, fish or a snack first"'}>Give ${cd.name} a treat</button>
          <button class="btn small" data-dlg="play" ${h >= 2 && !playdate ? '' : 'disabled'} title="${h < 2 ? 'Unlocks at 2 hearts' : playdate ? 'Once a day' : ''}">Playdate${h < 2 ? ' (♥2)' : ''}</button>
        </div>
      </div>`;
    d.classList.add('open');
    d.querySelectorAll('[data-dlg]').forEach(b => b.onclick = () => act(b.dataset.dlg));
  }
  function closeDialog() { dialogOwner = null; const d = document.getElementById('dialog'); if (d) d.classList.remove('open'); }

  function gain(o, n) {
    const r = G.addOwnerPts(o, n);
    const od = P.owners[o];
    let extra = '';
    if (r.after > r.before) { UI.toast(`Friendship with ${od.name}: ${'♥'.repeat(r.after)}`, 'good'); UI.sfx('level'); }
    r.got.forEach(g => {
      if (g.item) extra += `<div class="dlg-gift">${PA.img(D.ITEMS[g.item].icon, 2)} ${od.name} gave you a <b>${D.ITEMS[g.item].name}</b>! (Inventory → Accessories)</div>`;
      else extra += `<div class="dlg-gift">${PA.img('coin', 2)} ${od.name} gave you ${g.coins} coins!</div>`;
    });
    // refresh name tag hearts
    const tag = Room.el.querySelector(`.owner[data-owner="${o}"] .nametag span`); if (tag) tag.innerHTML = heartsHTML(G.ownerHearts(o));
    return extra;
  }

  function act(kind) {
    const o = dialogOwner; if (!o) return;
    const od = P.owners[o], cd = P.cats[od.cat], rec = G.s.park.owners[o];
    if (kind === 'bye') return closeDialog();
    if (rec.chatDate !== G.today()) { rec.chatDate = G.today(); rec.chats = 0; }
    if (kind === 'chat' || kind === 'cat') {
      const facts = {
        mochi: ['Mochi once climbed into a delivery box and fell asleep. We almost shipped her.', 'She has three toy mice and loses all of them weekly.', 'Mochi\'s favourite food is chicken. She can hear the bag from two rooms away.'],
        pepper: ['Pepper is twelve. He has seen things.', 'He only eats fish on Sundays. His rules, not mine.', 'Pepper used to be a street cat. He chose me, really.'],
        snow: ['Snow\'s eyes are two different shades of blue in the sun.', 'She hides in my sketchbook bag. I find white fur in every drawing.', 'Snow purrs so quietly you have to hold her to hear it.'],
        biscuit: ['Biscuit sleeps 18 hours a day. Professional napper.', 'He wakes up for exactly one thing: the treat jar.', 'Customers come to the cafe just to see him snore.']
      }[od.cat];
      const text = kind === 'cat' ? pick(facts) : pick(od.lines[Math.min(3, Math.floor(G.ownerHearts(o) / 1.4))]);
      let extra = '';
      if (rec.chats < 3) { rec.chats++; extra = gain(o, kind === 'cat' ? 4 : 5); }
      else extra = '<div class="muted">You\'ve chatted a lot today. Come back tomorrow for more friendship.</div>';
      return renderDialog(text, extra);
    }
    if (kind === 'treat') {
      const treat = ['chicken', 'fish', 'snack'].find(id => G.s.inv.food[id] > 0);
      if (!treat) return;
      G.useFood(treat);
      const c = npcCats[od.cat]; if (c) { c.anim = 'love'; c.until = performance.now() + 3000; say(c, 'nom nom!'); Room.fx('heart', c.x, c.y - 100, { n: 3, spread: 40 }); }
      const extra = gain(o, 10);
      UI.sfx('pop');
      return renderDialog(`Aww, ${cd.name} loves it! Thank you!`, extra);
    }
    if (kind === 'play') {
      if (G.stat('energy') < 20) return renderDialog(`${G.s.cat.name} looks tired. Maybe next time!`);
      rec.playDate = G.today(); G.save(true);
      closeDialog();
      const c = npcCats[od.cat];
      if (!c) return;
      c.busy = true;
      if (c.cd.mood === 'sleepy') { c.anim = 'yawn'; say(c, '...ok fine'); }
      Cat.api.run(async t => {
        Cat.speak('playdate!!');
        await chase(t, c, 6000);
        c.anim = 'happy'; say(c, pick(['again sometime!', 'fun!!', 'mrrrow~']));
        await Cat.api.pose(t, 'happy', 1500, 'best day ever');
        Room.fx('heart', Cat.state.x, Cat.state.y - 120, { n: 4, spread: 80 });
        c.busy = false;
      }, 'playdate');
      G.addStats({ happiness: 15, energy: -10, affection: 2 });
      G.s.totals.played++; G.progress('play');
      const extra = gain(o, 6);
      if (extra) setTimeout(() => UI.toast(extra.replace(/<[^>]+>/g, ''), 'good'), 6500);
    }
  }

  window.Park = { go, leave, closeDialog, heartsHTML, get here() { return Room.scene === 'park'; } };
})();
