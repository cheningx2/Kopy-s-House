/* Game state, persistence (localStorage), economy, inventory and missions. */
(function () {
  const D = window.GameData;
  const KEY = 'cozycat_save_v1';
  const listeners = {};
  let uidSeq = 1;

  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 86400000);
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));

  function newGame() {
    const s = {
      version: 1,
      created: Date.now(),
      lastTick: Date.now(),
      coins: D.STARTER.coins,
      cat: {
        name: 'Kopy',
        stats: { hunger: 70, happiness: 70, energy: 80, affection: 10, health: 100, clean: 85 },
        equipped: { head: null, neck: null },
        sleeping: false
      },
      inv: {
        food: { ...D.STARTER.food },
        toys: {},
        acc: {},
        furniture: []
      },
      missions: null,
      checkin: { last: '', streak: 0 },
      levelClaimed: {},
      totals: { fed: 0, played: 0, pets: 0, naps: 0, coinsEarned: 0 },
      petsToday: { date: today(), n: 0 },
      settings: { sound: true }
    };
    D.STARTER.toys.forEach(t => (s.inv.toys[t] = true));
    D.STARTER.furniture.forEach(f => s.inv.furniture.push({ uid: 'f' + (uidSeq++), id: f.id, placed: true, x: f.x, y: f.y, flip: false }));
    migrate(s); delete s.newLitter;
    return s;
  }

  let S = null;

  // fill in fields added by later versions so old saves keep working
  function migrate(s) {
    s.settings = s.settings || { sound: true };
    if (s.cat.name === 'Nori') s.cat.name = 'Kopy'; // renamed default
    s.cat.equipped.face = s.cat.equipped.face || null;
    s.inv.room = s.inv.room || {};
    Object.keys(D.ITEMS).forEach(id => { if (D.ITEMS[id].starter) s.inv.room[id] = true; });
    s.room = s.room || { wall: 'wall_pink', floor: 'floor_wood', view: 'view_hills' };
    s.games = s.games || { date: '', plays: 0, best: {} };
    s.park = s.park || { owners: {}, cats: {}, visits: 0 };
    Object.keys(D.PARK.owners).forEach(o => { s.park.owners[o] = s.park.owners[o] || { pts: 0, gifts: {}, chatDate: '', chats: 0, giftDate: '', met: false }; });
    Object.keys(D.PARK.cats).forEach(c => { s.park.cats[c] = s.park.cats[c] || 0; });
    s.scene = 'home';
    s.totals.games = s.totals.games || 0;
    // care (v3)
    if (s.cat.stats.clean == null) s.cat.stats.clean = 80;
    s.inv.care = s.inv.care || { ...D.STARTER.care };
    s.inv.care.brush = 1;
    if (!s.inv.furniture.some(f => f.id === 'litter')) {
      s.inv.furniture.push({ uid: 'f' + (uidSeq++), id: 'litter', placed: false, x: 830, y: 590, flip: false });
      s.newLitter = true;
    }
    s.litter = s.litter || { dirt: 0 };
    s.messes = s.messes || [];
    s.cat.sick = s.cat.sick || null;
    s.cat.need = s.cat.need || 0;
    s.care = s.care || { brushDate: '', brushGain: 0, vitDate: '' };
    s.totals.baths = s.totals.baths || 0; s.totals.vet = s.totals.vet || 0;
    // town update
    s.treasures = s.treasures || {}; s.album = s.album || {};
    s.finds = s.finds || { date: '', n: 0 };
    s.shopVisit = s.shopVisit || { sampleDate: '' };
    s.att = s.att || { discipline: 0, day: '', mistakes: 0, answered: 0, streak: 0, totalMistakes: 0, totalAnswered: 0 };
    s.totals.beach = s.totals.beach || 0; s.totals.treasures = s.totals.treasures || 0;
    return s;
  }

  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { /* storage blocked */ }
    if (raw) {
      try { S = JSON.parse(raw); } catch (e) { S = null; }
    }
    if (!S || S.version !== 1) S = newGame();
    // keep uid sequence ahead of existing items
    S.inv.furniture.forEach(f => { const n = parseInt(String(f.uid).slice(1), 10); if (n >= uidSeq) uidSeq = n + 1; });
    migrate(S);
    ensureMissions();
    return S;
  }

  let saveTimer = null;
  function save(now) {
    if (!S) return;
    if (now) { clearTimeout(saveTimer); saveTimer = null; write(); return; }
    if (!saveTimer) saveTimer = setTimeout(() => { saveTimer = null; write(); }, 400);
  }
  let locked = false;
  function lockSave() { locked = true; }
  function write() {
    if (locked) return;
    S.lastTick = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
  }
  function reset() {
    locked = false;
    try { localStorage.removeItem(KEY); } catch (e) { }
    S = newGame(); ensureMissions(); write();
    return S;
  }

  // ---------- events ----------
  function on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); }
  function emit(ev, data) { (listeners[ev] || []).forEach(fn => fn(data)); }

  // ---------- stats ----------
  function stat(k) { return S.cat.stats[k]; }
  function addStats(delta) {
    const st = S.cat.stats;
    const before = level().id;
    for (const k in delta) if (delta[k]) st[k] = clamp(st[k] + delta[k]);
    const after = level().id;
    emit('stats');
    if (before !== after && rank(after) > rank(before)) emit('levelup', level());
    save();
  }
  const rank = id => D.LEVELS.findIndex(l => l.id === id);
  function level() {
    const a = S.cat.stats.affection; let L = D.LEVELS[0];
    D.LEVELS.forEach(l => { if (a >= l.min) L = l; });
    return L;
  }
  function levelRank() { return rank(level().id); }
  function mood() {
    const st = S.cat.stats;
    if (st.health < 35 || S.cat.sick) return 'sick';
    if (st.hunger < 25) return 'hungry';
    if (st.energy < 20) return 'sleepy';
    if (st.happiness < 30) return 'grumpy';
    if (st.clean < 30) return 'dirty';
    if (st.happiness > 75 && st.affection > 50) return 'loving';
    if (st.happiness > 60) return 'happy';
    return 'calm';
  }

  // ---------- economy ----------
  function earn(n, why) {
    S.coins += n; S.totals.coinsEarned += n;
    emit('coins', { delta: n, why }); save();
  }
  function canAfford(n) { return S.coins >= n; }

  function owned(id) {
    const it = D.ITEMS[id];
    if (!it) return 0;
    if (it.cat === 'food') return S.inv.food[id] || 0;
    if (it.cat === 'toy') return S.inv.toys[id] ? 1 : 0;
    if (it.cat === 'acc') return S.inv.acc[id] ? 1 : 0;
    if (it.cat === 'room') return S.inv.room[id] ? 1 : 0;
    if (it.cat === 'care') return S.inv.care[id] || 0;
    return S.inv.furniture.filter(f => f.id === id).length;
  }
  // one of each, except things that get used up (food, shampoo, medicine, vitamins)
  function isUnique(id) { const it = D.ITEMS[id], c = it.cat; return c === 'toy' || c === 'acc' || c === 'room' || c === 'furn' || !!it.tool; }

  function buy(id, priceOverride) {
    const it = D.ITEMS[id];
    if (!it || it.reward) return { ok: false, msg: 'Not for sale' };
    if (isUnique(id) && owned(id)) return { ok: false, msg: 'Already owned' };
    const price = priceOverride != null ? priceOverride : it.price;
    if (!canAfford(price)) return { ok: false, msg: `Need ${price - S.coins} more coins` };
    S.coins -= price;
    grant(id);
    emit('coins', { delta: -price, why: 'buy' });
    progress('buy');
    save(true);
    return { ok: true };
  }
  function grant(id) {
    const it = D.ITEMS[id];
    if (it.cat === 'food') S.inv.food[id] = (S.inv.food[id] || 0) + 1;
    else if (it.cat === 'toy') {
      S.inv.toys[id] = true;
      if (it.place) S.inv.furniture.push({ uid: 'f' + (uidSeq++), id, placed: false, x: 480, y: 520, flip: false });
    } else if (it.cat === 'acc') S.inv.acc[id] = true;
    else if (it.cat === 'room') S.inv.room[id] = true;
    else if (it.cat === 'care') S.inv.care[id] = it.tool ? 1 : (S.inv.care[id] || 0) + 1;
    else S.inv.furniture.push({ uid: 'f' + (uidSeq++), id, placed: false, x: 480, y: it.place === 'wall' ? 200 : 520, flip: false });
    emit('inventory');
  }

  function useFood(id) {
    if (!S.inv.food[id]) return false;
    S.inv.food[id]--;
    if (S.inv.food[id] <= 0) delete S.inv.food[id];
    emit('inventory'); save();
    return true;
  }

  function equip(id) {
    const it = D.ITEMS[id];
    if (!it || it.cat !== 'acc' || !S.inv.acc[id]) return false;
    S.cat.equipped[it.slot] = S.cat.equipped[it.slot] === id ? null : id;
    if (S.cat.equipped[it.slot]) progress('dress');
    emit('equip'); emit('inventory'); save(true);
    return true;
  }
  function unequip(slot) { S.cat.equipped[slot] = null; emit('equip'); emit('inventory'); save(true); }

  // ---------- missions ----------
  function seededPick(seedStr, arr, n) {
    let h = 0; for (const ch of seedStr) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, n);
  }
  function ensureMissions() {
    const t = today();
    if (S.missions && S.missions.date === t) return;
    const fixed = Object.keys(D.MISSIONS).filter(k => D.MISSIONS[k].fixed);
    const pool = Object.keys(D.MISSIONS).filter(k => !D.MISSIONS[k].fixed);
    const ids = fixed.concat(seededPick(t, pool, 2));
    S.missions = { date: t, list: ids.map(id => ({ id, n: 0, claimed: false, extra: [] })), bonus: false };
    if (!S.petsToday || S.petsToday.date !== t) S.petsToday = { date: t, n: 0 };
    emit('missions');
  }
  function progress(kind, detail) {
    ensureMissions();
    let changed = false;
    S.missions.list.forEach(m => {
      if (m.id !== kind) return;
      const goal = D.MISSIONS[m.id].goal;
      if (m.n >= goal) return;
      if (kind === 'toys') {
        if (!detail || m.extra.includes(detail)) return;
        m.extra.push(detail); m.n = m.extra.length;
      } else m.n++;
      changed = true;
      if (m.n >= goal) emit('missionDone', m);
    });
    if (changed) { emit('missions'); save(); }
  }
  function claimMission(id) {
    const m = S.missions.list.find(x => x.id === id);
    if (!m || m.claimed || m.n < D.MISSIONS[id].goal) return 0;
    m.claimed = true;
    const r = D.MISSIONS[id].reward; earn(r, 'mission'); emit('missions');
    return r;
  }
  function claimBonus() {
    if (S.missions.bonus || !S.missions.list.every(m => m.claimed)) return 0;
    S.missions.bonus = true; earn(D.MISSION_BONUS, 'bonus'); emit('missions');
    return D.MISSION_BONUS;
  }

  // ---------- daily check-in ----------
  function checkinAvailable() { return S.checkin.last !== today(); }
  function checkinReward(streak) { return 50 + Math.min(streak - 1, 6) * 10; }
  function nextStreak() { return S.checkin.last && dayDiff(S.checkin.last, today()) === 1 ? S.checkin.streak + 1 : 1; }
  function nextCheckinReward() { return checkinReward(nextStreak()); }
  function doCheckin() {
    if (!checkinAvailable()) return 0;
    const t = today();
    const streak = S.checkin.last && dayDiff(S.checkin.last, t) === 1 ? S.checkin.streak + 1 : 1;
    S.checkin = { last: t, streak };
    const r = checkinReward(streak);
    earn(r, 'checkin'); emit('missions');
    return r;
  }

  // ---------- relationship rewards ----------
  function claimLevel(id) {
    const L = D.LEVELS.find(l => l.id === id);
    if (!L || !L.reward || S.levelClaimed[id] || rank(id) > levelRank()) return false;
    S.levelClaimed[id] = true;
    if (L.item) grant(L.item);
    earn(L.reward, 'level');
    return true;
  }

  // ---------- furniture ----------
  function furniture() { return S.inv.furniture; }
  function placeFurniture(uid, placed, x, y) {
    const f = S.inv.furniture.find(o => o.uid === uid); if (!f) return;
    f.placed = placed; if (x != null) { f.x = x; f.y = y; }
    progress('place'); emit('room'); emit('inventory'); save(true);
  }

  function useCare(id) {
    if (!S.inv.care[id]) return false;
    if (!D.ITEMS[id].tool) { S.inv.care[id]--; if (S.inv.care[id] <= 0) delete S.inv.care[id]; }
    emit('inventory'); save(true); return true;
  }

  // ---------- backup ----------
  function exportSave() {
    write();
    const json = JSON.stringify(S);
    return 'NORI1:' + btoa(unescape(encodeURIComponent(json)));
  }
  // accepts the NORI1: code or raw JSON; returns an error string or null
  function importSave(text) {
    let obj = null; text = String(text || '').trim();
    try {
      if (text.startsWith('NORI1:')) obj = JSON.parse(decodeURIComponent(escape(atob(text.slice(6).replace(/\s+/g, '')))));
      else obj = JSON.parse(text);
    } catch (e) { return 'That doesn\'t look like a valid save code.'; }
    if (!obj || obj.version !== 1 || !obj.cat || !obj.cat.stats || !obj.inv || typeof obj.coins !== 'number') return 'That code is not a save from this game.';
    obj.lastTick = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) { return 'Your browser blocked saving. Try another browser.'; }
    return null;
  }

  // ---------- town: daily deals & treasures ----------
  function deals() {
    const t = today();
    let h = 7; for (const ch of t) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => { h = (h * 1103515245 + 12345) >>> 0; return h / 4294967296; };
    const forSale = id => { const it = D.ITEMS[id]; return !it.reward && !it.starter && it.price > 0; };
    const ids = Object.keys(D.ITEMS).filter(forSale);
    const consumable = ids.filter(id => ['food', 'care'].includes(D.ITEMS[id].cat));
    const other = ids.filter(id => !['food', 'care'].includes(D.ITEMS[id].cat));
    const pickFrom = (arr) => arr.splice(Math.floor(rnd() * arr.length), 1)[0];
    const chosen = [pickFrom(consumable.slice()), pickFrom(other), pickFrom(other)];
    const offs = [30, 40, 50];
    return chosen.map((id, i) => ({ id, off: offs[i], price: Math.max(1, Math.round(D.ITEMS[id].price * (100 - offs[i]) / 100)) }));
  }
  function dealFor(id) { return deals().find(d => d.id === id) || null; }
  function findsLeft() { if (S.finds.date !== today()) S.finds = { date: today(), n: 0 }; return Math.max(0, D.FINDS_PER_DAY - S.finds.n); }
  function addTreasure(id) {
    findsLeft(); S.finds.n++;
    const first = !S.album[id];
    S.treasures[id] = (S.treasures[id] || 0) + 1; S.album[id] = true; S.totals.treasures++;
    progress('treasure'); emit('treasure'); save(true);
    return first;
  }
  function sellTreasure(id, all) {
    const n = S.treasures[id] || 0; if (!n) return 0;
    const k = all ? n : 1, coins = D.TREASURES[id].price * k;
    S.treasures[id] = n - k; if (!S.treasures[id]) delete S.treasures[id];
    earn(coins, 'sell'); emit('treasure'); save(true);
    return coins;
  }

  // ---------- room themes & sets ----------
  function applyTheme(id) {
    const it = D.ITEMS[id]; if (!it || it.cat !== 'room' || !S.inv.room[id]) return false;
    S.room[it.kind] = id; emit('theme'); emit('inventory'); save(true); return true;
  }
  function setProgress(set) {
    const ids = Object.keys(D.ITEMS).filter(id => D.ITEMS[id].set === set);
    const placed = new Set(S.inv.furniture.filter(f => f.placed).map(f => f.id));
    return { have: ids.filter(id => placed.has(id)).length, total: ids.length };
  }
  function completeSets() { return Object.keys(D.SETS).filter(k => k !== 'basics').filter(k => { const p = setProgress(k); return p.have === p.total; }); }

  // ---------- minigames ----------
  function gameReward(id, raw) {
    const t = today();
    if (S.games.date !== t) S.games = { date: t, plays: 0, best: S.games.best || {} };
    S.games.plays++;
    const full = S.games.plays <= D.GAME_FULL_PAYS;
    const coins = Math.max(0, Math.round(Math.min(raw, D.MINIGAMES[id].max) * (full ? 1 : 0.5)));
    S.totals.games++;
    if (coins) earn(coins, 'game');
    progress('game'); save(true);
    return { coins, full };
  }
  function gamesLeftFull() { return S.games.date === today() ? Math.max(0, D.GAME_FULL_PAYS - S.games.plays) : D.GAME_FULL_PAYS; }

  // ---------- park friendships ----------
  const hearts = pts => Math.min(5, Math.floor(pts / 20));
  function ownerHearts(o) { return hearts(S.park.owners[o].pts); }
  // returns list of rewards unlocked by this gain
  function addOwnerPts(o, n) {
    const rec = S.park.owners[o], before = hearts(rec.pts);
    rec.pts = Math.min(100, rec.pts + n);
    const after = hearts(rec.pts), got = [];
    const g = D.PARK.owners[o].gift;
    for (let h = before + 1; h <= after; h++) if (g[h] && !rec.gifts[h]) {
      rec.gifts[h] = true;
      if (typeof g[h] === 'number') { earn(g[h], 'friend'); got.push({ coins: g[h] }); }
      else { grant(g[h]); got.push({ item: g[h] }); }
    }
    emit('park'); save(true);
    return { before, after, got };
  }

  window.GameState = {
    load, save, reset, on, emit, today, clamp,
    get s() { return S; },
    stat, addStats, level, levelRank, mood,
    earn, canAfford, owned, buy, grant, isUnique, useFood, equip, unequip,
    ensureMissions, progress, claimMission, claimBonus,
    checkinAvailable, checkinReward, nextStreak, nextCheckinReward, doCheckin, claimLevel,
    furniture, placeFurniture, applyTheme, setProgress, completeSets,
    gameReward, gamesLeftFull, ownerHearts, addOwnerPts, useCare, exportSave, importSave, lockSave,
    deals, dealFor, findsLeft, addTreasure, sellTreasure
  };
})();
