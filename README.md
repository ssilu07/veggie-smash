# Veggie Smash Draw Puzzle 🍅

A bright, juicy, hypercasual 2D physics draw-to-smash puzzle game built with **Vite + HTML5 Canvas + Matter.js + Procedural Web Audio ASMR**, architected for direct **Capacitor Android** Play Store packaging.

## Features
- **1,000 Levels** across 100 themed worlds: **Cozy Kitchen** through **Millennium 1000** (`3,000` total stars).
- **Tactile Freehand Physics**: Drawn strokes convert into heavy rounded-cap compound `Matter.Body` shapes that never tunnel.
- **Interactive Props**: Tomato, Onion, Chili, fragile Golden Egg, Bubbling Soup Pot, Crates, Seesaw Planks, Bouncy Jelly Pads, Moving Platforms, Spice Bombs, and Bonus Coins.
- **Zero-Asset Procedural Web Audio**: Chalk scribble, drop whoosh, wet splat, onion crunch, chili sizzle, soup splash, jelly boing, bomb boom, egg crack, coin chime, and win/fail fanfares.
- **Meta & Retention**: 3-star ink economy, Coin Shop with 6 brush skins, 7-day Daily Reward streak, Level Map, Hint Guide, and localStorage persistence.
- **AdMob-Ready Wrapper (`src/ads.js`)**: Wired for Free Hint, Extra Ink (+35%), Skip Level, and interstitials every 4 transitions, with seamless web test-mode fallback.
- **Living Veggies**: Tomatoes run, onions peel before they pop, chilies explode, saved eggs celebrate, and a 3-hit Pumpkin King guards every 10th level.
- **New Mechanics, Introduced One by One**: Rope weights, breakable glass, knives, oil, fans, levers, and trampolines.
- **Shareable Slow-Mo Replays**: Each win can be replayed and shared as a clip.

## Level Checks
```bash
npm run check:levels     # every level: solvable, no self-win, same result at every frame rate
npm run check:replay     # replays match the original run
npm run check:difficulty # how often a so-so bot wins, against the target curve
npm run generate:levels  # rebuild src/generated-levels.js, then run tune:levels
npm run tune:levels      # fit ink and level order to the curve (10+ minutes)
```

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## Capacitor Android Packaging (APK / AAB)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Veggie Smash Draw Puzzle" "com.royals.veggiesmash" --web-dir=dist
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

To wire live AdMob ads on Android, install `@capacitor-community/admob` and replace the test ad unit IDs inside `src/ads.js`.
