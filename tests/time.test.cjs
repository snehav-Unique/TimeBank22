const test = require('node:test');
const assert = require('node:assert/strict');
const { initial, preview, borrow, undo } = require('../engine.js');

const plan = () => ({
  slots: [
    { name: 'Sleep', minutes: 480, min: 480 },
    { name: 'Games', minutes: 60, min: 20 },
    { name: 'Social', minutes: 25, min: 15 }
  ],
  history: []
});
const sum = xs => xs.reduce((a, b) => a + b, 0);
const total = s => sum(s.slots.map(x => x.minutes)) + sum(s.history.map(x => x.minutes));

test('fresh plans are independent and respect minimums', () => {
  const a = initial(), b = initial();
  assert.ok(a.slots.length > 0);
  assert.ok(a.slots.every(s => s.minutes >= s.min));
  assert.deepEqual(a.history, []);
  assert.notEqual(a.slots, b.slots);
  assert.deepEqual(a, b);
});

test('preview matches committed cuts without changing the source', () => {
  const state = plan();
  const p = preview(state, 35);
  assert.equal(p.available, 50);
  assert.equal(p.ok, true);
  assert.equal(sum(p.cuts), 35);
  assert.equal(p.cuts[0], 0);
  assert.ok(p.cuts.every(n => Number.isInteger(n) && n >= 0));
  const next = borrow(state, 'Practice', 35);
  assert.deepEqual(state, plan());
  assert.deepEqual(next.history, [{ goal: 'Practice', minutes: 35, cuts: p.cuts }]);
  assert.deepEqual(next.slots.map(s => s.minutes), state.slots.map((s, i) => s.minutes - p.cuts[i]));
  assert.equal(total(next), total(state));
});

test('exact capacity is allowed and locked time remains protected', () => {
  const full = borrow(plan(), 'Build', 50);
  assert.deepEqual(full.slots.map(s => s.minutes), [480, 20, 15]);
  assert.equal(preview(full, 5).available, 0);
  assert.equal(preview(full, 5).ok, false);
  assert.throws(() => borrow(full, 'Read', 5));
  assert.throws(() => borrow(plan(), 'Read', 55));
});

test('repeated trades conserve time and undo in reverse order', () => {
  const start = plan();
  const first = borrow(start, 'Read', 5);
  const snapshot = structuredClone(first);
  const second = borrow(first, 'Practice', 45);
  const after = structuredClone(second);
  assert.equal(total(second), total(start));
  assert.equal(second.history.length, 2);
  assert.deepEqual(first, snapshot);
  assert.deepEqual(undo(second), snapshot);
  assert.deepEqual(second, after);
  assert.deepEqual(undo(first), start);
});

test('invalid amounts and blank goals throw without consuming time', () => {
  const s = plan();
  s.slots[1].minutes = 180;
  const snapshot = structuredClone(s);
  for (const n of [0, -5, 1, 6, 5.5, 95, NaN, Infinity, '10', null]) {
    assert.throws(() => borrow(s, 'Read', n), 'Expected rejection of ' + n);
  }
  for (const goal of ['', '   ', '\t\n']) assert.throws(() => borrow(s, goal, 10));
  assert.deepEqual(s, snapshot);
  assert.equal(borrow(s, 'Read', 90).history[0].minutes, 90);
});

test('two three-minute remainders cannot fund a five-minute trade', () => {
  const state = plan();
  state.slots[1].minutes = 23;
  state.slots[2].minutes = 18;
  const result = preview(state, 5);
  assert.equal(result.ok, false);
  assert.deepEqual(result.cuts, [0, 0, 0]);
  assert.throws(() => borrow(state, 'Read', 5));
});
