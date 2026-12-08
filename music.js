/* Background music: two looping tracks, saved choice and volume.
   Browsers block sound until the player interacts, so music starts on the first click or key press. */
(function () {
  const TRACKS = [
    { id: 'parade', name: 'Pixeltown Color Parade', src: 'assets/music/pixeltown-color-parade.mp3' },
    { id: 'pecan', name: 'Boogie Pecan Pie', src: 'assets/music/boogie-pecan-pie.mp3' }
  ];
  // Rhythm Tap song list: the two room tracks plus three game-only tracks.
  // level 1-3 sets the stars shown and how many off-beat notes appear.
  const RHYTHM = [
    { id: 'parade', name: 'Pixeltown Color Parade', src: TRACKS[0].src, level: 1, color: '#ffc2d6' },
    { id: 'party', name: 'Pixel Party', src: 'assets/music/pixel-party.mp3', level: 1, color: '#c8f0e6' },
    { id: 'energetic', name: 'Energetic Chiptune', src: 'assets/music/energetic-chiptune.mp3', level: 2, color: '#ffe9a8' },
    { id: 'arcade', name: 'Arcade Beat', src: 'assets/music/arcade-beat.mp3', level: 2, color: '#d6ccff' },
    { id: 'pecan', name: 'Boogie Pecan Pie', src: TRACKS[1].src, level: 3, color: '#ffd1b3' }
  ];
  let audio = null, unlocked = false;
  const G = () => window.GameState;
  const set = () => G().s.settings;

  function current() { return TRACKS.find(t => t.id === set().music) || null; }

  function apply() {
    const tr = current();
    if (!audio) { audio = new Audio(); audio.loop = true; audio.preload = 'auto'; }
    audio.volume = Math.max(0, Math.min(1, set().musicVol));
    if (!tr) { audio.pause(); return sync(); }
    const want = new URL(tr.src, location.href).href;
    if (audio.src !== want) { audio.src = tr.src; audio.currentTime = 0; }
    if (unlocked && !document.hidden && !suspended) audio.play().catch(() => {});
    sync();
  }

  function setTrack(id) {
    if (id !== 'off') set().lastMusic = id;
    set().music = id; G().save(true); apply();
  }
  function setVolume(v) { set().musicVol = v; G().save(); if (audio) audio.volume = v; }
  function toggle() { setTrack(set().music === 'off' ? (set().lastMusic || TRACKS[0].id) : 'off'); }

  // HUD button state
  function sync() {
    const b = document.getElementById('btn-music'); if (!b) return;
    const on = set().music !== 'off';
    b.classList.toggle('off', !on);
    b.title = on ? `Music: ${current().name} (click to mute)` : 'Music off (click to play)';
  }

  function init() {
    const s = set();
    if (!s.music) s.music = TRACKS[0].id;
    if (s.musicVol == null) s.musicVol = 0.35;
    const unlock = () => {
      if (unlocked) return; unlocked = true;
      apply();
      window.removeEventListener('pointerdown', unlock, true); window.removeEventListener('keydown', unlock, true);
    };
    window.addEventListener('pointerdown', unlock, true); window.addEventListener('keydown', unlock, true);
    document.addEventListener('visibilitychange', () => {
      if (!audio) return;
      if (document.hidden) audio.pause(); else if (unlocked && current() && !suspended) audio.play().catch(() => {});
    });
    const b = document.getElementById('btn-music');
    if (b) b.addEventListener('click', e => { e.stopPropagation(); unlocked = true; toggle(); UI.toast(set().music === 'off' ? 'Music off' : `Now playing: ${current().name}`); });
    apply();
  }

  // minigames that play their own copy of a track pause the background music
  let suspended = false;
  function suspend() { suspended = true; if (audio) audio.pause(); }
  function resumeBg() { suspended = false; apply(); }

  window.Music = { TRACKS, RHYTHM, suspend, resumeBg, init, setTrack, setVolume, toggle, current, get playing() { return !!audio && !audio.paused; }, get time() { return audio ? audio.currentTime : 0; }, get loop() { return !!audio && audio.loop; } };
})();
