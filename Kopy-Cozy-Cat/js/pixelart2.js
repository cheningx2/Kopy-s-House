/* Expansion art: new accessories, furniture sets, room themes (wallpaper / floor / window views),
   park scenery and owner characters. */
(function () {
  const { ICONS, draw, fromMap } = window.PixelArt;

  // ---------- accessories ----------
  ICONS.glasses = () => fromMap([
    '.kkkkkkk......kkkkkkk.',
    'k.......k....k.......k',
    'k.w.....kkkkkk.w.....k',
    'k.......k....k.......k',
    'k.......k....k.......k',
    '.kkkkkkk......kkkkkkk.']);
  ICONS.shades = () => fromMap([
    '.kk.kk........kk.kk.',
    'krrkrrk......krrkrrk',
    'krwrrrkkkkkkkkrwrrrk',
    'krrrrrk......krrrrrk',
    '.krrrk........krrrk.',
    '..krk..........krk..',
    '...k............k...']);
  const SCARF = [
    '.kkkkkkkkkkkkkkkkkkkkk.',
    'krrrrrrrrrrrrrrrrrrrrrk',
    'kRrRrRrRrRrRrRrRrRrRrRk',
    'krrrrrrrrrrrrrrrrrrrrrk',
    '.kkkkkkkkkkkkkkrrrrkkk.',
    '..............kRrRrk...',
    '..............krrrrk...',
    '..............kRrRrk...',
    '..............kkkkkk...',
    '..............k.k.k....'];
  ICONS.scarf_red = () => fromMap(SCARF);
  ICONS.scarf_stripe = () => fromMap(SCARF, { r: 'p', R: 'b' });
  ICONS.santa = () => fromMap([
    '..........kkk',
    '.......kkkkwwk',
    '.....kkrrrkwwk',
    '...kkrrrrrrkk.',
    '..krrrrrrrrk..',
    '.krrrrrrrrrrk.',
    'kwwwwwwwwwwwwk',
    'kwWwwWwwWwwWwk',
    '.kkkkkkkkkkkk.']);
  ICONS.witch = () => fromMap([
    '.........kk......',
    '........kvvk.....',
    '.......kvVk......',
    '......kvvVk......',
    '......kvvvVk.....',
    '.....kvvvvVk.....',
    '.....kLLLLLLk....',
    '....kvvvyvvvVk...',
    'kkkkkkkkkkkkkkkkk',
    'kvvvvvvvvvvvvvvVk',
    '.kkkkkkkkkkkkkkk.'], { v: '#6a4c9c', V: '#4a3270' });
  ICONS.beret = () => fromMap([
    '......kk.....',
    '....kkPPkk...',
    '..kkPPPPPPkk.',
    '.kPPpPPPPPPPk',
    'kPPPPPPPPPPPk',
    '.kkkkkkkkkkk.']);
  ICONS.star_clip = () => fromMap([
    '...k...',
    '..kyk..',
    'kkkyykk',
    'kyyyyyk',
    '.kyYyk.',
    '.kykyk.',
    '.k...k.']);
  ICONS.bandana = () => fromMap([
    'kkkkkkkkkkkkkkkkkkk',
    'kBBBBBBBBBBBBBBBBBk',
    '.kBBwBBBBBBBBwBBBk.',
    '..kBBBBBwBBBBBBk...',
    '...kBBBBBBBBBwk....',
    '....kBBwBBBBBk.....',
    '.....kBBBBBBk......',
    '......kBBBBk.......',
    '.......kBBk........',
    '........kk.........']);
  ICONS.daisy = () => fromMap([
    '..kkk..',
    '.kwwwk.',
    'kwkkkwk',
    'kwkyykwk',
    'kwkkkwk',
    '.kwwwk.',
    '..kkk..']);

  ICONS.note = () => fromMap([
    '....kkkkkk',
    '....kLLLLk',
    '....kkkkLk',
    '....k...Lk',
    '....k...Lk',
    '.kkkk.kkkk',
    'kLLLkkLLLk',
    'kLLLkkLLLk',
    '.kkk..kkk.']);

  ICONS.shower = () => fromMap([
    '.......kkk..',
    '......kSSk..',
    '.....kSSk...',
    '..kkkSSk....',
    '.kssssk.....',
    'kssssssk....',
    'kkkkkkkk....',
    '.b.b.b.b....',
    'b.b.b.b.....',
    '.b.b.b.b....']);
  ICONS.sponge = () => fromMap([
    '.kkkkkkkkkk.',
    'kyyYyyyyYyyk',
    'kyyyyYyyyyyk',
    'kYyyyyyyYyyk',
    'kyyyYyyyyyYk',
    'kGGGGGGGGGGk',
    'kGGGGGGGGGGk',
    '.kkkkkkkkkk.']);
  ICONS.towel = () => fromMap([
    '.kkkkkkkkkkkk.',
    'kppppppppppppk',
    'kpwpwpwpwpwppk',
    'kppppppppppppk',
    'kPPPPPPPPPPPPk',
    'kppppppppppppk',
    'kpwpwpwpwpwppk',
    'kppppppppppppk',
    '.kkkkkkkkkkkk.']);


  // ---------- minigame art: card symbols, chef hat, ingredients ----------
  ICONS.sym_heart = () => fromMap([
    '.kkk...kkk.',
    'kpppk.kpppk',
    'kpwppkpPPpk',
    'kpwpppppPPk',
    'kpppppppPPk',
    '.kpppppPPk.',
    '..kpppPPk..',
    '...kpPPk...',
    '....kPk....',
    '.....k.....'], { p: '#f7a1c0', P: '#e2779f' });
  ICONS.sym_star = () => fromMap([
    '.....k.....',
    '....kyk....',
    '....kyk....',
    'kkkkkyykkkk',
    'kyyyywyyyYk',
    '.kyyyyyyYk.',
    '..kyyyyYk..',
    '.kyyykyyYk.',
    '.kyyk.kyYk.',
    'kkk.....kkk']);
  ICONS.sym_diamond = () => fromMap([
    '.....k.....',
    '....kbk....',
    '...kwbbk...',
    '..kwbbbbk..',
    '.kbbbbbbBk.',
    'kbbbbbbbBBk',
    '.kbbbbbBBk.',
    '..kbbbBBk..',
    '...kbBBk...',
    '....kBk....',
    '.....k.....']);
  ICONS.sym_clover = () => fromMap([
    '....kkk....',
    '...kgggk...',
    '...kgwgk...',
    '.kkkgggkkk.',
    'kgggkgkgggk',
    'kgwgggggGGk',
    'kgggkgkgGGk',
    '.kkk.G.kkk.',
    '.....Gk....',
    '......Gk...']);
  ICONS.sym_moon = () => fromMap([
    '...kkkk....',
    '..kLLLk....',
    '.kLlLk.....',
    'kLlLk......',
    'kLlLk......',
    'kLlLLk.....',
    'kLlLLLkkkk.',
    '.kLlLLLLLLk',
    '..kLLLLLLk.',
    '...kkkkkk..']);
  ICONS.sym_note = () => fromMap([
    '....kkkkkk',
    '....kTTTTk',
    '....kkkkTk',
    '....k...Tk',
    '....k...Tk',
    '.kkkk.kkkk',
    'kTtTkkTtTk',
    'kTTTkkTTTk',
    '.kkk..kkk.'], { T: '#5dbfb3', t: '#a8e6df' });
  ICONS.chef = () => fromMap([
    '..kkk.kkk..',
    '.kwwwkwwwk.',
    'kwwwwwwwwwk',
    'kwwwwwwwwwk',
    '.kwwwwwwwk.',
    '..kWWWWWk..',
    '..kwwwwwk..',
    '..kkkkkkk..']);
  ICONS.egg = () => fromMap([
    '...kkk...',
    '..kwwwk..',
    '.kwwwwwk.',
    'kwwkkkwwk',
    'kwkyyykwk',
    'kwkyYykwk',
    'kwwkkkwwk',
    '.kwwwwWk.',
    '..kkkkk..']);
  ICONS.rice = () => fromMap([
    '...kkkkkk...',
    '..kwwwwwwk..',
    '.kwwWwwwWwk.',
    'kkkkkkkkkkkk',
    'kbbbbbbbbbbk',
    '.kbwbbbbwbk.',
    '..kbbbbbbk..',
    '...kkkkkk...']);
  ICONS.shrimp = () => fromMap([
    '....kkkk...',
    '..kkoooOk..',
    '.koowooOk..',
    'kooookkk...',
    'koOOk......',
    'koOOk..kk..',
    '.kooOkkoOk.',
    '..kkoooOk..',
    '....kkkk...']);
  ICONS.tuna = () => fromMap([
    '.kkkkkkkkk.',
    'kSsSsSsSsSk',
    'kkkkkkkkkkk',
    'kbbbbbbbbbk',
    'kbwwkwwwwbk',
    'kbwkfkwwwbk',
    'kbwwkwwwwbk',
    'kkkkkkkkkkk',
    'kSsSsSsSsSk',
    '.kkkkkkkkk.']);
  ICONS.milk = () => fromMap([
    '..kkkkk..',
    '.kwwwwwk.',
    'kwwwwwwwk',
    'kkkkkkkkk',
    'kwwbbbwwk',
    'kwbwwwbwk',
    'kwbwwwbwk',
    'kwwbbbwwk',
    'kwwwwwwwk',
    'kkkkkkkkk']);
  ICONS.catnip = () => fromMap([
    '....kk....',
    '...kGgk...',
    '..kGgGgk..',
    '.kGgGgGgk.',
    '.kgGgGgGk.',
    '..kGgGgk..',
    '.kk.kH.kk.',
    'kgGk.H.kgGk',
    '.kk..H..kk.',
    '.....H.....']);
  ICONS.carrot = () => fromMap([
    '......kGk.',
    '.....kGgGk',
    '....kkkGk.',
    '...kooOk..',
    '..koOoOk..',
    '..kooOk...',
    '.koOoOk...',
    '.koOok....',
    'koOk......',
    'kkk.......']);
  ICONS.steak = () => fromMap([
    '..kkkkkk....',
    '.krrrrrrkk..',
    'krRrrwwrrrk.',
    'krrrrwwrRrrk',
    'krrRrrrrrrrk',
    '.krrrrrRrrk.',
    '..kkrrrrkk..',
    '....kkkk....']);
  ICONS.peas = () => fromMap([
    '..kkkkkkkkk.',
    '.kgGGGGGGGgk',
    'kgkgkgkgkgGk',
    'kgggggggggGk',
    '.kGGGGGGGGk.',
    '..kkkkkkkk..']);
  ICONS.bowl_big = () => draw(30, 12, d => {
    d.E(15, 2, 13, 2, 'N'); d.E(15, 2, 12, 1, 'M');
    d.B(0, 2, 30, 10, 'p'); d.R(1, 2, 28, 1, 'N'); d.R(2, 2, 26, 1, 'n'); d.R(12, 7, 6, 1, 'w');
  });

  // ---------- treat catch ----------
  ICONS.cucumber = () => fromMap([
    '....kkkkkkkkk...',
    '..kkGgGGgGGgGkk.',
    '.kGGgGGGgGGGgGGk',
    'kHGGGgGGGGgGGGGk',
    '.kHHGGGgGGGGgGk.',
    '..kkHHHHHHHHkk..',
    '....kkkkkkkk....']);
  ICONS.goldfish = () => fromMap([
    '................',
    '...........kk...',
    '.kk.......kYYk..',
    'kYYk...kkkyyyYk.',
    'kYYYkkkyyyyyywkk',
    '.kYYyyyyyyyyyKkk',
    '.kYYyyyyyyyyyyyk',
    'kYYYkkyyyyyyyYk.',
    'kYYk..kkkyyyYk..',
    '.kk......kkkk...']);

  // ---------- furniture sets ----------
  ICONS.fireplace = () => draw(34, 30, d => {
    d.B(0, 5, 34, 25, '#e29a7c');
    for (let y = 8; y < 29; y += 4) for (let x = (y / 4) % 2 ? 2 : 5; x < 32; x += 6) d.R(x, y, 4, 1, '#c97c60');
    d.B(-1 + 1, 0, 34, 6, 'n'); d.R(1, 1, 32, 1, 'c');
    d.B(7, 11, 20, 19, '#3b2533'); d.R(8, 12, 18, 17, '#2b1a26');
    d.R(10, 26, 14, 2, 'N');
    d.E(17, 22, 5, 5, 'o'); d.E(17, 23, 3, 4, 'y'); d.E(13, 24, 2, 3, 'O'); d.E(21, 24, 2, 3, 'O'); d.R(17, 15, 1, 3, 'y');
    d.R(4, 1, 3, 4, 'r'); d.R(27, 1, 3, 4, 'g');
  });
  ICONS.armchair = () => draw(30, 26, d => {
    d.B(3, 0, 24, 16, '#f2c27a');
    for (let x = 5; x < 26; x += 3) for (let y = 2; y < 14; y += 3) d.P(x, y, '#e0a95a');
    d.B(3, 12, 24, 8, '#f6d39a'); d.R(4, 13, 22, 1, 'w');
    d.B(0, 8, 7, 14, '#f2c27a'); d.B(23, 8, 7, 14, '#f2c27a');
    d.R(1, 9, 5, 1, '#f9dfb2'); d.R(24, 9, 5, 1, '#f9dfb2');
    d.R(3, 22, 2, 4, 'M'); d.R(25, 22, 2, 4, 'M');
    d.B(10, 4, 10, 7, 'p'); d.P(12, 6, 'w');
  });
  ICONS.snowman = () => draw(18, 28, d => {
    d.E(9, 20, 8, 7, 'k'); d.E(9, 20, 7, 6, 'w');
    d.E(9, 10, 6, 5, 'k'); d.E(9, 10, 5, 4, 'w');
    d.B(4, 0, 10, 6, 'K'); d.R(2, 5, 14, 2, 'K'); d.R(5, 3, 8, 1, 'r');
    d.P(7, 9, 'k'); d.P(11, 9, 'k'); d.R(9, 11, 3, 1, 'o');
    d.R(3, 14, 12, 2, 'r'); d.R(12, 14, 2, 5, 'r');
    d.P(9, 18, 'k'); d.P(9, 21, 'k'); d.P(9, 24, 'k');
  });
  ICONS.xmastree = () => draw(28, 46, d => {
    const layer = (y, w) => { for (let i = 0; i < 12; i++) { const ww = Math.round(w * (i + 2) / 13); d.R(14 - ww - 1, y + i, ww * 2 + 2, 1, 'k'); d.R(14 - ww, y + i, ww * 2, 1, i % 4 === 3 ? 'H' : 'G'); } };
    layer(4, 7); layer(12, 10); layer(21, 13);
    d.R(12, 33, 4, 5, 'M');
    d.B(7, 37, 14, 9, 'r'); d.R(8, 39, 12, 1, 'w');
    [[11, 9, 'r'], [16, 13, 'y'], [9, 18, 'b'], [18, 20, 'p'], [12, 25, 'y'], [6, 29, 'r'], [20, 28, 'b'], [14, 30, 'p']].forEach(([x, y, c]) => { d.R(x, y, 2, 2, c); });
    d.R(13, 0, 2, 5, 'y'); d.R(11, 2, 6, 1, 'y'); d.P(14, 1, 'Y');
  });
  ICONS.wreath = () => draw(20, 20, d => {
    d.E(10, 10, 9, 9, 'k'); d.E(10, 10, 8, 8, 'G'); d.E(10, 10, 4, 4, 'k'); d.E(10, 10, 3, 3, 'clear');
    [[4, 6], [15, 7], [6, 15], [14, 14], [10, 3]].forEach(([x, y]) => d.R(x, y, 2, 2, 'r'));
    d.R(7, 15, 6, 4, 'R'); d.R(8, 16, 4, 2, 'r'); d.R(6, 18, 2, 2, 'R'); d.R(12, 18, 2, 2, 'R');
  });
  ICONS.cafe_table = () => draw(22, 24, d => {
    d.B(0, 0, 22, 4, 'w'); d.R(1, 3, 20, 1, 'W');
    d.R(10, 4, 2, 17, 'k'); d.B(5, 20, 12, 4, 'S');
  });
  ICONS.coffee_bar = () => draw(36, 28, d => {
    d.B(0, 8, 36, 20, 'n'); for (let x = 4; x < 34; x += 6) d.R(x, 12, 1, 14, 'N');
    d.B(0, 6, 36, 4, 'w');
    d.B(4, 0, 11, 7, 'S'); d.R(6, 2, 7, 2, 's'); d.R(8, 4, 2, 2, 'k');
    d.B(20, 2, 5, 5, 'w'); d.R(21, 3, 3, 1, 'N');
    d.B(27, 1, 6, 6, 'p');
  });
  ICONS.menu_board = () => draw(24, 20, d => {
    d.B(0, 0, 24, 20, 'N'); d.R(2, 2, 20, 16, '#3c5a48');
    d.R(5, 4, 14, 1, 'w'); d.R(4, 8, 8, 1, '#d9e8dc'); d.R(15, 8, 4, 1, 'y'); d.R(4, 11, 10, 1, '#d9e8dc'); d.R(15, 11, 4, 1, 'y'); d.R(4, 14, 7, 1, '#d9e8dc'); d.R(15, 14, 4, 1, 'y');
  });
  ICONS.pendant = () => draw(14, 26, d => {
    d.R(6, 0, 2, 12, 'k');
    d.B(1, 11, 12, 7, 'y'); d.R(2, 12, 10, 1, 'w');
    d.R(0, 17, 14, 2, 'k'); d.E(7, 20, 3, 2, '#fff6c8');
  });
  ICONS.flower_bed = () => draw(34, 16, d => {
    d.B(0, 8, 34, 8, 'n'); d.R(1, 9, 32, 1, 'c'); d.R(2, 7, 30, 2, 'M');
    const fl = [[4, 'r'], [9, 'y'], [14, 'p'], [19, 'w'], [24, 'r'], [29, 'L']];
    fl.forEach(([x, c], i) => { d.R(x + 1, 3, 1, 5, 'G'); d.R(x, 1 + (i % 2), 3, 3, c); d.P(x + 1, 2 + (i % 2), 'y'); d.R(x + 2, 5, 2, 1, 'g'); });
  });
  ICONS.bird_bath = () => draw(20, 26, d => {
    d.B(0, 8, 20, 5, 's'); d.R(2, 8, 16, 2, 'b'); d.R(4, 8, 4, 1, 'w');
    d.B(7, 12, 6, 11, 's'); d.B(3, 22, 14, 4, 'S');
    d.B(13, 3, 6, 5, 'b'); d.P(18, 4, 'o'); d.P(15, 4, 'k'); d.R(12, 6, 2, 1, 'B');
  });
  ICONS.hanging_plant = () => draw(18, 28, d => {
    d.R(8, 0, 2, 2, 'k'); for (let i = 0; i < 10; i++) { d.P(8 - Math.round(i * 0.5), 2 + i, 'N'); d.P(9 + Math.round(i * 0.5), 2 + i, 'N'); }
    d.B(2, 12, 14, 7, 'o'); d.R(3, 13, 12, 1, 'O');
    d.E(9, 11, 6, 3, 'G'); d.E(6, 11, 3, 2, 'g');
    [[3, 19, 7], [14, 19, 6], [8, 19, 9]].forEach(([x, y, l]) => { for (let i = 0; i < l; i++) d.P(x + (i % 2), y + i, i % 3 ? 'G' : 'g'); });
  });
  ICONS.bench = () => draw(40, 22, d => {
    d.B(0, 0, 40, 4, 'n'); d.B(0, 5, 40, 4, 'n');
    d.R(1, 1, 38, 1, 'c'); d.R(1, 6, 38, 1, 'c');
    d.B(0, 11, 40, 4, 'N'); d.R(1, 12, 38, 1, 'n');
    d.R(3, 0, 2, 22, 'K'); d.R(35, 0, 2, 22, 'K'); d.R(2, 20, 4, 2, 'K'); d.R(34, 20, 4, 2, 'K');
  });

  // ---------- room themes ----------
  // wall tiles drawn at 1px = 4 room px
  const WALLS = {
    wall_pink: { w: 12, h: 12, wains: ['#f7d2df', '#eebcce', '#fff3f7', '#c99a76'], f: d => { d.R(0, 0, 12, 12, '#fbe3ea'); [[2, 2], [3, 2], [8, 8], [9, 8]].forEach(([x, y]) => d.P(x, y, '#f6cddb')); } },
    wall_mint: { w: 12, h: 12, wains: ['#cdeed8', '#b5e2c4', '#f2fbf5', '#8fbf9e'], f: d => { d.R(0, 0, 12, 12, '#e3f6ea'); d.R(0, 0, 3, 12, '#d0eedb'); d.R(6, 0, 1, 12, '#d8f1e1'); } },
    wall_lav: { w: 12, h: 12, wains: ['#dccff6', '#c9b8ef', '#f6f1ff', '#9d86c9'], f: d => { d.R(0, 0, 12, 12, '#eee6fc'); d.P(3, 2, '#cbb8f2'); d.R(2, 3, 3, 1, '#cbb8f2'); d.P(3, 4, '#cbb8f2'); d.P(9, 9, '#ddd0f7'); } },
    wall_berry: { w: 16, h: 16, wains: ['#f9cbd4', '#f2b3c0', '#fff5f7', '#c98a76'], f: d => { d.R(0, 0, 16, 16, '#fff1f4'); d.R(3, 4, 4, 4, '#f07282'); d.R(4, 8, 2, 1, '#f07282'); d.R(3, 3, 4, 1, '#5fae78'); d.P(5, 2, '#5fae78'); d.P(4, 5, '#fff1f4'); d.P(6, 6, '#fff1f4'); d.P(11, 11, '#f9c6d0'); d.P(12, 12, '#f9c6d0'); } },
    wall_cabin: { w: 24, h: 12, wains: ['#a8734f', '#94613f', '#c99566', '#6e452d'], f: d => { d.R(0, 0, 24, 12, '#d6a576'); d.R(0, 5, 24, 1, '#b8845a'); d.R(0, 11, 24, 1, '#b8845a'); d.R(7, 2, 2, 1, '#c39065'); d.R(16, 8, 3, 1, '#c39065'); d.R(12, 0, 1, 5, '#b8845a'); d.R(4, 6, 1, 5, '#b8845a'); } },
    wall_night: { w: 16, h: 16, wains: ['#3f467e', '#353b6e', '#5a62a0', '#232650'], f: d => { d.R(0, 0, 16, 16, '#2f3566'); d.P(3, 2, '#fff6c8'); d.P(11, 6, '#fff6c8'); d.P(7, 12, '#dcd8ff'); d.P(14, 13, '#8e95d0'); d.P(1, 9, '#8e95d0'); d.R(10, 5, 3, 1, '#c9c4f0'); d.R(11, 4, 1, 3, '#c9c4f0'); } }
  };
  const FLOORS = {
    floor_wood: { w: 40, h: 12, f: d => { d.R(0, 0, 40, 12, '#f0cfae'); d.R(0, 5, 40, 1, '#ddb48d'); d.R(0, 11, 40, 1, '#ddb48d'); d.R(14, 0, 1, 5, '#ddb48d'); d.R(32, 6, 1, 5, '#ddb48d'); d.R(3, 2, 4, 1, '#f6dcc0'); d.R(20, 8, 5, 1, '#f6dcc0'); } },
    floor_check: { w: 16, h: 16, f: d => { d.R(0, 0, 16, 16, '#fff3e6'); d.R(0, 0, 8, 8, '#f9c6d7'); d.R(8, 8, 8, 8, '#f9c6d7'); d.P(1, 1, '#fbd8e4'); d.P(9, 9, '#fbd8e4'); } },
    floor_tatami: { w: 24, h: 16, f: d => { d.R(0, 0, 24, 16, '#dcd69c'); for (let y = 1; y < 15; y += 2) d.R(0, y, 24, 1, '#cdc787'); d.R(0, 15, 24, 1, '#5f7a4a'); d.R(23, 0, 1, 16, '#5f7a4a'); } },
    floor_carpet: { w: 12, h: 12, f: d => { d.R(0, 0, 12, 12, '#bcd7f3'); [[1, 2], [6, 5], [9, 1], [3, 9], [10, 10]].forEach(([x, y]) => d.P(x, y, '#a9c9ee')); [[4, 4], [8, 8], [0, 7]].forEach(([x, y]) => d.P(x, y, '#d3e5f8')); } },
    floor_walnut: { w: 40, h: 12, f: d => { d.R(0, 0, 40, 12, '#9c6a48'); d.R(0, 5, 40, 1, '#7a5038'); d.R(0, 11, 40, 1, '#7a5038'); d.R(10, 0, 1, 5, '#7a5038'); d.R(28, 6, 1, 5, '#7a5038'); d.R(3, 2, 5, 1, '#ad7c58'); d.R(18, 8, 6, 1, '#ad7c58'); } }
  };
  // swatch icons rendered by tiling the tile canvas
  function swatch(t, n = 16) {
    const tile = draw(t.w, t.h, t.f);
    const cv = document.createElement('canvas'); cv.width = n; cv.height = n;
    const ctx = cv.getContext('2d');
    for (let x = 0; x < n; x += t.w) for (let y = 0; y < n; y += t.h) ctx.drawImage(tile, x, y);
    ctx.strokeStyle = '#4a3b5c'; ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, n - 1, n - 1);
    return cv;
  }
  Object.keys(WALLS).forEach(id => { ICONS[id] = () => swatch(WALLS[id]); });
  Object.keys(FLOORS).forEach(id => { ICONS[id] = () => swatch(FLOORS[id]); });

  // window scenery: sky drawn per time of day, then the view
  function sky(night, dusk) { return night ? ['#2e2f5e', '#3d3f78', '#4c4f8f'] : dusk ? ['#f5a3b5', '#f8c19b', '#fde0a8'] : ['#8fcaf5', '#a9d8f8', '#c6e6fb']; }
  const VIEWS = {
    view_hills(d, n) {
      const g = n ? '#33507a' : '#9bd3a8';
      if (!n) { d.E(13, 10, 4, 2, '#ffffff'); d.E(17, 9, 3, 2, '#ffffff'); d.E(25, 21, 3, 1, '#ffffff'); }
      d.R(5, 26, 34, 5, g); d.R(9, 24, 7, 2, g); d.R(24, 23, 9, 3, g);
    },
    view_city(d, n) {
      const b = n ? '#26294f' : '#a7b4d6', w = n ? '#ffe08a' : '#d6def0';
      [[5, 18, 6], [11, 13, 5], [16, 20, 4], [20, 10, 6], [26, 16, 5], [31, 12, 8]].forEach(([x, y, ww]) => {
        d.R(x, y, ww, 31 - y, b);
        for (let yy = y + 2; yy < 29; yy += 3) for (let xx = x + 1; xx < x + ww - 1; xx += 2) if ((xx + yy) % 3) d.P(xx, yy, w);
      });
    },
    view_sakura(d, n) {
      const t = n ? '#8a5f86' : '#f7b7cf', t2 = n ? '#6e4a6c' : '#f39abb';
      d.R(5, 27, 34, 4, n ? '#33507a' : '#9bd3a8');
      [[11, 18, 7], [30, 16, 8]].forEach(([x, y, r]) => { d.R(x - 1, y, 2, 31 - y, '#7a5038'); d.E(x, y, r, r - 2, t); d.E(x + 2, y - 1, r - 3, r - 4, t2); });
      [[18, 8], [22, 14], [25, 6], [19, 22], [35, 25]].forEach(([x, y]) => d.P(x, y, '#fde3ec'));
    },
    view_beach(d, n) {
      d.R(5, 20, 34, 6, n ? '#2b3f73' : '#5fb4e0'); d.R(5, 20, 34, 1, n ? '#5a6fa8' : '#a8dcf5');
      d.R(5, 26, 34, 5, n ? '#7a6e8a' : '#f6dca4');
      if (!n) { d.R(9, 22, 4, 1, '#ffffff'); d.R(24, 24, 5, 1, '#ffffff'); d.E(15, 9, 3, 1, '#ffffff'); }
      d.R(33, 13, 1, 13, '#7a5038'); d.E(33, 13, 4, 2, n ? '#3e6a4e' : '#5fae78');
    },
    view_snow(d, n) {
      d.R(5, 24, 34, 7, n ? '#c9cde8' : '#ffffff'); d.E(12, 25, 8, 3, n ? '#c9cde8' : '#ffffff'); d.E(30, 24, 9, 4, n ? '#dfe2f5' : '#f1f5fb');
      d.R(26, 15, 1, 9, '#7a5038'); for (let i = 0; i < 6; i++) d.R(26 - i, 15 + i * 1.5, i * 2 + 1, 1, n ? '#3e6a4e' : '#5fae78');
      [[8, 7], [14, 13], [20, 5], [31, 9], [36, 16], [11, 19], [23, 18], [17, 10]].forEach(([x, y]) => d.P(x, y, '#ffffff'));
    }
  };
  function windowCanvas(view, hour) {
    const night = hour >= 19 || hour < 6, dusk = hour >= 17 && hour < 19;
    const s = sky(night, dusk);
    return draw(44, 40, d => {
      d.B(2, 0, 40, 34, '#fff7f0');
      d.R(5, 3, 34, 28, s[2]); d.R(5, 3, 34, 9, s[0]); d.R(5, 12, 34, 9, s[1]);
      if (night) { d.E(31, 9, 3, 3, '#fff6c8'); [[9, 6], [15, 14], [26, 18], [11, 24], [35, 22]].forEach(([x, y]) => d.P(x, y, '#fff6c8')); }
      else if (view !== 'view_snow') d.E(31, 9, 3, 3, '#fff1a0');
      (VIEWS[view] || VIEWS.view_hills)(d, night);
      d.R(21, 3, 2, 28, '#fff7f0'); d.R(5, 16, 34, 2, '#fff7f0');
      d.R(0, 0, 7, 34, '#f4a6c0'); d.R(0, 0, 1, 34, '#4a3b5c'); d.R(6, 0, 1, 34, '#e57fa6'); d.R(3, 2, 1, 30, '#f9c6d7');
      d.R(37, 0, 7, 34, '#f4a6c0'); d.R(43, 0, 1, 34, '#4a3b5c'); d.R(37, 0, 1, 34, '#e57fa6'); d.R(40, 2, 1, 30, '#f9c6d7');
      d.R(0, 0, 44, 2, '#a8734f');
      d.B(0, 34, 44, 5, '#fff7f0'); d.R(1, 38, 42, 1, '#e9dfe6');
    });
  }
  Object.keys(VIEWS).forEach(id => { ICONS[id] = () => windowCanvas(id, 12); });

  // ---------- park ----------
  function person(look, sitting) {
    return draw(18, 34, d => {
      const { hair, skin, top, bottom, acc } = look;
      // legs & shoes
      if (sitting) { d.R(4, 24, 10, 4, bottom); d.R(4, 28, 3, 4, bottom); d.R(11, 28, 3, 4, bottom); d.R(3, 32, 4, 2, 'k'); d.R(11, 32, 4, 2, 'k'); }
      else { d.R(5, 25, 3, 7, bottom); d.R(10, 25, 3, 7, bottom); d.R(4, 32, 4, 2, 'k'); d.R(10, 32, 4, 2, 'k'); d.R(5, 25, 1, 7, 'rgba(0,0,0,.15)'); }
      // body
      d.B(3, 14, 12, 12, top); d.R(4, 15, 10, 1, 'rgba(255,255,255,.35)');
      d.R(1, 15, 3, 8, top); d.R(14, 15, 3, 8, top); d.R(1, 23, 3, 2, skin); d.R(14, 23, 3, 2, skin);
      // head
      d.B(3, 2, 12, 12, skin);
      d.R(3, 2, 12, 4, hair); d.R(3, 2, 2, 8, hair); d.R(13, 2, 2, 8, hair); d.R(3, 1, 12, 1, 'k'); d.P(2, 3, 'k'); d.P(15, 3, 'k');
      d.R(6, 8, 1, 2, 'k'); d.R(11, 8, 1, 2, 'k'); d.R(5, 10, 2, 1, '#f4a6b8'); d.R(11, 10, 2, 1, '#f4a6b8'); d.R(8, 11, 2, 1, '#c96a7a');
      if (acc === 'bun') { d.E(9, 0, 3, 2, hair); }
      if (acc === 'cap') { d.R(3, 0, 12, 3, '#5f7a4a'); d.R(12, 3, 5, 1, '#5f7a4a'); d.R(3, 0, 12, 1, 'k'); }
      if (acc === 'beret') { d.E(8, 1, 6, 2, '#e57fa6'); d.P(8, -1 + 1, 'k'); }
    });
  }
  window.PixelArt.person = person;

  function tree(d, x, y, s) { d.R(x - 1, y, 3, 10 * s, '#7a5038'); d.E(x, y - 2, 7 * s, 6 * s, '#4f9e68'); d.E(x - 2, y - 4, 5 * s, 4 * s, '#68b97e'); d.E(x + 3, y - 1, 3 * s, 2 * s, '#3e8656'); }
  function parkBackground(hour) {
    const night = hour >= 19 || hour < 6, dusk = hour >= 17 && hour < 19;
    const s = sky(night, dusk);
    return draw(240, 150, d => {
      d.R(0, 0, 240, 34, s[0]); d.R(0, 34, 240, 24, s[1]); d.R(0, 58, 240, 26, s[2]);
      if (night) { d.E(190, 20, 6, 6, '#fff6c8'); for (let i = 0; i < 30; i++) d.P((i * 53) % 240, (i * 29) % 70, '#fff6c8'); }
      else { d.E(190, 20, 7, 7, '#fff1a0'); [[40, 18], [120, 26], [160, 12]].forEach(([x, y]) => { d.E(x, y, 9, 3, '#fff'); d.E(x + 5, y - 2, 6, 3, '#fff'); }); }
      // far hills and city
      d.E(50, 86, 70, 14, night ? '#2f4a6c' : '#a9dbb3'); d.E(190, 88, 80, 16, night ? '#2a4262' : '#98d2a5');
      for (let x = 92; x < 150; x += 9) d.R(x, 66 + (x % 4) * 2, 7, 20, night ? '#2a2c55' : '#c4cde6');
      // grass
      d.R(0, 82, 240, 68, night ? '#4c7a5a' : '#9fdc9c');
      for (let i = 0; i < 160; i++) d.P((i * 37) % 240, 84 + (i * 13) % 66, night ? '#5e8f6a' : '#b6e8b1');
      // path
      for (let y = 96; y < 150; y++) { const w = 18 + (y - 96) * 0.9, cx = 120 + Math.sin(y / 9) * 6; d.R(Math.round(cx - w), y, Math.round(w * 2), 1, night ? '#9c8c8c' : '#f1dcbf'); }
      // pond
      d.E(48, 108, 26, 8, night ? '#2a3f6e' : '#7cc3ea'); d.E(48, 108, 22, 6, night ? '#33508a' : '#9dd4f2'); d.R(38, 106, 8, 1, '#fff'); d.R(56, 110, 6, 1, '#fff');
      // trees & bushes
      tree(d, 18, 78, 1.2); tree(d, 222, 76, 1.3); tree(d, 160, 80, 1); tree(d, 80, 82, 0.9);
      [[100, 88], [140, 90], [205, 96], [30, 92]].forEach(([x, y]) => { d.E(x, y, 7, 4, '#5fae78'); d.E(x - 2, y - 1, 4, 2, '#7cc48c'); });
      // flowers
      for (let i = 0; i < 26; i++) d.R((i * 71) % 236 + 2, 96 + (i * 17) % 50, 1, 1, ['#f7a8c4', '#ffe08a', '#fff', '#d6c8f5'][i % 4]);
      // lamp posts
      [[96, 94], [176, 94]].forEach(([x, y]) => { d.R(x, y - 22, 1, 22, '#4a3b5c'); d.R(x - 1, y - 24, 3, 3, night ? '#ffe08a' : '#f6efe0'); });
    });
  }
  window.PixelArt.parkBackground = parkBackground;
  ICONS.park_bench = () => draw(40, 22, d => {
    d.B(0, 0, 40, 4, '#c08a5b'); d.B(0, 5, 40, 4, '#c08a5b'); d.R(1, 1, 38, 1, '#e2b48a'); d.R(1, 6, 38, 1, '#e2b48a');
    d.B(0, 11, 40, 4, '#a8734f'); d.R(3, 0, 2, 22, '#2b2236'); d.R(35, 0, 2, 22, '#2b2236');
  });
  ICONS.fountain = () => draw(30, 30, d => {
    d.E(15, 25, 15, 5, 'k'); d.E(15, 25, 14, 4, 's'); d.E(15, 24, 12, 3, 'b');
    d.R(13, 10, 4, 14, 's'); d.E(15, 10, 7, 2, 's'); d.E(15, 9, 5, 1, 'b');
    d.R(14, 2, 2, 7, 'f'); d.P(12, 4, 'f'); d.P(17, 4, 'f'); d.P(11, 7, 'f'); d.P(18, 7, 'f');
  });


  // ---------- care ----------
  ICONS.brush = () => fromMap([
    '.kkkkkkkk......',
    'kppppppppk.....',
    'kPPPPPPPPkkkkk.',
    'kppppppppkNNNNk',
    '.kkkkkkkk.kkkkk',
    '.kSkSkSkS......',
    '.kSkSkSkS......',
    '..k.k.k.k......']);
  ICONS.shampoo = () => fromMap([
    '...kkk...',
    '...kwk...',
    '..kkkkk..',
    '.kbbbbbk.',
    'kbbbbbbbk',
    'kbwwwwwbk',
    'kbwPwPwbk',
    'kbwwwwwbk',
    'kbbbbbbbk',
    'kBBBBBBBk',
    '.kkkkkkk.']);
  ICONS.medicine = () => fromMap([
    '..kkkkk..',
    '..kSSSk..',
    '.kkkkkkk.',
    'kwwwwwwwk',
    'kwwkrkwwk',
    'kwkrrrkwk',
    'kwwkrkwwk',
    'kwwwwwwwk',
    'kggggggGk',
    '.kkkkkkk.']);
  ICONS.vitamins = () => fromMap([
    '...kkkk...',
    '..kyyyYk..',
    '.kyyyyYYk.',
    'kkkkkkkkkk',
    'kooooooook',
    'kowwoowwok',
    'kooooooook',
    '.kkkkkkkk.']);
  ICONS.litter = () => draw(30, 12, d => {
    d.B(0, 2, 30, 10, 't'); d.R(1, 3, 28, 1, '#c9f1ec'); d.R(2, 2, 26, 2, '#e9d9a8'); d.R(4, 2, 4, 1, '#f3e7c2'); d.R(18, 2, 5, 1, '#d8c48a');
    d.R(3, 6, 24, 1, 'T'); d.P(5, 8, 'w'); d.P(24, 8, 'w');
  });
  ICONS.poop = () => fromMap([
    '...kk...',
    '..kNNk..',
    '.kkNNkk.',
    '.kNNNNk.',
    'kNnNNNNk',
    'kNNNNnNk',
    '.kkkkkk.']);
  ICONS.st_clean = () => fromMap([
    '..kkk....',
    '.kwbbk...',
    'kwbbbbk..',
    'kbbbbbkkk',
    '.kbbbkwbk',
    '..kkk.kbk',
    '...kk..k.',
    '..kwbk...',
    '...kk....']);
  ICONS.tub = () => draw(40, 22, d => {
    d.E(20, 6, 18, 4, 'k'); d.E(20, 6, 17, 3, 'b');
    for (let i = 0; i < 9; i++) d.E(5 + i * 4, 5 - (i % 2), 3, 2, 'w');
    d.B(1, 6, 38, 12, 'w'); d.R(2, 7, 36, 2, 'W'); d.R(6, 10, 2, 5, '#ffffff');
    d.R(5, 18, 3, 4, 'Y'); d.R(32, 18, 3, 4, 'Y');
  });
  ICONS.vet = () => window.PixelArt.person({ hair: '#3b2f4a', skin: '#f1c9a5', top: '#ffffff', bottom: '#8fc3d9', acc: 'none' });
  ICONS.care_nap = ICONS.moon || (() => draw(1, 1, () => {}));

  window.PixelArt.THEMES = { WALLS, FLOORS, windowCanvas };
})();
