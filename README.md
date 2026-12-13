# G5 U5 – "Let's go to the zoo" map game

Team direction game for Grade 5 Unit 5. Vanilla JS + Vite, styled with `clr.css`, Phosphor icons, Cardbox v3 SFX.

## Run
```
npm install
npm run dev      # local
npm run build    # outputs dist/
```
GitHub Pages: `.github/workflows/deploy.yml` builds with `chmod +x node_modules/.bin/vite` like the other repos.

## Add the images
Put `.png` / `.webp` / `.jpg` files in `images/`. File name = place name (`police-station.png`).
Every file is a place in the pool; settings needs at least 20 toggled on.

## How it plays
- Teams (2–6, one car icon + color each) take turns. A team picks a place, one student asks *"Where is the ___?"*, the team guides the token with the four phrases.
- Circles = a block (turns happen there). Squares = "a little bit" and the stopping spot in front of a card. The bottom circle is where every team starts the first time.
- Standing on a square makes that card wobble; tap it to open it and win the hidden symbol (♥ ♦ ♣ ♠).
- The board shows 8 places. Once 4 are claimed (they stay greyed out until then), all 4 are replaced together by new places from the pool, one of each symbol. The game never resets; Stop ends it.
- Each team keeps its position and facing between turns, so turns start where that team stopped. ↩ sends the token back to where the current turn began. A card only opens after the team has moved this turn.
- Final score: the four symbols get a shuffled 1–4 points, each team's symbols (in the order collected) turn into numbers.

Tap a team's box in the header to see how many of each symbol it has collected.

## Files
- `src/main.js` settings screen · `src/game.js` board, movement, results · `src/state.js` constants + saved settings
- `src/places.js` image discovery · `src/sound.js` SFX map · `src/icons.js` Phosphor icons + symbols
- `src/clr.css` shared design system · `src/g5-u5.css` only what CLR lacks
- `sfx/` the Cardbox v3 pack

## Deploy (GitHub Pages)
1. Push to `main`.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions** (not "Deploy from a branch").
3. Check the **Actions** tab: the "Deploy to GitHub Pages" run must be green. Add your images to `images/` before pushing so they are built in.
