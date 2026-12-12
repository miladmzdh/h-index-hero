# H-Index Hero

**[Play online · 13+](https://miladmzdh.github.io/h-index-hero/)** · **[Download the offline edition · adult setup](https://miladmzdh.github.io/h-index-hero/h-index-hero-offline.zip)**

Pip has a mystery. Someone took the last biscuit. You’ve moved from Doodlebrook to Lindenhaven to start a PhD. Can you find out what happened? Your supervisor has sent a senior colleague to help. She has four paws.

![H-Index Hero with Juno on campus](docs/title.jpg)

## A quick game

Choose **Arcade** to go straight to the eight games. Everything is open from the start. Best scores earn up to 24 stars on this device. Play as many times as you want. Free play leaves your adventure where you left it.

<p>
  <img src="docs/arcade.jpg" width="31%" alt="Eight illustrated games and local star records">
  <img src="docs/read.jpg" width="31%" alt="Paper Shuffle with matching subjects and a hint">
  <img src="docs/parking.jpg" width="31%" alt="A professor's car blocking the campus exit">
</p>

| Game | How to play |
|---|---|
| Paper Shuffle | Swap neighbours to match three subjects. Four clears the whole row or column. Five clears every paper on that subject. |
| Publish or Purr | Chain falling papers to take Juno’s journal from The Crumb Report to a Nobel Prize in Nibbles. |
| Peer Parking | Slide the dean’s car out of the way. Drive the gold car to the conference. |
| Van Jam | Get a moving van full of very light reading through two tighter lots. |
| Crumb Storm | Catch samples from Juno’s sorting machine. The rubber ducks don’t count as evidence. |
| Paper Blizzard | Chase drifting charts and dodge crumpled drafts. A streak earns a magnet. |
| Reply All | Move an eraser to bounce the paper ball. Hit the golden envelope to answer a whole row of emails. |
| Ink Dragon | Fly a paper plane through ink to deliver three pages of evidence to Reviewer 2. |

You can tap two papers or swipe. Tap a car and pick an arrow, or drag it along its lane. Use **Hint** on the puzzles, try a slower speed in the action games or ask Juno to guide the plane. Missing the three-star target never ends a career.

## A family adventure

**Start adventure** opens an eight-level story. Choose a fictional hero and one of eight research fields. Look for clues at the library, run an experiment in the lab and draw a path through your manuscript. Reviewer 1 offers cake. Reviewer 2 has wings. Then comes a conference, a collaboration, a thesis defence, a job offer, a new team and one of five possible futures.

<p>
  <img src="docs/hero.jpg" width="31%" alt="Choosing a researcher">
  <img src="docs/campus.jpg" width="31%" alt="Exploring campus using touch controls">
  <img src="docs/dragon.jpg" width="31%" alt="Flying a paper plane past the ink dragon">
</p>

- Tap **Go** or the current task to walk to your next stop. Tap a person to talk, drag to move or pick a destination on the map.
- Tap dialogue to reveal the line at once. Settings has **Instant dialogue** and separate volume controls for music and sound effects.
- Pause to play an arcade round, open your notebook or read a postcard home to Pip. After the first paper, ask “If one reviewer loved your work, why did you still have to fix it?”
- With a keyboard, use WASD or arrows to move, E to talk, Space to dash, M for the map, J for the notebook and Esc to pause.

Your h-index reflects how often other papers cite yours. Three papers with at least three citations each give you an h-index of at least three. Research choices also affect your time, relationships and happiness. See the [family playtest plan](docs/FAMILY_PLAY_PLAN.md).

## Set up the right edition

**For ages 10–12**, a grown-up should download the [ZIP](https://miladmzdh.github.io/h-index-hero/h-index-hero-offline.zip) on a computer. Extract it, disconnect if you like and open **H-Index-Hero.html** in a browser with WebGL 2. Hand over the local game. It runs without contacting any website. All game art, sound, fonts and code are included. Keep the file in the same place. Saving from a local file depends on the browser.

**For adults and players aged 13+**, open the [website](https://miladmzdh.github.io/h-index-hero/) on a phone or computer. Settings includes **Install game**. In Safari on iPhone, use **Share → Add to Home Screen**. In Chrome on Android, use **Menu → Install app**. Open the installed icon online once to cache the game where supported. The installed edition checks for updates online. It is separate from the downloadable file.

Read the terms and privacy notice together. The game has no accounts, free-text names, age questions, advertising, gameplay reporting, cloud saves or votes. Stars, character choices, progress and settings stay in this browser. The browser and installed app may have separate saves. Clearing site data or removing the app may erase them.

**Settings → Terms & privacy → Clear my data** removes game data and acknowledgements from this browser. Use browser site controls to remove cached files too. GitHub Pages logs IP addresses for site security when serving the website or download. For children under 13, an adult should handle that visit. See the [in-game notice](src/notice.js), [privacy review notes](docs/PRIVACY_REVIEW.md) and [retired counter](server/supabase/README.md).

## Build and test

Use Node 22.12+ or 24, npm and the Info-ZIP `zip` command.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

`npm run build` produces the website, single offline HTML and reproducible ZIP in `dist/`. Development skips service worker registration. The production build blocks network connections from game scripts. It needs no API keys or database.

With Playwright and its Chromium browser available, run `node tests/playthrough.cjs` after building. Set `CHROMIUM` to choose an executable. The test drives a phone-sized career, checks all eight postcards, monitors for attempts to connect, reloads the save and clears it. It skips WebGL drawing to speed up input checks. Review the rendered scenes separately. See the [release checks](docs/PRIVACY_REVIEW.md) before sharing.

## Publish from GitHub Pages

This project serves the root of `main`. Edit `src/` and `public/`. Run `npm run pages` and commit the regenerated root `index.html`, `h-index-hero-offline.zip` and installation files. Keep `.nojekyll`. Verify both public links. For another host, serve the contents of `dist/` over HTTPS and update the public share link and metadata.

The story lives in `src/story.js`. `src/main.js` connects the 3D world, dialogue, controls and saves. `src/arcade.js` builds the gallery from the actual game pieces. `src/mini.js` connects each playable activity. Third-party licences are in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).
