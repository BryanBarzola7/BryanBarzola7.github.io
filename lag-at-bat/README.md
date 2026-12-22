# Lag at Bat

[Play a round](https://bryanbarzola7.github.io/lag-at-bat/)

You get ten pitches. Hit space or tap the field when the ball reaches the yellow stripe. If you miss, the game tells you exactly how late you were. Or how early. I’m trying to be fair here.

Start at 0 ms. Then try **Hotel Wi-Fi**. It picks a new delay between 0 and 240 ms before every pitch, so keep an eye on the scoreboard.

### How it works

The game adds the displayed delay to the time you pressed swing. Land within 35 ms of the ball crossing the plate and it’s gone. The delay is simulated. You can play the whole thing in airplane mode.

Open `index.html` in a browser to play locally. The ballpark is drawn on a canvas and each mode keeps its own best score in local storage.
