import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CYCLE_DURATION,
  getLightingState,
  getChannelRgb,
  getChannelGlowStyle,
} from './timeline';

test('wave chase peaks sequentially Red -> Green -> Yellow every 1.5s', () => {
  // Red peaks at 0.56s, 2.06s, 3.56s, 5.06s
  for (const t of [0.56, 2.06, 3.56, 5.06]) {
    const s = getLightingState(t);
    assert.equal(s.phase, 'wave');
    assert.ok(s.red > 0.95, `Expected red peak at t=${t}, got ${s.red}`);
    assert.ok(s.green < 0.1, `Expected green dim at t=${t}, got ${s.green}`);
    assert.ok(s.yellow < 0.1, `Expected yellow dim at t=${t}, got ${s.yellow}`);
  }

  // Green peaks at 1.04s, 2.54s, 4.04s, 5.54s
  for (const t of [1.04, 2.54, 4.04, 5.54]) {
    const s = getLightingState(t);
    assert.equal(s.phase, 'wave');
    assert.ok(s.green > 0.95, `Expected green peak at t=${t}, got ${s.green}`);
    assert.ok(s.red < 0.1, `Expected red dim at t=${t}, got ${s.red}`);
    assert.ok(s.yellow < 0.1, `Expected yellow dim at t=${t}, got ${s.yellow}`);
  }

  // Yellow peaks at 1.56s, 3.06s, 4.56s
  for (const t of [1.56, 3.06, 4.56]) {
    const s = getLightingState(t);
    assert.equal(s.phase, 'wave');
    assert.ok(s.yellow > 0.95, `Expected yellow peak at t=${t}, got ${s.yellow}`);
    assert.ok(s.red < 0.1, `Expected red dim at t=${t}, got ${s.red}`);
    assert.ok(s.green < 0.1, `Expected green dim at t=${t}, got ${s.green}`);
  }
});

test('double all-channel flash and blackout pauses match reference timing', () => {
  // Blackout before Flash 1
  const b1 = getLightingState(6.02);
  assert.equal(b1.phase, 'blackout');
  assert.equal(b1.red, 0);
  assert.equal(b1.green, 0);
  assert.equal(b1.yellow, 0);

  // Flash 1 peak at 6.29s
  const f1 = getLightingState(6.29);
  assert.equal(f1.phase, 'flash1');
  assert.ok(f1.red > 0.98 && f1.green > 0.98 && f1.yellow > 0.98);

  // Blackout between flashes
  const b2 = getLightingState(6.6);
  assert.equal(b2.phase, 'blackout');
  assert.equal(b2.red, 0);
  assert.equal(b2.green, 0);
  assert.equal(b2.yellow, 0);

  // Flash 2 peak at 6.90s
  const f2 = getLightingState(6.9);
  assert.equal(f2.phase, 'flash2');
  assert.ok(f2.red > 0.98 && f2.green > 0.98 && f2.yellow > 0.98);

  // Blackout before finale
  const b3 = getLightingState(7.25);
  assert.equal(b3.phase, 'blackout');
  assert.equal(b3.red, 0);
  assert.equal(b3.green, 0);
  assert.equal(b3.yellow, 0);

  // Finale full-on hold at 7.85s
  const fin = getLightingState(7.85);
  assert.equal(fin.phase, 'finale');
  assert.equal(fin.red, 1);
  assert.equal(fin.green, 1);
  assert.equal(fin.yellow, 1);
});

test('star breathes smoothly with 2.0s period and loops seamlessly', () => {
  assert.ok(getLightingState(0.08).star > 0.99);
  assert.ok(getLightingState(1.08).star < 0.01);
  assert.ok(getLightingState(2.08).star > 0.99);
  assert.ok(getLightingState(3.08).star < 0.01);

  // Modulo wraparound handles multi-cycle and negative times
  const a = getLightingState(2.06);
  const b = getLightingState(2.06 + CYCLE_DURATION * 5);
  assert.ok(Math.abs(a.red - b.red) < 1e-6);
  assert.ok(Math.abs(a.star - b.star) < 1e-6);
});

test('color interpolation and glow styles respond accurately to intensity', () => {
  assert.equal(getChannelRgb('R', 0), 'rgb(98, 35, 26)');
  assert.equal(getChannelRgb('R', 1), 'rgb(255, 96, 74)');
  assert.equal(getChannelGlowStyle('G', 0), 'none');
  assert.ok(getChannelGlowStyle('G', 1).includes('drop-shadow'));
});
