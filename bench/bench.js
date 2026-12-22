const mint = '#91f7cc';
const gold = '#ffb16e';
const faint = '#547168';
const range = (length, fn) => Array.from({length}, (_, i) => fn(i));
const hex = n => '0x' + n.toString(16).toUpperCase().padStart(2, '0');
const degrees = Math.PI / 180;

function line(points, color = mint, width = 3) {
  return `<polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`;
}

function dot(x, y, color = mint, radius = 5) {
  return `<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}"/>`;
}

function label(x, y, text, anchor = 'middle') {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
}

function box(x, y, w, h, color) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${color}"/>`;
}

function digital(values, origin, step, base, color) {
  return line(values.flatMap((bit, i) => {
    const x = origin + i * step;
    return [[x, base - bit * 51], [x + step, base - bit * 51]];
  }), color);
}

// Each control is [label, minimum, maximum, step, initial value].
const experiments = [
  {
    id: 'alias', name: 'Ghost tones', topic: 'Signal processing',
    title: 'How does 7 kHz turn into 1 kHz?',
    intro: 'The dots are the only measurements the converter gets. Two different waves can pass through every single one.',
    scope: '4 ms capture', legend: 'Orange · input / Green · alias',
    controls: [['Tone (Hz)', 250, 12000, 250, 7000], ['Sample rate (Hz)', 2000, 24000, 500, 8000]],
    preset: ['Sample at 16 kHz', 7000, 16000],
    note: 'The input is a cosine. Its alias is the distance to the nearest multiple of the sample rate. When the traces line up, the green curve covers the orange one.',
    render(hz, rate) {
      const {wave, alias, samples} = sampleTone(hz, rate);
      const point = (t, y) => [30 + 700 * t / 0.004, 140 - 97 * y];
      const curve = fn => range(1401, i => {
        const t = i * 0.004 / 1400;
        return point(t, fn(t));
      });
      const svg = line(curve(wave), gold, 2) + line(curve(t => Math.cos(tau * alias * t))) +
        samples.map(([t, y]) => dot(...point(t, y), '#fff', 4)).join('') +
        range(5, i => label(30 + i * 175, 280, i + ' ms')).join('');
      return [svg, {'Input Hz': hz, 'Nyquist Hz': rate / 2, 'Alias Hz': alias}];
    }
  },
  {
    id: 'uart', name: 'Baud drift', topic: 'Embedded systems',
    title: 'One byte, two clocks',
    intro: 'Send a byte at 9600 baud. Move the receiver clock and watch its sample points slide across the bit boundaries.',
    scope: 'UART / 8N1', legend: 'Green · TX / Orange · RX',
    controls: [['Byte', 0, 255, 1, 85], ['RX baud', 7200, 12000, 100, 9600]],
    preset: ['Break the stop bit', 0, 11000],
    note: 'The receiver syncs on the first falling edge, then samples once per bit. A low stop bit flags a framing error. A high one can still follow bad data.',
    render(byte, rx) {
      const {frame, reads, value, stop} = uart(byte, 9600, rx);
      const dx = 51;
      let svg = digital([1, ...frame, 1, 1, 1, 1], -11, dx, 146, mint);
      frame.forEach((b, i) => {
        const x = 40 + i * dx;
        svg += line([[x, 40], [x, 170]], faint, 1);
        svg += label(x + dx / 2, 35, i === 0 ? 'S' : i === 9 ? 'P' : 'D' + (i - 1));
      });
      reads.forEach(({t, level}, i) => {
        const x = 40 + t * 9600 * dx;
        svg += dot(x, 146 - 51 * level, gold) + label(x, 214, level);
        if (i === 9) svg += label(x, 254, 'stop');
      });
      return [svg, {Sent: hex(byte), Received: hex(value), 'Stop bit': stop ? 'HIGH' : 'LOW'}];
    }
  },
  {
    id: 'bounce', name: 'Switch chatter', topic: 'Digital electronics',
    title: 'I only pressed it once.',
    intro: 'A mechanical button can close several times before it settles. Try to count one press without making the button feel slow.',
    scope: '80 ms / 1 kHz', legend: 'Orange · raw / Green · filtered',
    controls: [['Stable time (ms)', 0, 40, 1, 0], ['Hold (ms)', 16, 60, 1, 42]],
    preset: ['Filter for 6 ms', 6, 42],
    note: 'This synthetic trace has chatter on both edges. The filter waits for an uninterrupted stable interval before changing state. A long enough interval can hide a short press entirely.',
    render(ms, hold) {
      const edges = [4, 5, 7, 9, 12, 15, 16, hold + 4, hold + 6, hold + 9];
      const {trace, presses} = debounce(edges, ms);
      const first = trace.findIndex(pair => pair[1]);
      let svg = label(20, 40, 'CONTACT', 'start') + label(20, 170, 'OUTPUT', 'start');
      svg += digital(trace.map(pair => pair[0]), 20, 9, 115, gold);
      svg += digital(trace.map(pair => pair[1]), 20, 9, 245, mint);
      svg += range(9, i => label(20 + 90 * i, 286, i * 10)).join('');
      return [svg, {'Raw rises': 5, 'Counted': presses, 'First high': first < 0 ? '—' : first + ' ms'}];
    }
  },
  {
    id: 'adder', name: 'Carry chain', topic: 'Computer architecture',
    title: '127 + 1 = −128?',
    intro: 'Follow the carry from bit 0 on the right to bit 7 on the left. The same eight wires can represent two different answers.',
    scope: '8-bit ripple adder', legend: 'Orange · carry out',
    controls: [['Register A', 0, 255, 1, 127], ['Register B', 0, 255, 1, 1]],
    preset: ['Try 255 + 1', 255, 1],
    note: 'The signed readout uses two’s complement. Carry means the unsigned result exceeded 255. Signed overflow occurs when the carries into and out of the sign bit differ.',
    render(a, b) {
      const {bits, value, carry, overflow} = add8(a, b);
      let svg = ['A', 'B', 'C out', 'Sum'].map((s, j) => label(14, 77 + j * 59, s, 'start')).join('');
      bits.forEach(({x, y, next, sum}, i) => {
        const cx = 700 - 82 * i;
        svg += label(cx, 28, 'b' + i);
        [x, y, next, sum].forEach((bit, j) => {
          const color = j === 2 ? '#9e4c1e' : '#19735c';
          svg += box(cx - 29, 48 + j * 59, 58, 44, bit ? color : '#273d38');
          svg += label(cx, 77 + j * 59, bit);
        });
        if (next) svg += line([[cx - 29, 188], [cx - 51, 188]], gold);
      });
      return [svg, {'Unsigned': value, Signed: value >= 128 ? value - 256 : value, 'C / OV': carry + ' / ' + overflow}];
    }
  },
  {
    id: 'cache', name: 'Cache collisions', topic: 'Memory systems',
    title: 'Eight slots. Two blocks. Zero hits.',
    intro: 'Two blocks can keep kicking each other out of an almost empty cache. Change the number of ways without adding any more storage.',
    scope: '8 cache lines', legend: 'Green · hit / Orange · miss',
    controls: [['log₂ ways', 0, 3, 1, 0], ['Stride (blocks)', 1, 12, 1, 8], ['Working set', 2, 8, 1, 2], ['Accesses', 1, 24, 1, 16]],
    preset: ['Use two ways', 1, 8, 2, 16],
    note: 'Addresses repeat from zero in steps of the stride. Block number modulo set count picks the set. On a miss, a full set evicts the least recently used block. The bottom row shows the final contents grouped by set.',
    render(n, stride, size, count) {
      const ways = 2 ** n;
      const addresses = range(count, i => i % size * stride);
      const trace = cacheTrace(addresses, ways);
      const hits = trace.filter(step => step.hit).length;
      let svg = label(20, 30, 'BLOCK ACCESSES', 'start');
      trace.forEach(({hit}, i) => {
        const x = 20 + (i % 12) * 60, y = 46 + Math.floor(i / 12) * 51;
        svg += box(x, y, 54, 43, hit ? '#19735c' : '#984619') + label(x + 27, y + 28, addresses[i]);
      });
      trace.at(-1).sets.forEach((set, i) => {
        const x = 20 + i * ways * 90;
        svg += label(x + ways * 45 - 3, 197, 'Set ' + i);
        svg += line([[x, 210], [x + 90 * ways - 8, 210]], mint);
        for (let k = 0; k < ways; k++) {
          svg += box(x + 90 * k, 222, 82, 51, '#284841');
          svg += label(x + 90 * k + 41, 255, set[k] ?? '–');
        }
      });
      return [svg, {Ways: ways, Hits: hits + '/' + count, 'Hit rate': Math.round(100 * hits / count) + '%'}];
    }
  },
  {
    id: 'queue', name: 'Packet pileup', topic: 'Network engineering',
    title: 'Why does my ping jump during uploads?',
    intro: 'Send a burst through a slow link. A bigger buffer saves packets, but the ones at the back have to wait.',
    scope: '100 ms / FIFO', legend: 'Orange · capacity / Green · depth',
    controls: [['Buffer (packets)', 4, 128, 2, 16], ['Burst (pkt/ms)', 3, 15, 1, 10], ['Link (pkt/ms)', 2, 8, 1, 4]],
    preset: ['Fit the whole burst', 128, 10, 4],
    note: 'A burst runs from 10 to 29 ms. Outside it, one packet arrives per ms until 60 ms. Arrivals hit the buffer before each service step. Wait is the mean queue time of sent packets, excluding transmission and round-trip delay.',
    render(capacity, burst, service) {
      const arrivals = range(100, t => t >= 60 ? 0 : t >= 10 && t < 30 ? burst : 1);
      const {depth, dropped, sent, meanWait} = queueTrace(arrivals, service, capacity);
      const y = packets => 250 - packets * 1.8;
      let svg = box(100, 24, 140, 226, '#284039');
      svg += line([[30, y(capacity)], [730, y(capacity)]], gold);
      svg += line(depth.map((d, i) => [30 + 7 * i, y(d)]));
      svg += range(6, i => label(30 + 140 * i, 283, i * 20)).join('');
      svg += label(170, 60, 'BURST');
      return [svg, {'Sent': sent, Dropped: dropped, 'Avg wait': meanWait.toFixed(1) + ' ms'}];
    }
  },
  {
    id: 'array', name: 'Beam steering', topic: 'Wireless systems',
    title: 'Point an antenna without moving it',
    intro: 'Change the phase across a row of antennas. Push the spacing past half a wavelength and see if you can get a second beam.',
    scope: 'Front hemisphere', legend: 'Orange · target / Green · power',
    controls: [['Steer (°)', -70, 70, 1, 20], ['Spacing (λ)', 0.25, 1.5, 0.05, 0.5], ['Elements', 2, 16, 1, 8]],
    preset: ['Split the beam', 30, 1, 8],
    note: 'Radius is normalized power on a linear scale. This ideal array has equal amplitudes and no mutual coupling. With one wavelength between elements, +30° and −30° line up equally well.',
    render(angle, spacing, count) {
      const steer = angle * degrees;
      const polar = (a, r) => [380 + r * Math.sin(a), 264 - r * Math.cos(a)];
      const arc = fn => range(721, i => {
        const a = (i / 4 - 90) * degrees;
        return polar(a, 213 * fn(a));
      });
      let svg = [0.25, 0.5, 0.75, 1].map(r => line(arc(() => r), faint, 1)).join('');
      for (let a = -90; a <= 90; a += 30) {
        svg += line([[380, 264], polar(a * degrees, 213)], faint, 1);
        svg += label(...polar(a * degrees, 240), a + '°');
      }
      svg += line([[380, 264], polar(steer, 225)], gold);
      svg += line(arc(a => arrayPower(a, steer, spacing, count)));
      const phase = -360 * spacing * Math.sin(steer);
      const peaks = range(7, i => Math.sin(steer) + (i - 3) / spacing).filter(v => Math.abs(v) <= 1 + 1e-10);
      return [svg, {'Phase step': Math.round(phase) + '°', 'Full peaks': peaks.length, 'Span': ((count - 1) * spacing).toFixed(2) + ' λ'}];
    }
  },
  {
    id: 'rover', name: 'Rover tracks', topic: 'Robotics',
    title: 'Two motors, no steering wheel',
    intro: 'Set the wheel speeds independently. Match them to drive straight, or reverse one wheel and watch the rover turn in place.',
    scope: 'Top view / 0.5 m grid', legend: 'Orange · start / Green · finish',
    controls: [['Left (cm/s)', -60, 60, 5, 25], ['Right (cm/s)', -60, 60, 5, 45], ['Track (cm)', 20, 80, 5, 40], ['Drive time (s)', 0.5, 8, 0.5, 4]],
    preset: ['Spin in place', -20, 20, 40, 2],
    note: 'The track is the distance between the wheels. Forward speed is the mean wheel speed. Turn rate is the difference divided by the track. The path assumes constant speed and no slip.',
    render(left, right, track, seconds) {
      const {path, speed, omega} = drive(left / 100, right / 100, track / 100, seconds);
      const [x, y, angle] = path.at(-1);
      const scale = 210 / Math.max(2, ...path.map(([a, b]) => Math.hypot(a - x / 2, b - y / 2) * 1.9));
      const pixel = (a, b) => [380 + (a - x / 2) * scale, 150 - (b - y / 2) * scale];
      let svg = box(0, 0, 760, 300, '#102421');
      for (let i = -24; i <= 24; i++) {
        const [u, v] = pixel(i / 2, i / 2);
        svg += line([[u, 0], [u, 300]], '#25433d', 1);
        svg += line([[0, v], [760, v]], '#25433d', 1);
      }
      svg += line(path.map(([a, b]) => pixel(a, b)), mint, 4);
      svg += dot(...pixel(0, 0), gold, 9);
      const [u, v] = pixel(x, y);
      svg += `<g transform="translate(${u} ${v}) rotate(${-angle / degrees})">
        <path d="M-14 -14 L20 0 L-14 14 L-7 0 Z" fill="${mint}"/>
        ${box(-12, -19, 22, 5, '#fff')}${box(-12, 14, 22, 5, '#fff')}</g>`;
      return [svg, {'Speed': Math.round(speed * 100) + ' cm/s', 'Turn': Math.round(omega / degrees) + '°/s', 'From start': Math.hypot(x, y).toFixed(2) + ' m'}];
    }
  }
];

