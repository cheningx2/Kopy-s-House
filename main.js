/* Game controller: stat simulation, player actions, offline progress, boot. */
(function () {
  const D = window.GameData, G = window.GameState;

  // per-minute rates while the game is open
  const RATE = { hunger: -2.5, happiness: -1.0, energyAwake: -0.7, sleepBed: 22, sleepFloor: 15 };

  function simulate(minutes) {
    const st = G.s.cat.stats, d = {};
    const sleeping = G.s.cat.sleeping;
    d.hunger = RATE.hunger * minutes;
    d.happiness = RATE.happiness * minutes;
    if (st.hunger < 25) d.happiness -= 2.5 * minutes;
    if (st.energy < 15) d.happiness -= 1 * minutes;
    if (sleeping) {
      const inBed = Room.placed().some(f => f.id === 'bed');
      d.energy = (inBed ? RATE.sleepBed : RATE.sleepFloor) * minutes;
      d.happiness = d.happiness * 0.3; // naps are cozy
    } else d.energy = RATE.energyAwake * minutes;
    d.health = 0;
    if (st.hunger < 15) d.health -= 2 * minutes;
    else if (st.hunger > 40 && st.happiness > 30) d.health += 0.5 * minutes;
    if (st.happiness < 25 || st.hunger < 20) d.affection = -0.3 * minutes;
    // each completed furniture set slows happiness loss
    const sets = G.completeSets().length;
    if (sets && d.happiness < 0) d.happiness *= Math.max(0.25, 1 - sets * 0.25);
    // the park: fresh air, but walking is tiring
    const outdoors = Room.scene === 'park' || Room.scene === 'beach';
    if (outdoors && !sleeping) { d.happiness += 1.5 * minutes; d.energy -= 1.2 * minutes; }
    // care: coat gets dusty, messes and dirt make her unhappy, colds drain her
    d.clean = -0.8 * minutes - (Room.scene === 'park' ? 1.5 * minutes : Room.scene === 'beach' ? 2.2 * minutes : 0);
    const messes = G.s.messes.length;
    if (messes) { d.happiness -= 0.4 * messes * minutes; d.clean -= 0.2 * messes * minutes; }
    if (st.clean < 30) d.happiness -= 1 * minutes;
    if (st.clean < 15) d.health -= 0.5 * minutes;
    if (G.s.cat.sick) { d.energy -= 1 * minutes; d.health -= 0.6 * minutes; d.happiness -= 0.5 * minutes; if (d.health > 0) d.health = Math.min(d.health, 0); }
    G.addStats(d);
    Care.tick(minutes);
    Attention.tick(minutes);
  }

  // gentle catch-up for time away (cozy rules: no disasters while you're gone)
  function offline() {
    const s = G.s, mins = Math.min(720, (Date.now() - (s.lastTick || Date.now())) / 60000);
    if (mins < 0.5) return;
    const st = s.cat.stats;
    st.hunger = Math.max(Math.min(st.hunger, 15), st.hunger - mins * 0.6);
    st.happiness = Math.max(Math.min(st.happiness, 25), st.happiness - mins * 0.3);
    st.energy = Math.min(100, st.energy + mins * 5);
    st.clean = Math.max(Math.min(st.clean, 30), st.clean - mins * 0.3);
    s.litter.dirt = Math.min(3, s.litter.dirt + Math.floor(mins / 90));
    if (st.energy >= 100) s.cat.sleeping = false;
    if (mins > 5) setTimeout(() => { UI.toast(`Welcome back! ${s.cat.name} missed you.`); Cat.speak('you\'re back!'); }, 900);
  }

  const Game = {
    feed(id) {
      if (window.Care && Care.bathing) { UI.toast('Finish the bath first!', 'bad'); return false; }
      const it = D.ITEMS[id];
      if (!G.s.inv.food[id]) { UI.toast('You have none left. Buy more in the shop!', 'bad'); return false; }
      if (G.stat('hunger') >= 96 && !it.treat) { Cat.refuse('full'); UI.toast(`${G.s.cat.name} is full`, ''); return false; }
      G.useFood(id);
      G.addStats({ hunger: it.hunger || 0, happiness: it.happy || 0, health: it.health || 0, affection: (it.aff || 0) + 0.5, clean: -1 });
      G.s.totals.fed++;
      G.progress('feed'); if (it.treat) G.progress('treat');
      Cat.eat(id);
      UI.sfx('pop');
      return true;
    },
    play(id) {
      if (window.Care && Care.bathing) { UI.toast('Finish the bath first!', 'bad'); return false; }
      const it = D.ITEMS[id];
      if (!G.s.inv.toys[id]) { UI.toast('You don\'t own that toy yet', 'bad'); return false; }
      if (it.place && !Room.placed().some(f => f.id === id)) { UI.toast(`Place the ${it.name} in your room first (Inventory → Toys)`, 'bad'); return false; }
      if (Cat.isSleeping()) { Cat.speak('zzz...'); UI.toast(`${G.s.cat.name} is sleeping. Wake her first.`); return false; }
      if (G.s.cat.sick) { Cat.speak('I don\'t feel well...'); UI.toast(`${G.s.cat.name} has a cold. Give her medicine first.`, 'bad'); return false; }
      if (G.stat('energy') < 15) { Cat.refuse('sleepy'); UI.toast('Too tired to play. Let her nap!', 'bad'); return false; }
      const ignore = Math.max(0, [0.2, 0.1, 0.04, 0][G.levelRank()] + (G.mood() === 'grumpy' ? 0.1 : 0) - G.s.att.discipline * 0.03);
      if (Math.random() < ignore) { Cat.refuse('ignore'); UI.toast(`${G.s.cat.name} isn't in the mood. Try again!`); return false; }
      G.addStats({ happiness: it.happy, energy: -it.energy, affection: 2, clean: -3 });
      G.s.totals.played++;
      G.progress('play'); G.progress('toys', id);
      Cat.play(id);
      UI.sfx('meow');
      return true;
    },
    sleep() {
      if (window.Care && Care.bathing) { UI.toast('Finish the bath first!', 'bad'); return false; }
      if (Cat.isSleeping()) { Cat.wake(); return; }
      if (G.stat('energy') > 85) { Cat.speak('not sleepy!'); UI.toast('Not tired yet. Energy must be 85 or lower.'); return; }
      G.s.totals.naps++; G.progress('nap');
      Cat.sleep(true);
    },
    petted() {
      const s = G.s;
      if (s.petsToday.date !== G.today()) s.petsToday = { date: G.today(), n: 0 };
      s.petsToday.n++;
      const aff = s.petsToday.n <= 25 ? 1.2 : 0.25;
      G.addStats({ affection: aff, happiness: 1.5 });
      s.totals.pets++;
      G.progress('pet');
      UI.sfx('pop');
    }
  };
  window.Game = Game;

  function boot() {
    G.load();
    Room.init();
    offline();
    Cat.init();
    UI.init();
    Music.init();
    Care.init();
    Town.init();
    Attention.init();
    Room.setSleeping(!!G.s.cat.sleeping);
    G.save(true);

    let last = Date.now();
    setInterval(() => {
      const now = Date.now(), mins = (now - last) / 60000; last = now;
      G.ensureMissions();
      simulate(Math.min(mins, 1));
    }, 1000);
    setInterval(() => G.save(true), 5000);
    window.addEventListener('beforeunload', () => G.save(true));
    document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(true); });

    if (G.checkinAvailable()) setTimeout(() => {
      UI.modal('Daily check-in', `${PixelArt.img('gift', 5)}<br>Welcome! Check in every day for coins.<br>Today's reward: <b>${G.nextCheckinReward()}</b> coins`, [
        { label: 'Later', cls: 'ghost' },
        { label: 'Check in', fn: () => { const n = G.doCheckin(); if (n) { UI.sfx('coin'); UI.toast(`+${n} coins!`, 'good'); } } }
      ]);
    }, 700);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
