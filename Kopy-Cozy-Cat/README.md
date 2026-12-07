# Kopy's Cozy Room: a virtual cat pet

Open `index.html` in any modern browser. No server or install needed. Progress saves automatically to your browser's localStorage.

## How to play
- **Pet**: click the cat, or hold the mouse button and stroke back and forth over her.
- **Feed / Play**: pick food or a toy from the tray. Treats (fish, chicken, special snack) also raise happiness.
- **Care menu**: nap/wake, brush, bath, scoop litter, medicine, vitamins and vet visits. The button flashes when something needs attention.
  - **Cleanliness** drops over time, faster after play and park trips. A dusty Kopy gets grumpy, and if it stays very low she can catch a cold.
  - **Litter box**: she uses it on her own about every 10 minutes. Scoop it (click the box, or Care → Scoop). At 3 uses unscooped, or with no box placed, she has an accident: click the mess to clean it.
  - **Brush**: choose Brush, then stroke her. **Bath**: a minigame (needs shampoo). Click and drag over your pet to Wash (shower), Lather (sponge, bubbles build up), Rinse (wash every bubble off) and Dry (towel). Finish fast for up to 3 stars and bonus coins. Stop ends it early with a partial clean.
  - **Colds**: caused by dirt, hunger or low health. While sick she won't play, go out or do minigames. Cure with Cold Medicine, or a vet visit (100 coins) that restores full health and gives a health report. Vitamins halve the risk for a day.
- **Nap**: in the Care menu, available when energy is 85 or lower. She naps faster in her bed.
- **Music**: two looping tracks (Pixeltown Color Parade, Boogie Pecan Pie). The ♪ button at the top mutes and unmutes; pick the track and volume in Profile → Settings. Music starts after your first click (browsers block sound before that).
- **Backup**: Profile → Backup → Export save gives a code (or file) you can keep. Import save restores it on any browser.
- **Decorate**: drag furniture around. Hover an item for ⇆ (flip) and ✕ (put away). Press Done to save.
- Click placed furniture (bed, sofa, cat tree, perch, tunnel, scratching post) to send her to it.
- **Games**: Rhythm Tap (tap 3 lanes or press A S D / ← ↓ → in time to either music track; notes follow the song's real beat), Pet Chef (tap ingredients in the order your pet asks; orders get longer, wrong taps cost 2 seconds; number keys 1-8 also work) and Memory Match (heart, star, diamond, clover, moon and music-note cards). Each costs energy. The first 5 games each day pay full coins, then half.
- **Go Out**: walk to the park. Three of four regulars visit each day (Mei & Mochi, Mr. Tan & Pepper, Aiko & Snow, Sam & Biscuit). Click an owner to chat, ask about their cat, give their cat a treat, or set up a playdate at 2 hearts. Owners give daily coins and gifts as hearts grow. Click their cats to have Kopy say hi.
- **Room customization**: Shop → Room for wallpapers, floors and window views (apply from Inventory → Room). Furniture comes in sets (Basics, Cozy Winter, Cat Cafe, Garden). Placing a full set slows how fast Kopy's happiness drops.
- **Accessories**: head, face (glasses) and neck slots.
- **Missions**: daily check-in (streak bonus) plus 5 daily missions and an all-complete bonus.
- **Profile**: rename your cat, track stats, claim relationship rewards.

Relationship levels come from affection: Stranger (0), Familiar (25, follows your cursor), Friend (50, leaves coin gifts on the floor), Best Friend (80, love reactions, rarely ignores you).

## Files
```
index.html          layout
css/style.css       pastel pixel UI
assets/cat-atlas.png  cat frames cropped from the original sprite sheet
assets/cat-*.png    park cats (orange, white, grey, cream), recoloured from the same sheet
js/pixelart.js      pixel-art icons and furniture (drawn in code)
js/pixelart2.js     expansion art: new accessories, furniture sets, wallpapers, floors, window views, park, owners
js/data.js          sprite frames, animations, accessory anchors, shop items, missions, levels
js/state.js         save/load (localStorage), coins, inventory, missions, check-in
js/room.js          room rendering, decorate mode, effects, mobile camera
js/cat.js           cat sprite, accessories, AI behaviours, eating, toys, petting, sleep
js/minigames.js     Treat Catch, Hide and Seek, Memory Match
js/care.js          cleanliness, litter box, accidents, brushing, bath, colds, medicine, vet
js/park.js          park scene, other cats, owners, dialogue, friendship
js/ui.js            HUD, trays, Shop / Inventory / Missions / Profile panels
js/main.js          stat simulation, player actions, offline catch-up, boot
```

To change balance (prices, stat effects, decay rates), edit `js/data.js` and `RATE` in `js/main.js`.
Reset progress from Profile → Reset game.
