// Turkey Run — screenshot staging. Opening the game with ?shot=title,
// ?shot=play, ?shot=kitchen or ?shot=end puts it into a composed, lively
// moment so the maker's screenshots show the real game at its best. The
// live game never reads this file's presets unless the query is present.
(function (global) {
  'use strict';

  var game = global.TurkeyRunGame;
  if (!game) return;

  var params = new URLSearchParams(global.location.search);
  var shot = params.get('shot');
  if (!shot) return;

  var CFG = global.TurkeyRunConfig;
  var World = global.TurkeyRunWorld;
  var state = game.state;

  function placeObstacles(specs) {
    state.obstacles = specs.map(function (s) {
      return {
        kind: s[0], x: s[1], y: s[2],
        w: World.HAZARDS[s[0]].w, h: World.HAZARDS[s[0]].h,
        vx: s[0] === 'knife' ? 120 : 0,
        spin: s[0] === 'knife' ? 2.5 : 0,
        angle: s[0] === 'knife' ? 0.5 : 0,
        bobPhase: 0, passed: false,
      };
    });
  }

  function placePickups(specs) {
    state.pickups = specs.map(function (s) {
      return { kind: s[0], x: s[1], y: s[2], r: 14, bobPhase: 0, bob: 0, taken: false };
    });
  }

  if (shot === 'play') {
    // Mid-farmyard run: turkey dodging a hay bale and a knife, corn ahead,
    // the farmer a little way behind.
    game.resetRun();
    state.distance = 132;
    state.score = 1840;
    state.turkey.y = 300;
    state.farmer.gap = 120;
    state.farmer.x = state.turkey.x - state.farmer.gap - 46;
    state.farmer.y = 320;
    placeObstacles([['hay', 560, 300], ['knife', 760, 210], ['fence', 880, 380]]);
    placePickups([['corn', 430, 250], ['corn', 470, 290], ['corn', 510, 250]]);
    state.bannerAlpha = 0;
    // Freeze the action for a clean shot: keep rendering, stop updating.
    state.frozen = true;
    state.bannerText = '';
  } else if (shot === 'kitchen') {
    // Deep in the kitchen: an oven glowing, a knife sweeping, the farmer
    // close behind and only one heart left — the tense moment.
    game.resetRun();
    state.distance = 1050;
    state.score = 12840;
    state.stageIdx = 2;
    state.turkey.y = 330;
    state.turkey.lives = 1;
    state.farmer.gap = 52;
    state.farmer.x = state.turkey.x - state.farmer.gap - 46;
    state.farmer.y = 350;
    placeObstacles([['oven', 700, 360], ['knife', 520, 190], ['pot', 880, 300]]);
    placePickups([['feather', 430, 240]]);
    state.bannerText = 'THE KITCHEN';
    state.bannerAlpha = 0.9;
    state.frozen = true;
  } else if (shot === 'end') {
    // The caught end screen after a long run.
    game.resetRun();
    state.distance = 1187;
    state.score = 15420;
    state.best = 1187;
    state.turkey.lives = 0;
    game.endRun('caught');
  }
  // ?shot=title needs nothing: the game already opens on the title screen.
})(typeof window !== 'undefined' ? window : globalThis);
