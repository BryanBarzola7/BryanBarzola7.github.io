# Bryan Barzola · Computer Engineering

[Portfolio](https://bryanbarzola7.github.io/) · [Network Field Kit](https://bryanbarzola7.github.io/ops/) · [Bench Notes](https://bryanbarzola7.github.io/bench/) · [Play Lag at Bat](https://bryanbarzola7.github.io/lag-at-bat/)

I’m Bryan, a computer engineering grad from Stevens. I like networks, hardware, and baseball. That last one explains why there’s a batting cage in here.

## Cloud networking challenges

- [VPC Escape Room](https://bryanbarzola7.github.io/vpc-escape-room/) — five troubleshooting incidents involving routes, NAT, security groups and stateless ACLs. [Source](https://github.com/BryanBarzola7/vpc-escape-room).
- [DNS Time Machine](https://bryanbarzola7.github.io/dns-time-machine/) — play through an application IP migration and experiment with recursive resolver TTL caches. [Source](https://github.com/BryanBarzola7/dns-time-machine).
- [Load Balancer Arcade](https://bryanbarzola7.github.io/balancer-arcade/) — keep requests flowing during a backend failure while comparing dispatch algorithms. [Source](https://github.com/BryanBarzola7/balancer-arcade).

## Distributed systems and infrastructure labs

- [Retry Storm](https://bryanbarzola7.github.io/retry-storm/) — Simulate a service outage and compare fixed retries with exponential backoff and jitter. [Source](https://github.com/BryanBarzola7/retry-storm).
- [Shard Shuffle](https://bryanbarzola7.github.io/shard-shuffle/) — Remove a cache node and compare how many objects move with two hashing strategies. [Source](https://github.com/BryanBarzola7/shard-shuffle).
- [Fabric Failover](https://bryanbarzola7.github.io/fabric-failover/) — Cut links and spines to test route redundancy in a data-center network. [Source](https://github.com/BryanBarzola7/fabric-failover).

## Project repositories

- [CloudVision AQL Translator](https://github.com/BryanBarzola7/cloudvision-aql-translator) — focused offline AQL review tool.
- [Network Field Kit](https://github.com/BryanBarzola7/network-field-kit) — five infrastructure checks with browser and CLI interfaces.
- [Computer Engineering Bench](https://github.com/BryanBarzola7/computer-engineering-bench) — eight interactive engineering experiments.
- [Lag at Bat](https://github.com/BryanBarzola7/lag-at-bat) — a baseball timing game with simulated latency.

## Network Field Kit

I wanted a quick way to read a monitoring query without opening five tabs. The AQL Translator breaks down the dataset, fields and time range. The other four tools work on snapshots you can review before a change or during an incident.

| Open a tool | What it does |
| --- | --- |
| [AQL Translator](https://bryanbarzola7.github.io/ops/#aql) | See which fields a CloudVision panel reads and what to check next. |
| [Site Drift](https://bryanbarzola7.github.io/ops/#drift) | Compare intended ports, peers and VLANs with an observed snapshot. |
| [LAG Failover](https://bryanbarzola7.github.io/ops/#lag) | Find the member loss that would overload a link bundle. |
| [Counter Rates](https://bryanbarzola7.github.io/ops/#rates) | Turn 64-bit counters into traffic rates and flag resets. |
| [Error Budget](https://bryanbarzola7.github.io/ops/#slo) | Calculate the remaining failure budget across uneven traffic windows. |

[Source, sample inputs and CLI commands](./ops/) · [Tests](./ops/test.js)

## Lag at Bat

**[Take ten swings](https://bryanbarzola7.github.io/lag-at-bat/)** · [Game code](./lag-at-bat/)

Start at 0 ms, then switch to Hotel Wi-Fi. The game adds a different delay to every swing and tells you how early or late you were. For once, you can actually blame the Wi-Fi.

## Bench Notes

Eight small simulations you can run in a browser. If you only try one, open **[Packet Pileup](https://bryanbarzola7.github.io/bench/#queue)** and hit **Fit the whole burst**. The drop counter goes to zero. Now look at the wait time.

| Project | Field | Try this |
| --- | --- | --- |
| [Packet Pileup](https://bryanbarzola7.github.io/bench/#queue) | Networking | Find the smallest buffer that handles a burst without dropping packets. |
| [Beam Steering](https://bryanbarzola7.github.io/bench/#array) | Wireless | Aim at 30° and see why a second beam shows up at −30°. |
| [Cache Collisions](https://bryanbarzola7.github.io/bench/#cache) | Computer architecture | Turn 16 misses into 14 hits with the same eight cache lines. |
| [Rover Tracks](https://bryanbarzola7.github.io/bench/#rover) | Robotics | Get the rover to spin in place using just the wheel speeds. |
| [Baud Drift](https://bryanbarzola7.github.io/bench/#uart) | Embedded systems | Send a byte at 9600 baud and read it at 8000. |
| [Ghost Tones](https://bryanbarzola7.github.io/bench/#alias) | Signal processing | Make 7 kHz and 1 kHz produce the same samples. |
| [Switch Chatter](https://bryanbarzola7.github.io/bench/#bounce) | Digital electronics | Turn five rising edges into one button press. |
| [Carry Chain](https://bryanbarzola7.github.io/bench/#adder) | Digital logic | Compare 127 + 1 with 255 + 1 and watch the overflow and carry flags. |

## Under the hood

The [engineering models](./bench/models.js) are separate from the [plots and controls](./bench/bench.js). The [game](./lag-at-bat/index.html) fits in a single HTML file.

Open `bench/index.html` or `lag-at-bat/index.html` locally. No packages to install. To run the [model tests](./bench/test.js) from the repo root with Node.js 20 or newer, use

```sh
node --test bench/test.js
```
