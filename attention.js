/* Attention calls (Tamagotchi style). Every few minutes Kopy calls with a "!".
   Real calls: she needs something. Fix it within 5 minutes or it's a care mistake.
   Fake calls: she just wants attention. Scold her (builds discipline) or praise her (spoils her).
   Discipline (0-4) makes fake calls rarer and makes her ignore you less. */
(function () {
  const D = window.GameData, G = window.GameState, PA = window.PixelArt;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const name = () => G.s.cat.name;
  const REAL_TIMEOUT = 5 * 60, FAKE_TIMEOUT = 2 * 60; // seconds
  let call = null, nextAt = 0, mark = null, beepT = 0;

  // what she might need, most urgent first
  const NEEDS = [
    { id: 'sick', test: s => !!s.cat.sick, done: s => !s.cat.sick, text: 'has a cold and feels awful', fix: 'Give her Cold Medicine or visit the vet (Care menu).', btn: ['care', 'Open Care'] },
    { id: 'potty', test: s => s.messes.length > 0 || s.litter.dirt >= 3, done: s => s.messes.length === 0 && s.litter.dirt < 3, text: 'wants her litter box cleaned', fix: 'Clean up any mess and scoop the litter box.', btn: ['care', 'Open Care'] },
    { id: 'hungry', test: s => s.cat.stats.hunger < 35, done: s => s.cat.stats.hunger >= 40, text: 'is hungry', fix: 'Give her a meal.', btn: ['feed', 'Feed her'] },
    { id: 'sleepy', test: s => s.cat.stats.energy < 25 && !s.cat.sleeping, done: s => s.cat.sleeping || s.cat.stats.energy >= 40, text: 'is sleepy', fix: 'Put her down for a nap (Care → Nap).', btn: ['care', 'Open Care'] },
    { id: 'dirty', test: s => s.cat.stats.clean < 30, done: s => s.cat.stats.clean >= 45, text: 'feels dusty and itchy', fix: 'Brush her or give her a bath.', btn: ['care', 'Open Care'] },
    { id: 'bored', test: s => s.cat.stats.happiness < 35, done: s => s.cat.stats.happiness >= 45, text: 'is bored and lonely', fix: 'Play with her or pet her.', btn: ['play', 'Play'] }
  ];

  function busy() { return (window.Care && Care.bathing) || (window.Games && Games.active) || Room.scene === 'town' || G.s.cat.sleeping; }

  function rollover() {
    const a = G.s.att, t = G.today();
    if (a.day === t) return;
    if (a.day) {
      // reward yesterday's perfect care
      if (a.mistakes === 0 && a.answered > 0) {
        a.streak++;
        const coins = 20 + Math.min(a.streak, 7) * 5;
        G.earn(coins, 'perfect');
        setTimeout(() => UI.toast(`Perfect care yesterday! No care mistakes. +${coins} coins (streak ${a.streak})`, 'good'), 2500);
      } else a.streak = 0;
    }
    a.day = t; a.mistakes = 0; a.answered = 0;
    G.save(true);
  }

  function start() {
    const s = G.s, need = NEEDS.find(n => n.test(s));
    const fakeChance = 0.55 - s.att.discipline * 0.11;
    if (need) call = { real: true, need: need.id, t: 0 };
    else if (Math.random() < fakeChance) call = { real: false, t: 0 };
    else { nextAt = rand(3, 6) * 60; return; }
    UI.sfx('beep');
    Cat.speak(call.real ? pick(['mew! mew!', 'hey! HEY!', 'meow?!']) : pick(['mew! mew!', 'meow~ meow~', 'hey! look at me!']), 2200);
    show();
    G.emit('attention', call);
  }
  function end(kind) {
    call = null; hide();
    nextAt = rand(5, 9) * 60;
    G.emit('attention', null);
    G.save(true);
  }

  function tick(minutes) {
    rollover();
    const secs = minutes * 60;
    if (!call) {
      if (busy()) return;
      nextAt -= secs;
      if (nextAt <= 0) start();
      return;
    }
    call.t += secs;
    const s = G.s, a = s.att;
    // beep again every 30s while unanswered
    beepT += secs; if (beepT > 30) { beepT = 0; UI.sfx('beep'); if (!busy()) Cat.speak(call.real ? 'mew!!' : 'mew~', 1200); }
    if (call.real) {
      const need = NEEDS.find(n => n.id === call.need);
      if (need.done(s)) {
        a.answered++; a.totalAnswered++;
        G.addStats({ affection: 1, happiness: 3 });
        Room.fx('heart', Cat.state.x, Cat.state.y - 120, { n: 3, spread: 50 });
        Cat.speak(pick(['thank you!', 'you came!', '*happy purr*']), 1800);
        UI.toast(`You answered ${name()}'s call!`, 'good');
        return end('answered');
      }
      if (call.t >= REAL_TIMEOUT) {
        a.mistakes++; a.totalMistakes++;
        G.addStats({ happiness: -5, affection: -1 });
        UI.toast(`You missed ${name()}'s call. That's a care mistake.`, 'bad');
        UI.sfx('nope');
        return end('missed');
      }
    } else if (call.t >= FAKE_TIMEOUT) return end('expired');
  }

  // ---------- the "!" mark over her head + HUD icon ----------
  function show() {
    document.getElementById('att-icon').classList.add('on');
    if (!mark) {
      mark = document.createElement('button'); mark.className = 'att-mark'; mark.textContent = '!';
      mark.addEventListener('pointerdown', e => { e.stopPropagation(); openCall(); });
      Room.el.querySelector('.furn-layer').appendChild(mark);
      const follow = () => { if (!mark) return; const c = Cat.state; mark.style.left = c.x + 'px'; mark.style.top = (c.y - 160) + 'px'; mark.style.display = c.hidden ? 'none' : ''; requestAnimationFrame(follow); };
      follow();
    }
  }
  function hide() {
    document.getElementById('att-icon').classList.remove('on');
    if (mark) { mark.remove(); mark = null; }
    UI.closeCallCard && UI.closeCallCard();
  }

  // ---------- answering ----------
  function openCall() {
    if (!call) return UI.toast(`${name()} isn't calling right now.`);
    const s = G.s;
    let body, btns;
    if (call.real) {
      const need = NEEDS.find(n => n.id === call.need);
      const left = Math.max(0, Math.ceil((REAL_TIMEOUT - call.t) / 60));
      body = `${Cat.portrait(27, 0.5)}<br><b>${esc(name())} ${need.text}!</b><br>${need.fix}<br><span class="muted">About ${left} min before it counts as a care mistake.</span>`;
      btns = [
        { label: 'Scold', cls: 'ghost', fn: () => scold() },
        { label: need.btn[1], fn: () => { if (need.btn[0] === 'feed') document.getElementById('btn-feed').click(); else if (need.btn[0] === 'play') document.getElementById('btn-play').click(); else document.getElementById('btn-care').click(); } }
      ];
    } else {
      body = `${Cat.portrait(17, 0.5)}<br><b>${esc(name())} is calling you...</b><br>But her food, mood and coat all look fine.<br><span class="muted">Is she just being naughty? Scolding attention-seeking builds discipline. Praising it spoils her.</span>`;
      btns = [{ label: 'Praise', cls: 'ghost', fn: () => praise() }, { label: 'Scold', fn: () => scold() }];
    }
    UI.modal(`${PA.img('st_aff', 3)} ${esc(name())} is calling!`, body, btns);
  }
  function scold() {
    if (!call) return;
    const a = G.s.att;
    if (call.real) {
      a.mistakes++; a.totalMistakes++;
      G.addStats({ happiness: -8, affection: -2 });
      Cat.api.run(async t => { await Cat.api.pose(t, 'sad', 2200, '...but I really needed you'); }, 'scold');
      UI.toast('She really needed something! That\'s a care mistake.', 'bad'); UI.sfx('nope');
      end('scolded-real');
    } else {
      a.discipline = Math.min(4, a.discipline + 1);
      G.addStats({ happiness: -2 });
      Cat.api.run(async t => { await Cat.api.pose(t, 'sad', 1800, '...sorry'); }, 'scold');
      UI.toast(`Good call. Discipline ${'●'.repeat(a.discipline)}${'○'.repeat(4 - a.discipline)}`, 'good');
      end('scolded-fake');
    }
  }
  function praise() {
    if (!call) return;
    const a = G.s.att;
    a.discipline = Math.max(0, a.discipline - 1);
    G.addStats({ happiness: 4 });
    Cat.api.run(async t => { await Cat.api.pose(t, 'happy', 1800, 'hehe, I got attention~'); }, 'praise');
    UI.toast(`${name()} was just showing off. She's a bit spoiled now.`, '');
    end('praised-fake');
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function init() {
    rollover();
    nextAt = rand(2, 4) * 60;
    document.getElementById('att-icon').addEventListener('click', openCall);
  }
  function status() { return call ? { ...call } : null; }
  // tests and the profile use these
  window.Attention = { init, tick, openCall, status, NEEDS, _force(real) { if (real === false) { call = { real: false, t: 0 }; show(); } else start(); } };
})();
