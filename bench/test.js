const test = require('node:test');
const assert = require('node:assert/strict');
const {sampleTone, uart, debounce, add8, cacheTrace, queueTrace, arrayPower, drive} = require('./models');
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, x + ' != ' + y);

test('7 kHz and 1 kHz give identical cosine samples at 8 kHz', () => {
  const {alias, samples} = sampleTone(7000, 8000);
  assert.equal(alias, 1000);
  for (const [t, y] of samples) close(y, Math.cos(2 * Math.PI * alias * t));
});

test('all bytes round trip with matched clocks, slow clock corrupts 0x55', () => {
  for (let i = 0; i < 256; i++) {
    const {value, stop} = uart(i, 9600, 9600);
    assert.equal(value, i);
    assert.equal(stop, 1);
  }
  assert.notEqual(uart(85, 9600, 8000).value, 85);
  assert.equal(uart(0, 9600, 11000).stop, 0);
});

test('stable-time filter rejects chatter and short pulses', () => {
  const edges = [1, 2, 4, 7, 8, 24];
  assert.equal(debounce(edges, 0).presses, 3);
  assert.equal(debounce(edges, 4).presses, 1);
  assert.equal(debounce(edges, 20).presses, 0);
});

test('all 65,536 input pairs agree with signed and unsigned arithmetic', () => {
  const signed = n => n < 128 ? n : n - 256;
  for (let a = 0; a < 256; a++) {
    for (let b = 0; b < 256; b++) {
      const {value, carry, overflow} = add8(a, b);
      const sum = signed(a) + signed(b);
      assert.equal(value, (a + b) % 256);
      assert.equal(carry, Number(a + b > 255));
      assert.equal(overflow, Number(sum < -128 || sum > 127));
    }
  }
});

test('two ways resolve a conflict, third address evicts least recently used', () => {
  const trace = [0, 8, 0, 16];
  assert.equal(cacheTrace(trace, 1)[2].hit, false);
  assert.equal(cacheTrace(trace, 2)[3].evicted, 8);
});

test('packets are either queued, transmitted or dropped', () => {
  const q = queueTrace([8, 1, 0], 2, 5);
  assert.deepEqual(q.depth, [3, 2, 0]);
  assert.equal(q.sent + q.dropped, 9);
  close(q.meanWait, 5 / 6);
});

test('half-wave array has a null at endfire, full-wave spacing produces another peak', () => {
  close(arrayPower(0.3, 0.3, 0.5, 8), 1);
  close(arrayPower(Math.PI / 2, 0, 0.5, 8), 0);
  close(arrayPower(Math.PI / 2, 0, 1, 8), 1);
});

test('straight line, pivot and quarter turn', () => {
  assert.deepEqual(drive(1, 1, 0.4, 3).path.at(-1), [3, 0, 0]);
  close(drive(-1, 1, 0.4, 3).speed, 0);
  const [x, y] = drive(0, 1, 1, Math.PI / 2).path.at(-1);
  close(x, 0.5);
  close(y, 0.5);
});
