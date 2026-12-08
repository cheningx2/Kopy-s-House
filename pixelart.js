/* Pixel-art icon library.
   Small icons are ASCII maps; larger furniture is drawn with a tiny rect DSL.
   Everything renders to a low-res canvas and is shown with image-rendering: pixelated. */
(function () {
  const PAL = {
    k: '#4a3b5c', K: '#2b2236', w: '#fffaf5', W: '#e9dfe6',
    p: '#f9b8cf', P: '#e57fa6', r: '#f07282', R: '#c44a5f',
    b: '#a7cff5', B: '#6597d8', y: '#ffe08a', Y: '#f0b03f',
    g: '#a8e0b0', G: '#5fae78', H: '#3e8656', o: '#f7b27a', O: '#d98545',
    n: '#e2b48a', N: '#a8734f', M: '#7a5038', c: '#fbecd6', C: '#ecd3b0',
    l: '#d9ccf7', L: '#a68be0', s: '#d3cede', S: '#938ca8', t: '#a8e6df', T: '#5dbfb3',
    f: '#c4dcf2', F: '#83a9cf', m: '#b8406f', x: '#ff4d5e'
  };

  function fromMap(rows, swap) {
    const h = rows.length, w = Math.max(...rows.map(r => r.length));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        let ch = row[x]; if (ch === '.' || ch === ' ') continue;
        if (swap && swap[ch]) ch = swap[ch];
        const col = PAL[ch] || ch; ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1);
      }
    });
    return cv;
  }

  // Rect DSL for furniture
  function draw(w, h, fn) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    const api = {
      R(x, y, ww, hh, c) { if (c === 'clear') return ctx.clearRect(x, y, ww, hh); ctx.fillStyle = PAL[c] || c; ctx.fillRect(x, y, ww, hh); },
      // outlined, rounded-corner box
      B(x, y, ww, hh, fill, out = 'k') {
        api.R(x + 1, y, ww - 2, hh, out); api.R(x, y + 1, ww, hh - 2, out);
        api.R(x + 1, y + 1, ww - 2, hh - 2, fill);
      },
      E(cx, cy, rx, ry, c) { // filled ellipse
        ctx.fillStyle = PAL[c] || c;
        for (let y = -ry; y <= ry; y++) {
          const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
          if (c === 'clear') ctx.clearRect(cx - span, cy + y, span * 2, 1); else ctx.fillRect(cx - span, cy + y, span * 2, 1);
        }
      },
      P(x, y, c) { api.R(x, y, 1, 1, c); }
    };
    fn(api);
    return cv;
  }

  const ICONS = {};
  const cache = {};

  // ---------- Food ----------
  const BAG = [
    '................',
    '.....kkkkkk.....',
    '....kWWWWWWk....',
    '....kkkkkkkk....',
    '...kbbbbbbbbk...',
    '...kbbbbbbbbk...',
    '...kbwwwwwwbk...',
    '...kbwkwwkwbk...',
    '...kbwwPPwwbk...',
    '...kbwwwwwwbk...',
    '...kbbbbbbbbk...',
    '...kbbyyyybbk...',
    '...kbBBBBBBbk...',
    '...kBBBBBBBBk...',
    '....kkkkkkkk....'];
  ICONS.food_basic = () => fromMap(BAG);
  ICONS.food_premium = () => fromMap(BAG, { b: 'l', B: 'L', y: 'Y', W: 'y' });
  ICONS.fish = () => fromMap([
    '................',
    '...........kk...',
    '.kk.......kFFk..',
    'kFFk...kkkfffFk.',
    'kFFFkkkffffffwkk',
    '.kFFfffffffffKkk',
    '.kFFfffffffffffk',
    'kFFFkkfffffffFk.',
    'kFFk..kkkfffFk..',
    '.kk......kkkk...']);
  ICONS.chicken = () => fromMap([
    '.......kkkkk....',
    '.....kkoooooOk..',
    '....kooyooooOOk.',
    '...koooyoooOOOk.',
    '...kooooooOOOOk.',
    '...kOooooOOOOk..',
    '....kOOOOOOOk...',
    '.....kkkkkkk....',
    '....kwwk........',
    '...kwwk.........',
    '.kkwwk..........',
    'kwwwwk..........',
    '.kwwk...........',
    '..kk............']);
  ICONS.snack = () => fromMap([
    '..kkk....kkk...',
    '.knnnk..knnnk..',
    'knnPnnkknnnnnk.',
    'knPPPnnnnnPnnk.',
    'knnPnnnnnPPPnk.',
    'knnnnnnyynnPnk.',
    '.knnnnyyyynnk..',
    '..knnnnyynnk...',
    '...knnnnnnk....',
    '....knnnnk.....',
    '.....knnk......',
    '......kk.......']);

  // ---------- Toys ----------
  ICONS.yarn = () => fromMap([
    '....kkkkk.....',
    '..kkmPmmPkk...',
    '.kmPmmPmmmPk..',
    '.kPmmPmmPmmk..',
    'kmmPmmmPmmPmk.',
    'kmPmmPmmmPmmk.',
    'kmmmPmmPmmmPk.',
    'kmPmmmPmmPmmk.',
    '.kmmPmmmPmmk..',
    '.kPmmPmmPmPk..',
    '..kkmmPmmkk.k.',
    '....kkkkk..kmk',
    '............kk']);
  ICONS.feather = () => fromMap([
    '..........kkk..',
    '.........kpppk.',
    '........kpPPpk.',
    '.......kpPpPpk.',
    '......kpPpPpk..',
    '.....kpPPppk...',
    '....kykpPpk....',
    '...kyk.kkk.....',
    '...kNk.........',
    '..kNk..........',
    '..kNk..........',
    '.kNk...........',
    '.kNk...........',
    'kNk............',
    'kk.............']);
  ICONS.mouse = () => fromMap([
    '.....kk..........',
    '....kppk.........',
    '...kkSSkkk.......',
    '..kSSSSSSSkk.....',
    '.kSkSSSSSSSSk....',
    'kpSSSSSSSSSSSk...',
    '.kkSSSSSSSSSSkk..',
    '...kkkkkkkkkk.kk.',
    '...............kk']);
  ICONS.laser = () => fromMap([
    '..................',
    '.kkkkkkkkkkkk.....',
    'kSSSSSSSSSSSSkk...',
    'kSSxSSSSSSSSSkxx.x',
    'kSSSSSSSSSSSSkk...',
    '.kkkkkkkkkkkk.....']);
  ICONS.tunnel = () => draw(30, 14, d => {
    d.B(4, 1, 26, 12, 'b');
    for (let x = 8; x < 29; x += 4) d.R(x, 2, 1, 10, 'B');
    d.E(5, 7, 4, 6, 'k'); d.E(5, 7, 3, 5, 'K');
  });
  ICONS.scratch = () => draw(16, 34, d => {
    d.B(0, 29, 16, 5, 'n', 'k');
    d.R(5, 6, 6, 24, 'k'); d.R(6, 6, 4, 24, 'c');
    for (let y = 7; y < 29; y += 3) d.R(6, y, 4, 1, 'C');
    d.B(2, 2, 12, 5, 'p');
    d.R(10, 7, 1, 6, 'k'); d.R(9, 12, 3, 3, 'r'); d.R(9, 12, 3, 1, 'k');
  });

  // ---------- Accessories ----------
  ICONS.ribbon = () => fromMap([
    '.kk.......kk.',
    'krrk.....krrk',
    'krrrkkkkkrrrk',
    'krrRkrrrkRrrk',
    'krrrkkkkkrrrk',
    'krrk.kRk.krrk',
    '.kk.kRk.kRk..',
    '....kk...kk..'], { r: '#e8364f', R: '#a3213a' });
  ICONS.bow = () => fromMap([
    '.kk.......kk.',
    'kbbk.....kbbk',
    'kbwbkkkkkbbbk',
    'kbbBkbbbkBbbk',
    'kbbbkkkkkbbbk',
    'kbbk.....kbbk',
    '.kk.......kk.']);
  ICONS.hat = () => fromMap([
    '.....kyk.....',
    '....kyyyk....',
    '.....kkk.....',
    '....kpppk....',
    '...kpwpppk...',
    '...kppppwk...',
    '..kpwpppppk..',
    '..kppppwppk..',
    '.kpppwpppwpk.',
    'kkkkkkkkkkkkk',
    'kyYyYyYyYyYyk',
    'kkkkkkkkkkkkk']);
  ICONS.crown = () => fromMap([
    '..kk....kk....kk.....kk',
    '.kppk..kyyk..kwwk...kbbk',
    'kpPPpkkyYYykkwywwkkkbBbk',
    'GkppkGGkyykGGkwwkGGGkbbkG',
    'HGkkGHGGkkGGHGkkGHGGGkkGH']);
  ICONS.royal = () => fromMap([
    'k...k...k...k',
    'kyk.kyk.kyk.k',
    'kyykyyykyyyk.',
    'kyyyyryyybyyk',
    'kYyyyyyyyyyYk',
    'kkkkkkkkkkkkk']);
  const COLLAR = (c, C) => fromMap([
    '.kkkkkkkkkkkkkkkkk.',
    'k' + c.repeat(17) + 'k',
    'k' + C.repeat(17) + 'k',
    '.kkkkkkkkkkkkkkkkk.']);
  ICONS.collar_pink = () => COLLAR('p', 'P');
  ICONS.collar_mint = () => COLLAR('g', 'G');
  ICONS.collar_lav = () => COLLAR('l', 'L');
  ICONS.bell_collar = () => fromMap([
    '.kkkkkkkkkkkkkkkkk.',
    'krrrrrrrrrrrrrrrrrk',
    'kRRRRRRkkkkkRRRRRRk',
    '.kkkkkkkyyykkkkkkk.',
    '.......kyyyYk......',
    '.......kyYyYk......',
    '.......kkYYkk......',
    '.........kk........']);
  ICONS.heart_collar = () => fromMap([
    '.kkkkkkkkkkkkkkkkk.',
    'kllllllllllllllllk',
    'kLLLLLLkk.kkLLLLLLk',
    '.kkkkkkrrkrrkkkkkk.',
    '.......krrrrrk.....',
    '........krrrk......',
    '.........krk.......',
    '..........k........']);

  // ---------- Furniture ----------
  ICONS.bed = () => draw(30, 13, d => {
    d.B(0, 3, 30, 10, 'P');
    d.R(1, 4, 28, 3, 'p');
    d.B(4, 2, 22, 7, 'c');
    d.R(5, 3, 20, 1, 'w');
    for (let x = 3; x < 28; x += 4) d.P(x, 10, 'p');
  });
  ICONS.sofa = () => draw(44, 24, d => {
    d.B(4, 0, 36, 14, 'l');
    d.R(6, 2, 15, 9, 'w'); d.R(23, 2, 15, 9, 'w');
    d.B(5, 1, 17, 11, 'l'); d.B(22, 1, 17, 11, 'l');
    d.R(7, 3, 4, 1, 'w'); d.R(24, 3, 4, 1, 'w');
    d.B(4, 11, 36, 8, 'L');
    d.R(5, 12, 34, 2, 'l');
    d.B(0, 7, 8, 13, 'l'); d.B(36, 7, 8, 13, 'l');
    d.R(1, 8, 6, 1, 'w'); d.R(37, 8, 6, 1, 'w');
    d.R(3, 20, 3, 4, 'M'); d.R(38, 20, 3, 4, 'M');
  });
  ICONS.cattree = () => draw(28, 56, d => {
    d.B(0, 50, 28, 6, 'n');
    d.R(16, 6, 5, 45, 'k'); d.R(17, 6, 3, 45, 'c');
    for (let y = 8; y < 50; y += 3) d.R(17, y, 3, 1, 'C');
    d.B(1, 33, 16, 18, 'n'); d.E(9, 43, 4, 5, 'k'); d.E(9, 43, 3, 4, 'M');
    d.B(0, 31, 18, 4, 'p');
    d.B(10, 22, 18, 4, 'n'); d.R(11, 22, 16, 1, 'p');
    d.B(4, 4, 22, 5, 'n'); d.B(5, 2, 20, 4, 'p'); d.R(6, 3, 18, 1, 'w');
    d.R(7, 9, 1, 7, 'k'); d.R(6, 16, 3, 3, 'y');
  });
  ICONS.perch = () => draw(28, 12, d => {
    d.B(0, 4, 28, 5, 'n'); d.R(1, 5, 26, 1, 'c');
    d.B(2, 1, 24, 5, 'p'); d.R(3, 2, 22, 1, 'w');
    d.R(4, 9, 2, 3, 'M'); d.R(22, 9, 2, 3, 'M');
  });
  ICONS.bowl = () => draw(16, 8, d => {
    d.E(8, 2, 6, 2, 'N'); d.E(8, 2, 5, 1, 'M');
    d.B(0, 2, 16, 6, 'p'); d.R(1, 2, 14, 1, 'N'); d.R(2, 2, 12, 1, 'n');
    d.R(6, 5, 4, 1, 'w');
  });
  ICONS.plant = () => draw(18, 26, d => {
    d.E(9, 8, 6, 6, 'k'); d.E(9, 8, 5, 5, 'G'); d.E(5, 12, 4, 4, 'k'); d.E(5, 12, 3, 3, 'g');
    d.E(13, 12, 4, 4, 'k'); d.E(13, 12, 3, 3, 'G'); d.E(9, 5, 3, 3, 'g');
    d.R(8, 14, 2, 4, 'H');
    d.B(3, 16, 12, 10, 'o'); d.R(3, 16, 12, 3, 'k'); d.R(4, 17, 10, 1, 'O'); d.R(5, 20, 2, 4, 'y');
  });
  ICONS.monstera = () => draw(24, 38, d => {
    const leaf = (cx, cy, r) => { d.E(cx, cy, r + 1, r, 'k'); d.E(cx, cy, r, r - 1, 'G'); d.R(cx, cy - r + 2, 1, r * 2 - 3, 'H'); };
    leaf(7, 9, 6); leaf(17, 7, 6); leaf(12, 16, 7); leaf(5, 20, 5); leaf(19, 19, 5);
    d.R(11, 20, 2, 6, 'H');
    d.B(4, 25, 16, 13, 'w'); d.R(5, 26, 14, 2, 'W'); d.R(5, 31, 14, 2, 'p');
  });
  const RUG = (a, b, c2) => draw(48, 14, d => {
    d.E(24, 7, 24, 7, 'k'); d.E(24, 7, 23, 6, a); d.E(24, 7, 18, 4, b); d.E(24, 7, 11, 2, c2);
  });
  ICONS.rug_pink = () => RUG('p', 'w', 'P');
  ICONS.rug_blue = () => RUG('b', 'f', 'B');
  ICONS.painting = () => draw(22, 18, d => {
    d.B(0, 0, 22, 18, 'N'); d.R(2, 2, 18, 14, 'b');
    d.R(2, 11, 18, 5, 'g'); d.E(15, 6, 2, 2, 'y');
    // tiny black cat silhouette
    d.R(6, 8, 5, 4, 'K'); d.R(6, 7, 1, 1, 'K'); d.R(10, 7, 1, 1, 'K'); d.R(11, 10, 2, 1, 'K'); d.R(12, 8, 1, 2, 'K');
    d.P(7, 9, 'g'); d.P(9, 9, 'g');
  });
  ICONS.clock = () => draw(16, 16, d => {
    d.E(8, 8, 8, 8, 'k'); d.E(8, 8, 7, 7, 't'); d.E(8, 8, 5, 5, 'w');
    d.R(8, 4, 1, 5, 'k'); d.R(8, 8, 3, 1, 'k');
    d.P(8, 3, 'P'); d.P(13, 8, 'P'); d.P(8, 13, 'P'); d.P(3, 8, 'P');
  });
  ICONS.lights = () => draw(56, 10, d => {
    const cols = ['r', 'y', 'b', 'g', 'p', 'L'];
    for (let x = 0; x < 56; x++) { const y = Math.round(2 + Math.sin(x / 56 * Math.PI * 3) * 1.6 + 1); d.P(x, y, 'k'); }
    for (let i = 0; i < 9; i++) {
      const x = 3 + i * 6, y = Math.round(2 + Math.sin(x / 56 * Math.PI * 3) * 1.6 + 2);
      d.R(x, y, 3, 4, 'k'); d.R(x, y + 1, 3, 2, cols[i % 6]); d.P(x + 1, y + 3, cols[i % 6]);
    }
  });

  // ---------- UI icons ----------
  ICONS.coin = () => fromMap([
    '..kkkkk..',
    '.kyyyyyk.',
    'kyyYYYyyk',
    'kyYyyyYYk',
    'kyYyyyyYk',
    'kyYyyyYYk',
    'kyyYYYyYk',
    '.kyyyyYk.',
    '..kkkkk..']);
  ICONS.st_hunger = () => fromMap([
    '.........',
    '.k.....k.',
    'kFk...kFk',
    'kfFkkkfFk',
    '.kfffffk.',
    'kfffffwFk',
    'kFfffffFk',
    '.kkkkkkk.']);
  ICONS.st_happy = () => fromMap([
    '..kkkkk..',
    '.kyyyyyk.',
    'kyykykyyk',
    'kyyyyyyyk',
    'kykyyykyk',
    'kyykkkyyk',
    '.kyyyyyk.',
    '..kkkkk..']);
  ICONS.st_energy = () => fromMap([
    '....kkk.',
    '...kbbk.',
    '..kbbk..',
    '.kbbbkkk',
    'kkkbbbbk',
    '...kbbk.',
    '..kbbk..',
    '..kbk...',
    '..kk....']);
  ICONS.st_aff = () => fromMap([
    '.kk.kk.',
    'kppkPPk',
    'kpwpPPk',
    'kpppPPk',
    '.kpPPk.',
    '..kPk..',
    '...k...']);
  ICONS.st_health = () => fromMap([
    '..kkkk..',
    '..kggk..',
    'kkkggkkk',
    'kggggggk',
    'kGGggGGk',
    'kkkGGkkk',
    '..kGGk..',
    '..kkkk..']);
  ICONS.heart = ICONS.st_aff;
  ICONS.zz = () => fromMap([
    'kkkkk',
    '...k.',
    '..k..',
    '.k...',
    'kkkkk'], { k: 'B' });
  ICONS.star = () => fromMap([
    '..y..',
    '.yyy.',
    'yyyyy',
    '.yyy.',
    '.y.y.']);
  ICONS.gift = () => fromMap([
    '..k.k.k..',
    '.kpkpkpk.',
    'kkkkrkkkk',
    'kpppppppk',
    'kkkkrkkkk',
    'kbbbrbbbk',
    'kbbbrbbbk',
    'kbbbrbbbk',
    'kkkkkkkkk']);
  ICONS.moon = () => fromMap([
    '...kkkk..',
    '..kyyyk..',
    '.kyyyk...',
    'kyyyk..y.',
    'kyyyk....',
    'kyyyyk...',
    '.kyyyyykk',
    '..kyyyyyk',
    '...kkkkk.']);
  ICONS.paw = () => fromMap([
    '.kk...kk.',
    'kppk.kppk',
    '.kk.k.kk.',
    'kk.kpk.kk',
    'kpkkkkkpk',
    '.kkpppkk.',
    '.kpppppk.',
    '.kpppppk.',
    '..kkkkk..']);
  ICONS.check = () => fromMap([
    '.......k',
    '......kG',
    'k....kGk',
    'Gk..kGk.',
    'kGkkGk..',
    '.kGGk...',
    '..kk....']);

  function canvas(id) {
    if (!cache[id]) { const f = ICONS[id]; if (!f) return null; cache[id] = f(); }
    return cache[id];
  }
  function url(id) {
    const c = canvas(id); if (!c) return '';
    if (!c._url) c._url = c.toDataURL();
    return c._url;
  }
  function size(id) { const c = canvas(id); return c ? [c.width, c.height] : [0, 0]; }
  // <img> helper at integer scale
  function img(id, scale = 3, cls = '') {
    const [w, h] = size(id);
    return `<img class="px ${cls}" src="${url(id)}" width="${w * scale}" height="${h * scale}" alt="">`;
  }

  window.PixelArt = { url, size, img, canvas, draw, fromMap, PAL, ICONS };
})();
