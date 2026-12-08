/* The room: background, window, furniture rendering, decorate mode, particles and props. */
(function () {
  const D = window.GameData, G = window.GameState, PA = window.PixelArt;
  const H = 600, WALL = 330, BASE_W = 960, MAX_W = 1700;
  let W = BASE_W; // home stretches to the screen's width; outdoor scenes stay 960 wide
  const FLOOR_MIN = 385, FLOOR_MAX = 590;

  let room, wrap, furnLayer, fxLayer, scale = 1, decorating = false;
  const els = {}; // uid -> element

  function tile(w, h, fn, s) { return { url: PA.draw(w, h, fn).toDataURL(), s }; }

  let tileSize = { wall: [48, 48], floor: [160, 48] }, urls = {};
  function buildBackground() {
    ['ext-wall', 'ext-wains', 'ext-floor'].forEach(c => { const d = document.createElement('div'); d.className = 'ext ' + c; wrap.insertBefore(d, room); });
    const bg = document.createElement('div'); bg.className = 'park-bg'; room.insertBefore(bg, room.querySelector('.furn-layer'));
    applyTheme();
  }
  // wallpaper / floor / window view from the save
  function applyTheme() {
    const T = PA.THEMES, th = G.s.room;
    const wt = T.WALLS[th.wall] || T.WALLS.wall_pink, ft = T.FLOORS[th.floor] || T.FLOORS.floor_wood;
    const aw = PA.ART && PA.ART[th.wall], af = PA.ART && PA.ART[th.floor];
    urls.wall = aw ? aw.src : PA.draw(wt.w, wt.h, wt.f).toDataURL(); urls.floor = af ? af.src : PA.draw(ft.w, ft.h, ft.f).toDataURL();
    tileSize = { wall: aw ? aw.tile : [wt.w * 4, wt.h * 4], floor: af ? af.tile : [ft.w * 4, ft.h * 4] };
    const wl = room.querySelector('.wall'), fl = room.querySelector('.floor'), wn = room.querySelector('.wainscot');
    wl.style.backgroundImage = `url(${urls.wall})`; wl.style.backgroundSize = `${tileSize.wall[0]}px ${tileSize.wall[1]}px`;
    fl.style.backgroundImage = `url(${urls.floor})`; fl.style.backgroundSize = `${tileSize.floor[0]}px ${tileSize.floor[1]}px`;
    const [base, stripe, top, bottom] = wt.wains;
    [wn, wrap.querySelector('.ext-wains')].forEach(e => { e.style.setProperty('--wb', base); e.style.setProperty('--ws', stripe); e.style.setProperty('--wt', top); e.style.setProperty('--wbt', bottom); });
    wrap.querySelector('.ext-wall').style.backgroundImage = `url(${urls.wall})`;
    wrap.querySelector('.ext-floor').style.backgroundImage = `url(${urls.floor})`;
    drawWindow();
    if (scale) fitExt(wrap.getBoundingClientRect());
  }
  function fitExt(r) {
    const left = offX, top = offY;
    const ew = wrap.querySelector('.ext-wall'), ef = wrap.querySelector('.ext-floor'), ei = wrap.querySelector('.ext-wains');
    ew.style.height = (top + 282 * scale) + 'px';
    ew.style.backgroundSize = `${tileSize.wall[0] * scale}px ${tileSize.wall[1] * scale}px`;
    ew.style.backgroundPosition = `${left}px ${top}px`;
    ei.style.top = (top + 282 * scale) + 'px'; ei.style.height = (48 * scale) + 'px';
    ef.style.top = (top + 330 * scale) + 'px';
    ef.style.backgroundSize = `${tileSize.floor[0] * scale}px ${tileSize.floor[1] * scale}px`;
    ef.style.backgroundPosition = `${left}px 0px`;
  }

  function drawWindow() {
    const h = new Date().getHours();
    const night = h >= 19 || h < 6;
    const win = room.querySelector('.window');
    const v = PA.ART && PA.ART[G.s.room.view];
    if (v) {
      // painted frame with curtains over the chosen view (glass is transparent)
      const dusk = h >= 17 && h < 19;
      win.classList.add('painted');
      win.style.left = Math.round(W * 0.62) + 'px';
      win.innerHTML = `<div class="win-view${dusk ? ' dusk' : ''}"><img src="${v.src}" alt=""></div><img class="win-frame" src="assets/room/window.png" width="266" height="240" alt="" draggable="false">`;
    } else {
      const cv = PA.THEMES.windowCanvas(G.s.room.view, h);
      win.classList.remove('painted'); win.innerHTML = '';
      cv.className = 'px'; cv.style.width = cv.width * 5 + 'px'; cv.style.height = cv.height * 5 + 'px';
      win.appendChild(cv);
    }
    win.classList.toggle('snowing', G.s.room.view === 'view_snow');
    room.classList.toggle('night', night); wrap.classList.toggle('night', night);
    if (scene !== 'home') drawPark();
  }
  function drawPark() {
    const bg = room.querySelector('.park-bg');
    // painted scene art (960x600); night is handled by the dim overlay
    const img = new Image(); img.src = `assets/scenes/${scene}.jpg`; img.width = 960; img.height = 600; img.alt = '';
    img.className = 'scene-img';
    bg.innerHTML = ''; bg.appendChild(img);
  }

  let scene = 'home';
  function setScene(sc) {
    scene = sc; G.s.scene = sc;
    room.dataset.scene = sc; wrap.dataset.scene = sc;
    if (wrap) fit();
    if (sc !== 'home') drawPark();
    if (decorating) setDecorate(false);
    G.emit('scene', sc);
  }

  function init() {
    wrap = document.getElementById('room-wrap');
    room = document.getElementById('room');
    furnLayer = room.querySelector('.furn-layer');
    fxLayer = room.querySelector('.fx-layer');
    buildBackground();
    setInterval(drawWindow, 5 * 60 * 1000);
    fit(); window.addEventListener('resize', fit);
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => requestAnimationFrame(fit));
      ro.observe(wrap.parentElement); [...wrap.parentElement.children].forEach(c => { if (c !== wrap) ro.observe(c); });
    }
    render();
    G.on('room', render);
    G.on('theme', applyTheme);
    G.on('litter', render);
    room.dataset.scene = 'home'; wrap.dataset.scene = 'home';
    // pointer tracking for cursor-follow & laser
    room.querySelector('.window').addEventListener('pointerdown', () => { if (Room.onSeek) Room.onSeek('curtain', 700, 200, room.querySelector('.window')); });
    room.addEventListener('pointermove', e => { Room.pointer = toRoom(e); Room.pointerAt = performance.now(); });
    room.addEventListener('pointerleave', () => { Room.pointer = null; });
  }

  let offX = 0, offY = 0, wrapW = 0, camX = null;
  // width of the home room: fill the screen at full height (never narrower than 960)
  function homeWidth() { return BASE_W; } // the house is exactly the size of the painted scenes
  function setWidth(w) {
    if (w === W) return false;
    W = w; room.style.width = W + 'px';
    placeWindow(); if (scene === 'home') render();
    if (window.Cat && Cat.state && Cat.state.x > W - 60) Cat.teleport(W - 120, Cat.state.y);
    return true;
  }
  function placeWindow() { const win = room.querySelector('.window.painted'); if (win) win.style.left = Math.round(W * 0.62) + 'px'; }
  // landscape screens: size the play area to the scenes' 960x600 shape and centre it,
  // so nothing outside the room or the town map is ever visible
  function sizeWrap() {
    const main = wrap.parentElement; if (!main) return;
    let aw = main.clientWidth; const ah = main.clientHeight;
    [...main.children].forEach(c => { if (c !== wrap && c.offsetWidth && getComputedStyle(c).position !== 'absolute') aw -= c.offsetWidth + 8; });
    if (aw / Math.max(1, ah) >= 1.15) {
      const bx = wrap.offsetWidth - wrap.clientWidth, by = wrap.offsetHeight - wrap.clientHeight;
      const w = Math.floor(Math.min(aw - bx, (ah - by) * BASE_W / H)), h = Math.round(w * H / BASE_W);
      wrap.classList.add('boxed'); wrap.style.width = (w + bx) + 'px'; wrap.style.height = (h + by) + 'px';
    } else { wrap.classList.remove('boxed'); wrap.style.width = ''; wrap.style.height = ''; }
  }
  function fit() {
    sizeWrap();
    const r = { width: wrap.clientWidth, height: wrap.clientHeight };
    wrapW = r.width;
    setWidth(BASE_W);
    // portrait/narrow screens: zoom in (up to 1.7x the fit-width scale) and pan to follow the cat
    scale = Math.min(r.height / H, Math.max(r.width / W, Math.min(r.width / W * 1.7, r.height / H)));
    if (!isFinite(scale) || scale <= 0) scale = 1;
    offY = (r.height - H * scale) / 2;
    if (W * scale <= r.width + 1) { offX = (r.width - W * scale) / 2; camX = null; }
    else follow(camX == null ? W / 2 : camX, true);
    apply(r);
  }
  function apply(r) {
    room.style.transform = `translate(${offX}px, ${offY}px) scale(${scale})`;
    fitExt(r || wrap.getBoundingClientRect());
  }
  // keep the cat in view when the room is wider than the screen
  function follow(x, snap) {
    if (W * scale <= wrapW + 1 || drag) return;
    camX = camX == null || snap ? x : camX + (x - camX) * 0.06;
    const nx = Math.round(Math.max(wrapW - W * scale, Math.min(0, wrapW / 2 - camX * scale)));
    if (nx !== offX) { offX = nx; if (!snap) apply(); }
  }

  function toRoom(e) {
    const r = room.getBoundingClientRect();
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
  }

  function dims(id) { const it = D.ITEMS[id]; const a = PA.ART && PA.ART[it.icon]; if (a && a.room) return a.room; const [w, h] = PA.size(it.icon); return [w * it.scale, h * it.scale]; }

  function zFor(f) {
    const it = D.ITEMS[f.id];
    if (it.place === 'rug') return 2;
    if (it.place === 'wall') return 3;
    return Math.round(f.y);
  }

  function clampPos(f, x, y) {
    const it = D.ITEMS[f.id]; const [w, h] = dims(f.id);
    x = Math.max(w / 2, Math.min(W - w / 2, x));
    if (it.place === 'wall') y = Math.max(h + 8, Math.min(WALL - 6, y));
    else if (it.place === 'rug') y = Math.max(FLOOR_MIN + h / 2, Math.min(H - 4, y));
    else y = Math.max(FLOOR_MIN, Math.min(FLOOR_MAX + 6, y));
    return [Math.round(x), Math.round(y)];
  }

  function render() {
    const placed = G.furniture().filter(f => f.placed);
    const keep = new Set(placed.map(f => f.uid));
    Object.keys(els).forEach(uid => { if (!keep.has(uid)) { els[uid].remove(); delete els[uid]; } });
    placed.forEach(f => {
      let el = els[f.uid];
      const it = D.ITEMS[f.id];
      if (!el) {
        el = document.createElement('div');
        el.className = 'furn furn-' + it.place;
        el.dataset.uid = f.uid;
        const [w, h] = dims(f.id);
        el.style.width = w + 'px'; el.style.height = h + 'px';
        el.innerHTML = `<img class="${PA.isArt && PA.isArt(it.icon) ? 'art' : 'px'}" src="${PA.url(it.icon)}" width="${w}" height="${h}" alt="${it.name}" draggable="false">
          <div class="furn-tools"><button class="ft-flip" title="Flip">⇆</button><button class="ft-store" title="Put away">✕</button></div>`;
        el.addEventListener('pointerdown', ev => onFurnDown(ev, f.uid));
        el.querySelector('.ft-flip').addEventListener('click', ev => { ev.stopPropagation(); const o = find(f.uid); o.flip = !o.flip; G.save(true); render(); });
        el.querySelector('.ft-store').addEventListener('click', ev => { ev.stopPropagation(); G.placeFurniture(f.uid, false); window.UI && UI.toast(`${it.name} put away`); });
        furnLayer.appendChild(el);
        els[f.uid] = el;
      }
      position(el, f);
    });
  }
  function find(uid) { return G.furniture().find(f => f.uid === uid); }
  function position(el, f) {
    const [w, h] = dims(f.id);
    if (f.x > W - w / 2) f.x = Math.round(W - w / 2); // keep it inside a narrower room
    el.style.left = (f.x - w / 2) + 'px';
    el.style.top = (f.y - h) + 'px';
    el.style.zIndex = zFor(f);
    const im = el.querySelector('img');
    im.style.transform = f.flip ? 'scaleX(-1)' : '';
    if (f.id === 'litter' && PA.ART && PA.ART.litter_dirty) {
      const src = (G.s.litter && G.s.litter.dirt > 0) ? PA.ART.litter_dirty.src : PA.ART.litter.src;
      if (im.getAttribute('src') !== src) im.setAttribute('src', src);
    }
  }

  // ---------- decorate mode ----------
  let drag = null;
  function onFurnDown(ev, uid) {
    if (Room.onSeek) { const f = find(uid); const [, h] = dims(f.id); Room.onSeek(uid, f.x, f.y - h / 2, els[uid]); return; }
    if (window.Care && Care.bathing) return;
    if (!decorating) {
      // clicking placed toys/furniture in normal mode lets the cat use it
      const f = find(uid); if (f && window.Cat) Cat.useFurniture(f, true);
      return;
    }
    if (ev.target.closest('.furn-tools')) return;
    ev.preventDefault();
    const f = find(uid), p = toRoom(ev);
    drag = { uid, ox: p.x - f.x, oy: p.y - f.y, el: els[uid] };
    drag.el.classList.add('dragging');
    drag.el.setPointerCapture && drag.el.setPointerCapture(ev.pointerId);
  }
  window.addEventListener('pointermove', ev => {
    if (!drag) return;
    const f = find(drag.uid), p = toRoom(ev);
    [f.x, f.y] = clampPos(f, p.x - drag.ox, p.y - drag.oy);
    position(drag.el, f);
  });
  window.addEventListener('pointerup', () => {
    if (!drag) return;
    drag.el.classList.remove('dragging');
    const f = find(drag.uid);
    G.placeFurniture(f.uid, true, f.x, f.y);
    drag = null;
  });

  function setDecorate(on) {
    decorating = on;
    room.classList.toggle('decorating', on);
    G.emit('decorate', on);
  }

  // place an owned item (from inventory) into the room at a free-ish spot
  function placeNew(uid) {
    const f = find(uid); const it = D.ITEMS[f.id];
    let x = W * 0.3 + Math.random() * W * 0.4, y = it.place === 'wall' ? 220 : 480 + Math.random() * 80;
    [x, y] = clampPos(f, x, y);
    G.placeFurniture(uid, true, x, y);
    setDecorate(true);
  }

  // ---------- effects ----------
  function fx(kind, x, y, opts = {}) {
    const n = opts.n || 1;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('div');
      el.className = 'fx fx-' + kind;
      const jx = (opts.spread || 0) * (Math.random() - 0.5);
      el.style.left = (x + jx) + 'px'; el.style.top = y + 'px';
      el.style.animationDelay = (i * (opts.stagger || 0.15)) + 's';
      if (kind === 'heart') el.innerHTML = PA.img('heart', 3);
      else if (kind === 'z') el.innerHTML = PA.img('zz', 3);
      else if (kind === 'star') el.innerHTML = PA.img('star', 3);
      else if (kind === 'coin') el.innerHTML = PA.img('coin', 3);
      else if (kind === 'text') { el.textContent = opts.text; }
      else if (kind === 'crumb') { el.style.setProperty('--dx', ((Math.random() - 0.5) * 50) + 'px'); }
      else if (kind === 'scratch') el.textContent = '///';
      fxLayer.appendChild(el);
      setTimeout(() => el.remove(), (opts.life || 1600) + i * (opts.stagger || 0.15) * 1000);
    }
  }

  // temporary props (toys in motion, temporary bowl)
  function prop(icon, x, y, s = 3, cls = '') {
    const el = document.createElement('div');
    el.className = 'prop ' + cls;
    el.innerHTML = PA.img(icon, s);
    const [w, h] = PA.size(icon);
    el._w = w * s; el._h = h * s;
    furnLayer.appendChild(el);
    el.moveTo = (px, py, z) => { el.style.left = (px - el._w / 2) + 'px'; el.style.top = (py - el._h) + 'px'; el.style.zIndex = z != null ? z : Math.round(py); el._x = px; el._y = py; };
    el.moveTo(x, y);
    return el;
  }

  // gift coin the cat leaves (Friend+)
  function dropGift(x, y, amount) {
    const el = prop('coin', x, y, 4, 'gift-coin');
    el.title = 'A gift!';
    el.addEventListener('pointerdown', ev => {
      ev.stopPropagation();
      G.earn(amount, 'gift'); fx('text', x, y - 40, { text: '+' + amount }); UI.sfx('coin');
      el.remove();
    });
    setTimeout(() => el.remove(), 45000);
  }

  function setSleeping(on) { room.classList.toggle('sleeping', on); wrap.classList.toggle('sleeping', on); }

  const Room = {
    setSleeping,
    get W() { return W; }, H, WALL, FLOOR_MIN, FLOOR_MAX, init, follow, render, toRoom, fx, prop, dropGift, setDecorate, placeNew,
    get decorating() { return decorating; },
    get el() { return room; },
    placed: () => scene !== 'home' ? [] : G.furniture().filter(f => f.placed),
    get scene() { return scene; }, setScene,
    furnEl: uid => els[uid] || null,
    pointer: null, pointerAt: 0
  };
  window.Room = Room;
})();
