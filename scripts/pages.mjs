import { copyFileSync, readdirSync, readFileSync, writeFileSync, utimesSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { build } from 'vite'

await build()

// Both editions use only local code and fonts. Keep the installation files
// on Pages. The downloaded copy must also work in a browser with no network.
function protect(html,offline){
  const local=offline?"'none'":"'self'"
  const policy=[
    "default-src 'none'", "base-uri 'none'", "form-action 'none'", "object-src 'none'",
    "connect-src 'none'", "script-src 'unsafe-inline'", "style-src 'unsafe-inline'",
    "font-src data:", "img-src data: blob:"+(offline?"":" 'self'"),
    "worker-src "+local, "manifest-src "+local
  ].join('; ')
  const start='<meta charset="utf-8">'
  if(!html.includes(start))throw Error('Missing charset')
  return html.replace(start,start+'\n<meta http-equiv="Content-Security-Policy" content="'+policy+'">')
}
const raw=readFileSync('dist/index.html','utf8')
if(/supabase\.co|sb_publishable_|record_game_count|sendBeacon\(/i.test(raw))throw Error('Unexpected reporting in production')
writeFileSync('dist/index.html',protect(raw,false))
const standalone=raw.replace('<html lang="en">','<html lang="en" data-offline>')
  .replace(/<link rel="(?:manifest|apple-touch-icon|icon)"[^>]*>\s*/g,'')
  .replace(/<meta (?:property="og:|name="twitter:)[^>]*>\s*/g,'')
  .replace('<title>', '<link rel="icon" href="data:,">\n<title>')
if(!standalone.includes('data-offline>')||/<link [^>]+href="(?!data:)/i.test(standalone))throw Error('Standalone edition has an external dependency')
const html='H-Index-Hero.html'
const zip='h-index-hero-offline.zip'
writeFileSync('dist/'+html,protect(standalone,true))
// Keep identical builds byte-for-byte reproducible.
const stamp=new Date('2026-12-12T00:00:00Z')
utimesSync('dist/'+html,stamp,stamp)
execFileSync('zip',['-X','-q','-9',zip,html],{cwd:'dist',env:{...process.env,TZ:'UTC'}})

if(process.argv.includes('--publish')){
  for(const name of ['index.html',zip,...readdirSync('public')])copyFileSync('dist/'+name,name)
}
