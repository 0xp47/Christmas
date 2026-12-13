import test from 'node:test';
import assert from 'node:assert/strict';
import { CYCLE_DURATION } from './timeline.ts';
import {
  getSantaFlightPose,
  getSantaPoseAtProgress,
  getThrownGifts,
  GIFT_DROP_POINTS,
} from './santaFlight.ts';

test('getSantaPoseAtProgress sweeps smoothly left-to-right across the upper sky above the tree star', () => {
  const left = getSantaPoseAtProgress(0.05);
  const mid = getSantaPoseAtProgress(0.5);
  const right = getSantaPoseAtProgress(0.95);

  assert.ok(left.x < mid.x && mid.x < right.x, 'Santa moves continuously left to right');
  assert.ok(mid.y < left.y && mid.y < right.y, 'Santa arcs higher above the golden star at center');
  assert.ok(mid.y < 0, 'Santa stays cleanly above the star tip at y=94');
});

test('getSantaFlightPose loops seamlessly over CYCLE_DURATION', () => {
  const start = getSantaFlightPose(0);
  const end = getSantaFlightPose(CYCLE_DURATION);

  assert.ok(Math.abs(start.x - end.x) < 1e-6);
  assert.ok(Math.abs(start.y - end.y) < 1e-6);
  assert.ok(Math.abs(start.tiltDeg - end.tiltDeg) < 1e-6);
});

test('getThrownGifts launches gifts along a downward parabolic arc after each drop point', () => {
  // Choose a time right after the first drop point
  const tEarly = ((GIFT_DROP_POINTS[0] - 0.24 + 1) % 1) * CYCLE_DURATION + 0.3;
  const tLater = tEarly + 1.1;

  const earlyGift = getThrownGifts(tEarly)[0];
  const laterGift = getThrownGifts(tLater)[0];

  assert.equal(earlyGift.visible, true);
  assert.equal(laterGift.visible, true);
  assert.ok(laterGift.y > earlyGift.y + 100, 'thrown gift falls downward under gravity');
  assert.notEqual(earlyGift.rotationDeg, laterGift.rotationDeg, 'thrown gift tumbles as it falls');
});
