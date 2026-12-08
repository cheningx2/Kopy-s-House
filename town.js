/* Town: the map you travel on, plus the walk-in pet shop, the beach, and treasure digging on walks. */
(function () {
  const D = window.GameData, G = window.GameState, PA = window.PixelArt, A = D.ATLAS;
  const NODES = PA.TOWN_NODES;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const name = () => G.s.cat.name;
  const LABEL = { home: 'Home', town: 'Town map', park: 'Park', beach: 'Beach', shop: "Plum's Pet Shop" };
  let at = 'home', moving = false, mapEls = [], ents = [], spots = [], crab = null, loopOn = false, waveT = 0;

  const layer = () => Room.el.querySelector('.furn-layer');
  function fade(fn) {
    const f = document.getElementById('fade'); f.classList.add('on');
    setTimeout(() => { fn(); setTimeout(() => f.classList.remove('on'), 120); }, 380);
  }
  function blocked() {
    if (window.Care && Care.bathing) { UI.toast('Finish the bath first!', 'bad'); return true; }
    if (Room.decorating) Room.setDecorate(false);
    if (window.Games && Games.active) Games.close();
    UI.closeTray(); window.Park && Park.closeDialog(); closeShopDialog();
    return false;
  }

  // ---------- map ----------
  function open() {
    if (blocked()) return;
    if (Room.scene === 'town') return;
    fade(() => { leaveScene(Room.scene); Room.setScene('town'); Cat.setHidden(true); Cat.lock(true); renderMap(); });
  }
  function renderMap() {
    clearMap();
    const L = layer();
    Object.keys(NODES).forEach(k => {
      const n = NODES[k];
      const pin = document.createElement('button');
      pin.className = 'map-pin' + (k === at ? ' here' : '');
      pin.style.left = n.x + 'px'; pin.style.top = n.y + 'px';
      pin.innerHTML = `<b>${n.label}</b>${k === at ? '<em>you are here</em>' : ''}`;
      pin.addEventListener('pointerdown', e => { e.stopPropagation(); travel(k); });
      L.appendChild(pin); mapEls.push(pin);
    });
    const m = document.createElement('div'); m.className = 'map-cat';
    m.innerHTML = `<div class="sprite" style="background-image:url(${A.src});background-position:${Cat.framePos(9)}"></div>`;
    L.appendChild(m); mapEls.push(m);
    placeMarker(m, NODES[at].x, NODES[at].y + 30);
    UI.toast('Where to? Tap a place on the map.');
  }
  function clearMap() { mapEls.forEach(e => e.remove()); mapEls = []; }
  function placeMarker(m, x, y) { m.style.left = (x - 120) + 'px'; m.style.top = (y - 200) + 'px'; m._x = x; m._y = y; }

  function canGo(dest) {
    if (dest === 'park' || dest === 'beach') {
      if (Cat.isSleeping()) { UI.toast(`${name()} is asleep.`, 'bad'); return false; }
      if (G.stat('energy') < 15) { UI.toast('Too tired for a walk. Go home and nap first!', 'bad'); return false; }
      if (G.s.cat.sick) { UI.toast(`${name()} has a cold. The shop sells medicine, or rest at home.`, 'bad'); return false; }
    }
    return true;
  }
  async function travel(dest) {
    if (moving || !canGo(dest)) return;
    const m = mapEls.find(e => e.classList.contains('map-cat'));
    if (Room.scene === 'town' && m && dest !== at) {
      moving = true;
      const path = [[NODES[at].x, NODES[at].y + 30], ...NODES[at].via, ...NODES[dest].via.slice().reverse(), [NODES[dest].x, NODES[dest].y + 30]];
      const spr = m.querySelector('.sprite');
      for (let i = 1; i < path.length; i++) {
        const [x0, y0] = path[i - 1], [x1, y1] = path[i], dist = Math.hypot(x1 - x0, y1 - y0), ms = dist / 0.32;
        const face = x1 > x0 ? 1 : -1;
        await new Promise(res => {
          const t0 = performance.now();
          const step = () => {
            const k = Math.min(1, (performance.now() - t0) / Math.max(1, ms));
            placeMarker(m, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k);
            spr.style.backgroundPosition = Cat.framePos([3, 4, 5, 4][Math.floor(performance.now() / 140) % 4]);
            spr.style.transform = `scale(${0.32 * -face}, 0.32)`;
            if (k < 1) requestAnimationFrame(step); else res();
          };
          step();
        });
      }
      moving = false;
    }
    at = dest;
    fade(() => enterScene(dest));
  }

  function enterScene(dest) {
    leaveScene(Room.scene);
    clearMap();
    Cat.setHidden(false); Cat.lock(false);
    if (dest === 'home') {
      Room.setScene('home'); Cat.teleport(480, 520); Cat.speak('home sweet home');
      return;
    }
    G.addStats({ energy: -1 });
    Room.setScene(dest);
    if (dest === 'park') Park.enter();
    if (dest === 'beach') enterBeach();
    if (dest === 'shop') enterShop();
    if (dest === 'park' || dest === 'beach') spawnSpots(dest);
    loopOn = true; requestAnimationFrame(loop);
  }
  function leaveScene(sc) {
    loopOn = false;
    if (sc === 'park') Park.exit();
    ents.forEach(e => e.remove()); ents = [];
    spots.forEach(s => s.el.remove()); spots = [];
    crab = null;
    closeShopDialog();
    if (sc === 'town') { clearMap(); Cat.setHidden(false); Cat.lock(false); }
  }
  function goHome() {
    if (blocked()) return;
    if (Room.scene === 'home') return;
    at = 'home';
    fade(() => enterScene('home'));
  }

  // ---------- treasure digging (park & beach) ----------
  function spawnSpots(where) {
    if (G.findsLeft() <= 0) return;
    const n = Math.min(3, G.findsLeft());
    for (let i = 0; i < n; i++) {
      const x = rand(120, 860), y = rand(Room.FLOOR_MIN + 30, Room.FLOOR_MAX - 10);
      const el = Room.prop('sparkle', x, y, 4, 'dig-spot');
      el.title = 'Something is buried here!';
      const sp = { x, y, el, where };
      el.addEventListener('pointerdown', e => { e.stopPropagation(); dig(sp); });
      spots.push(sp);
    }
  }
  function rollTreasure(where) {
    if (Math.random() < 0.1) return 'pouch';
    const pool = Object.keys(D.TREASURES).filter(k => D.TREASURES[k].where === where || D.TREASURES[k].where === 'both');
    let r = Math.random() * pool.reduce((s, k) => s + D.TREASURES[k].w, 0);
    for (const k of pool) { r -= D.TREASURES[k].w; if (r <= 0) return k; }
    return pool[0];
  }
  function dig(sp) {
    if (sp.busy) return;
    if (G.findsLeft() <= 0) { Cat.speak('too tired to dig more today'); return; }
    sp.busy = true;
    const ca = Cat.api;
    ca.run(async t => {
      if (!await ca.walkTo(t, { x: sp.x + 50, y: sp.y }, { run: true })) { sp.busy = false; return; }
      Cat.state.face = -1;
      await ca.pose(t, 'curious', 700, '*sniff sniff*');
      Room.fx('crumb', sp.x, sp.y - 10, { n: 6, life: 700 });
      await ca.pose(t, 'dig', 1100, '*dig dig*');
      sp.el.remove(); spots = spots.filter(s => s !== sp);
      const id = rollTreasure(sp.where);
      const shown = Room.prop(id === 'pouch' ? 't_pouch' : id, sp.x, sp.y - 20, 4, 'found-item');
      shown.style.zIndex = 1500; setTimeout(() => shown.remove(), 1600);
      Room.fx('star', sp.x, sp.y - 60, { n: 3, spread: 50 });
      UI.sfx('coin');
      if (id === 'pouch') {
        const c = Math.round(rand(10, 30)); G.findsLeft(); G.s.finds.n++; G.earn(c, 'pouch'); G.progress('treasure');
        UI.toast(`Found a coin pouch! +${c} coins`, 'good');
      } else {
        const first = G.addTreasure(id);
        UI.toast(`${PA.img(id, 2)} Found a <b>${D.TREASURES[id].name}</b>!${first ? ' New in your album!' : ''}`, 'good');
      }
      G.addStats({ happiness: 3, clean: -2 });
      await ca.pose(t, 'happy', 1300, pick(['look what I found!', 'treasure!!', 'for you~']));
    }, 'dig');
  }

  // ---------- beach ----------
  function enterBeach() {
    Cat.teleport(480, Room.FLOOR_MAX);
    Cat.speak(pick(['the beach!!', 'sand between my toes...', 'so much water. hmm.']));
    G.s.totals.beach++; G.progress('beach'); G.save(true);
    const waves = document.createElement('div'); waves.className = 'beach-waves';
    layer().appendChild(waves); ents.push(waves);
    spawnCrab();
    waveT = performance.now() + rand(6000, 10000);
  }
  function spawnCrab() {
    const el = Room.prop('crab', rand(150, 800), rand(Room.FLOOR_MIN + 40, Room.FLOOR_MAX - 20), 4, 'crab');
    el.title = 'A crab!';
    crab = { el, x: el._x, y: el._y, tx: null, fleeing: false };
    el.addEventListener('pointerdown', e => { e.stopPropagation(); chaseCrab(); });
    ents.push(el);
  }
  function chaseCrab() {
    if (!crab || crab.fleeing) return;
    const c = crab, ca = Cat.api;
    c.fleeing = true; c.tx = { x: c.x + (c.x > 480 ? 160 : -160), y: Room.FLOOR_MIN - 20 };
    ca.run(async t => {
      Cat.speak('a crab!!', 1200);
      await ca.walkTo(t, () => ({ x: c.x + 40, y: Math.max(Room.FLOOR_MIN, c.y + 10) }), { run: true, stop: 30, timeout: 2600 });
      await ca.pose(t, 'jump', 450);
      await ca.pose(t, 'surprised', 900, pick(['it pinched me!', 'come back!', 'so fast...']));
      G.addStats({ happiness: 6, energy: -3 });
    }, 'crab');
  }
  function beachTick(now) {
    if (crab) {
      const c = crab;
      if (!c.tx || Math.hypot(c.tx.x - c.x, c.tx.y - c.y) < 4) {
        if (c.fleeing) { c.el.remove(); ents = ents.filter(e => e !== c.el); crab = null; Room.fx('bubble', c.x, c.y - 10, { n: 2 }); setTimeout(() => Room.scene === 'beach' && !crab && spawnCrab(), 20000); return; }
        c.tx = Math.random() < 0.02 ? { x: Math.max(80, Math.min(880, c.x + rand(-140, 140))), y: c.y } : c.tx;
      }
      if (c.tx) {
        const dx = c.tx.x - c.x, dy = c.tx.y - c.y, d = Math.hypot(dx, dy), sp = c.fleeing ? 4 : 1.2;
        c.x += dx / d * Math.min(d, sp); c.y += dy / d * Math.min(d, sp);
        c.el.moveTo(c.x, c.y); c.el.classList.toggle('walk', true);
      } else c.el.classList.remove('walk');
    }
    // a bigger wave now and then; she hates getting her paws wet
    if (now > waveT) {
      waveT = now + rand(8000, 14000);
      const w = ents.find(e => e.classList.contains('beach-waves'));
      if (w) { w.classList.remove('surge'); void w.offsetWidth; w.classList.add('surge'); }
      const cs = Cat.state;
      if (cs.y < Room.FLOOR_MIN + 50 && !cs.locked) Cat.api.run(async t => { await Cat.api.pose(t, 'surprised', 600, 'eek! water!'); await Cat.api.walkTo(t, { x: cs.x, y: Room.FLOOR_MAX - 30 }, { run: true }); }, 'wave');
    }
  }

  // ---------- pet shop ----------
  // shelf spots on the painted shop: 3 units (x) × top board / lower cubby
  const UNITS = [57, 270, 483];
  const SHELVES = [
    { cat: 'food', label: 'Food', u: 0, top: true }, { cat: 'care', label: 'Care', u: 0 },
    { cat: 'toy', label: 'Toys', u: 1, top: true }, { cat: 'acc', label: 'Accessories', u: 1 },
    { cat: 'furn', label: 'Furniture', u: 2, top: true }, { cat: 'room', label: 'Room themes', u: 2 }
  ];
  let keeperEl = null;
  function enterShop() {
    Cat.teleport(200, Room.FLOOR_MAX - 20);
    Cat.speak(pick(['so many toys!', 'it smells like treats in here', 'shopping!']));
    const L = layer();
    SHELVES.forEach(s => {
      const ids = Object.keys(D.ITEMS).filter(id => D.ITEMS[id].cat === s.cat && !D.ITEMS[id].reward && !D.ITEMS[id].starter && D.ITEMS[id].price > 0).slice(0, s.top ? 3 : 4);
      const el = document.createElement('button'); el.className = 'shelf-row' + (s.top ? ' top' : '');
      const x = UNITS[s.u];
      el.style.left = (x + 6) + 'px'; el.style.top = (s.top ? 130 : 222) + 'px';
      el.style.width = '190px'; el.style.height = (s.top ? 56 : 32) + 'px';
      const box = s.top ? 44 : 28;
      el.innerHTML = `<span class="shelf-items">${ids.map(id => { const [w, h] = PA.size(D.ITEMS[id].icon); return PA.img(D.ITEMS[id].icon, Math.max(1, Math.min(3, Math.floor(box / Math.max(w, h))))); }).join('')}</span><span class="shelf-tag">${s.label}</span>`;
      el.addEventListener('pointerdown', e => { e.stopPropagation(); UI.openShop(s.cat); });
      L.appendChild(el); ents.push(el);
    });
    // deals: a little standing chalkboard by the counter
    const board = document.createElement('button'); board.className = 'deal-board';
    board.title = "Today's deals";
    board.innerHTML = `<img class="art" src="assets/furn/deals_board.png" width="127" height="154" alt="Today's deals" draggable="false"><i class="deal-tag">-${Math.max(...G.deals().map(d => d.off))}%</i>`;
    board.addEventListener('pointerdown', e => { e.stopPropagation(); openShopDialog('deals'); });
    L.appendChild(board); ents.push(board);
    // Mrs. Plum stands behind the painted counter; a cut-out of the counter goes in front of her
    keeperEl = People.el('plum', 865, 345, D.SHOP_NPC.name);
    keeperEl.classList.add('keeper'); keeperEl.style.zIndex = 300;
    keeperEl.addEventListener('pointerdown', e => { e.stopPropagation(); openShopDialog(); });
    L.appendChild(keeperEl); ents.push(keeperEl);
    const counter = document.createElement('img'); counter.className = 'counter-cut'; counter.src = 'assets/scenes/shop-counter.png'; counter.alt = '';
    counter.style.cssText = 'left:718px;top:245px;z-index:301';
    counter.addEventListener('pointerdown', e => { e.stopPropagation(); openShopDialog(); });
    L.appendChild(counter); ents.push(counter);
    setTimeout(() => { if (Room.scene === 'shop') openShopDialog(); }, 700);
  }

  let dlgMode = null;
  function openShopDialog(mode) {
    dlgMode = mode || 'hello';
    renderShopDialog(mode === 'deals' ? null : pick(D.SHOP_NPC.hello));
  }
  function closeShopDialog() { People.talk(keeperEl, false); if (!dlgMode) return; dlgMode = null; const d = document.getElementById('dialog'); d && d.classList.remove('open'); }
  function renderShopDialog(text, extra = '') {
    const d = document.getElementById('dialog'), N = D.SHOP_NPC, S = G.s;
    People.talk(keeperEl, true);
    const sampleOk = S.shopVisit.sampleDate !== G.today();
    const tcount = Object.values(S.treasures).reduce((a, b) => a + b, 0);
    let body = '';
    if (dlgMode === 'deals') {
      body = `<div class="dlg-list">${G.deals().map(dl => {
        const it = D.ITEMS[dl.id], owned = G.isUnique(dl.id) && G.owned(dl.id);
        return `<div class="dlg-row">${PA.img(it.icon, Math.max(1, Math.floor(32 / Math.max(...PA.size(it.icon)))))}<span>${it.name}</span><s>${it.price}</s><b>${PA.img('coin', 2)}${dl.price}</b>
          <button class="btn small buy" data-deal="${dl.id}" ${owned || !G.canAfford(dl.price) ? 'disabled' : ''}>${owned ? 'Owned' : G.canAfford(dl.price) ? 'Buy' : 'Too pricey'}</button></div>`;
      }).join('')}</div><div class="muted">Deals change every day. These prices only work here in the shop.</div>`;
      text = text || 'Today\'s specials, just for you!';
    } else if (dlgMode === 'sell') {
      const ids = Object.keys(S.treasures);
      body = ids.length ? `<div class="dlg-list">${ids.map(id => `<div class="dlg-row">${PA.img(id, 3)}<span>${D.TREASURES[id].name} ×${S.treasures[id]}</span><b>${PA.img('coin', 2)}${D.TREASURES[id].price}</b>
        <button class="btn small" data-sell="${id}">Sell 1</button>${S.treasures[id] > 1 ? `<button class="btn small ghost" data-sellall="${id}">All</button>` : ''}</div>`).join('')}</div>`
        : '<div class="muted">No treasures yet. Dig at the sparkly spots in the park and on the beach!</div>';
      text = text || 'Ooh, what did you find on your walks?';
    }
    d.innerHTML = `${People.face('plum')}
      <div class="dlg-main">
        <div class="dlg-name">${N.name}<button class="x" data-sd="bye">✕</button></div>
        <div class="dlg-text">${esc(text || '')}</div>${extra}${body}
        <div class="dlg-opts">
          ${dlgMode !== 'hello' ? '<button class="btn small ghost" data-sd="back">Back</button>' : ''}
          <button class="btn small" data-sd="browse">Browse shelves</button>
          <button class="btn small" data-sd="deals">Today's deals</button>
          <button class="btn small" data-sd="sample" ${sampleOk ? '' : 'disabled title="One a day"'}>Free sample${sampleOk ? '' : ' ✓'}</button>
          <button class="btn small" data-sd="sell">Sell treasures${tcount ? ` (${tcount})` : ''}</button>
          <button class="btn small ghost" data-sd="chat">Chat</button>
        </div>
      </div>`;
    d.classList.add('open');
    d.querySelectorAll('[data-sd]').forEach(b => b.onclick = () => shopAct(b.dataset.sd));
    d.querySelectorAll('[data-deal]').forEach(b => b.onclick = () => {
      const dl = G.dealFor(b.dataset.deal), r = G.buy(dl.id, dl.price);
      if (r.ok) { UI.sfx('buy'); UI.toast(`Bought <b>${D.ITEMS[dl.id].name}</b> for ${dl.price} coins!`, 'good'); renderShopDialog('A bargain! Thank you, dear.'); }
      else UI.toast(r.msg, 'bad');
    });
    d.querySelectorAll('[data-sell],[data-sellall]').forEach(b => b.onclick = () => {
      const id = b.dataset.sell || b.dataset.sellall, c = G.sellTreasure(id, !!b.dataset.sellall);
      UI.sfx('coin'); renderShopDialog(`Lovely! Here's ${c} coins.`);
    });
  }
  function shopAct(k) {
    const S = G.s, N = D.SHOP_NPC;
    if (k === 'bye') return closeShopDialog();
    if (k === 'browse') { closeShopDialog(); return UI.openShop('food'); }
    if (k === 'back') { dlgMode = 'hello'; return renderShopDialog(pick(N.hello)); }
    if (k === 'deals' || k === 'sell') { dlgMode = k; return renderShopDialog(); }
    if (k === 'chat') { dlgMode = 'hello'; return renderShopDialog(pick(N.chat)); }
    if (k === 'sample') {
      if (S.shopVisit.sampleDate === G.today()) return;
      S.shopVisit.sampleDate = G.today();
      const id = pick(['chicken', 'fish', 'snack', 'food_premium', 'vitamins']);
      G.grant(id); G.save(true); UI.sfx('pop');
      dlgMode = 'hello';
      return renderShopDialog(N.sample, `<div class="dlg-gift">${PA.img(D.ITEMS[id].icon, 2)} You got <b>${D.ITEMS[id].name}</b>!</div>`);
    }
  }

  // ---------- per-frame ----------
  function loop(now) {
    if (!loopOn) return;
    if (Room.scene === 'beach') beachTick(now);
    requestAnimationFrame(loop);
  }

  // scene bar: where you are, plus Map and Home buttons
  function sceneBar(sc) {
    let bar = document.getElementById('scene-bar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'scene-bar'; document.getElementById('room-wrap').appendChild(bar); }
    if (sc === 'home') { bar.className = ''; bar.innerHTML = ''; return; }
    bar.className = 'show';
    bar.innerHTML = `<span>${PA.img('paw', 2)} ${LABEL[sc] || sc}</span>${sc !== 'town' ? '<button class="btn small ghost" data-sb="map">Map</button>' : ''}<button class="btn small" data-sb="home">Home</button>`;
    bar.querySelectorAll('[data-sb]').forEach(b => b.onclick = () => b.dataset.sb === 'map' ? open() : goHome());
  }

  function init() { G.on('scene', sceneBar); }

  window.Town = { init, open, travel, goHome, closeShopDialog, get at() { return at; } };
})();