const select = selector => document.querySelector(selector);
const nav = select('nav');
nav.innerHTML = experiments.map(({id, name}, i) =>
  `<a href="#${id}"><span class="number">0${i + 1}</span>${name}</a>`
).join('');

function openExperiment() {
  const lab = experiments.find(item => item.id === location.hash.slice(1)) || experiments[0];
  for (const link of nav.children) {
    if (link.hash === '#' + lab.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = lab.name + ' · Bench Notes';
  select('h2').textContent = lab.title;
  for (const key of ['topic', 'intro', 'scope', 'legend', 'note']) {
    select('#' + key).textContent = lab[key];
  }
  const controls = select('#controls');
  controls.innerHTML = lab.controls.map(([name, min, max, step, value], i) =>
    `<label><span class="control">${name}<output for="slider${i}"></output></span>
    <input id="slider${i}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`
  ).join('');
  const inputs = [...controls.querySelectorAll('input')];
  const outputs = controls.querySelectorAll('output');

  function update() {
    const values = inputs.map((input, i) => {
      outputs[i].value = input.value;
      return Number(input.value);
    });
    const [drawing, readings] = lab.render(...values);
    select('svg').innerHTML = drawing;
    select('.reading').innerHTML = Object.entries(readings).map(([name, value]) =>
      `<div><small>${name}</small><b>${value}</b></div>`
    ).join('');
  }

  controls.oninput = update;
  select('#preset').textContent = lab.preset[0];
  select('#preset').onclick = () => {
    inputs.forEach((input, i) => input.value = lab.preset[i + 1]);
    update();
  };
  select('#reset').onclick = () => {
    inputs.forEach(input => input.value = input.defaultValue);
    update();
  };
  update();
}

window.addEventListener('hashchange', openExperiment);
openExperiment();
