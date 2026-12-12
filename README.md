# H-Index Hero

A 3D academic career game in a northern harbour town. Arrive in Lindenhaven with a questionable permit, earn a doctorate, and decide what to do with it. [The original design](docs/STORY_AND_DESIGN.md) is a longer vision. This first playable campaign condenses it into short encounters with five possible careers.

![The title screen with the university, the researcher and Juno](docs/title.jpg)

## Play on a phone

<p>
  <img src="docs/phone.jpg" width="31%" alt="Mobile title screen">
  <img src="docs/hero.jpg" width="31%" alt="Creating a researcher">
  <img src="docs/campus.jpg" width="31%" alt="The campus with touch controls">
</p>

Open the hosted game in Safari on iPhone or Chrome on Android and choose **Install**. If the browser offers no install prompt, use **Share → Add to Home Screen** on iPhone or **Menu → Install app** on Android. Open the installed icon online once. A private deployment may ask for sign-in. A secure origin is needed for the offline cache and browser installation.

Start your career from the icon. **Progress saves on this device** after decisions, while moving, and when leaving the game. Your browser and installed app may have separate saves. Clearing site data or removing the app may erase the save. No account or cloud save is required by the game. The cache keeps a copy of the game shell where the host permits this. Online services and first sign-in require a connection.

- Drag on the ground or use the joystick. Tap a spot to walk there, or a person to approach and talk.
- Tap the objective, gold marker or **Go** for directions. Collect sparks in quick succession for XP. Tap the lightning button for a dash.
- Open the map for destinations and side encounters, the journal for papers and wellbeing, or the envelope for optional campus mail.
- Pause to change sound, bring the camera closer, edit your hero or return to the title. Starting a new game asks before replacing an existing save.
- Desktop controls use WASD or arrows, E to talk, Space to dash, M for map, J for journal and Esc for pause. Use number keys in choices during mini-games or tap the controls.

## The campaign

1. Choose a name, appearance and one of eight disciplines. Hunt down ideas and earn a campus pass.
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

## Optional play statistics

[Backend setup and private reporting](server/README.md) covers the separate Cloudflare Worker and D1 database. Set `VITE_STATS_URL` to its HTTPS origin before building the frontend. Never place a database credential in the game.

In an enabled build, choose **Pause → Play stats & updates**. Each run requires a separate opt-in. The service measures shared runs, the furthest publication, defence and finish time. It does not distinguish unique players. Declining and playing offline are supported. The game attempts to send progress when a milestone happens, so missed connections can leave gaps. Email requests require a separate action. The service sends no mail.

The private playtest uses a same-origin adapter with `VITE_STATS_URL=same-origin`. In addition to the Worker routes this deployment serves aggregate counts from `GET /totals` to signed-in players. Only counts appear in the game. Raw rows stay in D1. The playtest removes expired records on the next online game load. For a public release use the scheduled cleanup and rate limits in the standalone Worker and configure your contact and unsubscribe process first.

## Code map

- `src/story.js` and `src/inbox.js` contain campaign decisions, rewards, publications and endings.
- `src/world.js`, `src/scenery.js`, `src/actors.js`, `src/college.js` and `src/shops.js` draw and animate the town.
- `src/map.js` handles collision and tap navigation. `src/main.js` coordinates input, autosave and the game loop.
- `src/mini.js` and `src/audio.js` contain the challenges and sound design.
- `public/` holds the installable app assets. `tests/` exercises movement, campaign progression, rewards and save data.
- Third-party licenses are in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).
