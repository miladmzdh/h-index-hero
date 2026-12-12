import {Gamepad2, ShieldCheck, Play, Settings, Volume2,VolumeX, Smartphone, CircleHelp,GraduationCap, NotebookTabs, X, Footprints,
  Zap, Star, Sparkles, MapPin, Map, Coffee, Heart, Medal, Sun, BookOpen, Check, Compass, Target, Dna, FlaskConical, Microscope, Plus, FileText,
  Clock, CirclePause, Home, Mail, BriefcaseBusiness, Music, Trophy, Users, RotateCcw, Send, PartyPopper, MessageCircle, Pencil, ArrowDownToLine} from 'lucide'
const icons={Gamepad2, ShieldCheck, Play, Settings, Volume2,VolumeX, Smartphone, CircleHelp,GraduationCap, NotebookTabs, X, Footprints,
  Zap, Star, Sparkles, MapPin, Map, Coffee, Heart, Medal, Sun, BookOpen, Check, Compass, Target, Dna, FlaskConical, Microscope, Plus, FileText,
  Clock, CirclePause, Home, Mail, BriefcaseBusiness, Music, Trophy, Users, RotateCcw, Send, PartyPopper, MessageCircle, Pencil, ArrowDownToLine}
export const I=(name,size=24)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name==='Play'?'currentColor':'none'}" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round">${icons[name].map(([tag,attr])=>'<'+tag+' '+Object.entries(attr).map(([k,v])=>k+'="'+v+'"').join(' ')+' />').join('')}</svg>`
export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const btn=(id,text,ic='',style='primary',more='')=>`<button data-do="${id}" class="${style}" ${more}>${ic?I(ic):''}${text}</button>`
export const circle=(id,ic,title)=>btn(id,'',ic,'round',`title="${title}" aria-label="${title}"`)
export function logo(){
  const stamp=(y,size,s,fill)=>[ [14,27,'#122e46'],[8,25,'#142d4b'], [3,20,'#142d4b'],[8,4,'#d2792a'],[0,2,fill]].map(([dy,w,c])=>
    `<text x="298" y="${y+dy}" text-anchor="middle" font-size="${size}" letter-spacing="-3" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round">${s}</text>`).join('')
  return `<svg class="logo" role="img" aria-label="H-Index Hero" viewBox="0 0 600 366">
  <defs>
    <linearGradient id="sunny" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff189"/><stop offset=".48" stop-color="#ffdc45"/><stop offset="1" stop-color="#ffac20"/></linearGradient>
    <path id="spark" d="M0 -21 Q4 -4 17 0 Q4 4 0 21 Q-4 4 -17 0 Q-4 -4 0 -21Z" stroke="#142d4b" stroke-width="5" stroke-linejoin="round" fill="#ffe064"/>
  </defs>
  <g transform="rotate(-4 300 180)">
    ${stamp(161,129,'H-INDEX','#fff8dc')}
    ${stamp(306,196,'HERO','url(#sunny)')}
    <g transform="translate(75 42) rotate(-13) scale(.87)" stroke="#142d4b" stroke-width="8" stroke-linejoin="round">
      <path d="M-40 0v34q42 20 85-1V0" fill="#28658a"/>
      <path d="M-70 -8 2 -32 75 -5 0 17Z" fill="#315e83"/>
      <path d="M4 -7 -53 -2 -57 38" stroke="#ffc330" stroke-width="6" fill="none"/>
      <path d="M-57 30q-10 3-10 25h18q1-20-8-25" stroke-width="5" fill="#ffb72a"/>
      <ellipse cx="4" cy="-7" rx="8" ry="5" stroke="none" fill="#ffe477"/>
    </g>
    <use href="#spark" transform="translate(527 40) scale(1.22)"/><use href="#spark" transform="translate(574 96) scale(.71)"/>
    <use href="#spark" transform="translate(20 193)"/><use href="#spark" transform="translate(556 282) scale(.88)"/>
  </g></svg>`
}
