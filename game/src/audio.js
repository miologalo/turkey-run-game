// Turkey Run — every sound is synthesized live with WebAudio. No audio
// files are shipped, so the game stays silent on disk and loud in play:
// gobbles, flaps, clucks, thuds, a caught sting and an escape fanfare.
(function (global) {
  'use strict';

  var ctx = null;
  var master = null;
  var muted = false;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return true;
  }

  // One short oscillator blip with a pitch slide and a volume envelope.
  function blip(freqFrom, freqTo, duration, type, volume, delay) {
    if (muted || !ensureContext()) return;
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume || 0.25, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  // A burst of filtered noise, for thuds, whooshes and the oven's hiss.
  function noiseBurst(duration, volume, delay, lowpass) {
    if (muted || !ensureContext()) return;
    var t0 = ctx.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource();
    src.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 900;
    var gain = ctx.createGain();
    gain.gain.setValueAtTime(volume || 0.3, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  var TurkeyRunAudio = {
    unlock: function () { ensureContext(); },
    toggleMute: function () {
      muted = !muted;
      return muted;
    },
    isMuted: function () { return muted; },

    // The turkey's signature: three quick descending gobble notes.
    gobble: function () {
      blip(520, 300, 0.09, 'sawtooth', 0.16, 0);
      blip(430, 240, 0.09, 'sawtooth', 0.16, 0.1);
      blip(360, 180, 0.14, 'sawtooth', 0.18, 0.2);
    },
    flap: function () {
      noiseBurst(0.16, 0.22, 0, 1400);
      blip(300, 520, 0.12, 'triangle', 0.12, 0);
    },
    corn: function () {
      blip(880, 880, 0.07, 'sine', 0.22, 0);
      blip(1318, 1318, 0.1, 'sine', 0.22, 0.07);
    },
    feather: function () {
      blip(660, 660, 0.08, 'sine', 0.2, 0);
      blip(880, 880, 0.08, 'sine', 0.2, 0.08);
      blip(1320, 1760, 0.16, 'sine', 0.2, 0.16);
    },
    hit: function () {
      noiseBurst(0.25, 0.4, 0, 500);
      blip(180, 60, 0.28, 'square', 0.22, 0);
    },
    knifeWhoosh: function () {
      noiseBurst(0.3, 0.16, 0, 2600);
    },
    caught: function () {
      blip(392, 392, 0.18, 'sawtooth', 0.2, 0);
      blip(311, 311, 0.18, 'sawtooth', 0.2, 0.18);
      blip(233, 110, 0.5, 'sawtooth', 0.22, 0.36);
      noiseBurst(0.4, 0.25, 0.1, 400);
    },
    escaped: function () {
      var notes = [523, 659, 784, 1046, 784, 1046];
      for (var i = 0; i < notes.length; i++) {
        blip(notes[i], notes[i], 0.16, 'triangle', 0.22, i * 0.13);
      }
      noiseBurst(0.5, 0.1, 0.1, 3000);
    },
    click: function () {
      blip(700, 900, 0.05, 'sine', 0.15, 0);
    },
  };

  global.TurkeyRunAudio = TurkeyRunAudio;
})(typeof window !== 'undefined' ? window : globalThis);
