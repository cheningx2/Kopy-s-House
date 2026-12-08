/* Town update art: town map, beach, walk-in pet shop, treasures, crab, shopkeeper. */
(function () {
  const PA = window.PixelArt, { ICONS, draw, fromMap } = PA;

  function sky(hour) {
    const night = hour >= 19 || hour < 6, dusk = hour >= 17 && hour < 19;
    return { night, c: night ? ['#2e2f5e', '#3d3f78', '#4c4f8f'] : dusk ? ['#f5a3b5', '#f8c19b', '#fde0a8'] : ['#8fcaf5', '#a9d8f8', '#c6e6fb'] };
  }
  const tree = (d, x, y, s = 1) => { d.R(x - 1, y, 3, Math.round(7 * s), '#7a5038'); d.E(x, y - 2, Math.round(6 * s), Math.round(5 * s), '#3e8656'); d.E(x - 1, y - 3, Math.round(5 * s), Math.round(4 * s), '#5fae78'); d.E(x - 2, y - 5, Math.round(2 * s), Math.round(2 * s), '#8fd19e'); };

  // ---------- town map (240x150, shown at 4x) ----------
  PA.townMap = function (hour) {
    const { night } = sky(hour);
    return draw(240, 150, d => {
      const g = night ? '#5c8f6a' : '#a5dfa0';
      d.R(0, 0, 240, 150, g);
      for (let i = 0; i < 260; i++) d.P((i * 53) % 240, (i * 31) % 150, night ? '#6c9f78' : '#b9e9b2');
      // sea corner
      d.E(250, 160, 95, 62, night ? '#2b3f73' : '#6fc3ea');
      for (let i = 0; i < 8; i++) d.R(176 + i * 9, 120 + (i % 3) * 8, 5, 1, '#ffffff');
      // beach sand ring
      for (let y = 88; y < 150; y++) { const x0 = Math.round(240 - Math.sqrt(Math.max(0, 105 * 105 - Math.pow((y - 160) * 105 / 72, 2)))); const x1 = Math.round(240 - Math.sqrt(Math.max(0, 95 * 95 - Math.pow((y - 160) * 95 / 62, 2)))); if (x1 > x0) d.R(x0, y, x1 - x0, 1, night ? '#b8a77a' : '#f6dca4'); }
      // roads
      const rd = night ? '#a99b86' : '#efe2c8', edge = night ? '#8a7e6c' : '#d5c19c';
      d.R(0, 70, 240, 11, edge); d.R(0, 71, 240, 9, rd);
      d.R(114, 0, 12, 150, edge); d.R(115, 0, 10, 150, rd);
      for (let x = 4; x < 240; x += 10) if (x < 112 || x > 128) d.R(x, 75, 5, 1, '#ffffff');
      for (let y = 4; y < 150; y += 10) if (y < 68 || y > 83) d.R(120, y, 1, 5, '#ffffff');
      // HOME (left)
      d.R(48, 58, 3, 13, rd);
      d.B(30, 34, 40, 25, '#fff3e6'); for (let i = 0; i < 12; i++) d.R(28 + i, 34 - i, 44 - i * 2, 1, '#e57fa6');
      d.R(28, 33, 44, 2, '#c45f88');
      d.B(45, 45, 10, 14, '#a8734f'); d.P(53, 52, '#ffe08a');
      d.B(34, 40, 8, 7, '#a7cff5'); d.B(58, 40, 8, 7, night ? '#ffe08a' : '#a7cff5');
      d.R(60, 22, 4, 8, '#a8734f');
      // little neighbour houses
      [[8, 8, '#cfe3f7', '#7fa6cc'], [70, 6, '#fff4cc', '#f0b03f']].forEach(([x, y, w, r]) => { d.B(x, y + 8, 26, 16, w); for (let i = 0; i < 8; i++) d.R(x - 1 + i, y + 8 - i, 28 - i * 2, 1, r); d.R(x + 10, y + 16, 6, 8, '#a8734f'); });
      // PET SHOP (top right)
      d.R(162, 60, 3, 11, rd);
      d.B(140, 20, 50, 40, '#e6dcfb');
      for (let x = 140; x < 190; x += 6) { d.R(x, 18, 3, 7, '#f7a1c0'); d.R(x + 3, 18, 3, 7, '#fffaf5'); }
      d.R(139, 25, 52, 1, '#4a3b5c');
      d.B(144, 30, 18, 16, '#c6e6fb'); d.R(150, 35, 6, 6, '#f7a1c0'); d.R(149, 34, 2, 2, '#f7a1c0'); d.R(155, 34, 2, 2, '#f7a1c0');
      d.B(166, 36, 12, 24, '#a8734f'); d.P(175, 48, '#ffe08a');
      d.B(180, 30, 8, 10, '#c6e6fb');
      d.B(150, 8, 30, 9, '#fffaf5'); d.R(154, 11, 22, 3, '#a68be0');
      // PARK (bottom left)
      d.B(10, 92, 86, 52, night ? '#4c7a5a' : '#8fd19e');
      d.E(52, 118, 9, 5, '#cfcadb'); d.E(52, 117, 7, 3, night ? '#33508a' : '#9dd4f2'); d.R(51, 110, 2, 6, '#cfcadb');
      tree(d, 22, 104, 1.2); tree(d, 84, 102, 1.3); tree(d, 26, 132, 1); tree(d, 80, 134, 1.1);
      d.R(36, 132, 14, 3, '#c08a5b'); d.R(60, 100, 14, 3, '#c08a5b');
      for (let i = 0; i < 20; i++) d.P(14 + (i * 17) % 80, 95 + (i * 11) % 46, ['#f7a8c4', '#ffe08a', '#ffffff', '#d6c8f5'][i % 4]);
      d.R(96, 114, 19, 4, rd);
      // BEACH props
      d.R(196, 104, 2, 18, '#7a5038'); d.E(197, 103, 9, 4, '#5fae78'); d.E(195, 101, 5, 2, '#8fd19e');
      d.E(168, 132, 8, 3, '#f07282'); d.R(168, 132, 1, 8, '#4a3b5c'); d.R(160, 140, 12, 4, '#a7cff5');
      d.R(125, 112, 28, 4, rd);
      // trees scattered
      [[100, 30], [104, 52], [8, 50], [136, 94], [226, 30], [214, 54], [96, 92]].forEach(([x, y]) => tree(d, x, y, 0.9));
    });
  };
  // map node positions in room px (x, y) and road waypoints via the crossroads
  // positions match the painted town map (assets/scenes/town.jpg); roads cross at (480, 300)
  PA.TOWN_NODES = {
    home: { x: 215, y: 150, label: 'Home', via: [[215, 300], [480, 300]] },
    shop: { x: 695, y: 155, label: 'Pet Shop', via: [[695, 300], [480, 300]] },
    park: { x: 250, y: 410, label: 'Park', via: [[250, 300], [480, 300]] },
    beach: { x: 800, y: 470, label: 'Beach', via: [[800, 330], [480, 300]] }
  };

  // ---------- beach (240x150) ----------
  PA.beachBackground = function (hour) {
    const { night, c } = sky(hour);
    return draw(240, 150, d => {
      d.R(0, 0, 240, 22, c[0]); d.R(0, 22, 240, 20, c[1]); d.R(0, 42, 240, 20, c[2]);
      if (night) { d.E(200, 18, 6, 6, '#fff6c8'); for (let i = 0; i < 30; i++) d.P((i * 53) % 240, (i * 29) % 55, '#fff6c8'); }
      else { d.E(200, 18, 8, 8, '#fff1a0'); [[50, 16], [130, 24]].forEach(([x, y]) => { d.E(x, y, 10, 3, '#fff'); d.E(x + 6, y - 2, 6, 3, '#fff'); }); }
      // sea
      const s1 = night ? '#2b3f73' : '#4fa9dc', s2 = night ? '#33508a' : '#6fc3ea', s3 = night ? '#3d5f9a' : '#9dd4f2';
      d.R(0, 60, 240, 12, s1); d.R(0, 72, 240, 12, s2); d.R(0, 84, 240, 12, s3);
      for (let i = 0; i < 26; i++) d.R((i * 37) % 236, 63 + (i * 7) % 30, 5, 1, '#ffffff');
      d.E(60, 58, 14, 3, night ? '#33508a' : '#7a9fbf'); // far island
      d.R(56, 52, 1, 6, '#7a5038'); d.E(56, 52, 4, 2, '#5fae78');
      // sand
      const sa = night ? '#b8a77a' : '#f6dca4', sb = night ? '#a8976c' : '#eccb8a';
      d.R(0, 96, 240, 54, sa);
      for (let i = 0; i < 140; i++) d.P((i * 41) % 240, 98 + (i * 13) % 52, sb);
      d.R(0, 96, 240, 2, night ? '#c9bb92' : '#fff6e0');
      // palm tree (left)
      for (let y = 70; y < 128; y++) d.R(18 + Math.round(Math.sin((y - 70) / 18) * 4), y, 4, 1, (y % 4) ? '#a8734f' : '#7a5038');
      [[-16, 4], [16, 3], [-10, 9], [12, 9], [0, -2]].forEach(([dx, dy]) => { d.E(20 + dx, 68 + dy, 11, 3, '#3e8656'); d.E(20 + dx, 67 + dy, 9, 2, '#5fae78'); });
      d.E(17, 72, 2, 2, '#7a5038'); d.E(22, 73, 2, 2, '#7a5038');
      // umbrella + towel (right)
      d.R(206, 102, 1, 26, '#4a3b5c');
      d.E(206, 102, 16, 6, '#f07282'); d.R(190, 102, 33, 2, '#f07282'); for (let x = 193; x < 222; x += 8) d.R(x, 97, 4, 5, '#fffaf5');
      d.R(184, 128, 30, 10, '#a7cff5'); for (let x = 186; x < 214; x += 6) d.R(x, 128, 3, 10, '#fffaf5');
      // sandcastle + rocks
      d.R(150, 132, 16, 8, sb); d.R(152, 126, 4, 6, sb); d.R(160, 126, 4, 6, sb); d.R(156, 124, 2, 8, sb); d.R(157, 120, 1, 4, '#4a3b5c'); d.R(158, 120, 3, 2, '#f07282');
      d.E(100, 142, 6, 3, '#9a93ad'); d.E(106, 144, 4, 2, '#b9b4c7');
    });
  };

  // ---------- pet shop interior (240x150) ----------
  PA.shopBackground = function () {
    return draw(240, 150, d => {
      d.R(0, 0, 240, 82, '#e8f6ee');
      for (let x = 0; x < 240; x += 12) d.R(x, 0, 6, 82, '#dcf1e4');
      d.R(0, 74, 240, 8, '#c9b8ef'); d.R(0, 74, 240, 1, '#fffaf5'); d.R(0, 81, 240, 1, '#a68be0');
      // floor: warm checker
      for (let y = 82; y < 150; y += 8) for (let x = 0; x < 240; x += 8) d.R(x, y, 8, 8, ((x + y) / 8) % 2 ? '#f6dcc0' : '#efcca8');
      // 3 shelf units, 2 shelves each
      [12, 64, 116].forEach(x => {
        d.B(x, 6, 46, 66, '#c08a5b'); d.R(x + 2, 8, 42, 62, '#e8c49a');
        d.R(x + 2, 36, 42, 3, '#a8734f'); d.R(x + 2, 67, 42, 3, '#a8734f');
      });
      // window + door
      d.B(170, 8, 26, 30, '#fffaf5'); d.R(172, 10, 22, 26, '#a9d8f8'); d.R(182, 10, 2, 26, '#fffaf5'); d.R(172, 22, 22, 2, '#fffaf5');
      d.R(170, 6, 26, 3, '#f7a1c0');
      // rug
      d.E(110, 124, 50, 12, '#f7a1c0'); d.E(110, 124, 44, 9, '#fbd3e1');
      // plant in corner
      d.B(222, 56, 12, 18, '#f7b27a'); d.E(228, 50, 8, 8, '#5fae78'); d.E(225, 46, 5, 5, '#8fd19e');
    });
  };
  ICONS.counter = () => draw(64, 24, d => {
    d.B(0, 4, 64, 20, '#c08a5b'); d.R(1, 5, 62, 2, '#e2b48a');
    for (let x = 6; x < 60; x += 12) d.R(x, 9, 8, 12, '#a8734f');
    d.B(0, 0, 64, 6, '#fffaf5');
    d.B(44, -1 + 1, 12, 5, '#a68be0'); d.R(46, 1, 8, 1, '#4a3b5c');
  });

  // ---------- treasures ----------
  ICONS.t_leaf = () => fromMap(['....kk....', '...kok....', '.kkoOokk..', 'koOooOOok.', '.kooOooOk.', 'kOoOOoOook', '.kkooOokk.', '...kOok...', '....kk....', '....Nk....'], { o: '#f29a5a', O: '#e06a3a' });
  ICONS.t_acorn = () => fromMap(['...kk...', '.kkNNkk.', 'kNMNMNMk', 'kkkkkkkk', '.knnnnk.', '.knnnnk.', '..knnk..', '...kk...']);
  ICONS.t_feather = () => fromMap(['.......kk', '......kbk', '.....kbBk', '....kbBk.', '...kbBk..', '..kbBk...', '.kbBk....', 'kkkk.....', 'k........']);
  ICONS.t_clover = ICONS.sym_clover;
  ICONS.t_pebble = () => fromMap(['..kkkk..', '.ksswsk.', 'ksssssSk', 'ksSsssSk', '.kSSSSk.', '..kkkk..']);
  ICONS.t_shell = () => fromMap(['...kkkk...', '..kpwppk..', '.kpPpPpPk.', 'kpPpPpPpPk', 'kpPpPpPpPk', '.kpPpPpPk.', '..kkPPkk..', '...kkkk...']);
  ICONS.t_starfish = () => fromMap(['....k....', '...kok...', '...kok...', 'kkkkokkkk', 'kooooOook', '.kooOook.', '.koOkOok.', 'kook.kook', 'kkk...kkk'], { o: '#f7a35c', O: '#e2774a' });
  ICONS.t_seaglass = () => fromMap(['..kkkk..', '.kttTTk.', 'ktwtTTTk', 'kttTTTTk', '.kTTTTk.', '..kkkk..']);
  ICONS.t_pearl = () => fromMap(['..kkk..', '.kwwWk.', 'kwwwwWk', 'kwwwWWk', '.kWWWk.', '..kkk..'], { W: '#f3dce8' });
  ICONS.t_pouch = () => fromMap(['..kk.kk..', '...kkk...', '..kNNNk..', '.kNnnnNk.', 'kNnyynNk.', 'kNnynnNk.', '.kNNNNk..', '..kkkk...']);
  ICONS.crab = () => fromMap(['.kk.....kk.', 'krrk...krrk', 'kkrk...krkk', '..kkkkkkk..', '.krkwrkwrk.', 'krrrrrrrrrk', 'krRrrrrrRrk', '.kkkkkkkkk.', 'kk.k...k.kk'], { r: '#f07282', R: '#c44a5f' });
  ICONS.sparkle = () => fromMap(['...y...', '...y...', '..yYy..', 'yyYwYyy', '..yYy..', '...y...', '...y...']);
  ICONS.pin_home = ICONS.paw;

  PA.SHOPKEEPER = { hair: '#9b6fc7', skin: '#f4cfb4', top: '#f7a1c0', bottom: '#6b5a8a', acc: 'bun' };
})();
