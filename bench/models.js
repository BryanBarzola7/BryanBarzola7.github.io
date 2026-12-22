// Time is in seconds unless a parameter names another unit.
const tau = 2 * Math.PI;

function sampleTone(hz, rate, seconds = 0.004) {
  const wave = t => Math.cos(tau * hz * t);
  const alias = Math.abs(hz - rate * Math.round(hz / rate));
  const samples = Array.from({length: Math.floor(rate * seconds) + 1},
    (_, i) => [i / rate, wave(i / rate)]);
  return {wave, alias, samples};
}

// 8N1, idle high. Assume the receiver sees the falling edge at t = 0.
function uart(byte, tx, rx) {
  const data = Array.from({length: 8}, (_, i) => (byte >> i) & 1);
  const frame = [0, ...data, 1];
  const reads = Array.from({length: 10}, (_, i) => {
    const t = (i + 0.5) / rx;
    return {t, level: frame[Math.floor(t * tx)] ?? 1};
  });
  const value = reads.slice(1, 9).reduce((n, r, i) => n | (r.level << i), 0);
  return {frame, reads, value, stop: reads[9].level};
}

// A captured-style switch trace sampled at 1 kHz. Each entry is an edge in ms.
function debounce(edges, stableMs, length = 80) {
  let raw = 0, output = 0, age = 0, presses = 0;
  const trace = [];
  for (let ms = 0; ms < length; ms++) {
    if (edges.includes(ms)) {
      raw ^= 1;
      age = 0;
    }
    if (age >= stableMs && output !== raw) {
      output = raw;
      presses += output;
    }
    trace.push([raw, output]);
    age++;
  }
  return {trace, presses};
}

function add8(a, b) {
  const bits = [];
  let carry = 0, value = 0;
  for (let i = 0; i < 8; i++) {
    const x = (a >> i) & 1, y = (b >> i) & 1;
    const sum = x ^ y ^ carry;
    const next = (x & y) | (carry & (x ^ y));
    bits.push({x, y, sum, carry, next});
    value |= sum << i;
    carry = next;
  }
  const overflow = bits[7].carry ^ carry;
  return {bits, value, carry, overflow};
}

// Address units are cache lines. Each set is ordered MRU to LRU.
function cacheTrace(addresses, ways, lines = 8) {
  const sets = Array.from({length: lines / ways}, () => []);
  return addresses.map(address => {
    const index = address % sets.length;
    const set = sets[index];
    const pos = set.indexOf(address);
    if (pos >= 0) set.splice(pos, 1);
    set.unshift(address);
    const evicted = set.length > ways ? set.pop() : null;
    return {index, hit: pos >= 0, evicted, sets: sets.map(row => row.slice())};
  });
}

// Arrivals precede service. A packet occupies one slot until it leaves.
function queueTrace(arrivals, service, capacity) {
  const fifo = [];
  let dropped = 0, sent = 0, totalWait = 0;
  const depth = arrivals.map((count, tick) => {
    const accepted = Math.min(count, capacity - fifo.length);
    dropped += count - accepted;
    for (let i = 0; i < accepted; i++) fifo.push(tick);
    for (let i = 0; i < service && fifo.length; i++) {
      totalWait += tick - fifo.shift();
      sent++;
    }
    return fifo.length;
  });
  return {depth, dropped, sent, meanWait: sent ? totalWait / sent : 0};
}

// Uniform linear array, isotropic elements. Angles measured from broadside.
function arrayPower(angle, steer, spacing, count) {
  const phase = tau * spacing * (Math.sin(angle) - Math.sin(steer));
  let re = 0, im = 0;
  for (let n = 0; n < count; n++) {
    re += Math.cos(n * phase);
    im += Math.sin(n * phase);
  }
  return (re * re + im * im) / (count * count);
}

// Constant wheel velocities in m/s. Integrate the circular arc exactly.
function drive(left, right, track, seconds) {
  const speed = (left + right) / 2;
  const omega = (right - left) / track;
  const path = Array.from({length: 161}, (_, i) => {
    const t = seconds * i / 160;
    const theta = omega * t;
    if (omega === 0) return [speed * t, 0, 0];
    return [speed * Math.sin(theta) / omega, speed * (1 - Math.cos(theta)) / omega, theta];
  });
  return {speed, omega, path};
}

if (typeof module !== 'undefined') {
  module.exports = {sampleTone, uart, debounce, add8, cacheTrace, queueTrace, arrayPower, drive};
}
