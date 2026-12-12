import { copyFileSync, readdirSync } from 'node:fs'
import { build } from 'vite'

// This repository publishes directly from the root of main on GitHub Pages.
// Keep development inputs in src/ and public/. Rebuild only the game shell
// and installation assets, leaving source and other repository files intact.
// Supabase's publishable key identifies a public browser client. The
// project permits only the count RPC. Never put a secret key here.
process.env.VITE_SUPABASE_URL='https://ljtxvnjbjzghfnkebcmf.supabase.co'
process.env.VITE_SUPABASE_PUBLISHABLE_KEY='sb_publishable_9AWZ2CWoPzbccAqgMkFsBA_br7KK6lF'
await build()
for (const name of ['index.html', ...readdirSync('public')]) {
  copyFileSync('dist/'+name,name)
}
