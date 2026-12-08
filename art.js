/* Painted art supplied by the player: furniture, wallpapers, floors, window and views.
   Overrides the code-drawn pixel icons wherever a painted version exists. */
(function () {
  const PA = window.PixelArt, D = window.GameData;
  // display size in the room (px); images are stored at 2x
  const FURN = {
    bed: [150, 82], sofa: [176, 96], cattree: [122, 206], perch: [140, 80], bowl: [71, 29], plant: [79, 94],
    monstera: [98, 149], rug_pink: [220, 84], rug_blue: [222, 82], painting: [110, 90], clock: [64, 64], lights: [224, 60],
    fireplace: [131, 125], armchair: [116, 108], snowman: [74, 108], xmastree: [114, 180], wreath: [80, 80],
    cafe_table: [97, 87], coffee_bar: [142, 114], menu_board: [95, 81], pendant: [53, 110],
    flower_bed: [108, 80], bird_bath: [79, 105], hanging_plant: [68, 119], bench: [126, 112]
  };
  // tile display size in the room
  const WALLS = { wall_pink: 'pink', wall_mint: 'mint', wall_lav: 'lav', wall_berry: 'berry', wall_cabin: 'cabin', wall_night: 'night' };
  const FLOORS = {
    floor_wood: ['wood', 160, 48], floor_carpet: ['carpet', 160, 48], floor_walnut: ['walnut', 160, 48],
    floor_check: ['check', 96, 96], floor_tatami: ['tatami', 192, 72]
  };
  const VIEWS = { view_hills: 'hills', view_city: 'city', view_sakura: 'sakura', view_beach: 'beach', view_snow: 'snow' };

  const ART = {};
  Object.entries(FURN).forEach(([id, [w, h]]) => {
    // icon size normalised to 16px on the long side; the room uses `room`
    const k = Math.max(w, h) / 16;
    ART[id] = { src: `assets/furn/${id}.png`, w: w / k, h: h / k, room: [w, h] };
  });
  Object.entries(WALLS).forEach(([id, n]) => { ART[id] = n === 'night' ? { src: `assets/room/wall_${n}.png`, w: 16, h: 32, tile: [96, 192] } : { src: `assets/room/wall_${n}.png`, w: 16, h: 16, tile: [96, 96] }; });
  Object.entries(FLOORS).forEach(([id, [n, w, h]]) => { ART[id] = { src: `assets/room/floor_${n}.png`, w: 20, h: 20 * h / w, tile: [w, h] }; });
  Object.entries(VIEWS).forEach(([id, n]) => { ART[id] = { src: `assets/room/view_${n}.jpg`, w: 20, h: 16 }; });

  // items sheet: room pieces, bath tools, icons. [w, h] = base size (shown at the caller's scale)
  const norm = (w, h, n = 16) => { const k = Math.max(w, h) / n; return [w / k, h / k]; };
  const ITEMS = {
    litter: [210, 126, [124, 74]], scratch: [118, 180, [89, 136]], tunnel: [236, 160, [160, 108]],
    food_basic: [64, 70], food_premium: [64, 70], fish: [87, 50], chicken: [79, 59], snack: [72, 73],
    yarn: [72, 67], feather: [83, 71], mouse: [76, 69], laser: [74, 73],
    shampoo: [51, 72], medicine: [31, 72], vitamins: [40, 72],
    t_shell: [70, 63], t_seaglass: [64, 55], t_pearl: [67, 71], t_coin: [58, 57], t_key: [63, 69], t_gem: [45, 62]
  };
  Object.entries(ITEMS).forEach(([id, [w, h, room]]) => {
    const [bw, bh] = norm(w, h, (id === 'yarn' || id === 'mouse') ? 22 : 16); ART[id] = { src: `assets/items/${id}.png`, w: bw, h: bh }; if (room) ART[id].room = room;
  });
  ART.litter_dirty = { src: 'assets/items/litter_dirty.png', w: 16, h: 9.8 };
  // shown at fixed scales by the care code: mess at x4, tub and tools at x5
  ART.poop = { src: 'assets/items/mess.png', w: 18, h: 7.2 };
  ART.tub = { src: 'assets/items/tub.png', w: 44, h: 23.2 };
  [['shower', 92, 83], ['brush', 82, 85], ['towel', 103, 70]].forEach(([id, w, h]) => { const [bw, bh] = norm(w, h, 13); ART[id] = { src: `assets/items/${id}.png`, w: bw, h: bh }; });
  ART.sponge = { ...ART.brush };

  const url0 = PA.url, size0 = PA.size, img0 = PA.img;
  PA.ART = ART;
  PA.url = id => ART[id] ? ART[id].src : url0(id);
  PA.size = id => ART[id] ? [ART[id].w, ART[id].h] : size0(id);
  PA.img = (id, scale = 3, cls = '') => {
    const a = ART[id]; if (!a) return img0(id, scale, cls);
    return `<img class="art ${cls}" src="${a.src}" width="${Math.round(a.w * scale)}" height="${Math.round(a.h * scale)}" alt="">`;
  };
  PA.isArt = id => !!ART[id];

  // preload so furniture and the window don't pop in
  Object.values(ART).forEach(a => { const i = new Image(); i.src = a.src; });
  ['assets/room/window.png', 'assets/room/trim.png'].forEach(s => { const i = new Image(); i.src = s; });

  // names that matched the old code art
  if (D.ITEMS.sofa) D.ITEMS.sofa.name = 'Sage Sofa';
})();
