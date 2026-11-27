// Turkey Run — tuning constants, stage definitions and the seeded random
// helper. Every number that shapes how the game feels lives here so the
// rest of the code reads like the design, not a pile of magic numbers.
(function (global) {
  'use strict';

  var TurkeyRunConfig = {
    // Canvas the game draws into (CSS scales it to the window).
    VIEW_W: 960,
    VIEW_H: 540,

    // The turkey runs in this band of the screen.
    FLOOR_TOP: 96,
    FLOOR_BOTTOM: 508,
    TURKEY_X: 200,
    TURKEY_RADIUS: 26,

    // Forward motion: metres per second at base speed, and how the world
    // speeds up as the turkey gets further from the farm.
    BASE_SPEED: 150,
    MAX_SPEED: 265,
    ESCAPE_DISTANCE: 1500,

    // The farmer starts this far behind the turkey (pixels of gap). When
    // the gap hits zero the turkey is caught.
    FARMER_START_GAP: 150,
    FARMER_CATCH_GAP: 0,
    // Farmer gains ground per second while the turkey dawdles, and loses
    // ground when the turkey eats corn or dashes.
    FARMER_CREEP: 9,
    FARMER_HIT_LUNGE: 46,
    FARMER_CORN_PUSHBACK: 14,
    FARMER_DASH_PUSHBACK: 6,

    // Lives, dash and pickups.
    START_LIVES: 3,
    DASH_SPEED: 460,
    DASH_TIME: 0.22,
    DASH_COOLDOWN: 1.1,
    INVULN_TIME: 1.6,
    CORN_SCORE: 100,
    FEATHER_SCORE: 500,
    SHIELD_TIME: 5,

    // Stages of the escape, by distance in metres. Each stage changes the
    // palette, the hazards that spawn and how fast they come.
    STAGES: [
      { name: 'THE FARMYARD', from: 0,    sky: '#f7c873', ground: '#c98f4e', grass: '#7fae4c' },
      { name: 'THE CORNFIELD', from: 400, sky: '#f2b95e', ground: '#b57a35', grass: '#c9a227' },
      { name: 'THE KITCHEN',   from: 900, sky: '#e8a34c', ground: '#8a5a3b', grass: '#a8542e' },
    ],

    // Spawn pacing (seconds between spawns at the start, shrinking with
    // distance so the run gets harder).
    SPAWN_START: 1.15,
    SPAWN_END: 0.55,
  };

  // Small deterministic random generator (mulberry32). The live game seeds
  // it from the clock; the screenshot helper seeds it with a fixed value
  // so a staged shot always looks the same.
  function makeRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(value, low, high) {
    return value < low ? low : value > high ? high : value;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  global.TurkeyRunConfig = TurkeyRunConfig;
  global.TurkeyRunRng = makeRng;
  global.TurkeyRunClamp = clamp;
  global.TurkeyRunLerp = lerp;
})(typeof window !== 'undefined' ? window : globalThis);
