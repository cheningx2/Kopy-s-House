/* People sprites (park owners and Mrs. Plum): gentle 2-frame idle, a wave while talking, dialogue portraits. */
(function () {
  const P = window.GameData.PEOPLE, SCALE = 1.15;
  const live = new Set();
  const pos = (row, col) => `-${col * P.cw}px -${row * P.ch}px`;

  function el(id, x, y, label) {
    const row = P.row[id];
    const W = Math.round(P.cw * SCALE), H = Math.round(P.ch * SCALE);
    const e = document.createElement('div');
    e.className = 'park-ent person';
    e.style.cssText = `left:${x - W / 2}px;top:${y - H}px;width:${W}px;height:${H}px;z-index:${Math.round(y)}`;
    e.innerHTML = `<div class="pspr" style="background-image:url(${P.src});background-position:${pos(row, 0)};transform:scale(${SCALE})"></div>` + (label ? `<div class="nametag">${label}</div>` : '');
    e._row = row; e._f = 0; e._talk = false;
    live.add(e);
    return e;
  }
  function talk(e, on) { if (!e) return; e._talk = on; draw(e); }
  function draw(e) { e.querySelector('.pspr').style.backgroundPosition = pos(e._row, e._talk ? 2 : e._f); }
  function face(id) {
    const row = P.row[id];
    return `<div class="dlg-face portrait-face"><div class="pface" style="background-image:url(${P.src});background-position:-${3 * P.cw + 15}px -${row * P.ch + 16}px"></div></div>`;
  }
  // idle bob: everyone alternates frames, slightly out of step
  setInterval(() => {
    live.forEach(e => {
      if (!e.isConnected) { live.delete(e); return; }
      if (Math.random() < 0.85) { e._f = e._f ? 0 : 1; draw(e); }
    });
  }, 650);

  window.People = { el, talk, face };
})();
