import { copyFileSync, readdirSync } from 'node:fs'
import { build } from 'vite'

// This repository publishes directly from the root of main on GitHub Pages.
// Keep development inputs in src/ and public/. Rebuild only the game shell
// and installation assets, leaving source and other repository files intact.
process.env.VITE_STATS_URL='counters'
await build()
for (const name of ['index.html', ...readdirSync('public')]) {
  copyFileSync('dist/'+name,name)
}
