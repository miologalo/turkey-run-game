// Turkey Run — the actors: the turkey, the farmer who chases it, and the
// obstacles and pickups that fill the road. This file moves them, tests
// collisions and reports what happened so main.js can score it.
(function (global) {
  'use strict';

  var CFG = global.TurkeyRunConfig;
  var clamp = global.TurkeyRunClamp;

  function makeTurkey() {
    return {
      x: CFG.TURKEY_X,
      y: (CFG.FLOOR_TOP + CFG.FLOOR_BOTTOM) / 2,
      vx: 0,
      vy: 0,
      radius: CFG.TURKEY_RADIUS,
      lives: CFG.START_LIVES,
      invuln: 0,
      shield: 0,
      dashTime: 0,
      dashCooldown: 0,
      dashTrail: [],
      flap: 0,
      running: 0,
      facing: 1,
    };
  }

  function makeFarmer() {
    return {
      gap: CFG.FARMER_START_GAP,
      x: 0,
      y: (CFG.FLOOR_TOP + CFG.FLOOR_BOTTOM) / 2,
      stride: 0,
      lunge: 0,
    };
  }

  // Move the turkey from the held keys. Returns true while dashing.
  function updateTurkey(turkey, move, wantDash, dt, speed) {
    var accel = 2600;
    var maxV = 320;
    if (move.up) turkey.vy -= accel * dt;
    if (move.down) turkey.vy += accel * dt;
    if (move.left) turkey.vx -= accel * dt;
    if (move.right) turkey.vx += accel * dt;
    turkey.vx *= Math.pow(0.0015, dt);
    turkey.vy *= Math.pow(0.0015, dt);
    var v = Math.hypot(turkey.vx, turkey.vy);
    if (v > maxV) {
      turkey.vx = turkey.vx / v * maxV;
      turkey.vy = turkey.vy / v * maxV;
    }

    if (wantDash && turkey.dashCooldown <= 0 && turkey.dashTime <= 0) {
      turkey.dashTime = CFG.DASH_TIME;
      turkey.dashCooldown = CFG.DASH_COOLDOWN;
      global.TurkeyRunAudio.flap();
    }
    var dashing = turkey.dashTime > 0;
    if (dashing) {
      turkey.dashTime -= dt;
      turkey.x += CFG.DASH_SPEED * dt;
      turkey.dashTrail.push({ x: turkey.x, y: turkey.y, life: 0.3 });
    }
    turkey.dashCooldown = Math.max(0, turkey.dashCooldown - dt);

    turkey.x += turkey.vx * dt;
    turkey.y += turkey.vy * dt;
    // The turkey may roam the road but never leaves the screen.
    turkey.x = clamp(turkey.x, 50, 900);
    turkey.y = clamp(turkey.y, CFG.FLOOR_TOP + 24, CFG.FLOOR_BOTTOM - 10);
    if (Math.abs(turkey.vx) > 20) turkey.facing = turkey.vx > 0 ? 1 : -1;

    turkey.flap += dt * (dashing ? 26 : 10 + Math.abs(turkey.vx) * 0.02);
    turkey.running += dt * (speed / 60);
    turkey.invuln = Math.max(0, turkey.invuln - dt);
    turkey.shield = Math.max(0, turkey.shield - dt);
    for (var i = turkey.dashTrail.length - 1; i >= 0; i--) {
      turkey.dashTrail[i].life -= dt;
      if (turkey.dashTrail[i].life <= 0) turkey.dashTrail.splice(i, 1);
    }
    return dashing;
  }

  // The farmer stalks from the left. He gains ground every second, faster
  // when the turkey is slow, and lunges closer on every hit. Corn and
  // dashes push him back. Returns true when he catches the turkey.
  function updateFarmer(farmer, turkey, dashing, dt, speed) {
    var creep = CFG.FARMER_CREEP;
    if (speed < CFG.BASE_SPEED * 0.85) creep *= 1.8;
    farmer.gap -= creep * dt;
    if (dashing) farmer.gap += CFG.FARMER_DASH_PUSHBACK * dt * 4;
    farmer.gap = Math.min(farmer.gap, 240);
    farmer.lunge = Math.max(0, farmer.lunge - dt * 2);
    var targetX = turkey.x - farmer.gap - 46;
    farmer.x += (targetX - farmer.x) * Math.min(1, dt * 6);
    farmer.y += ((turkey.y - farmer.y) * Math.min(1, dt * 2.2));
    farmer.stride += dt * (10 + (240 - farmer.gap) * 0.06);
    return farmer.gap <= CFG.FARMER_CATCH_GAP;
  }

  // Scroll obstacles left, spin the knives, and drop any that left the
  // screen. Returns how many were cleanly dodged past the turkey.
  function updateObstacles(obstacles, dt, speed) {
    var dodged = 0;
    for (var i = obstacles.length - 1; i >= 0; i--) {
      var ob = obstacles[i];
      ob.x -= (speed + ob.vx) * dt;
      ob.angle += ob.spin * dt;
      if (!ob.passed && ob.x + ob.w / 2 < CFG.TURKEY_X - 40) {
        ob.passed = true;
        dodged++;
      }
      if (ob.x < -140) obstacles.splice(i, 1);
    }
    return dodged;
  }

  function updatePickups(pickups, dt, speed, time) {
    for (var i = pickups.length - 1; i >= 0; i--) {
      var p = pickups[i];
      p.x -= speed * dt;
      p.bob = Math.sin(time * 3 + p.bobPhase) * 5;
      if (p.x < -40 || p.taken) pickups.splice(i, 1);
    }
  }

  // Circle-vs-box test between the turkey and one obstacle.
  function turkeyHits(turkey, ob) {
    var cx = clamp(turkey.x, ob.x - ob.w / 2, ob.x + ob.w / 2);
    var cy = clamp(turkey.y, ob.y - ob.h / 2, ob.y + ob.h / 2);
    var dx = turkey.x - cx;
    var dy = turkey.y - cy;
    return dx * dx + dy * dy < turkey.radius * turkey.radius * 0.72;
  }

  function turkeyTakes(pickup) {
    return pickup;
  }

  var TurkeyRunEntities = {
    makeTurkey: makeTurkey,
    makeFarmer: makeFarmer,
    updateTurkey: updateTurkey,
    updateFarmer: updateFarmer,
    updateObstacles: updateObstacles,
    updatePickups: updatePickups,
    turkeyHits: turkeyHits,
    turkeyTakes: turkeyTakes,
  };

  global.TurkeyRunEntities = TurkeyRunEntities;
})(typeof window !== 'undefined' ? window : globalThis);
