# Dragons and Spies

A side-scrolling platformer for kids, made for the iPad. Phaser 3, no build step.

- Play: https://jeffersoncwarren-cmd.github.io/dragons-and-spies/
- Run it here: `npm start`, then open http://localhost:3010
- Levels: `public/src/levels.js`. Characters: `characters.js`; powers: `powers.js`; bosses: `bosses.js`.
- Add `?all` to the address to open every level and character.
- Pushing to `main` publishes `public/`.
- Each character is one picture, `public/assets/<key>.png` (facing right, feet at the bottom edge). `npm run art` draws the scenery and items.
