# Aura Farmer

Open **Aura Farmer.html** in a browser to play or send that file to a friend. The file contains the game, art, music, and font. No connection or installation is needed.

Choose the cooler response before the 30 seconds run out. Tap a choice, use the arrow keys, or press A and D. A cool move starts at 100 aura. Every third consecutive cool move raises the multiplier by one, up to 5x. A cringe move costs 150 aura and resets your streak. Gains double for the last five seconds.

Press Escape or P to pause, M for sound and F for full screen. Best scores and the sound preference stay in the current browser. The **Copy score** button copies a challenge to your clipboard without sending it.

## Editing

Open `index.html` to play the editable source version. For a local preview with Node.js, run `node preview.cjs` and visit [the game](http://127.0.0.1:58319/). Run `node build.cjs` after editing to refresh the standalone file. Both scripts use only built-in Node.js modules.

- `deck.js` holds 100 situations. Each row lists the prompt, cool move, and cringe move. The game randomizes their order on screen.
- `game.js` handles the timer, input, scoring, and menus.
- `art.js` draws the lettering, icons, and particle effects. [Artwork notes](ARTWORK.md) include the prompts and font license.
- `audio.js` synthesizes the music and effects using Web Audio.
- `style.css` controls the layouts for desktop and mobile.
