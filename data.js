/* Static game data: sprite atlas, animations, item catalog, missions, relationship levels. */
(function () {
  const ATLAS = { src: 'assets/cat-atlas.png', cw: 240, ch: 200, cols: 8, w: 1920, h: 1000 };

  // head anchor [x, y, rotation°] and neck anchor [x, y] in sprite-cell pixels (null = hidden)
  const ANCHORS = {
    0: [[110, 64, 0], [110, 142]], 1: [[108, 64, 0], [108, 142]], 2: [[112, 62, -8], [110, 142]],
    3: [[104, 72, 0], [104, 143]], 4: [[106, 68, 0], [106, 142]], 5: [[106, 64, -6], [106, 140]],
    6: [[139, 80, 0], [130, 146]], 7: [[138, 76, -5], [128, 144]], 8: [[132, 74, -8], [122, 142]],
    9: [[109, 62, 0], [109, 145]], 10: [[80, 112, -12], [92, 172]], 11: [[76, 116, -22], [92, 176]],
    12: [[102, 86, 8], [104, 168]], 13: [[106, 58, 0], [108, 132]], 14: [[112, 74, 8], [110, 151]],
    15: [[100, 62, -15], [104, 148]], 16: [[110, 58, 0], [110, 140]], 17: [[98, 58, -15], [102, 140]],
    18: [[112, 60, 0], [112, 142]], 19: [[114, 76, 0], [118, 145]], 20: [[92, 84, 0], [116, 168]],
    21: [[110, 52, -25], [106, 150]], 22: [[105, 72, 0], [105, 150]], 23: [[106, 56, -25], [106, 140]],
    24: [[117, 118, 0], null], 25: [[78, 138, 0], null], 26: [[102, 60, 0], [105, 145]],
    27: [[103, 64, 0], [103, 145]],
    28: [[92, 62, 0], [100, 140]], 29: [[80, 82, -8], [95, 150]], 30: [[102, 60, 0], [102, 125]], 31: [[80, 62, -10], [95, 130]],
    32: [[95, 62, 0], [100, 135]], 33: [[102, 48, 0], [102, 125]], 34: [[135, 45, 15], [130, 110]], 35: [[100, 55, 0], [100, 110]]
  };

  // face: which way the art faces (-1 left / +1 right); used to mirror when moving
  const ANIMS = {
    idle: { f: [0, 1, 0, 1, 0, 2, 2], fps: 2, face: -1 },
    walk: { f: [3, 4, 5, 4], fps: 6, face: -1 },
    run: { f: [6, 7, 8], fps: 10, face: 1 },
    sit: { f: [9], fps: 1, face: -1 },
    lie: { f: [10], fps: 1, face: -1 },
    sleep: { f: [11], fps: 1, face: -1 },
    stretch: { f: [12], fps: 1, face: -1 },
    jump: { f: [13, 14], fps: 5, face: -1 },
    happy: { f: [15], fps: 1, face: -1 },
    content: { f: [16], fps: 1, face: -1 },
    curious: { f: [17], fps: 1, face: -1 },
    surprised: { f: [18], fps: 1, face: -1 },
    love: { f: [19], fps: 1, face: -1 },
    playful: { f: [20], fps: 1, face: -1 },
    yawn: { f: [21], fps: 1, face: -1 },
    groom: { f: [22, 22, 9], fps: 2, face: -1 },
    eat: { f: [28], fps: 1, face: -1 },
    lookup: { f: [23], fps: 1, face: -1 },
    peek: { f: [24], fps: 1, face: -1 },
    hide: { f: [25], fps: 1, face: -1 },
    angry: { f: [26], fps: 1, face: -1 },
    sad: { f: [27], fps: 1, face: -1 },
    dig: { f: [29], fps: 1, face: -1 }, wet: { f: [30], fps: 1, face: -1 }, shake: { f: [31], fps: 1, face: -1 },
    sneeze: { f: [32], fps: 1, face: -1 }, litterpose: { f: [33], fps: 1, face: -1 }, scratch: { f: [34], fps: 1, face: -1 }, away: { f: [35], fps: 1, face: -1 }
  };

  /* Item catalog.
     food: restores stats (consumable, stackable)
     toy: reusable; placeable toys go in the room
     accessory: slot head|neck
     furniture: place 'floor' | 'wall' | 'rug'; scale = pixel size in the room
     spot: where the cat goes to use it, relative to the item's bottom-centre (room px) */
  const ITEMS = {
    // Food
    food_basic: { cat: 'food', name: 'Basic Cat Food', icon: 'food_basic', price: 15, hunger: 20, desc: 'Crunchy kibble. +20 hunger' },
    food_premium: { cat: 'food', name: 'Premium Cat Food', icon: 'food_premium', price: 40, hunger: 35, health: 5, happy: 4, desc: 'Gourmet pâté. +35 hunger, +5 health' },
    fish: { cat: 'food', name: 'Fresh Fish', icon: 'fish', price: 30, hunger: 28, happy: 8, treat: true, desc: 'A whole sardine. +28 hunger, +8 happy' },
    chicken: { cat: 'food', name: 'Chicken Treats', icon: 'chicken', price: 25, hunger: 10, happy: 12, aff: 1, treat: true, desc: 'Treat! +10 hunger, +12 happy' },
    snack: { cat: 'food', name: 'Special Snack', icon: 'snack', price: 60, hunger: 15, happy: 20, health: 8, aff: 3, treat: true, desc: 'Heart cookie. +20 happy, +8 health' },
    // Toys
    yarn: { cat: 'toy', name: 'Yarn Ball', icon: 'yarn', price: 60, happy: 15, energy: 12, desc: 'Roll it and watch her chase. +15 happy' },
    feather: { cat: 'toy', name: 'Feather Wand', icon: 'feather', price: 90, happy: 18, energy: 15, desc: 'Big jumps! +18 happy' },
    mouse: { cat: 'toy', name: 'Toy Mouse', icon: 'mouse', price: 50, happy: 12, energy: 10, desc: 'Stalk... pounce! +12 happy' },
    laser: { cat: 'toy', name: 'Laser Pointer', icon: 'laser', price: 120, happy: 20, energy: 18, desc: 'Move your cursor to steer the dot. +20 happy' },
    tunnel: { cat: 'toy', name: 'Cat Tunnel', icon: 'tunnel', price: 150, happy: 10, energy: 6, place: 'floor', scale: 5, spot: { dx: -52, dy: -4, act: 'tunnel' }, desc: 'Placeable. Peek-a-boo! +10 happy' },
    scratch: { cat: 'toy', name: 'Scratching Post', icon: 'scratch', price: 130, happy: 8, energy: 4, place: 'floor', scale: 4, spot: { dx: 61, dy: 2, act: 'scratch' }, desc: 'Placeable. Saves your sofa. +8 happy' },
    // Accessories
    ribbon: { cat: 'acc', slot: 'head', name: 'Red Ribbon', icon: 'ribbon', price: 80, pos: 'ear', scale: 3, desc: 'A classic red ribbon' },
    bow: { cat: 'acc', slot: 'head', name: 'Blue Bow', icon: 'bow', price: 80, pos: 'ear', scale: 3, desc: 'Sky-blue bow' },
    hat: { cat: 'acc', slot: 'head', name: 'Cute Party Hat', icon: 'hat', price: 150, pos: 'top', scale: 4, desc: 'Every day is a party' },
    crown: { cat: 'acc', slot: 'head', name: 'Flower Crown', icon: 'crown', price: 180, pos: 'top', scale: 3, desc: 'Spring flowers, all year' },
    bell_collar: { cat: 'acc', slot: 'neck', name: 'Bell Collar', icon: 'bell_collar', price: 120, scale: 3, desc: 'Jingle jingle' },
    collar_pink: { cat: 'acc', slot: 'neck', name: 'Pink Collar', icon: 'collar_pink', price: 60, scale: 3, desc: 'Soft pink collar' },
    collar_mint: { cat: 'acc', slot: 'neck', name: 'Mint Collar', icon: 'collar_mint', price: 60, scale: 3, desc: 'Fresh mint collar' },
    collar_lav: { cat: 'acc', slot: 'neck', name: 'Lavender Collar', icon: 'collar_lav', price: 60, scale: 3, desc: 'Lavender collar' },
    heart_collar: { cat: 'acc', slot: 'neck', name: 'Heart Collar', icon: 'heart_collar', price: 0, reward: true, scale: 3, desc: 'Reward: reach Friend' },
    royal: { cat: 'acc', slot: 'head', name: 'Royal Crown', icon: 'royal', price: 0, reward: true, pos: 'top', scale: 3, desc: 'Reward: reach Best Friend' },
    // Furniture & decor
    bed: { cat: 'furn', name: 'Cat Bed', icon: 'bed', price: 120, place: 'floor', scale: 5, spot: { dx: 4, dy: -20, act: 'bed' }, desc: 'Naps restore energy faster' },
    sofa: { cat: 'furn', name: 'Lavender Sofa', icon: 'sofa', price: 300, place: 'floor', scale: 4, spot: { dx: 0, dy: -44, act: 'sofa' }, desc: 'She will claim it' },
    cattree: { cat: 'furn', name: 'Cat Tree', icon: 'cattree', price: 350, place: 'floor', scale: 4, spot: { dx: 4, dy: -182, act: 'high' }, desc: 'A lookout tower' },
    perch: { cat: 'furn', name: 'Window Perch', icon: 'perch', price: 200, place: 'wall', scale: 5, spot: { dx: 0, dy: -44, act: 'high' }, desc: 'Wall shelf for bird-watching' },
    bowl: { cat: 'furn', name: 'Food Bowl', icon: 'bowl', price: 40, place: 'floor', scale: 4, spot: { dx: 40, dy: 3, act: 'bowl' }, desc: 'She eats here' },
    plant: { cat: 'furn', name: 'Potted Plant', icon: 'plant', price: 60, place: 'floor', scale: 4, desc: 'A little greenery' },
    monstera: { cat: 'furn', name: 'Monstera', icon: 'monstera', price: 90, place: 'floor', scale: 4, desc: 'Big leafy friend' },
    rug_pink: { cat: 'furn', name: 'Pink Rug', icon: 'rug_pink', price: 100, place: 'rug', scale: 5, desc: 'Soft round rug' },
    rug_blue: { cat: 'furn', name: 'Blue Rug', icon: 'rug_blue', price: 100, place: 'rug', scale: 5, desc: 'Cloud-blue rug' },
    painting: { cat: 'furn', name: 'Cat Painting', icon: 'painting', price: 80, place: 'wall', scale: 5, desc: 'Wall art of a familiar face' },
    clock: { cat: 'furn', name: 'Wall Clock', icon: 'clock', price: 90, place: 'wall', scale: 4, desc: 'Tick tock' },
    lights: { cat: 'furn', name: 'Fairy Lights', icon: 'lights', price: 110, place: 'wall', scale: 4, desc: 'Twinkly wall decoration' }
  };

  const SHOP_TABS = [
    { id: 'food', label: 'Food' }, { id: 'toy', label: 'Toys' },
    { id: 'acc', label: 'Accessories' }, { id: 'furn', label: 'Furniture' }
  ];

  // Daily missions: 3 fixed + 2 rotating each day
  const MISSIONS = {
    feed: { text: 'Feed {cat} 2 times', goal: 2, reward: 30, fixed: true },
    play: { text: 'Play together 3 times', goal: 3, reward: 40, fixed: true },
    pet: { text: 'Pet {cat} 5 times', goal: 5, reward: 30, fixed: true },
    treat: { text: 'Give a treat (fish, chicken or snack)', goal: 1, reward: 25 },
    toys: { text: 'Play with 2 different toys', goal: 2, reward: 35 },
    nap: { text: 'Let {cat} take a nap', goal: 1, reward: 25 },
    place: { text: 'Decorate: place or move furniture', goal: 1, reward: 20 },
    buy: { text: 'Buy something from the shop', goal: 1, reward: 20 },
    dress: { text: 'Dress {cat} in an accessory', goal: 1, reward: 20 }
  };
  const MISSION_BONUS = 60;

  const LEVELS = [
    { id: 'stranger', name: 'Stranger', min: 0, reward: 0, perk: 'Cautious. Often ignores you.' },
    { id: 'familiar', name: 'Familiar', min: 25, reward: 100, perk: 'Follows your cursor and comes to say hi.' },
    { id: 'friend', name: 'Friend', min: 50, reward: 200, item: 'heart_collar', perk: 'Brings you little gifts of coins.' },
    { id: 'best', name: 'Best Friend', min: 80, reward: 400, item: 'royal', perk: 'Love reactions when petted. Rarely ignores you.' }
  ];

  const STARTER = {
    coins: 500,
    food: { food_basic: 3, chicken: 1 },
    toys: ['yarn'],
    furniture: [
      { id: 'rug_pink', x: 470, y: 548 },
      { id: 'bed', x: 200, y: 520 },
      { id: 'bowl', x: 640, y: 560 },
      { id: 'plant', x: 900, y: 470 },
      { id: 'painting', x: 290, y: 230 }
    ]
  };


  // eye anchors for face accessories: [x, y, rotation, profile(1 = side view)]
  const EYES = {"0":[113,121,0,0],"1":[107,119,0,0],"2":[103,116,0,0],"3":[98,127,0,0],"4":[102,122,0,0],"5":[98,118,0,0],"6":[142,136,0,1],"7":[139,130,0,1],"8":[139,119,0,1],"9":[110,114,0,0],"10":[87,161,0,0],"11":[76,168,-22,0],"12":[102,138,8,0],"13":[94,108,0,1],"14":[101,135,0,0],"15":[100,114,-15,0],"16":[110,110,0,0],"17":[104,110,0,0],"18":[108,108,0,0],"19":[114,128,0,0],"20":[110,146,0,0],"21":[110,104,-25,0],"22":[105,124,0,0],"23":null,"24":[121,169,0,0],"25":[78,183,0,0],"26":[99,122,0,0],"27":[103,119,0,0],"28":[110,100,0,0],"29":[78,130,0,0],"30":[98,92,0,0],"31":[88,92,-10,0],"32":[95,100,0,0],"33":[100,90,0,0],"34":[108,70,0,1],"35":null};

  Object.assign(ITEMS, {
    // ---- more accessories ----
    glasses: { cat: 'acc', slot: 'face', name: 'Round Glasses', icon: 'glasses', price: 90, scale: 3, desc: 'Very scholarly' },
    shades: { cat: 'acc', slot: 'face', name: 'Heart Shades', icon: 'shades', price: 120, scale: 3, desc: 'Too cool' },
    scarf_red: { cat: 'acc', slot: 'neck', name: 'Red Scarf', icon: 'scarf_red', price: 110, scale: 3, desc: 'Warm and fluffy' },
    scarf_stripe: { cat: 'acc', slot: 'neck', name: 'Striped Scarf', icon: 'scarf_stripe', price: 110, scale: 3, desc: 'Pastel knit stripes' },
    santa: { cat: 'acc', slot: 'head', name: 'Santa Hat', icon: 'santa', price: 140, pos: 'top', scale: 3, desc: 'Ho ho meow' },
    witch: { cat: 'acc', slot: 'head', name: 'Witch Hat', icon: 'witch', price: 160, pos: 'top', scale: 3, desc: 'A black cat\'s classic' },
    beret: { cat: 'acc', slot: 'head', name: 'Pink Beret', icon: 'beret', price: 120, pos: 'top', scale: 3, desc: 'Artist vibes' },
    star_clip: { cat: 'acc', slot: 'head', name: 'Star Clip', icon: 'star_clip', price: 70, pos: 'ear', scale: 3, desc: 'A little gold star' },
    bandana: { cat: 'acc', slot: 'neck', name: 'Park Bandana', icon: 'bandana', price: 0, reward: true, scale: 3, desc: 'Gift from Mei' },
    daisy: { cat: 'acc', slot: 'head', name: 'Daisy Clip', icon: 'daisy', price: 0, reward: true, pos: 'ear', scale: 3, desc: 'Gift from Aiko' },

    // ---- furniture sets ----
    fireplace: { cat: 'furn', set: 'winter', name: 'Fireplace', icon: 'fireplace', price: 280, place: 'floor', scale: 4, spot: { dx: 0, dy: 26, act: 'warm' }, desc: 'Crackling and cozy' },
    armchair: { cat: 'furn', set: 'winter', name: 'Knit Armchair', icon: 'armchair', price: 220, place: 'floor', scale: 4, spot: { dx: 0, dy: -40, act: 'sofa' }, desc: 'Chunky knit, cat approved' },
    snowman: { cat: 'furn', set: 'winter', name: 'Snowman Plush', icon: 'snowman', price: 90, place: 'floor', scale: 4, desc: 'Never melts' },
    xmastree: { cat: 'furn', set: 'winter', name: 'Holiday Tree', icon: 'xmastree', price: 250, place: 'floor', scale: 4, desc: 'Try not to climb it' },
    wreath: { cat: 'furn', set: 'winter', name: 'Wreath', icon: 'wreath', price: 80, place: 'wall', scale: 4, desc: 'Festive wall wreath' },
    cafe_table: { cat: 'furn', set: 'cafe', name: 'Cafe Table', icon: 'cafe_table', price: 160, place: 'floor', scale: 4, spot: { dx: 0, dy: -72, act: 'high' }, desc: 'She sits on it, obviously' },
    coffee_bar: { cat: 'furn', set: 'cafe', name: 'Coffee Bar', icon: 'coffee_bar', price: 260, place: 'floor', scale: 4, spot: { dx: 30, dy: -86, act: 'high' }, desc: 'Espresso machine included' },
    menu_board: { cat: 'furn', set: 'cafe', name: 'Menu Board', icon: 'menu_board', price: 90, place: 'wall', scale: 4, desc: 'Today: fish latte' },
    pendant: { cat: 'furn', set: 'cafe', name: 'Pendant Lamp', icon: 'pendant', price: 100, place: 'wall', scale: 4, desc: 'Warm hanging light' },
    flower_bed: { cat: 'furn', set: 'garden', name: 'Flower Bed', icon: 'flower_bed', price: 120, place: 'floor', scale: 4, desc: 'Tulips and daisies' },
    bird_bath: { cat: 'furn', set: 'garden', name: 'Bird Bath', icon: 'bird_bath', price: 150, place: 'floor', scale: 4, desc: 'No birds were harmed' },
    hanging_plant: { cat: 'furn', set: 'garden', name: 'Hanging Planter', icon: 'hanging_plant', price: 100, place: 'wall', scale: 4, desc: 'Trailing ivy' },
    bench: { cat: 'furn', set: 'garden', name: 'Garden Bench', icon: 'bench', price: 200, place: 'floor', scale: 4, spot: { dx: 10, dy: -44, act: 'sofa' }, desc: 'A sunny bench' },

    // ---- room themes ----
    wall_pink: { cat: 'room', kind: 'wall', name: 'Pink Dots Wallpaper', icon: 'wall_pink', price: 0, starter: true, desc: 'The original' },
    wall_mint: { cat: 'room', kind: 'wall', name: 'Mint Stripes', icon: 'wall_mint', price: 120, desc: 'Fresh mint stripes' },
    wall_lav: { cat: 'room', kind: 'wall', name: 'Lavender Stars', icon: 'wall_lav', price: 120, desc: 'Tiny stars everywhere' },
    wall_berry: { cat: 'room', kind: 'wall', name: 'Strawberry Wallpaper', icon: 'wall_berry', price: 150, desc: 'Sweet berry print' },
    wall_cabin: { cat: 'room', kind: 'wall', name: 'Cabin Wood Panels', icon: 'wall_cabin', price: 180, desc: 'Log cabin warmth' },
    wall_night: { cat: 'room', kind: 'wall', name: 'Starry Night', icon: 'wall_night', price: 200, desc: 'Deep navy with stars' },
    floor_wood: { cat: 'room', kind: 'floor', name: 'Honey Wood Floor', icon: 'floor_wood', price: 0, starter: true, desc: 'The original' },
    floor_check: { cat: 'room', kind: 'floor', name: 'Checker Tiles', icon: 'floor_check', price: 120, desc: 'Pink and cream tiles' },
    floor_tatami: { cat: 'room', kind: 'floor', name: 'Tatami Mats', icon: 'floor_tatami', price: 150, desc: 'Soft woven straw' },
    floor_carpet: { cat: 'room', kind: 'floor', name: 'Cloud Carpet', icon: 'floor_carpet', price: 120, desc: 'Fluffy blue carpet' },
    floor_walnut: { cat: 'room', kind: 'floor', name: 'Walnut Planks', icon: 'floor_walnut', price: 150, desc: 'Dark and cozy' },
    view_hills: { cat: 'room', kind: 'view', name: 'Green Hills View', icon: 'view_hills', price: 0, starter: true, desc: 'The original' },
    view_city: { cat: 'room', kind: 'view', name: 'City View', icon: 'view_city', price: 150, desc: 'Rooftops and lights' },
    view_sakura: { cat: 'room', kind: 'view', name: 'Sakura View', icon: 'view_sakura', price: 180, desc: 'Cherry blossoms' },
    view_beach: { cat: 'room', kind: 'view', name: 'Beach View', icon: 'view_beach', price: 180, desc: 'Sea and sand' },
    view_snow: { cat: 'room', kind: 'view', name: 'Snowy View', icon: 'view_snow', price: 200, desc: 'Falling snow outside' }
  });
  ITEMS.bed.set = ITEMS.sofa.set = ITEMS.cattree.set = ITEMS.perch.set = ITEMS.bowl.set = ITEMS.plant.set = ITEMS.monstera.set =
    ITEMS.rug_pink.set = ITEMS.rug_blue.set = ITEMS.painting.set = ITEMS.clock.set = ITEMS.lights.set = 'basics';

  const SETS = {
    basics: { name: 'Basics' },
    winter: { name: 'Cozy Winter Set', bonus: 'Complete set: Kopy stays happier' },
    cafe: { name: 'Cat Cafe Set', bonus: 'Complete set: Kopy stays happier' },
    garden: { name: 'Garden Set', bonus: 'Complete set: Kopy stays happier' }
  };

  SHOP_TABS.push({ id: 'room', label: 'Room' });

  Object.assign(MISSIONS, {
    game: { text: 'Play a minigame', goal: 1, reward: 25 },
    park: { text: 'Take {cat} to the park', goal: 1, reward: 30 },
    friend: { text: 'Chat with an owner at the park', goal: 1, reward: 20 }
  });

  const MINIGAMES = {
    rhythm: { name: 'Rhythm Tap', icon: 'note', energy: 8, desc: 'Tap to the beat of your music while your pet dances!', max: 120 },
    chef: { name: 'Pet Chef', icon: 'chef', energy: 6, desc: 'Cook each order in the right sequence. Hurry!', max: 110 },
    memory: { name: 'Memory Match', icon: 'sym_heart', energy: 5, desc: 'Flip cards and match the symbols.', max: 90 }
  };
  const CHEF = [{ id: 'fish', name: 'Fish' }, { id: 'chicken', name: 'Chicken' }, { id: 'egg', name: 'Egg' }, { id: 'rice', name: 'Rice' }, { id: 'shrimp', name: 'Shrimp' }, { id: 'tuna', name: 'Tuna' }, { id: 'milk', name: 'Milk' }, { id: 'catnip', name: 'Catnip' }];
  // detected beat times (seconds) for Rhythm Tap, first ~60s of each track
  const BEATS = {"parade":[1.254,1.858,2.461,3.065,3.669,4.272,4.876,5.48,6.107,6.711,7.338,7.941,8.545,9.149,9.752,10.356,10.96,11.54,12.121,12.794,13.398,14.002,14.605,15.232,15.836,16.44,17.043,17.647,18.251,18.878,19.482,20.108,20.712,21.316,21.92,22.547,23.15,23.754,24.358,24.961,25.565,26.192,26.796,27.4,28.003,28.63,29.234,29.838,30.441,31.068,31.672,32.276,32.879,33.483,34.087,34.691,35.294,35.898,36.502,37.129,37.732,38.336,38.94,39.567,40.171,40.774,41.378,41.982,42.585,43.212,43.816,44.42,45.023,45.65,46.254,46.858,47.462,48.089,48.692,49.296,49.83,50.434,51.037,51.711,52.338,52.895,53.545,54.149,54.753,55.356,55.96,56.587,57.191,57.794,58.421,59.048,59.652,60.256,60.86,61.463],"pecan":[0.813,1.277,1.741,2.206,2.67,3.135,3.599,4.04,4.505,4.969,5.433,5.898,6.362,6.827,7.291,7.755,8.22,8.684,9.125,9.59,10.054,10.519,10.983,11.424,11.889,12.353,12.817,13.282,13.746,14.211,14.675,15.139,15.604,16.068,16.509,16.974,17.438,17.903,18.367,18.831,19.273,19.737,20.201,20.666,21.13,21.595,22.059,22.523,22.965,23.429,23.893,24.358,24.822,25.287,25.751,26.215,26.68,27.144,27.585,28.05,28.514,28.979,29.443,29.907,30.372,30.836,31.277,31.742,32.206,32.67,33.135,33.576,34.04,34.505,34.969,35.434,35.898,36.362,36.827,37.291,37.756,38.197,38.661,39.126,39.59,40.054,40.519,40.983,41.424,41.889,42.353,42.818,43.282,43.746,44.211,44.675,45.14,45.604,46.045,46.51,46.974,47.438,47.903,48.367,48.832,49.273,49.737,50.202,50.666,51.13,51.595,52.059,52.5,52.965,53.429,53.894,54.358,54.822,55.287,55.751,56.216,56.657,57.121,57.585,58.05,58.514,58.979,59.443,59.907,60.372,60.813,61.277,61.742],"energetic":[1.022,1.672,2.322,2.972,3.622,4.272,4.923,5.573,6.223,6.873,7.523,8.173,8.824,9.474,10.124,10.774,11.424,12.074,12.725,13.351,14.002,14.652,15.302,15.952,16.602,17.252,17.903,18.553,19.203,19.853,20.503,21.153,21.804,22.454,23.104,23.754,24.404,25.031,25.681,26.331,26.982,27.632,28.282,28.932,29.582,30.372,30.952,31.533,32.183,32.833,33.483,34.133,34.76,35.41,36.061,36.711,37.361,38.011,38.661,39.311,39.962,40.612,41.262,41.912,42.562,43.189,43.839,44.489,45.14,45.79,46.44,47.09,47.74,48.39,48.948,49.505,50.155,50.805,51.479,52.152,52.918,53.568,54.219,54.869,55.519,56.169,56.819,57.469,58.12,58.77,59.42,60.07,60.72,61.37],"party":[0.209,0.72,1.37,2.02,2.67,3.344,3.994,4.644,5.294,5.944,6.594,7.245,7.895,8.545,9.195,9.845,10.519,11.169,11.819,12.469,13.119,13.769,14.42,15.07,15.72,16.37,17.02,17.67,18.344,18.971,19.644,20.294,20.944,21.595,22.245,22.895,23.545,24.195,24.845,25.496,26.146,26.819,27.469,28.119,28.77,29.42,30.07,30.72,31.393,32.02,32.67,33.321,33.994,34.644,35.294,35.944,36.595,37.245,37.895,38.545,39.195,39.845,40.519,41.169,41.819,42.469,43.119,43.77,44.42,45.07,45.72,46.37,47.02,47.671,48.344,48.994,49.644,50.294,50.945,51.618,52.268,52.895,53.545,54.195,54.846,55.496,56.146,56.819,57.469],"arcade":[0.186,0.697,1.207,1.741,2.252,2.763,3.274,3.785,4.296,4.807,5.317,5.828,6.339,6.85,7.361,7.872,8.382,8.893,9.404,9.915,10.426,10.937,11.378,11.819,12.307,12.817,13.328,13.839,14.35,14.861,15.372,15.882,16.393,16.904,17.415,17.926,18.437,18.947,19.458,19.969,20.48,21.014,21.502,22.036,22.547,23.057,23.568,24.079,24.59,25.101,25.612,26.122,26.633,27.144,27.655,28.166,28.677,29.187,29.698,30.209,30.72,31.231,31.742,32.253,32.763,33.274,33.785,34.296,34.807,35.318,35.828,36.339,36.85,37.361,37.872,38.383,38.893,39.404,39.915,40.449,40.96,41.471,41.958,42.493,43.003,43.514,44.025,44.536,45.047,45.558,46.068,46.579,47.09,47.601,48.112,48.623,49.133,49.644,50.155,50.666,51.177,51.688,52.198,52.709,53.22,53.731,54.242,54.753,55.263,55.774,56.285,56.796,57.307,57.818,58.329,58.839,59.35,59.861,60.372,60.883,61.394,61.904]};
  const GAME_FULL_PAYS = 5; // full coins for the first plays each day, then half

  // park characters (cats are recolours of the same sprite sheet)
  const PARK = {
    owners: {
      mei: { name: 'Mei', cat: 'mochi', look: { hair: '#5a3a2e', skin: '#f6d2b8', top: '#f4a6c0', bottom: '#7fa6cc', acc: 'bun' },
        spot: [170, 560], intro: 'Hi hi! This is Mochi. She never stops moving!',
        lines: [['Nice day for the park, huh?', 'Mochi chased a leaf for ten minutes this morning.'], ['Your cat is SO cute. That black fur is so shiny!', 'I study design at the uni nearby. Mochi is my study buddy.'], ['You two should come by more often!', 'Mochi gets grumpy on days you don\'t visit, I swear.'], ['Honestly you\'re my favourite park friend.', 'I made Kopy something. Hope she likes bandanas!']],
        gift: { 2: 'bandana', 5: 200 } },
      tan: { name: 'Mr. Tan', cat: 'pepper', look: { hair: '#d8d8e0', skin: '#e8c2a0', top: '#7d9a7a', bottom: '#5b4a3e', acc: 'cap' },
        spot: [840, 455], sit: true, intro: 'Hm? Ah. This is Pepper. He doesn\'t like most people.',
        lines: [['Good morning.', 'Pepper and I come here every day at nine.'], ['Pepper has been sniffing around your cat. That\'s rare.', 'I used to be a train conductor, you know. 32 years.'], ['Here, have the crossword. I\'m stuck on 7 down.', 'Pepper sleeps on my newspaper. Every. Single. Day.'], ['You\'re good company, young one.', 'Pepper would never admit it, but he likes Kopy.']],
        gift: { 3: 150, 5: 200 } },
      aiko: { name: 'Aiko', cat: 'snow', look: { hair: '#2e2a3c', skin: '#f8dcc8', top: '#c7b6f0', bottom: '#4a3b5c', acc: 'beret' },
        spot: [330, 460], intro: 'Oh! Sorry, I was sketching. This is Snow. She\'s a bit shy.',
        lines: [['...', 'I\'m drawing the pond today.'], ['Can I sketch your cat sometime?', 'Snow only comes out when it\'s quiet.'], ['I drew Kopy last week! She was a great model.', 'Snow hid behind me the first time. Now look at her.'], ['Thank you for being patient with us.', 'I made you this little clip. Daisies suit Kopy.']],
        gift: { 2: 'daisy', 5: 200 } },
      sam: { name: 'Sam', cat: 'biscuit', look: { hair: '#c98a3e', skin: '#d9a47e', top: '#f0b03f', bottom: '#4f7fc4', acc: 'none' },
        spot: [660, 565], intro: 'Yo! This lazy loaf is Biscuit. He\'s mostly asleep.',
        lines: [['Hey hey!', 'I\'m a barista. Biscuit naps behind the counter.'], ['Biscuit walked a whole three metres today. Record!', 'Want a free latte sometime? On the house.'], ['Kopy is the only cat Biscuit wakes up for.', 'Our cafe is getting a cat corner. Inspired by you two.'], ['Best park buddies!', 'Here, tips from the cafe. Buy Kopy something nice.']],
        gift: { 3: 120, 5: 200 } }
    },
    cats: {
      mochi: { name: 'Mochi', sheet: 'assets/cat-orange.png', mood: 'playful', owner: 'mei' },
      pepper: { name: 'Pepper', sheet: 'assets/cat-grey.png', mood: 'grumpy', owner: 'tan' },
      snow: { name: 'Snow', sheet: 'assets/cat-white.png', mood: 'shy', owner: 'aiko' },
      biscuit: { name: 'Biscuit', sheet: 'assets/cat-cream.png', mood: 'sleepy', owner: 'sam' }
    }
  };


  // ---------- care ----------
  Object.assign(ITEMS, {
    brush: { cat: 'care', tool: true, name: 'Grooming Brush', icon: 'brush', price: 0, starter: true, desc: 'Stroke her with it. +cleanliness' },
    shampoo: { cat: 'care', name: 'Cat Shampoo', icon: 'shampoo', price: 25, desc: 'For one bath. She will NOT enjoy it' },
    medicine: { cat: 'care', name: 'Cold Medicine', icon: 'medicine', price: 60, desc: 'Cures a cold. +15 health' },
    vitamins: { cat: 'care', name: 'Vitamins', icon: 'vitamins', price: 35, desc: '+10 health, +5 energy. Halves sickness risk today' },
    litter: { cat: 'furn', set: 'basics', name: 'Litter Box', icon: 'litter', price: 80, place: 'floor', scale: 4, spot: { dx: 0, dy: -4, act: 'litter' }, desc: 'Scoop it daily (click it)' }
  });
  SHOP_TABS.splice(1, 0, { id: 'care', label: 'Care' });
  STARTER.furniture.push({ id: 'litter', x: 830, y: 590 });
  STARTER.care = { brush: 1, shampoo: 1, medicine: 1 };
  const VET_COST = 100;
  Object.assign(MISSIONS, {
    brush: { text: 'Brush {cat}', goal: 1, reward: 20 },
    scoop: { text: 'Scoop the litter box', goal: 1, reward: 20 }
  });

  // ---------- town update ----------
  // treasures found on walks: where they turn up, how common (weight) and what the shop pays
  const TREASURES = {
    t_leaf: { name: 'Maple Leaf', where: 'park', w: 30, price: 6 },
    t_acorn: { name: 'Acorn', where: 'park', w: 26, price: 6 },
    t_feather: { name: 'Blue Feather', where: 'park', w: 12, price: 14 },
    t_clover: { name: 'Four-Leaf Clover', where: 'park', w: 3, price: 45 },
    t_pebble: { name: 'Shiny Pebble', where: 'both', w: 20, price: 5 },
    t_shell: { name: 'Seashell', where: 'beach', w: 30, price: 8 },
    t_starfish: { name: 'Starfish', where: 'beach', w: 16, price: 15 },
    t_seaglass: { name: 'Sea Glass', where: 'beach', w: 9, price: 25 },
    t_pearl: { name: 'Pearl', where: 'beach', w: 2, price: 80 },
    t_coin: { name: 'Old Gold Coin', where: 'both', w: 5, price: 40 },
    t_key: { name: 'Old Key', where: 'park', w: 4, price: 50 },
    t_gem: { name: 'Gemstone', where: 'both', w: 1, price: 120 }
  };
  const FINDS_PER_DAY = 10;
  const SHOP_NPC = {
    name: 'Mrs. Plum',
    hello: ['Welcome to Plum\'s Pet Shop!', 'Oh, it\'s Kopy! Come in, come in.', 'Fresh stock today, dearie.'],
    chat: ['I\'ve run this shop for thirty years. Cats are my favourite customers.', 'Kopy always heads straight for the toy shelf.', 'The beach is lovely this time of year. Kopy might find a pearl!', 'If you find treasures on your walks, I\'ll buy them off you.', 'My cat Plumpkin is asleep in the back. He\'s twenty pounds of fluff.'],
    sample: 'Here\'s a free sample for Kopy. Don\'t tell the other customers!'
  };
  Object.assign(MISSIONS, {
    treasure: { text: 'Find a treasure on a walk', goal: 1, reward: 25 },
    beach: { text: 'Take {cat} to the beach', goal: 1, reward: 25 }
  });

  // people sprite sheet: 170x160 cells; columns idle1, idle2, talk, portrait (140x128 at +15,+16)
  const PEOPLE = { src: 'assets/people.png', cw: 170, ch: 160, w: 680, h: 800, row: { mei: 0, tan: 1, aiko: 2, sam: 3, plum: 4 } };

  window.GameData = { PEOPLE, TREASURES, FINDS_PER_DAY, SHOP_NPC, VET_COST, ATLAS, ANCHORS, EYES, ANIMS, ITEMS, SETS, SHOP_TABS, MISSIONS, MISSION_BONUS, LEVELS, STARTER, MINIGAMES, CHEF, BEATS, GAME_FULL_PAYS, PARK };
})();
