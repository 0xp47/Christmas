import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BINARY_TOKENS,
  SYNTAX_TOKENS,
  createSnowParticles,
  getParticleRenderX,
  stepSnowParticles,
} from './snowfall';

test('createSnowParticles produces both binary digits and syntax tokens within viewport bounds', () => {
  const particles = createSnowParticles(90, 1440, 900, 12345);
  assert.equal(particles.length, 90);

  const binaryCount = particles.filter((p) => p.kind === 'binary').length;
  const syntaxCount = particles.filter((p) => p.kind === 'syntax').length;

  assert.ok(binaryCount > 20, `Expected substantial binary tokens, got ${binaryCount}`);
  assert.ok(syntaxCount > 15, `Expected substantial syntax tokens, got ${syntaxCount}`);

  for (const p of particles) {
    assert.ok(p.x >= 0 && p.x <= 1440);
    assert.ok(p.y >= 0 && p.y <= 900);
    assert.ok(p.opacity >= 0.1 && p.opacity <= 0.5);
    if (p.kind === 'binary') {
      assert.ok((BINARY_TOKENS as readonly string[]).includes(p.text));
    } else {
      assert.ok((SYNTAX_TOKENS as readonly string[]).includes(p.text));
    }
  }
});

test('stepSnowParticles moves tokens downward, sways horizontally, and wraps cleanly from bottom to top', () => {
  const particles = createSnowParticles(10, 1000, 500, 99);
  const p0 = particles[0];
  const initialY = p0.y;
  const initialRenderX = getParticleRenderX(p0);

  stepSnowParticles(particles, 0.05, 1000, 500);
  assert.ok(p0.y > initialY || p0.y < 0);
  assert.notEqual(getParticleRenderX(p0), initialRenderX);

  // Force near bottom and confirm clean wraparound to top
  p0.y = 535;
  stepSnowParticles(particles, 0.1, 1000, 500);
  assert.ok(p0.y < 0, `Expected particle to wrap above top edge, got y=${p0.y}`);
});
