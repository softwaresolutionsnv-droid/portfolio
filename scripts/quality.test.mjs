import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGovernor } from '../src/lib/quality.ts';

// Feed `frames` frames of `ms` each and collect every scale change.
const run = (governor, ms, frames = 60) => {
  const changes = [];
  for (let i = 0; i < frames; i++) {
    const scale = governor.sample(ms);
    if (scale !== null) changes.push(scale);
  }
  return changes;
};

test('a smooth shader keeps full resolution', () => {
  assert.deepEqual(run(createGovernor(), 16.7, 600), []);
});

test('a slow shader steps down until it is smooth, then stays', () => {
  const governor = createGovernor();
  assert.deepEqual(run(governor, 40), [0.75]);
  assert.deepEqual(run(governor, 28), [0.5]); // faster, still slow: one more step
  assert.deepEqual(run(governor, 17, 600), []);
});

test('a step down that buys no speed is taken back for good', () => {
  const governor = createGovernor();
  assert.deepEqual(run(governor, 33.3), [0.75]);
  assert.deepEqual(run(governor, 33.3), [1]); // a 30 Hz pace, not the shader
  assert.deepEqual(run(governor, 33.3, 600), []);
});

test('the lowest step is the floor', () => {
  const governor = createGovernor();
  assert.deepEqual(run(governor, 60), [0.75]);
  assert.deepEqual(run(governor, 45), [0.5]);
  assert.deepEqual(run(governor, 35, 600), []);
});

test('a few long frames in a smooth window decide nothing', () => {
  const governor = createGovernor();
  const changes = [];
  for (let i = 0; i < 600; i++) {
    const scale = governor.sample(i % 4 === 0 ? 90 : 16.7);
    if (scale !== null) changes.push(scale);
  }
  assert.deepEqual(changes, []);
});

test('a stall does not count as a slow frame', () => {
  const governor = createGovernor();
  for (let i = 0; i < 59; i++) governor.sample(16.7);
  assert.equal(governor.sample(4000), null);
  assert.equal(governor.sample(16.7), null);
});
