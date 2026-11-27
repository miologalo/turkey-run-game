// Turkey Run — the world: which stage the turkey is in, what spawns, and
// how the run gets harder the further the turkey gets from the farm.
(function (global) {
  'use strict';

  var CFG = global.TurkeyRunConfig;
  var clamp = global.TurkeyRunClamp;

  // Hazard kinds, with the stage they first appear in and their size.
  var HAZARDS = {
    hay:    { w: 54, h: 44, stage: 0, weight: 3 },
    fence:  { w: 26, h: 78, stage: 0, weight: 2 },
    pumpkin:{ w: 46, h: 40, stage: 1, weight: 2 },
    pot:    { w: 48, h: 46, stage: 2, weight: 2 },
    oven:   { w: 96, h: 110, stage: 2, weight: 2 },
    knife:  { w: 74, h: 26, stage: 0, weight: 2, fast: true },
  };

  function stageIndexFor(distance) {
    var idx = 0;
    for (var i = 0; i < CFG.STAGES.length; i++) {
      if (distance >= CFG.STAGES[i].from) idx = i;
    }
    return idx;
  }

  function stageAt(distance) {
    return CFG.STAGES[stageIndexFor(distance)];
  }

  // How fast the world scrolls at this distance (px per second).
  function scrollSpeed(distance) {
    var t = clamp(distance / CFG.ESCAPE_DISTANCE, 0, 1);
    return CFG.BASE_SPEED + (CFG.MAX_SPEED - CFG.BASE_SPEED) * t;
  }

  // Seconds between spawns, tightening as the run goes on.
  function spawnInterval(distance) {
    var t = clamp(distance / CFG.ESCAPE_DISTANCE, 0, 1);
    return CFG.SPAWN_START + (CFG.SPAWN_END - CFG.SPAWN_START) * t;
  }

  // Pick one hazard the current stage allows, weighted by kind.
  function pickHazard(rng, stageIdx) {
    var pool = [];
    var total = 0;
    for (var kind in HAZARDS) {
      var def = HAZARDS[kind];
      if (def.stage <= stageIdx) {
        pool.push([kind, def]);
        total += def.weight;
      }
    }
    var roll = rng() * total;
    for (var i = 0; i < pool.length; i++) {
      roll -= pool[i][1].weight;
      if (roll <= 0) return { kind: pool[i][0], def: pool[i][1] };
    }
    return { kind: 'hay', def: HAZARDS.hay };
  }

  // Build one obstacle just off the right edge of the screen.
  function spawnObstacle(rng, distance, viewW) {
    var stageIdx = stageIndexFor(distance);
    var picked = pickHazard(rng, stageIdx);
    var y = CFG.FLOOR_TOP + 30 + rng() * (CFG.FLOOR_BOTTOM - CFG.FLOOR_TOP - 70);
    var ob = {
      kind: picked.kind,
      x: viewW + 60,
      y: y,
      w: picked.def.w,
      h: picked.def.h,
      vx: picked.def.fast ? 90 + rng() * 90 : 0,
      spin: picked.kind === 'knife' ? (rng() - 0.5) * 6 : 0,
      angle: 0,
      bobPhase: rng() * Math.PI * 2,
      passed: false,
    };
    return ob;
  }

  // Build one pickup (corn, a rare golden feather, a rarer gravy boat).
  function spawnPickup(rng, distance, viewW) {
    var roll = rng();
    var kind = 'corn';
    if (roll > 0.985) kind = 'gravy';
    else if (roll > 0.93) kind = 'feather';
    return {
      kind: kind,
      x: viewW + 60,
      y: CFG.FLOOR_TOP + 30 + rng() * (CFG.FLOOR_BOTTOM - CFG.FLOOR_TOP - 70),
      r: kind === 'corn' ? 14 : 17,
      bobPhase: rng() * Math.PI * 2,
      taken: false,
    };
  }

  var TurkeyRunWorld = {
    stageIndexFor: stageIndexFor,
    stageAt: stageAt,
    scrollSpeed: scrollSpeed,
    spawnInterval: spawnInterval,
    spawnObstacle: spawnObstacle,
    spawnPickup: spawnPickup,
    HAZARDS: HAZARDS,
  };

  global.TurkeyRunWorld = TurkeyRunWorld;
})(typeof window !== 'undefined' ? window : globalThis);
