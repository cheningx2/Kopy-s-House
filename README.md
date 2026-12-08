# Kopy's Cozy Room: a virtual cat pet

Open `index.html` in any modern browser. No server or install needed. Progress saves automatically to your browser's localStorage.

## How to play
- **Pet**: click the cat, or hold the mouse button and stroke back and forth over her.
- **Feed / Play**: pick food or a toy from the tray. Treats (fish, chicken, special snack) also raise happiness.
- **Care menu**: nap/wake, brush, bath, scoop litter, medicine, vitamins and vet visits. The button flashes when something needs attention.
  - **Cleanliness** drops over time, faster after play and park trips. A dusty Kopy gets grumpy, and if it stays very low she can catch a cold.
  - **Litter box**: she uses it on her own about every 10 minutes. Scoop it (click the box, or Care → Scoop). At 3 uses unscooped, or with no box placed, she has an accident: click the mess to clean it.
  - **Brush**: choose Brush, then stroke her. **Bath**: a minigame (needs shampoo). Kopy starts with mud spots on her coat. Wet her, then scrub each mud spot until it falls off into the water (the water turns murky), rinse off the suds and dirty water, and towel her dry. Finish fast for up to 3 stars and bonus coins.
  - **Colds**: caused by dirt, hunger or low health. While sick she won't play, go out or do minigames. Cure with Cold Medicine, or a vet visit (100 coins) that restores full health and gives a health report. Vitamins halve the risk for a day.
- **Nap**: in the Care menu, available when energy is 85 or lower. She naps faster in her bed.
- **Music**: two looping tracks (Pixeltown Color Parade, Boogie Pecan Pie). The ♪ button at the top mutes and unmutes; pick the track and volume in Profile → Settings. Music starts after your first click (browsers block sound before that).
- **Backup**: Profile → Backup → Export save gives a code (or file) you can keep. Import save restores it on any browser.
- **Decorate**: drag furniture around. Hover an item for ⇆ (flip) and ✕ (put away). Press Done to save.
- Click placed furniture (bed, sofa, cat tree, perch, tunnel, scratching post) to send her to it.
- **Games**: Rhythm Tap (5 songs from Easy to Hard: Pixeltown Color Parade, Pixel Party, Energetic Chiptune, Arcade Beat, Boogie Pecan Pie. Catch the bubbles on the paw pads by tapping the lanes or pressing A S D / ← ↓ →; notes follow each song's real beat and your best score is kept per song), Pet Chef (tap ingredients in the order your pet asks; orders get longer, wrong taps cost 2 seconds; number keys 1-8 also work) and Memory Match (heart, star, diamond, clover, moon and music-note cards). Each costs energy. The first 5 games each day pay full coins, then half.
- **Go Out**: opens the town map. Tap a place and Kopy walks there:
  - **Plum's Pet Shop**: walk-in shop. Tap a shelf to browse, check the deals board (3 discounts a day, only at the shop), get one free sample a day from Mrs. Plum, and sell treasures.
  - **Park**: the regulars and their cats (chat, treats, playdates), plus sparkly dig spots.
  - **Beach**: waves (she hates wet paws), crabs to chase, and dig spots for shells, sea glass and pearls.
  Treasures (leaf, acorn, feather, clover, pebble, shells, starfish, sea glass, pearls, old gold coins, an old key and rare gemstones) go in the Profile album. Up to 10 digs a day. Use the Map / Home buttons at the top-left to move around.
- **Room customization**: Shop → Room for wallpapers, floors and window views (apply from Inventory → Room). Furniture comes in sets (Basics, Cozy Winter, Cat Cafe, Garden). Placing a full set slows how fast Kopy's happiness drops.
- **Accessories**: head, face (glasses) and neck slots.
- **Attention calls**: Kopy sometimes shows a blinking **!** (over her head and next to her name). Tap it. If she needs something (food, play, cleaning, the litter box, a nap or medicine), fix it within 5 minutes or it counts as a care mistake. If she's only calling for attention, Scold her to build discipline (fewer fake calls, less ignoring you); Praise spoils her. A day with no care mistakes earns bonus coins and builds a streak (Profile → Care record).
- **Missions**: daily check-in (streak bonus) plus 5 daily missions and an all-complete bonus.
- **Profile**: rename your cat, track stats, claim relationship rewards.
- **Kopy's poses**: eating from her bowl, digging, sitting in the litter box, scratching the post, sneezing when sick, wet in the bath, shaking dry, and walking away when she heads up the room.

Relationship levels come from affection: Stranger (0), Familiar (25, follows your cursor), Friend (50, leaves coin gifts on the floor), Best Friend (80, love reactions, rarely ignores you).

## Files
```
index.html          layout
css/style.css       pastel pixel UI
assets/cat-atlas.png  cat frames cropped from the original sprite sheet
assets/people.png   Mei, Mr. Tan, Aiko, Sam and Mrs. Plum (idle, talk, portrait)
assets/scenes/      painted town map, park, beach and shop backgrounds
assets/furn/        painted furniture, park bench, fountain and the shop's deals board
assets/items/       painted litter box (clean/dirty), scratching post, tunnel, mess, bathtub, bath tools, food/toy/care icons, treasures
assets/room/        painted wallpapers, floors, wall trim, curtained window and window views
assets/cat-*.png    park cats (orange, white, grey, cream), recoloured from the same sheet
js/pixelart.js      pixel-art icons and furniture (drawn in code)
js/pixelart2.js     expansion art: new accessories, furniture sets, wallpapers, floors, window views, park, owners
js/art.js           swaps in the painted furniture/room art over the code-drawn icons
js/data.js          sprite frames, animations, accessory anchors, shop items, missions, levels
js/state.js         save/load (localStorage), coins, inventory, missions, check-in
js/room.js          room rendering, decorate mode, effects, mobile camera
js/cat.js           cat sprite, accessories, AI behaviours, eating, toys, petting, sleep
js/minigames.js     Rhythm Tap, Pet Chef, Memory Match
js/care.js          cleanliness, litter box, accidents, brushing, bath, colds, medicine, vet
js/town.js          town map, walk-in pet shop, beach, treasure digging
js/attention.js     attention calls, care mistakes, discipline
js/pixelart4.js     town, beach, shop and treasure art
js/people.js        town people sprites and dialogue portraits
js/park.js          park scene, other cats, owners, dialogue, friendship
js/ui.js            HUD, trays, Shop / Inventory / Missions / Profile panels
js/main.js          stat simulation, player actions, offline catch-up, boot
```

To change balance (prices, stat effects, decay rates), edit `js/data.js` and `RATE` in `js/main.js`.
Reset progress from Profile → Reset game.
