/* Interface: HUD, action trays, Shop / Inventory / Missions / Profile panels, toasts, modals, sound. */
(function () {
  const D = window.GameData, G = window.GameState, PA = window.PixelArt;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const catName = () => esc(G.s.cat.name);

  let tab = 'home', shopTab = 'food', invTab = 'food', tray = null;

  // fit an icon into a box at an integer pixel scale
  function icon(id, box = 48) {
    const [w, h] = PA.size(id); const s = Math.max(1, Math.floor(box / Math.max(w, h)));
    return PA.img(id, s);
  }
  const coin = (n, cls = '') => `<span class="coinamt ${cls}">${PA.img('coin', 2)}${n}</span>`;

  // ---------- sound ----------
  let ac = null;
  function sfx(kind) {
    if (!G.s.settings.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { coin: [988, 1319], buy: [660, 880, 1175], pop: [520], meow: null, level: [523, 659, 784, 1047], nope: [220, 196], beep: [1568, 1568, 1568] }[kind];
      const t0 = ac.currentTime;
      if (kind === 'meow') {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(700, t0); o.frequency.linearRampToValueAtTime(980, t0 + 0.12); o.frequency.linearRampToValueAtTime(560, t0 + 0.4);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.08, t0 + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45);
        o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + 0.5); return;
      }
      (notes || []).forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), s = t0 + i * 0.08;
        o.type = 'square'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.05, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.12);
        o.connect(g).connect(ac.destination); o.start(s); o.stop(s + 0.14);
      });
    } catch (e) { /* audio unavailable */ }
  }

  // ---------- toasts & modal ----------
  function toast(msg, kind = '') {
    const box = $('#toasts');
    const el = document.createElement('div'); el.className = 'toast ' + kind; el.innerHTML = msg;
    box.appendChild(el);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => el.classList.add('out'), 2400);
    setTimeout(() => el.remove(), 2900);
  }
  function modal(title, body, buttons) {
    const m = $('#modal');
    m.innerHTML = `<div class="modal-card"><h3>${title}</h3><div class="modal-body">${body}</div><div class="modal-btns">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${b.label}</button>`).join('')}</div></div>`;
    m.classList.add('open');
    m.querySelectorAll('button[data-i]').forEach(btn => btn.onclick = () => { m.classList.remove('open'); const b = buttons[+btn.dataset.i]; b.fn && b.fn(); });
  }

  // ---------- HUD ----------
  const STATS = [
    ['hunger', 'Hunger', 'st_hunger'], ['happiness', 'Happiness', 'st_happy'], ['energy', 'Energy', 'st_energy'],
    ['affection', 'Affection', 'st_aff'], ['health', 'Health', 'st_health'], ['clean', 'Clean', 'st_clean']
  ];
  function buildHUD() {
    $('#stats').innerHTML = STATS.map(([k, label, ic]) => `
      <div class="stat stat-${k}" title="${label}">
        ${PA.img(ic, 3, 'stat-ic')}
        <div class="stat-body"><div class="stat-label"><span>${label}</span><b data-v="${k}">0</b></div>
        <div class="bar"><i data-b="${k}"></i></div></div>
      </div>`).join('');
    $('#coin-ic').innerHTML = PA.img('coin', 3);
    $('#btn-music').innerHTML = PA.img('note', 3);
    updateHUD();
  }
  let shownCoins = null, coinAnim = 0;
  function updateHUD() {
    const st = G.s.cat.stats;
    STATS.forEach(([k]) => {
      const v = Math.round(st[k]);
      $(`[data-v="${k}"]`).textContent = v;
      const b = $(`[data-b="${k}"]`); b.style.width = v + '%';
      b.classList.toggle('low', v < 25);
    });
    const L = G.level();
    $('#cat-name').textContent = G.s.cat.name;
    $('#rel-badge').textContent = L.name;
    $('#rel-badge').dataset.lv = L.id;
    $('#mood').textContent = G.s.cat.sick ? 'has a cold' : { sick: 'feeling unwell', hungry: 'hungry', sleepy: 'sleepy', grumpy: 'grumpy', dirty: 'itchy and dusty', loving: 'adores you', happy: 'happy', calm: 'calm' }[G.mood()];
    if (Cat.isSleeping()) $('#mood').textContent = 'sleeping';
    $('#btn-care').classList.toggle('alert', !!(G.s.cat.sick || G.s.litter.dirt >= 2 || G.s.messes.length || G.s.cat.stats.clean < 30));
    updateCoins();
    // notification dots
    const missionReady = G.checkinAvailable() || G.s.missions.list.some(m => !m.claimed && m.n >= D.MISSIONS[m.id].goal) || (!G.s.missions.bonus && G.s.missions.list.every(m => m.claimed));
    $('#tab-missions').classList.toggle('dot', missionReady);
    const lvReady = D.LEVELS.some((l, i) => l.reward && i <= G.levelRank() && !G.s.levelClaimed[l.id]);
    $('#tab-profile').classList.toggle('dot', lvReady);
  }
  function updateCoins() {
    const target = G.s.coins;
    if (shownCoins === null) shownCoins = target;
    const el = $('#coins');
    if (shownCoins === target) { el.textContent = target; return; }
    const from = +el.textContent || shownCoins, t0 = performance.now(); shownCoins = target;
    const id = ++coinAnim;
    const stepF = () => { if (id !== coinAnim) return; const k = Math.min(1, (performance.now() - t0) / 500); el.textContent = Math.round(from + (target - from) * k); if (k < 1) requestAnimationFrame(stepF); };
    stepF();
    $('#coinbox').classList.remove('bump'); void $('#coinbox').offsetWidth; $('#coinbox').classList.add('bump');
  }

  // ---------- action trays ----------
  function openTray(kind) {
    const el = $('#tray');
    if (tray === kind) return closeTray();
    tray = kind;
    let items = [];
    if (kind === 'feed') items = Object.keys(G.s.inv.food).filter(id => G.s.inv.food[id] > 0).map(id => ({ id, qty: G.s.inv.food[id] }));
    if (kind === 'play') items = Object.keys(D.ITEMS).filter(id => D.ITEMS[id].cat === 'toy' && G.s.inv.toys[id]).map(id => ({ id }));
    if (kind === 'care') return careTray(el);
    const title = kind === 'feed' ? 'Choose food' : 'Choose a toy';
    el.innerHTML = `<div class="tray-title">${title}<button class="x" aria-label="Close">✕</button></div>` + (items.length
      ? `<div class="tray-items">${items.map(o => {
        const it = D.ITEMS[o.id];
        const needsPlace = it.place && !Room.placed().some(f => f.id === o.id);
        return `<button class="tray-item" data-id="${o.id}" title="${esc(it.desc)}">${icon(it.icon, 40)}<span>${it.name}</span>${o.qty ? `<em>x${o.qty}</em>` : ''}${needsPlace ? '<em class="warn">place first</em>' : ''}</button>`;
      }).join('')}</div>`
      : `<div class="tray-empty">Nothing here yet. <button class="btn small" data-go="shop">Visit the shop</button></div>`);
    el.classList.add('open');
    el.querySelector('.x').onclick = closeTray;
    el.querySelectorAll('.tray-item').forEach(b => b.onclick = () => { closeTray(); kind === 'feed' ? Game.feed(b.dataset.id) : Game.play(b.dataset.id); });
    const go = el.querySelector('[data-go]'); if (go) go.onclick = () => { closeTray(); shopTab = kind === 'feed' ? 'food' : 'toy'; openTab('shop'); };
  }
  function careTray(el) {
    const S = G.s, c = S.inv.care, sleeping = Cat.isSleeping();
    const opts = [
      { k: 'nap', ic: 'moon', label: sleeping ? 'Wake up' : 'Nap', sub: sleeping ? 'zzz' : `energy ${Math.round(S.cat.stats.energy)}` },
      { k: 'brush', ic: 'brush', label: 'Brush', sub: `clean ${Math.round(S.cat.stats.clean)}` },
      { k: 'bath', ic: 'shampoo', label: 'Bath', sub: c.shampoo ? `shampoo x${c.shampoo}` : 'need shampoo', off: !c.shampoo },
      { k: 'scoop', ic: 'litter', label: 'Scoop litter', sub: S.litter.dirt ? `${S.litter.dirt}/3 dirty` : 'clean', warn: S.litter.dirt >= 2 },
      { k: 'medicine', ic: 'medicine', label: 'Medicine', sub: S.cat.sick ? `has a cold · x${c.medicine || 0}` : `x${c.medicine || 0}`, off: !c.medicine, warn: S.cat.sick },
      { k: 'vitamins', ic: 'vitamins', label: 'Vitamins', sub: `x${c.vitamins || 0}`, off: !c.vitamins },
      { k: 'vet', ic: 'st_health', label: 'Vet visit', sub: `${D.VET_COST} coins` }
    ];
    el.innerHTML = `<div class="tray-title">Care${S.messes.length ? ` <span class="warn-txt">${S.messes.length} mess${S.messes.length > 1 ? 'es' : ''} on the floor!</span>` : ''}<button class="x" aria-label="Close">✕</button></div>
      <div class="tray-items">${opts.map(o => `<button class="tray-item ${o.off ? 'off' : ''} ${o.warn ? 'warnb' : ''}" data-care="${o.k}">${icon(o.ic, 36)}<span>${o.label}</span><em class="sub">${o.sub}</em></button>`).join('')}</div>`;
    el.classList.add('open');
    el.querySelector('.x').onclick = closeTray;
    el.querySelectorAll('[data-care]').forEach(b => b.onclick = () => {
      closeTray();
      ({ nap: () => Game.sleep(), brush: Care.brush, bath: Care.bath, scoop: Care.scoop, medicine: Care.medicine, vitamins: Care.vitamins, vet: Care.vet })[b.dataset.care]();
    });
  }
  function closeTray() { tray = null; $('#tray').classList.remove('open'); }

  // ---------- panels ----------
  function openTab(t) {
    tab = t;
    document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
    const p = $('#panel');
    if (t === 'home') { p.classList.remove('open'); document.body.classList.remove('panel-open'); return; }
    p.classList.add('open'); document.body.classList.add('panel-open');
    renderPanel();
  }
  function renderPanel() {
    const body = $('#panel-body');
    if (tab === 'home') return;
    const scroll = body.scrollTop;
    body.innerHTML = ({ shop: shopHTML, inventory: invHTML, missions: missionsHTML, profile: profileHTML })[tab]();
    $('#panel-title').textContent = { shop: 'Pet Shop', inventory: 'Inventory', missions: 'Daily Missions', profile: G.s.cat.name + '\'s Profile' }[tab];
    bindPanel(body);
    body.scrollTop = scroll;
  }

  function subtabs(cur, attr) {
    return `<div class="subtabs">${D.SHOP_TABS.map(s => `<button class="${s.id === cur ? 'on' : ''}" data-${attr}="${s.id}">${s.label}</button>`).join('')}</div>`;
  }

  function groups(ids) {
    if (shopTab === 'furn' || (tab === 'inventory' && invTab === 'furn')) {
      const g = {}; ids.forEach(id => { const k = D.ITEMS[id].set || 'basics'; (g[k] = g[k] || []).push(id); });
      return Object.keys(D.SETS).filter(k => g[k]).map(k => {
        const pr = G.setProgress(k);
        const head = k === 'basics' ? D.SETS[k].name : `${D.SETS[k].name} <span class="muted">${pr.have}/${pr.total} placed${pr.have === pr.total ? ' · <b class="set-done">set bonus active</b>' : ' · complete it for a happiness bonus'}</span>`;
        return [head, g[k]];
      });
    }
    if (shopTab === 'room' || (tab === 'inventory' && invTab === 'room')) {
      const names = { wall: 'Wallpapers', floor: 'Floors', view: 'Window views' };
      return ['wall', 'floor', 'view'].map(k => [names[k], ids.filter(id => D.ITEMS[id].kind === k)]);
    }
    return [[null, ids]];
  }
  function shopCard(id) {
    const it = D.ITEMS[id], own = G.owned(id), uniq = G.isUnique(id);
    let btn;
    const placedIt = it.cat === 'furn' && G.s.inv.furniture.some(f => f.id === id && f.placed);
    if (uniq && own) btn = it.cat === 'room' ? (G.s.room[it.kind] === id ? `<button class="btn small" disabled>In use</button>` : `<button class="btn small ghost" data-use="${id}">Use</button>`)
      : `<button class="btn small" disabled>${it.cat === 'furn' ? (placedIt ? 'In room' : 'In storage') : 'Owned'}</button>`;
    const deal = G.dealFor(id), inShop = Room.scene === 'shop', price = deal && inShop ? deal.price : it.price;
    if (uniq && own) { /* set above */ }
    else if (!G.canAfford(price)) btn = `<button class="btn small" disabled title="Not enough coins">Need ${price - G.s.coins}</button>`;
    else btn = `<button class="btn small buy" data-buy="${id}"${deal && inShop ? ` data-price="${deal.price}"` : ''}>Buy</button>`;
    return `<div class="card ${uniq && own ? 'owned' : ''}"><div class="card-ic">${icon(it.icon, 52)}</div><div class="card-name">${it.name}</div>
      <div class="card-desc">${esc(it.desc)}${it.slot ? ` · ${it.slot}` : ''}</div>
      <div class="card-foot">${uniq && own ? '' : deal && inShop ? `<s class="was">${it.price}</s>${coin(deal.price)}` : coin(it.price)}${btn}</div>
      ${deal && !(uniq && own) ? `<div class="deal-tag">${inShop ? `-${deal.off}% today` : `-${deal.off}% at Plum's shop`}</div>` : ''}
      ${!uniq && own ? `<div class="owned-tag">own ${own}</div>` : ''}${uniq && own ? `<div class="owned-tag">✓ owned</div>` : ''}</div>`;
  }
  function shopHTML() {
    const ids = Object.keys(D.ITEMS).filter(id => D.ITEMS[id].cat === shopTab && !D.ITEMS[id].reward && !D.ITEMS[id].starter);
    const where = Room.scene === 'shop' ? `<div class="shop-where">${PA.img('paw', 2)} You're in Plum's Pet Shop. Today's deals apply!</div>` : `<div class="shop-where muted">Ordering from home. Visit Plum's Pet Shop in town (Go Out) for daily deals and a free sample.</div>`;
    return `<div class="wallet">Balance ${coin(G.s.coins)}</div>` + where + subtabs(shopTab, 'shop') +
      groups(ids).map(([h, list]) => (h ? `<div class="group-h">${h}</div>` : '') + `<div class="grid">${list.map(shopCard).join('')}</div>`).join('');
  }

  function invHTML() {
    const S = G.s; let html = subtabs(invTab, 'inv');
    const list = [];
    if (invTab === 'food') {
      Object.keys(S.inv.food).forEach(id => { if (S.inv.food[id] > 0) list.push(`<div class="card">${badge(id)}<div class="card-desc">${esc(D.ITEMS[id].desc)}</div><div class="card-foot"><span class="qty">x${S.inv.food[id]}</span><button class="btn small" data-feed="${id}">Feed</button></div></div>`); });
    } else if (invTab === 'toy') {
      Object.keys(S.inv.toys).forEach(id => {
        const it = D.ITEMS[id]; let extra = '';
        if (it.place) {
          const f = S.inv.furniture.find(o => o.id === id);
          extra = f && f.placed ? `<button class="btn small ghost" data-store="${f.uid}">Put away</button>` : `<button class="btn small ghost" data-place="${f && f.uid}">Place</button>`;
        }
        list.push(`<div class="card">${badge(id)}<div class="card-desc">${esc(it.desc)}</div><div class="card-foot">${extra}<button class="btn small" data-play="${id}">Play</button></div></div>`);
      });
    } else if (invTab === 'acc') {
      const eq = S.cat.equipped;
      html += `<div class="equipped">${['head', 'face', 'neck'].map(sl => `<div class="slot"><span>${sl[0].toUpperCase() + sl.slice(1)}</span>${eq[sl] ? `${icon(D.ITEMS[eq[sl]].icon, 32)}<button class="btn small ghost" data-unequip="${sl}">Remove</button>` : '<i>empty</i>'}</div>`).join('')}</div>`;
      Object.keys(S.inv.acc).forEach(id => { const on = eq[D.ITEMS[id].slot] === id; list.push(`<div class="card ${on ? 'on' : ''}">${badge(id)}<div class="card-desc">${D.ITEMS[id].slot[0].toUpperCase() + D.ITEMS[id].slot.slice(1)} · ${esc(D.ITEMS[id].desc)}</div><div class="card-foot"><button class="btn small ${on ? 'ghost' : ''}" data-equip="${id}">${on ? 'Remove' : 'Equip'}</button></div></div>`); });
    } else if (invTab === 'care') {
      Object.keys(S.inv.care).forEach(id => { const it = D.ITEMS[id]; if (!S.inv.care[id]) return;
        const act = { brush: 'brush', shampoo: 'bath', medicine: 'medicine', vitamins: 'vitamins' }[id];
        list.push(`<div class="card">${badge(id)}<div class="card-desc">${esc(it.desc)}</div><div class="card-foot">${it.tool ? '' : `<span class="qty">x${S.inv.care[id]}</span>`}<button class="btn small" data-careuse="${act}">Use</button></div></div>`); });
    } else if (invTab === 'room') {
      groups(Object.keys(S.inv.room)).forEach(([h, ids]) => {
        list.push(`<div class="group-h full">${h}</div>`);
        ids.forEach(id => { const on = S.room[D.ITEMS[id].kind] === id; list.push(`<div class="card ${on ? 'on' : ''}">${badge(id)}<div class="card-desc">${esc(D.ITEMS[id].desc)}</div><div class="card-foot">${on ? '<button class="btn small" disabled>In use</button>' : `<button class="btn small" data-use="${id}">Use</button>`}</div></div>`); });
      });
    } else {
      html += `<div class="hint">Placed items can be dragged around in <b>Decorate</b> mode.</div>`;
      const fur = S.inv.furniture.filter(f => D.ITEMS[f.id].cat === 'furn');
      groups([...new Set(fur.map(f => f.id))]).forEach(([h, ids]) => {
        list.push(`<div class="group-h full">${h}</div>`);
        fur.filter(f => ids.includes(f.id)).forEach(f => {
          list.push(`<div class="card ${f.placed ? 'on' : ''}">${badge(f.id)}<div class="card-desc">${f.placed ? 'In your room' : 'In storage'}</div><div class="card-foot">${f.placed ? `<button class="btn small ghost" data-store="${f.uid}">Put away</button><button class="btn small" data-move="1">Move</button>` : `<button class="btn small" data-place="${f.uid}">Place</button>`}</div></div>`);
        });
      });
    }
    return html + (list.length ? `<div class="grid">${list.join('')}</div>` : `<div class="empty">Nothing here yet.<br><button class="btn small" data-goshop="${invTab}">Go shopping</button></div>`);
  }
  function badge(id) { const it = D.ITEMS[id]; return `<div class="card-ic">${icon(it.icon, 52)}</div><div class="card-name">${it.name}</div>`; }

  function missionsHTML() {
    const S = G.s, can = G.checkinAvailable();
    const nextStreak = can ? G.nextStreak() : S.checkin.streak;
    let html = `<div class="checkin ${can ? 'ready' : ''}">
      <div class="ci-ic">${PA.img('gift', 4)}</div>
      <div><b>Daily check-in</b><div class="muted">Streak: ${S.checkin.streak} day${S.checkin.streak === 1 ? '' : 's'}${can ? ` · today ${coin(G.checkinReward(nextStreak))}` : ''}</div></div>
      <button class="btn small" data-checkin ${can ? '' : 'disabled'}>${can ? 'Check in' : 'Done ✓'}</button></div>`;
    html += `<div class="mlist">` + S.missions.list.map(m => {
      const def = D.MISSIONS[m.id], done = m.n >= def.goal;
      return `<div class="mission ${m.claimed ? 'claimed' : done ? 'done' : ''}">
        <div class="m-text">${def.text.replace('{cat}', catName())}<div class="bar small"><i style="width:${Math.min(100, m.n / def.goal * 100)}%"></i></div><span class="muted">${Math.min(m.n, def.goal)}/${def.goal}</span></div>
        <div class="m-reward">${coin(def.reward)}${m.claimed ? '<span class="claimed-tag">Claimed</span>' : `<button class="btn small" data-claim="${m.id}" ${done ? '' : 'disabled'}>Claim</button>`}</div></div>`;
    }).join('') + `</div>`;
    const all = S.missions.list.every(m => m.claimed);
    html += `<div class="mission bonus ${S.missions.bonus ? 'claimed' : ''}"><div class="m-text"><b>Complete all missions</b><div class="muted">Bonus reward</div></div>
      <div class="m-reward">${coin(D.MISSION_BONUS)}${S.missions.bonus ? '<span class="claimed-tag">Claimed</span>' : `<button class="btn small" data-bonus ${all ? '' : 'disabled'}>Claim</button>`}</div></div>
      <div class="hint">Missions reset every day at midnight.</div>`;
    return html;
  }

  function profileHTML() {
    const S = G.s, st = S.cat.stats, L = G.level(), r = G.levelRank();
    const next = D.LEVELS[r + 1];
    const pct = next ? (st.affection - L.min) / (next.min - L.min) * 100 : 100;
    const days = Math.max(1, Math.floor((Date.now() - S.created) / 86400000) + 1);
    return `<div class="profile-top">
        <div class="pf-portrait">${Cat.portrait(r >= 3 ? 19 : r >= 1 ? 15 : 9, 0.62)}</div>
        <div class="pf-info">
          <label class="muted">Name</label>
          <div class="rename"><input id="cat-rename" maxlength="14" value="${catName()}"><button class="btn small" data-rename>Save</button></div>
          <div class="rel"><span class="rel-badge" data-lv="${L.id}">${L.name}</span>${next ? `<span class="muted">${Math.round(next.min - st.affection)} affection to ${next.name}</span>` : '<span class="muted">Max level!</span>'}</div>
          <div class="bar"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>
        </div></div>
      <h4>Stats</h4>
      <div class="pf-stats">${STATS.map(([k, label, ic]) => `<div class="pf-stat">${PA.img(ic, 3)}<span>${label}</span><div class="bar small"><i style="width:${st[k]}%"></i></div><b>${Math.round(st[k])}</b></div>`).join('')}</div>
      <h4>Relationship</h4>
      <div class="levels">${D.LEVELS.map((l, i) => {
        const reached = i <= r, claimed = S.levelClaimed[l.id];
        const reward = l.reward ? `${coin(l.reward)}${l.item ? ' + ' + D.ITEMS[l.item].name : ''}` : '';
        return `<div class="level ${reached ? 'reached' : 'locked'}"><div class="lv-head"><b>${l.name}</b><span class="muted">${l.min}+ affection</span></div>
          <div class="muted">${l.perk}</div>
          ${l.reward ? `<div class="lv-reward">${reward}${claimed ? '<span class="claimed-tag">Claimed</span>' : `<button class="btn small" data-level="${l.id}" ${reached ? '' : 'disabled'}>${reached ? 'Claim' : 'Locked'}</button>`}</div>` : ''}</div>`;
      }).join('')}</div>
      <h4>Care record</h4>
      <div class="care-rec">
        <div><span>Discipline</span><b class="pips">${'●'.repeat(S.att.discipline)}${'○'.repeat(4 - S.att.discipline)}</b></div>
        <div><span>Care mistakes today</span><b>${S.att.mistakes}</b></div>
        <div><span>Calls answered today</span><b>${S.att.answered}</b></div>
        <div><span>Perfect-care streak</span><b>${S.att.streak} day${S.att.streak === 1 ? '' : 's'}</b></div>
      </div>
      <div class="hint">When ${catName()} shows a <b>!</b>, tap it. Fix real needs within 5 minutes. Scold fake calls to build discipline. A day with no care mistakes earns bonus coins.</div>
      <h4>Treasure album</h4>
      <div class="album">${Object.keys(D.TREASURES).map(id => { const t = D.TREASURES[id], got = S.album[id]; return `<div class="alb ${got ? '' : 'unknown'}" title="${got ? t.name : '???'}">${PA.img(id, 3)}<span>${got ? t.name : '???'}</span>${S.treasures[id] ? `<em>×${S.treasures[id]}</em>` : ''}</div>`; }).join('')}</div>
      <div class="hint">${Object.keys(S.album).length}/${Object.keys(D.TREASURES).length} found. Dig at sparkly spots in the park and on the beach (${G.findsLeft()} digs left today). Sell extras to Mrs. Plum.</div>
      <h4>Park friends</h4>
      <div class="friends">${Object.keys(D.PARK.owners).map(o => {
        const od = D.PARK.owners[o], rec = S.park.owners[o], cd = D.PARK.cats[od.cat];
        return `<div class="friend ${rec.met ? '' : 'locked'}"><b>${rec.met ? od.name : '???'}</b><span class="dlg-hearts">${Park.heartsHTML(G.ownerHearts(o))}</span><span class="muted">${rec.met ? `${cd.name} · cat friendship ${S.park.cats[od.cat] || 0}` : 'Not met yet. Visit the park!'}</span></div>`;
      }).join('')}</div>
      <h4>Memories</h4>
      <div class="totals"><div><b>${days}</b><span>day${days > 1 ? 's' : ''} together</span></div><div><b>${S.totals.fed}</b><span>meals</span></div><div><b>${S.totals.played}</b><span>play times</span></div><div><b>${S.totals.pets}</b><span>pets</span></div><div><b>${S.totals.games || 0}</b><span>games</span></div><div><b>${S.park.visits}</b><span>park trips</span></div><div><b>${S.totals.baths || 0}</b><span>baths</span></div><div><b>${S.totals.vet || 0}</b><span>vet visits</span></div><div><b>${S.totals.coinsEarned}</b><span>coins earned</span></div></div>
      <h4>Backup</h4>
      <div class="backup"><div class="muted">Your progress lives in this browser. Export a backup code to keep it safe or move ${catName()} to another device.</div>
        <div class="modal-btns"><button class="btn small" data-export>Export save</button><button class="btn small ghost" data-import>Import save</button></div></div>
      <h4>Settings</h4>
      <div class="music-set"><b>Music</b>
        <div class="music-opts">${[{ id: 'off', name: 'Off' }].concat(Music.TRACKS).map(t => `<button class="btn small ${S.settings.music === t.id ? 'on' : 'ghost'}" data-music="${t.id}">${t.id === 'off' ? 'Off' : '♪ ' + t.name}</button>`).join('')}</div>
        <label class="vol">Volume <input type="range" min="0" max="100" value="${Math.round((S.settings.musicVol ?? 0.35) * 100)}" data-vol></label></div>
      <div class="settings"><label class="toggle"><input type="checkbox" data-sound ${S.settings.sound ? 'checked' : ''}> Sound effects</label>
      <button class="btn small danger" data-reset>Reset game</button></div>`;
  }

  function bindPanel(b) {
    const on = (sel, fn) => b.querySelectorAll(sel).forEach(el => el.addEventListener('click', () => fn(el)));
    on('[data-shop]', el => { shopTab = el.dataset.shop; renderPanel(); });
    on('[data-inv]', el => { invTab = el.dataset.inv; renderPanel(); });
    on('[data-buy]', el => {
      const id = el.dataset.buy, it = D.ITEMS[id], r = G.buy(id, el.dataset.price ? +el.dataset.price : undefined);
      if (r.ok) {
        sfx('buy');
        const placeable = it.cat === 'furn' || it.place;
        toast(`${icon(it.icon, 24)} Bought <b>${it.name}</b>!${placeable ? ' Place it from Inventory.' : ''}`, 'good');
      } else { sfx('nope'); toast(r.msg, 'bad'); }
      renderPanel();
    });
    on('[data-feed]', el => Game.feed(el.dataset.feed));
    on('[data-careuse]', el => { if (window.innerWidth < 820) openTab('home'); ({ brush: Care.brush, bath: Care.bath, medicine: Care.medicine, vitamins: Care.vitamins })[el.dataset.careuse](); });
    on('[data-use]', el => { G.applyTheme(el.dataset.use); sfx('pop'); toast(`${D.ITEMS[el.dataset.use].name} applied`, 'good'); renderPanel(); });
    on('[data-play]', el => Game.play(el.dataset.play));
    on('[data-equip]', el => { G.equip(el.dataset.equip); sfx('pop'); renderPanel(); });
    on('[data-unequip]', el => { G.unequip(el.dataset.unequip); renderPanel(); });
    on('[data-place]', el => { if (Room.scene !== 'home') return toast('Go home to decorate', 'bad'); Room.placeNew(el.dataset.place); toast('Drag it where you like, then press Done', ''); renderPanel(); });
    on('[data-store]', el => { G.placeFurniture(el.dataset.store, false); renderPanel(); });
    on('[data-move]', () => { if (Room.scene !== 'home') return toast('Go home to decorate', 'bad'); Room.setDecorate(true); if (window.innerWidth < 820) openTab('home'); });
    on('[data-goshop]', el => { shopTab = el.dataset.goshop; openTab('shop'); });
    on('[data-checkin]', () => { const n = G.doCheckin(); if (n) { sfx('coin'); toast(`Checked in! +${n} coins`, 'good'); } renderPanel(); });
    on('[data-claim]', el => { const n = G.claimMission(el.dataset.claim); if (n) { sfx('coin'); toast(`+${n} coins`, 'good'); } renderPanel(); });
    on('[data-bonus]', () => { const n = G.claimBonus(); if (n) { sfx('level'); toast(`All missions done! +${n} coins`, 'good'); } renderPanel(); });
    on('[data-level]', el => { if (G.claimLevel(el.dataset.level)) { sfx('level'); toast('Reward claimed!', 'good'); } renderPanel(); });
    on('[data-rename]', () => {
      const v = $('#cat-rename').value.trim().slice(0, 14);
      if (v) { G.s.cat.name = v; G.save(true); updateHUD(); toast(`Say hi to ${esc(v)}!`); renderPanel(); }
    });
    on('[data-export]', () => {
      const code = G.exportSave();
      modal('Export save', `<div class="muted">Copy this code and keep it somewhere safe (notes app, email to yourself).</div><textarea id="save-code" class="code" readonly>${code}</textarea>`, [
        { label: 'Download file', cls: 'ghost', fn: () => { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = `${G.s.cat.name}-save.txt`; a.click(); toast('Downloaded', 'good'); } catch (e) { toast('Download blocked here. Use Copy instead.', 'bad'); } } },
        { label: 'Copy code', fn: () => { (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => toast('Save code copied!', 'good')).catch(() => { toast('Copy blocked. Select the text and copy it manually.', 'bad'); }); } }
      ]);
      const ta = document.getElementById('save-code'); ta.onclick = () => ta.select();
    });
    on('[data-import]', () => {
      modal('Import save', `<div class="muted">Paste a save code, or choose a saved file. This replaces your current progress.</div><textarea id="save-in" class="code" placeholder="NORI1:..."></textarea><input type="file" id="save-file" accept=".txt,.json,text/plain">`, [
        { label: 'Cancel', cls: 'ghost' },
        { label: 'Import', cls: 'danger', fn: () => {
          const err = G.importSave(document.getElementById('save-in').value);
          if (err) toast(err, 'bad'); else { G.lockSave(); toast('Save imported! Reloading...', 'good'); setTimeout(() => location.reload(), 700); }
        } }
      ]);
      document.getElementById('save-file').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { document.getElementById('save-in').value = t.trim(); }); };
    });
    on('[data-music]', el => { Music.setTrack(el.dataset.music); renderPanel(); });
    const vol = b.querySelector('[data-vol]'); if (vol) vol.oninput = () => Music.setVolume(vol.value / 100);
    const snd = b.querySelector('[data-sound]'); if (snd) snd.onchange = () => { G.s.settings.sound = snd.checked; G.save(true); };
    on('[data-reset]', () => modal('Reset game?', 'This deletes your coins, items and progress. Your cat will forget you.', [
      { label: 'Cancel', cls: 'ghost' },
      { label: 'Reset', cls: 'danger', fn: () => { G.reset(); location.reload(); } }
    ]));
  }

  // ---------- wiring ----------
  function init() {
    buildHUD();
    [['#btn-feed', 'fish'], ['#btn-play', 'yarn'], ['#btn-games', 'star'], ['#btn-care', 'brush'], ['#btn-decor', 'plant'], ['#btn-out', 'park_bench']]
      .forEach(([sel, ic]) => { $(sel + ' .ai').innerHTML = icon(ic, 28); });
    document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { closeTray(); openTab(b.dataset.tab === tab && tab !== 'home' ? 'home' : b.dataset.tab); });
    $('#panel-close').onclick = () => openTab('home');
    $('#btn-feed').onclick = () => openTray('feed');
    $('#btn-play').onclick = () => openTray('play');
    $('#btn-care').onclick = () => openTray('care');
    $('#btn-decor').onclick = () => { closeTray(); if (window.Care && Care.bathing) return toast('Finish the bath first!', 'bad'); Room.setDecorate(!Room.decorating); };
    $('#decor-done').onclick = () => { Room.setDecorate(false); toast('Room saved', 'good'); };
    $('#btn-games').onclick = () => { closeTray(); Games.menu(); };
    $('#btn-out').onclick = () => { closeTray(); const sc = Room.scene; sc === 'home' ? Town.open() : sc === 'town' ? Town.goHome() : Town.open(); };
    G.on('scene', sc => {
      $('#btn-out .lbl').textContent = sc === 'home' ? 'Go Out' : sc === 'town' ? 'Go Home' : 'Map';
      $('#btn-decor').disabled = sc !== 'home';
      if (tab === 'shop') renderPanel();
      document.body.dataset.scene = sc;
    });
    G.on('theme', () => { if (tab === 'shop' || tab === 'inventory') renderPanel(); });

    G.on('decorate', on => { $('#btn-decor').classList.toggle('active', on); document.body.classList.toggle('decorating', on); });
    G.on('stats', updateHUD);
    G.on('litter', () => { updateHUD(); if (tray === 'care') { tray = null; openTray('care'); } });
    G.on('sleep', () => { updateHUD(); Room.setSleeping(Cat.isSleeping()); });
    G.on('coins', e => { updateHUD(); if (tab === 'shop' || tab === 'missions' || tab === 'profile') renderPanel(); });
    G.on('inventory', () => { if (tab === 'inventory' || tab === 'shop') renderPanel(); if (tray) { const k = tray; tray = null; openTray(k); } });
    G.on('missions', () => { updateHUD(); if (tab === 'missions') renderPanel(); });
    G.on('park', () => { if (tab === 'profile') renderPanel(); });
    G.on('treasure', () => { if (tab === 'profile') renderPanel(); });
    G.on('missionDone', m => { toast(`Mission complete: ${D.MISSIONS[m.id].text.replace('{cat}', catName())}`, 'good'); sfx('coin'); });
    G.on('equip', () => { if (tab === 'profile') renderPanel(); });
    G.on('levelup', L => {
      sfx('level');
      modal(`${PA.img('heart', 4)} ${catName()} is now your ${L.name}!`, `${L.perk}<br><br>${L.reward ? `Claim your reward of ${coin(L.reward)}${L.item ? ' and a <b>' + D.ITEMS[L.item].name + '</b>' : ''} in Profile.` : ''}`, [{ label: 'Yay!', fn: () => openTab('profile') }]);
      Room.fx('heart', Cat.state.x, Cat.state.y - 120, { n: 8, spread: 120, stagger: 0.1 });
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeTray(); if (window.Park) Park.closeDialog(); if (Room.decorating) Room.setDecorate(false); else openTab('home'); } });
    setInterval(() => { if (tab === 'profile') { const el = document.activeElement; if (!el || (el.id !== 'cat-rename' && !el.matches('[data-vol]'))) renderPanel(); } }, 4000);
  }

  function openShop(cat) { shopTab = cat || shopTab; openTab('shop'); }
  window.UI = { openShop, closeCallCard() {}, init, toast, modal, sfx, updateHUD, openTab, renderPanel, closeTray };
})();
