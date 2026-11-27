// Turkey Run — the game loop and state machine. Title, playing, paused,
// caught and escaped: this file wires input, world, entities and render
// together, keeps the score, and decides when the run ends.
(function (global) {
  'use strict';

  var CFG = global.TurkeyRunConfig;
  var Audio = global.TurkeyRunAudio;
  var Input = global.TurkeyRunInput;
  var World = global.TurkeyRunWorld;
  var Entities = global.TurkeyRunEntities;
  var Render = global.TurkeyRunRender;
  var clamp = global.TurkeyRunClamp;

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  var state = {
    mode: 'title', // title | playing | paused | end
    endKind: null, // caught | escaped
    score: 0,
    distance: 0,
    best: 0,
    time: 0,
    scrollX: 0,
    turkey: Entities.makeTurkey(),
    farmer: Entities.makeFarmer(),
    obstacles: [],
    pickups: [],
    spawnTimer: 1.2,
    pickupTimer: 2.0,
    stageIdx: 0,
    bannerText: '',
    bannerAlpha: 0,
    shake: 0,
    buttons: {},
    hoverStart: false,
    hoverRestart: false,
    rng: global.TurkeyRunRng((Date.now() % 2147483647) || 1),
  };

  function resetRun() {
    state.mode = 'playing';
    state.endKind = null;
    state.score = 0;
    state.distance = 0;
    state.time = 0;
    state.scrollX = 0;
    state.turkey = Entities.makeTurkey();
    state.farmer = Entities.makeFarmer();
    state.obstacles = [];
    state.pickups = [];
    state.spawnTimer = 1.0;
    state.pickupTimer = 1.6;
    state.stageIdx = 0;
    state.bannerText = 'THE FARMYARD';
    state.bannerAlpha = 1;
    state.shake = 0;
    state.frozen = false;
    state.buttons = {};
    state.rng = global.TurkeyRunRng((Date.now() % 2147483647) || 1);
    Audio.gobble();
  }

  function endRun(kind) {
    state.mode = 'end';
    state.endKind = kind;
    state.bannerAlpha = 0;
    state.best = Math.max(state.best, state.distance);
    if (kind === 'escaped') Audio.escaped();
    else Audio.caught();
  }

  function insideButton(click, btn) {
    return btn && click &&
      click.x >= btn.x && click.x <= btn.x + btn.w &&
      click.y >= btn.y && click.y <= btn.y + btn.h;
  }

  function updatePlaying(dt) {
    var speed = World.scrollSpeed(state.distance);
    var move = Input.move();
    var wantDash = Input.consume('dash');
    var dashing = Entities.updateTurkey(state.turkey, move, wantDash, dt, speed);

    // Distance and score tick up with every metre survived.
    var metres = speed * dt / 10;
    state.distance += metres;
    state.score += Math.round(metres * 10);
    state.time += dt;
    state.scrollX += speed * dt;

    // Stage changes bring a banner and a gobble.
    var idx = World.stageIndexFor(state.distance);
    if (idx !== state.stageIdx) {
      state.stageIdx = idx;
      state.bannerText = World.stageAt(state.distance).name;
      state.bannerAlpha = 1;
      Audio.gobble();
    }
    state.bannerAlpha = Math.max(0, state.bannerAlpha - dt * 0.55);

    // The farmer gains, lunges, and may catch the turkey.
    var caught = Entities.updateFarmer(state.farmer, state.turkey, dashing, dt, speed);
    if (caught) {
      endRun('caught');
      return;
    }

    // Spawn hazards and pickups on their timers.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      state.obstacles.push(World.spawnObstacle(state.rng, state.distance, CFG.VIEW_W));
      state.spawnTimer = World.spawnInterval(state.distance) * (0.8 + state.rng() * 0.4);
    }
    state.pickupTimer -= dt;
    if (state.pickupTimer <= 0) {
      state.pickups.push(World.spawnPickup(state.rng, state.distance, CFG.VIEW_W));
      state.pickupTimer = 1.8 + state.rng() * 1.6;
    }

    var dodged = Entities.updateObstacles(state.obstacles, dt, speed);
    state.score += dodged * 25;
    Entities.updatePickups(state.pickups, dt, speed, state.time);

    // Collisions with hazards: a shield eats the hit, otherwise a life
    // goes, the farmer lunges, and the screen shakes.
    for (var i = state.obstacles.length - 1; i >= 0; i--) {
      var ob = state.obstacles[i];
      if (state.turkey.invuln <= 0 && Entities.turkeyHits(state.turkey, ob)) {
        if (state.turkey.shield > 0) {
          state.obstacles.splice(i, 1);
          state.score += 50;
          Audio.hit();
          continue;
        }
        state.obstacles.splice(i, 1);
        state.turkey.lives -= 1;
        state.turkey.invuln = CFG.INVULN_TIME;
        state.farmer.gap -= CFG.FARMER_HIT_LUNGE;
        state.farmer.lunge = 1;
        state.shake = 0.35;
        Audio.hit();
        if (state.turkey.lives <= 0) {
          endRun('caught');
          return;
        }
      }
    }

    // Pickups: corn feeds the score and pushes the farmer back, the
    // feather shields, the gravy boat restores a life.
    for (var j = state.pickups.length - 1; j >= 0; j--) {
      var p = state.pickups[j];
      var dx = p.x - state.turkey.x;
      var dy = (p.y + (p.bob || 0)) - state.turkey.y;
      if (dx * dx + dy * dy < (state.turkey.radius + p.r + 6) * (state.turkey.radius + p.r + 6)) {
        p.taken = true;
        if (p.kind === 'corn') {
          state.score += CFG.CORN_SCORE;
          state.farmer.gap = Math.min(240, state.farmer.gap + CFG.FARMER_CORN_PUSHBACK);
          Audio.corn();
        } else if (p.kind === 'feather') {
          state.score += CFG.FEATHER_SCORE;
          state.turkey.shield = CFG.SHIELD_TIME;
          Audio.feather();
        } else if (p.kind === 'gravy') {
          state.turkey.lives = Math.min(3, state.turkey.lives + 1);
          state.score += 250;
          Audio.feather();
        }
      }
    }

    // Reaching the far side of the kitchen means the turkey got away.
    if (state.distance >= CFG.ESCAPE_DISTANCE) {
      state.distance = CFG.ESCAPE_DISTANCE;
      endRun('escaped');
      return;
    }

    state.shake = Math.max(0, state.shake - dt);
    if (Input.consume('pause')) state.mode = 'paused';
  }

  function render() {
    ctx.save();
    if (state.shake > 0) {
      var mag = state.shake * 22;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    var stage = World.stageAt(state.distance);
    state.stage = stage;
    var kitchen = state.stageIdx === 2;
    Render.drawBackground(ctx, stage, state.scrollX, state.time, kitchen);

    if (state.mode === 'title') {
      // A calm farmyard behind the title; drawTitle paints the big turkey.
      Render.drawTitle(ctx, state, state.time);
    } else {
      for (var i = 0; i < state.pickups.length; i++) {
        Render.drawPickup(ctx, state.pickups[i], state.time);
      }
      for (var j = 0; j < state.obstacles.length; j++) {
        Render.drawObstacle(ctx, state.obstacles[j], state.time);
      }
      Render.drawFarmer(ctx, state.farmer, state.time);
      Render.drawTurkey(ctx, state.turkey, state.time);
      Render.drawHud(ctx, state);
      Render.drawStageBanner(ctx, state.bannerText, state.bannerAlpha);
      if (state.mode === 'paused') Render.drawPaused(ctx);
      if (state.mode === 'end') Render.drawEnd(ctx, state, state.time);
    }
    ctx.restore();
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0);
    frame.last = now;

    if (Input.consume('mute')) {
      var muted = Audio.toggleMute();
      if (state.mode === 'title') state.mutedNote = muted;
    }

    var click = Input.takeClick();

    if (state.mode === 'title') {
      state.time += dt;
      state.scrollX += 24 * dt;
      Audio.unlock();
      if (click && insideButton(click, state.buttons.start)) {
        Audio.click();
        resetRun();
      } else if (Input.consume('confirm')) {
        resetRun();
      }
    } else if (state.mode === 'playing') {
      // Frozen runs (screenshot staging) render but never advance.
      if (!state.frozen) updatePlaying(dt);
    } else if (state.mode === 'paused') {
      if (Input.consume('pause') || Input.consume('confirm')) state.mode = 'playing';
    } else if (state.mode === 'end') {
      state.time += dt;
      if (click && insideButton(click, state.buttons.restart)) {
        Audio.click();
        resetRun();
      } else if (Input.consume('confirm')) {
        resetRun();
      }
    }

    // A drawing slip must never freeze the game: log it and keep running.
    try {
      render();
    } catch (err) {
      if (global.console && console.error) console.error(err);
    }
    Input.endFrame();
    global.requestAnimationFrame(frame);
  }

  Input.attach(canvas);
  global.requestAnimationFrame(frame);

  // Exposed for the screenshot helper and for debugging in the console.
  global.TurkeyRunGame = {
    state: state,
    resetRun: resetRun,
    endRun: endRun,
  };
})(typeof window !== 'undefined' ? window : globalThis);
