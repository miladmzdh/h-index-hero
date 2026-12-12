# H-Index Hero

**[Play H-Index Hero](https://miladmzdh.github.io/h-index-hero/)** · Free 3D browser game for families and classrooms

Your little cousin Pip has a mystery. Someone took the last biscuit. You’ve just moved from Doodlebrook to Lindenhaven to start a PhD. Can you find out what happened? Your supervisor has sent a senior colleague to help. She has four paws.

Pick one of eight fields and see how it changes the question. A biologist might ask if gulls steal biscuits. A linguist might ask what “just one biscuit” means.

![The university, the researcher and Juno](docs/title.jpg)

## Play together

Open the game on a phone or computer. Use **Pause → Share game link** to invite another family. Read the story aloud while a younger player steers, draws or flies. Each level ends with a postcard home to Pip. After the first paper, ask **“If one reviewer loved your paper, why did you still have to fix it?”**

<p>
  <img src="docs/hero.jpg" width="31%" alt="Creating a researcher">
  <img src="docs/arrival.jpg" width="31%" alt="The first morning in Lindenhaven">
  <img src="docs/greta.jpg" width="31%" alt="Meeting Greta at the campus gate">
</p>

- Tap **Go** or the current task to walk to your next stop. Tap a person to talk, drag to move or pick a destination on the map.
- Tap dialogue to reveal the line at once. Settings has **Instant dialogue** and separate controls for the original music and sound effects.
- Pause to open your **Notebook**, reread **Postcards**, or use Settings to edit your character and take a closer camera view.
- On a keyboard use WASD or arrows to move, E to talk, Space to dash, M for the map, J for the notebook and Esc to pause.

**To install on a phone**, open the link in Safari on iPhone or Chrome on Android and choose **Install**. You can also use **Share → Add to Home Screen** on iPhone or **Menu → Install app** on Android. Launch the icon online once to cache the game for offline play where supported.

**Progress saves on this device.** A browser and an installed app may have separate saves. Clearing site data or removing the app may erase your career. There is no cloud backup.

<p>
  <img src="docs/campus.jpg" width="31%" alt="Exploring the campus with touch controls">
  <img src="docs/write.jpg" width="31%" alt="Sitting down at the library desk">
  <img src="docs/dragon.jpg" width="31%" alt="Flying a paper plane to answer Reviewer 2">
</p>

## Eight levels, five possible endings

1. **Arrival.** Meet Greta and catch the three golden sparks Juno scattered.
2. **First paper.** Visit your supervisor, look up earlier studies at the Library and test an idea in the Lab. Draw one path through your question, evidence and results. Submit to the Journal. Reviewer 1 offers cake. Reviewer 2 is an ink dragon. Fly a paper plane to deliver three pages of proof. Use **Hint** on the manuscript or **Guide me** to let Juno fly.
3. **Conference.** Pitch a talk at the Meeting house. A rejection gets you a poster spot by the cinnamon buns. Network or risk the biscuit dance.
4. **Collaboration.** Work with a team or collect more samples yourself for paper three.
5. **Defence.** Explain your findings and earn your doctorate.
6. **Moving.** Weigh a bigger lab budget in snowy Northport against staying close to friends.
7. **Your team.** Fit equipment into a grant budget, teach and decide how to share credit with a student.
8. **Your future.** Choose an unlocked career in industry, teaching, tenure, science communication or a startup.

Your h-index reflects how often other papers cite yours. Three papers with at least three citations each give you an h-index of at least three. Relationships and work-life balance also shape your choices. See the [family playtest plan](docs/FAMILY_PLAY_PLAN.md) and [original design](docs/STORY_AND_DESIGN.md).

## Player profile and privacy

Before play, accept the terms and acknowledge the privacy notice. Children should read both with a parent or guardian. Play as a real person using a **made-up nickname**. This version requires a local profile. You can play without a real name, email, password, sign-in or installation.

- **Your hero, choices, settings and progress** stay in this browser profile. **Settings → Terms & privacy → Clear my data** removes them and your acknowledgements. Clear browser site data to remove cached files too.
- **Online play** automatically counts new careers, first papers, defences and endings as they happen. The separate “Would you play again?” vote is voluntary. Resuming a save skips past milestones. Missed events stay uncounted.
- **Private reports** show daily totals in a dedicated Supabase project in Stockholm. Each request sends one event label. The table has no player IDs or names. It cannot tell who played, count unique people or remove an individual contribution. GitHub Pages and Supabase may log network details such as IP addresses.

Read the full [terms and privacy notice](src/notice.js) in Settings. The game may be discontinued. Future versions may require registration, sign-in or installation. See [private reporting and setup](server/supabase/README.md) for access and limits.

## Run locally

Use Node 22.14 or newer, npm and a browser with WebGL 2. Models, music and sound effects are generated on the device. Fonts, icons and engine code ship in the build.

```sh
npm ci
npm run dev
npm test
node --test server/worker.test.mjs
npm run build
npm run preview
```

Without Supabase settings, development and `npm run build` keep play data local. Players can preview and manually share a text summary. The [offline reader](stats.html) totals pasted summaries without database access. The separate Worker test covers an [archived prototype](server/README.md).

Serve all of `dist/` over HTTPS. Relative paths support a GitHub Pages project subdirectory. Keep the icons, manifest and service worker next to the HTML. The development server skips service worker registration.

## Publish on GitHub Pages

This repository publishes from the root of `main`. Edit the template in `src/index.html`, the code in `src/` and the installation assets in `public/`. Run `npm run pages`, then commit the regenerated root `index.html` and installation assets with your changes. The Pages script sets the public counter configuration explicitly. Keep `.nojekyll` at the root.

## Browser test

With Playwright and its Chromium browser available, run `npm run pages` followed by `node tests/playthrough.cjs`. Optionally set `CHROMIUM` to an installed executable. The test drives a phone-sized career from the two acknowledgements to a job offer, saves and reloads progress, and compares eight postcards with the album. It intercepts the counter requests and blocks outgoing HTTP so test runs cannot affect the live totals. It skips WebGL drawing to speed up the input checks. Review the 3D scenes separately.

## Code map

- `src/welcome.js`, `src/notice.js`, `src/counts.js` and `src/save.js` handle onboarding, reporting and local progress.
- `src/dialogue.js`, `src/story.js` and `src/inbox.js` contain decisions, rewards, publications and endings.
- `src/world.js`, `src/scenery.js`, `src/rooms.js`, `src/actors.js`, `src/college.js` and `src/shops.js` draw and animate the town.
- `src/family.js` contains postcards, the map and link sharing. `src/map.js` handles navigation. `src/main.js` coordinates input, autosave and the game loop.
- `src/mini.js` connects the challenges in `src/desk.js`, `src/dragon.js` and `src/workshop.js`. `src/audio.js` generates the score and effects.
- `public/` holds installation assets. `tests/` exercises movement, progression, puzzles, sound and saves.
- Third-party licenses are in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).
