# Bench Notes

[Open the bench](https://bryanbarzola7.github.io/bench/)

My favorite one to break is the cache. It has eight slots and only two blocks to remember. Somehow it misses every time.

Try the two-way preset. Same eight slots, same sixteen reads, fourteen hits.

| Experiment | Something to try |
| --- | --- |
| [Ghost tones](https://bryanbarzola7.github.io/bench/#alias) | Switch the tone between 1 and 7 kHz at 8 kHz sampling. Watch the white dots. |
| [Baud drift](https://bryanbarzola7.github.io/bench/#uart) | Send 0x55 at 9600 baud and set the receiver to 8000. Check the byte even if the stop bit looks fine. |
| [Switch chatter](https://bryanbarzola7.github.io/bench/#bounce) | Find the shortest stable interval that counts one press. |
| [Carry chain](https://bryanbarzola7.github.io/bench/#adder) | Compare 127 + 1 with 255 + 1. Check which flag changes. |
| [Cache collisions](https://bryanbarzola7.github.io/bench/#cache) | Leave it direct mapped and change the stride from eight to seven. |
| [Packet pileup](https://bryanbarzola7.github.io/bench/#queue) | Keep the link at four packets per millisecond. Find the smallest buffer that drops nothing. |
| [Beam steering](https://bryanbarzola7.github.io/bench/#array) | Try one wavelength of spacing and steer to 30°. Look at −30°. |
| [Rover tracks](https://bryanbarzola7.github.io/bench/#rover) | Stop one wheel. Double the distance between the wheels and compare the turning radii. |

## Running it locally

Open `index.html` in a browser. Run `node --test test.js` from this folder with Node 20 or newer. No package install.

The math lives in `models.js`. The plots and controls live in `bench.js`. For a quick check in Node, try this from the bench directory.

```js
const { cacheTrace } = require('./models');
const trace = [0, 8, 0, 8];
for (const ways of [1, 2]) {
  console.log(cacheTrace(trace, ways).map(step => step.hit));
}
```

These are simulations. The UART starts on a clean edge, the queue uses equal-size packets, and the rover has perfect traction. Each experiment calls out the assumptions that matter for its readout.
