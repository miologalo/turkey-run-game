// Turkey Run — everything the player sees, drawn on one canvas with plain
// 2D shapes: the turkey, the farmer, the ovens and knives, the farmyard,
// the cornfield, the kitchen, the HUD and every screen of the game.
(function (global) {
  'use strict';

  var CFG = global.TurkeyRunConfig;
  var clamp = global.TurkeyRunClamp;
  var lerp = global.TurkeyRunLerp;

  var W = CFG.VIEW_W;
  var H = CFG.VIEW_H;

  function circle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function ellipse(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // ---- background -------------------------------------------------------

  function drawBackground(ctx, stage, scrollX, time, kitchen) {
    ctx.fillStyle = stage.sky;
    ctx.fillRect(0, 0, W, H);

    // Sun and slow clouds.
    ctx.fillStyle = '#fff3c4';
    circle(ctx, 830, 62, 34);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (var i = 0; i < 3; i++) {
      var cx = ((i * 340 + time * 12) % (W + 240)) - 120;
      ellipse(ctx, cx, 52 + i * 26, 52, 15);
      ellipse(ctx, cx + 34, 58 + i * 26, 36, 12);
    }

    // Distant barn / farmhouse silhouette.
    ctx.fillStyle = 'rgba(120,62,32,0.55)';
    ctx.fillRect(60 - (scrollX * 0.2 % 900), 178, 120, 70);
    ctx.beginPath();
    ctx.moveTo(50 - (scrollX * 0.2 % 900), 178);
    ctx.lineTo(120 - (scrollX * 0.2 % 900), 140);
    ctx.lineTo(190 - (scrollX * 0.2 % 900), 178);
    ctx.closePath();
    ctx.fill();

    // Ground and road.
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, CFG.FLOOR_TOP - 14, W, H - CFG.FLOOR_TOP + 14);
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, CFG.FLOOR_TOP, W, CFG.FLOOR_BOTTOM - CFG.FLOOR_TOP);
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    ctx.fillRect(0, CFG.FLOOR_TOP, W, 5);

    // Road dashes rushing past, and tufts of grass or tiles.
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (var d = 0; d < 12; d++) {
      var dx = ((d * 97 - scrollX) % (W + 120) + W + 120) % (W + 120) - 60;
      ctx.fillRect(dx, CFG.FLOOR_TOP + 46, 34, 5);
      ctx.fillRect(dx + 40, CFG.FLOOR_TOP + 210, 34, 5);
      ctx.fillRect(dx + 18, CFG.FLOOR_TOP + 330, 34, 5);
    }
    if (kitchen) {
      // Kitchen floor tiles instead of grass tufts.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (var t = 0; t < 8; t++) {
        var tx = ((t * 140 - scrollX) % (W + 140) + W + 140) % (W + 140) - 70;
        ctx.beginPath();
        ctx.moveTo(tx, CFG.FLOOR_TOP);
        ctx.lineTo(tx, CFG.FLOOR_BOTTOM);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = 'rgba(60,110,40,0.5)';
      for (var g = 0; g < 10; g++) {
        var gx = ((g * 113 - scrollX * 1.3) % (W + 100) + W + 100) % (W + 100) - 50;
        ctx.fillRect(gx, CFG.FLOOR_TOP - 26, 4, 14);
        ctx.fillRect(gx + 8, CFG.FLOOR_TOP - 22, 4, 10);
      }
    }
  }

  // ---- the turkey -------------------------------------------------------

  function drawTurkey(ctx, turkey, time) {
    var x = turkey.x;
    var y = turkey.y + Math.sin(turkey.running * 2.4) * 2;
    var blink = turkey.invuln > 0 && Math.floor(time * 14) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;

    // Dash trail ghosts.
    for (var i = 0; i < turkey.dashTrail.length; i++) {
      var ghost = turkey.dashTrail[i];
      ctx.globalAlpha = ghost.life * 0.9;
      ctx.fillStyle = '#8a5a2b';
      circle(ctx, ghost.x - 14, ghost.y, 20);
    }
    ctx.globalAlpha = blink ? 0.35 : 1;

    // Tail feathers fanned behind.
    var flap = Math.sin(turkey.flap) * 0.35;
    ctx.fillStyle = '#a34d1f';
    for (var f = -2; f <= 2; f++) {
      ctx.save();
      ctx.translate(x - 16, y - 6);
      ctx.rotate(-0.5 + f * 0.34 + flap * 0.4);
      ellipse(ctx, -16, 0, 15, 6);
      ctx.restore();
    }
    ctx.fillStyle = '#c96a2b';
    for (var f2 = -1; f2 <= 1; f2++) {
      ctx.save();
      ctx.translate(x - 14, y - 8);
      ctx.rotate(-0.5 + f2 * 0.4 + flap * 0.4);
      ellipse(ctx, -12, 0, 11, 5);
      ctx.restore();
    }

    // Body, wing and head.
    ctx.fillStyle = '#8a5a2b';
    ellipse(ctx, x, y + 4, 26, 20);
    ctx.fillStyle = '#6e4520';
    ctx.save();
    ctx.translate(x - 4, y + 2);
    ctx.rotate(-0.5 + Math.sin(turkey.flap) * 0.5);
    ellipse(ctx, -8, 0, 15, 8);
    ctx.restore();
    ctx.fillStyle = '#a0662f';
    circle(ctx, x + 16, y - 14, 13);
    // Beak, wattle and bright eye.
    ctx.fillStyle = '#e8a020';
    ctx.beginPath();
    ctx.moveTo(x + 26, y - 16);
    ctx.lineTo(x + 38, y - 11);
    ctx.lineTo(x + 26, y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d23b2e';
    ellipse(ctx, x + 26, y - 4, 4, 7);
    ctx.fillStyle = '#ffffff';
    circle(ctx, x + 20, y - 18, 4.5);
    ctx.fillStyle = '#1d1d1d';
    circle(ctx, x + 21, y - 18, 2.2);
    // Little legs mid-run.
    ctx.strokeStyle = '#e8a020';
    ctx.lineWidth = 3;
    var legSwing = Math.sin(turkey.running * 6) * 7;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 20);
    ctx.lineTo(x - 8 + legSwing, y + 30);
    ctx.moveTo(x + 6, y + 20);
    ctx.lineTo(x + 8 - legSwing, y + 30);
    ctx.stroke();

    // Golden shield ring while the feather protects the turkey.
    if (turkey.shield > 0) {
      ctx.globalAlpha = 0.55 + Math.sin(time * 8) * 0.2;
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.globalAlpha = 1;
  }

  // ---- the farmer -------------------------------------------------------

  function drawFarmer(ctx, farmer, time) {
    var x = farmer.x;
    var y = farmer.y;
    if (x < -80) return;
    var stride = Math.sin(farmer.stride) * 8;
    var lean = 0.12 + farmer.lunge * 0.4;

    // Legs pumping.
    ctx.strokeStyle = '#3a3a6e';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x, y + 18);
    ctx.lineTo(x - 8 + stride, y + 44);
    ctx.moveTo(x, y + 18);
    ctx.lineTo(x + 8 - stride, y + 44);
    ctx.stroke();
    // Overalls and shirt.
    ctx.fillStyle = '#2f5da8';
    roundRect(ctx, x - 15, y - 6, 30, 30, 6);
    ctx.fill();
    ctx.fillStyle = '#d94f3d';
    roundRect(ctx, x - 16, y - 30, 32, 28, 8);
    ctx.fill();
    // Arms reaching forward, one hand open to grab.
    ctx.strokeStyle = '#d94f3d';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x + 10, y - 22);
    ctx.lineTo(x + 34, y - 10 + Math.sin(time * 10) * 3);
    ctx.moveTo(x + 10, y - 18);
    ctx.lineTo(x + 32, y + 4);
    ctx.stroke();
    // Head with straw hat and angry moustache.
    ctx.fillStyle = '#f0c08a';
    circle(ctx, x + 2, y - 40, 14);
    ctx.fillStyle = '#e8c832';
    ellipse(ctx, x + 2, y - 50, 20, 6);
    ctx.fillStyle = '#d8b82a';
    roundRect(ctx, x - 8, y - 62, 20, 12, 4);
    ctx.fill();
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(x - 4, y - 40, 12, 4);
    ctx.fillStyle = '#ffffff';
    circle(ctx, x + 8, y - 44, 3);
    ctx.fillStyle = '#1d1d1d';
    circle(ctx, x + 9, y - 44, 1.5);
    // Shout lines when he is close.
    if (farmer.gap < 70) {
      ctx.fillStyle = '#b3261e';
      ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
      ctx.fillText('COME BACK HERE!', x - 30, y - 78);
    }
  }

  // ---- obstacles and pickups --------------------------------------------

  function drawObstacle(ctx, ob, time) {
    ctx.save();
    ctx.translate(ob.x, ob.y + Math.sin(time * 2 + ob.bobPhase) * 2);
    if (ob.kind === 'knife') ctx.rotate(ob.angle);
    if (ob.kind === 'hay') {
      ctx.fillStyle = '#d8a93c';
      ellipse(ctx, 0, 0, 28, 22);
      ctx.strokeStyle = '#a87c1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 15, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-24, -8); ctx.lineTo(-30, -16);
      ctx.moveTo(20, -12); ctx.lineTo(28, -20);
      ctx.stroke();
    } else if (ob.kind === 'fence') {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(-13, -39, 6, 78);
      ctx.fillRect(7, -39, 6, 78);
      ctx.fillRect(-16, -22, 32, 7);
      ctx.fillRect(-16, 4, 32, 7);
      ctx.fillRect(-16, 26, 32, 7);
    } else if (ob.kind === 'pumpkin') {
      ctx.fillStyle = '#e07b1f';
      ellipse(ctx, 0, 0, 24, 20);
      ctx.strokeStyle = '#b85c10';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 19, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#4e7a2e';
      ctx.fillRect(-3, -26, 6, 10);
    } else if (ob.kind === 'pot') {
      ctx.fillStyle = '#5a5a66';
      roundRect(ctx, -24, -20, 48, 40, 8);
      ctx.fill();
      ctx.fillStyle = '#3c3c46';
      ellipse(ctx, 0, -20, 24, 7);
      ctx.fillStyle = '#e8e8e8';
      ellipse(ctx, 0, -22, 18, 4);
      ctx.strokeStyle = '#3c3c46';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-24, -6); ctx.lineTo(-32, -6);
      ctx.moveTo(24, -6); ctx.lineTo(32, -6);
      ctx.stroke();
    } else if (ob.kind === 'oven') {
      ctx.fillStyle = '#3f3f4a';
      roundRect(ctx, -48, -55, 96, 110, 8);
      ctx.fill();
      ctx.fillStyle = '#20202a';
      roundRect(ctx, -36, -30, 72, 52, 6);
      ctx.fill();
      // Fire glowing inside the oven window.
      var flick = 0.6 + Math.sin(time * 9 + ob.bobPhase) * 0.25;
      ctx.fillStyle = 'rgba(255,' + Math.floor(120 + flick * 60) + ',30,' + flick + ')';
      roundRect(ctx, -30, -24, 60, 40, 4);
      ctx.fill();
      ctx.fillStyle = '#c8c8d0';
      ctx.fillRect(-40, -48, 80, 6);
      ctx.fillStyle = '#ff5a2a';
      circle(ctx, 28, -45, 5);
      ctx.fillStyle = '#e8e8e8';
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.fillText('HOT!', -14, 44);
    } else if (ob.kind === 'knife') {
      ctx.fillStyle = '#c8ccd4';
      ctx.beginPath();
      ctx.moveTo(-34, -8);
      ctx.lineTo(22, -13);
      ctx.lineTo(37, 0);
      ctx.lineTo(22, 13);
      ctx.lineTo(-34, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4a2c14';
      ctx.fillRect(-38, -7, 14, 14);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(8, -9);
      ctx.lineTo(24, -11);
      ctx.lineTo(10, -2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPickup(ctx, p, time) {
    var y = p.y + (p.bob || 0);
    if (p.kind === 'corn') {
      ctx.fillStyle = '#f2c230';
      ellipse(ctx, p.x, y, 9, 15);
      ctx.strokeStyle = '#c8920a';
      ctx.lineWidth = 1.5;
      for (var i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(p.x + i * 5, y - 12);
        ctx.lineTo(p.x + i * 5, y + 12);
        ctx.stroke();
      }
      ctx.fillStyle = '#5da23a';
      ctx.beginPath();
      ctx.moveTo(p.x, y + 14);
      ctx.lineTo(p.x - 8, y + 24);
      ctx.lineTo(p.x + 8, y + 24);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'feather') {
      var glow = 0.5 + Math.sin(time * 6) * 0.25;
      ctx.fillStyle = 'rgba(255,215,106,' + glow + ')';
      circle(ctx, p.x, y, 24);
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.ellipse(p.x, y, 6, 15, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c8920a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x, y - 14);
      ctx.lineTo(p.x + 4, y + 14);
      ctx.stroke();
    } else if (p.kind === 'gravy') {
      ctx.fillStyle = '#f5f0e0';
      ellipse(ctx, p.x, y, 16, 9);
      ctx.fillStyle = '#b5762a';
      ellipse(ctx, p.x, y - 2, 12, 5);
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(p.x + 14, y - 4, 8, 4);
    }
  }

  // ---- HUD ----------------------------------------------------------------

  function drawHearts(ctx, lives) {
    for (var i = 0; i < 3; i++) {
      var x = 24 + i * 34;
      var y = 30;
      ctx.fillStyle = i < lives ? '#e23b3b' : 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.moveTo(x, y + 8);
      ctx.bezierCurveTo(x - 12, y - 4, x - 6, y - 14, x, y - 5);
      ctx.bezierCurveTo(x + 6, y - 14, x + 12, y - 4, x, y + 8);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawHud(ctx, state) {
    // Top bar.
    ctx.fillStyle = 'rgba(43,26,18,0.72)';
    roundRect(ctx, 12, 10, 936, 52, 10);
    ctx.fill();

    drawHearts(ctx, state.turkey.lives);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE ' + state.score, 130, 38);
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(Math.floor(state.distance) + ' m', 330, 38);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
    ctx.fillText(state.stage.name, 470, 36);

    // Dash meter.
    var dashT = 1 - clamp(state.turkey.dashCooldown / CFG.DASH_COOLDOWN, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, 700, 26, 110, 12, 6);
    ctx.fill();
    ctx.fillStyle = dashT >= 1 ? '#7fd35a' : '#ffd76a';
    roundRect(ctx, 700, 26, 110 * dashT, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText('DASH [SPACE]', 700, 56);

    // Farmer proximity: how close the chase is.
    var danger = 1 - clamp(state.farmer.gap / 240, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, 830, 26, 100, 12, 6);
    ctx.fill();
    ctx.fillStyle = danger > 0.7 ? '#e23b3b' : danger > 0.4 ? '#ff9a2a' : '#7fd35a';
    roundRect(ctx, 830, 26, 100 * danger, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText('FARMER', 830, 56);
    ctx.textAlign = 'left';
  }

  // ---- screens ------------------------------------------------------------

  function drawButton(ctx, x, y, w, h, label, hot) {
    ctx.fillStyle = hot ? '#ffcf3d' : '#ffb62e';
    roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = '#7a4a00';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#4a2c00';
    ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h / 2 + 8);
    ctx.textAlign = 'left';
    return { x: x, y: y, w: w, h: h };
  }

  function drawTitle(ctx, state, time) {
    ctx.fillStyle = 'rgba(43,26,18,0.45)';
    ctx.fillRect(0, 0, W, H);
    var bob = Math.sin(time * 2) * 6;

    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE GREAT THANKSGIVING ESCAPE', W / 2, 92);
    ctx.textAlign = 'left';

    // Big turkey portrait on the title screen, drawn large around the
    // canvas origin and placed with a translate.
    var fake = { x: 0, y: 0, radius: 26, invuln: 0, shield: 0, dashTrail: [], flap: time * 8, running: time * 3, facing: 1, vx: 0, vy: 0 };
    ctx.save();
    ctx.translate(W / 2, 218 + bob);
    ctx.scale(2.1, 2.1);
    drawTurkey(ctx, fake, time);
    ctx.restore();

    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TURKEY RUN', W / 2, 380);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px "Trebuchet MS", sans-serif';
    ctx.fillText('The farmer is coming. The oven is hot. The knife is sharp.', W / 2, 412);
    ctx.fillText('Run 1,500 m, dodge everything, and don\'t get carved!', W / 2, 440);
    ctx.textAlign = 'left';

    var btn = drawButton(ctx, W / 2 - 130, 462, 260, 56, '▶  START RUN', state.hoverStart);
    state.buttons.start = btn;
  }

  function drawEnd(ctx, state, time) {
    var won = state.endKind === 'escaped';
    ctx.fillStyle = won ? 'rgba(20,80,30,0.55)' : 'rgba(60,10,10,0.55)';
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.fillStyle = won ? '#b8f28a' : '#ff9a8a';
    ctx.font = 'bold 58px "Trebuchet MS", sans-serif';
    ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', W / 2, 150);
    ctx.fillStyle = '#ffffff';
    ctx.font = '22px "Trebuchet MS", sans-serif';
    ctx.fillText(
      won ? 'You outran the farmer, the oven and the knife. Happy Thanksgiving — yours, not his!'
          : 'The farmer got you... but every turkey gets another run. Gobble up and go again!',
      W / 2, 192);
    ctx.textAlign = 'left';

    ctx.fillStyle = 'rgba(43,26,18,0.72)';
    roundRect(ctx, W / 2 - 190, 220, 380, 130, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCORE  ' + state.score, W / 2, 262);
    ctx.fillStyle = '#ffd76a';
    ctx.fillText('DISTANCE  ' + Math.floor(state.distance) + ' m', W / 2, 296);
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px "Trebuchet MS", sans-serif';
    ctx.fillText('BEST  ' + Math.floor(state.best) + ' m', W / 2, 326);
    ctx.textAlign = 'left';

    var btn = drawButton(ctx, W / 2 - 130, 386, 260, 56, '↻  RUN AGAIN', state.hoverRestart);
    state.buttons.restart = btn;

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Press Enter or click RUN AGAIN', W / 2, 472);
    ctx.textAlign = 'left';
  }

  function drawPaused(ctx) {
    ctx.fillStyle = 'rgba(43,26,18,0.6)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', W / 2, H / 2 - 8);
    ctx.font = '18px "Trebuchet MS", sans-serif';
    ctx.fillText('Press P to keep running', W / 2, H / 2 + 28);
    ctx.textAlign = 'left';
  }

  function drawStageBanner(ctx, text, alpha) {
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#2b1a12';
    ctx.font = 'bold 40px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, W / 2, 150);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 40px "Trebuchet MS", sans-serif';
    ctx.fillText(text, W / 2, 148);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }

  var TurkeyRunRender = {
    drawBackground: drawBackground,
    drawTurkey: drawTurkey,
    drawFarmer: drawFarmer,
    drawObstacle: drawObstacle,
    drawPickup: drawPickup,
    drawHud: drawHud,
    drawTitle: drawTitle,
    drawEnd: drawEnd,
    drawPaused: drawPaused,
    drawStageBanner: drawStageBanner,
    drawButton: drawButton,
  };

  global.TurkeyRunRender = TurkeyRunRender;
})(typeof window !== 'undefined' ? window : globalThis);
