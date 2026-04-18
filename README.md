# showdown-advisor

Chrome extension for [Pokemon Showdown](https://play.pokemonshowdown.com) move recommendations.

## What it does

- Reads available move buttons and visible type labels from the battle DOM.
- Uses a simple, rule-based recommendation engine (type effectiveness + base power + light status fallback).
- Displays a small overlay with one recommended move and a short reason.
- Never auto-clicks or sends commands to Showdown.

## Files

- `manifest.json` - Extension manifest (MV3).
- `engine.js` - Modular recommendation/scoring logic.
- `content.js` - DOM state reader and overlay updater.
- `overlay.css` - Styles for the recommendation overlay.

## Load in Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this repository folder.
5. Open a battle at `https://play.pokemonshowdown.com/`.
