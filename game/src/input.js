// Turkey Run — keyboard and mouse input. The game reads a single shared
// state object each frame: which movement keys are held, whether dash was
// just pressed, and where the mouse clicked (for the on-screen buttons).
(function (global) {
  'use strict';

  var keys = {};
  var pressed = {};
  var click = null;

  var MOVE_KEYS = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };

  function onKeyDown(e) {
    if (MOVE_KEYS[e.code]) {
      keys[MOVE_KEYS[e.code]] = true;
      e.preventDefault();
    } else if (e.code === 'Space') {
      if (!e.repeat) pressed.dash = true;
      e.preventDefault();
    } else if (e.code === 'KeyP') {
      if (!e.repeat) pressed.pause = true;
    } else if (e.code === 'KeyM') {
      if (!e.repeat) pressed.mute = true;
    } else if (e.code === 'Enter') {
      if (!e.repeat) pressed.confirm = true;
    }
  }

  function onKeyUp(e) {
    if (MOVE_KEYS[e.code]) keys[MOVE_KEYS[e.code]] = false;
  }

  function attach(canvas) {
    global.addEventListener('keydown', onKeyDown);
    global.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('mousedown', function (e) {
      var rect = canvas.getBoundingClientRect();
      click = {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height),
      };
    });
    // Keep the page from scrolling when the player mashes the arrows.
    canvas.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
  }

  var TurkeyRunInput = {
    attach: attach,

    // True while a movement key is held down.
    move: function () {
      return {
        up: !!keys.up,
        down: !!keys.down,
        left: !!keys.left,
        right: !!keys.right,
      };
    },

    // One-shot presses: each is true once, then cleared at the end of the
    // frame that reads it.
    consume: function (name) {
      var value = !!pressed[name];
      pressed[name] = false;
      return value;
    },

    // The latest mouse click in canvas coordinates, or null. Consumed once.
    takeClick: function () {
      var c = click;
      click = null;
      return c;
    },

    // Called by the main loop after every frame so a press never leaks
    // into the next frame.
    endFrame: function () {
      pressed.dash = false;
      pressed.pause = false;
      pressed.mute = false;
      pressed.confirm = false;
    },
  };

  global.TurkeyRunInput = TurkeyRunInput;
})(typeof window !== 'undefined' ? window : globalThis);
