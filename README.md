# H-Index Hero

**[Play H-Index Hero](https://miladmzdh.github.io/h-index-hero/)**

Move from Doodlebrook to Lindenhaven with one suitcase and a PhD offer. Your supervisor has sent a senior colleague to show you around. She has four paws.

Play this 3D academic career game in a browser without an account or installation. The [original design](docs/STORY_AND_DESIGN.md) describes the longer-term vision. The playable campaign has five possible career endings.

![The title screen with the university, the researcher and Juno](docs/title.jpg)

## Play on a phone

<p>
  <img src="docs/hero.jpg" width="31%" alt="Creating a researcher">
  <img src="docs/arrival.jpg" width="31%" alt="The first morning in Lindenhaven">
  <img src="docs/greta.jpg" width="31%" alt="Greta explains how to find the golden ideas">
</p>

Open the hosted game in Safari on iPhone or Chrome on Android and choose **Install**. If the browser offers no install prompt, use **Share → Add to Home Screen** on iPhone or **Menu → Install app** on Android. Open the installed icon online once. A secure origin is needed for the offline cache and browser installation.

Start your career from the icon. **Progress saves on this device** after decisions, while moving, and when leaving the game. Your browser and installed app may have separate saves. Clearing site data or removing the app may erase the save. No account or cloud save is required by the game. The cache keeps a copy of the game shell where the host permits this. Sending feedback and sharing counts require a connection.

- Tap a conversation to reveal the whole line, or turn on **Instant dialogue** in Settings. Returning players can use **Pause → Replay arrival** without changing a save.
- Music starts after a tap. The original score and effects are generated on the device. Music and effects can be turned off separately.
- Drag on the ground or use the joystick. Tap a spot to walk there, or a person to approach and talk.
- Tap the objective, gold marker or **Go** for directions. Collect sparks in quick succession for XP. Tap the lightning button for a dash.
- Open the map for destinations and side encounters, the journal for papers and wellbeing, or the envelope for optional campus mail.
- Pause to change sound, bring the camera closer, edit your hero or return to the title. Starting a new game asks before replacing an existing save.
- Desktop controls use WASD or arrows, E to talk, Space to dash, M for map, J for journal and Esc for pause. Use number keys in choices during mini-games or tap the controls.

<img src="docs/campus.jpg" width="264" alt="Exploring the campus with touch controls">

## The campaign

1. Choose a name, appearance and one of eight disciplines. Meet Greta, then recover three golden ideas scattered by Juno.
2. Sort references, time experiments and respond to Reviewer #2. A rejected manuscript keeps its progress.
3. Pitch a conference talk. A rejected pitch becomes a poster with different rewards. Party, network, date someone or keep it friendly.
4. Collaborate or work solo on paper three. Answer a three-question defence and unlock a graduation cap.
5. Take the snowy Northport job or stay in Lindenhaven. Each route brings a different decision about funding, time and relationships.
6. Apply for a grant, teach and publish with a student. Your record unlocks careers in industry, teaching, tenure, communication or a startup. Explore the campus after the ending or try another path.

The journal calculates the h-index from citation counts per paper. XP unlocks faster dashes, a wider pickup radius and faster running. Balance, reputation and connections influence available options. Optional encounters refresh each chapter. Both towns use the same navigable layout. The longer calendar, home interiors, generational simulation and full 21-person cast in the design document remain future work.

## Run locally

Use Node 22.14 or newer and npm. The 3D engine needs WebGL 2. Models, music and sound effects are generated locally in the game. Fonts, icons and engine code ship in the build. There is no runtime CDN dependency.

```sh
npm ci
npm run dev
npm test
node --test server/worker.test.mjs
npm run build
npm run preview
```

Serve the entire `dist/` directory on an HTTPS static host. The Vite build uses relative paths and supports a GitHub Pages project subdirectory. Keep all icons, the manifest and service worker next to the HTML. A development server skips service worker registration. The default production build runs with all data on the device.

## Publish on GitHub Pages

This repository publishes from the root of `main`. Edit the template in `src/index.html`, the code in `src/` and the installation assets in `public/`. Run `npm run pages`, then commit the regenerated root `index.html` and installation assets with your changes. The game is bundled into the root document. Keep `.nojekyll` at the root.

## Terms and optional statistics

Before the first game, players accept the terms of play and acknowledge the privacy notice. Both remain available in Settings. **Play privately** makes no progress requests. **Play & share progress** enables daily milestone counts. Either choice gives the full game. **Settings → Terms & privacy** lets players change sharing and clear the local save. Play counts from earlier versions carry no permission into this version.

The GitHub Pages build uses a dedicated Supabase project in Stockholm. A request sends one approved word for a start, first publication, defence, ending or voluntary replay vote. The game sends no name, unique identifier, profile, email address, free text or game save. Hosting services receive network information such as IP addresses. The vote is a separate choice in the pause menu or ending screen.

[Private reporting and setup](server/supabase/README.md) explains the daily counts and permissions. Records are aggregate totals. Lost connections can miss events, repeat careers count again and public clients can submit inaccurate counts. Use these as playtest estimates. The game no longer uses the former public counter service. Its historic totals remain separate.

In an unconfigured development build, players can share a plain-text summary manually. The [offline summary reader](stats.html) can total these pasted lines without contacting any server. It cannot access the project database.

## Code map

- `src/welcome.js`, `src/counts.js` and `src/save.js` handle onboarding, optional reporting and local progress.
- `src/dialogue.js`, `src/story.js` and `src/inbox.js` contain campaign decisions, rewards, publications and endings.
- `src/world.js`, `src/scenery.js`, `src/actors.js`, `src/college.js` and `src/shops.js` draw and animate the town.
- `src/map.js` handles collision and tap navigation. `src/main.js` coordinates input, autosave and the game loop.
- `src/mini.js` and `src/audio.js` contain the challenges and sound design.
- `public/` holds the installable app assets. `tests/` exercises movement, campaign progression, rewards and save data.
- Third-party licenses are in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).
