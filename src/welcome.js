import {btn} from './ui.js'
import {load,store,clearLocal} from './save.js'
import {recordCount} from './counts.js'
import {reportText} from './report.js'

const version=recordCount?'campus-private-1':'campus-local-1'
const terms=`<p>H-Index Hero is a free game about a fictional university. The people and events are made up. All funding, jobs and rewards are part of the story and have no cash value.</p>
<p>Play for fun and share the game link freely. Use a made-up nickname. Please don’t disrupt the game for others or send fake scores.</p>
<p>There are no purchases. The game may change as we test it, and older saves may eventually stop working. Clearing site data can erase progress. Nothing here limits your statutory rights.</p>`
const privacy=`<p>Your nickname, character, choices and progress stay in this browser or installed game. Your settings and acknowledgements are saved here too. This device caches the game for offline play. There is no sign-in, advertising or email list.</p>
<p>Use Settings → Terms &amp; privacy → Clear my data to remove those saves and settings. Clearing the site’s data in your browser also removes cached files.</p>
<p>GitHub Pages serves the game and logs IP addresses for security. Other pages on this GitHub Pages domain may share browser storage. Use a fictional name.</p>
${recordCount?`<p><b>Optional statistics.</b> Only if you allow it, the game adds one count for each career started, first paper, defence and ending. Enabling sharing includes milestones already reached in the current career. You can also send a separate replay vote if you choose.</p>
<p>These daily totals help Milad Malekzadeh improve the game. They are stored in the game’s private Supabase project in Stockholm until removed. Each request sends a single milestone or answer. No nickname, player ID, contact details or save is included. Supabase receives network information including your IP and may keep service logs.</p>
<p>Switch sharing off here at any time. This stops future progress reports. Past totals cannot be tied back to you or individually removed.</p>`:
'<p>The game sends no automatic play counts. If you choose to share a summary, you can preview the exact text first. The app or person you share with may keep a copy.</p>'}
<p>For questions, contact the creator via <a href="https://github.com/miladmzdh" rel="noopener noreferrer" target="_blank">the project owner’s GitHub profile</a>. Never post private information in a public issue.</p>`

export function playerOptions({panel,action,close,toast,progress,reset}){
  let choice=load('.welcome')
  const shared=()=>!!recordCount&&choice?.version===version&&choice.share===true
  const details=(what,back)=>{
    panel('H-Index Hero · 12 Dec 2026',what==='terms'?'Terms of play':'Privacy notice',
      `<div class="stack policy">${what==='terms'?terms:privacy}${btn('back','Back','','secondary')}</div>`,back)
    action('back',back)
  }
  function beforePlay(then){
    if(choice?.version===version)return then()
    let termsOK=false,seen=false
    function open(){
      panel('Lindenhaven University','Before you play',`<div class="stack welcome">
        <p>Start a PhD in a tiny harbour town. Your hero and progress stay on this device. Pick a nickname and you’re ready.</p>
        <div class="agree"><label><input id="terms" type="checkbox" ${termsOK?'checked':''}>I accept the terms of play.</label>${btn('terms','Read','','read','aria-label="Read terms of play"')}</div>
        <div class="agree"><label><input id="privacy" type="checkbox" ${seen?'checked':''}>I’ve read the privacy notice.</label>${btn('notice','Read','','read','aria-label="Read privacy notice"')}</div>
        ${recordCount?'<small class="fine">Optional sharing counts starts, first papers, defences and endings. You can change this anytime in Settings.</small>':''}
        ${btn('accept',recordCount?'Play privately':'Continue','Play','primary','disabled')}
        ${recordCount?btn('optIn','Play & share progress','','secondary','disabled'):''}
      </div>`)
      const set=()=>{
        termsOK=document.getElementById('terms').checked
        seen=document.getElementById('privacy').checked
        for(const b of document.querySelectorAll('.welcome .primary,.welcome .secondary'))b.disabled=!(termsOK&&seen)
      }
      set()
      document.querySelector('.welcome').onchange=set
      action('terms',()=>details('terms',open))
      action('notice',()=>details('privacy',open))
      const enter=share=>{
        if(!termsOK||!seen)return
        choice={version,share}
        store(choice,'.welcome')
        close();then()
      }
      action('accept',()=>enter(false))
      action('optIn',()=>enter(true))
    }
    open()
  }
  function preferences(back){
    const reopen=()=>preferences(back)
    panel('H-Index Hero','Terms & privacy',`<div class="stack">
      ${btn('terms','Terms of play','BookOpen','switch')}
      ${btn('notice','Privacy notice','NotebookTabs','switch')}
      ${recordCount&&choice?.version===version?
        `<p>Help us improve the game by counting your start, first paper, defence and ending. Your name and save stay here. Turning this off stops future counts.</p>
        ${btn('counts',shared()?'Stop sharing progress':'Share progress','Star','secondary')}`:''}
      ${btn('wipe','Clear my data','RotateCcw','switch')}
      ${btn('back','Back','','primary')}</div>`,back)
    action('back',back)
    action('terms',()=>details('terms',reopen))
    action('notice',()=>details('privacy',reopen))
    action('counts',()=>{choice.share=!shared();store(choice,'.welcome');progress();reopen()})
    action('wipe',()=>{
      panel('On this device','Clear your data?',`<div class="stack"><p>This permanently removes your saved career, preferences and acknowledgements from this browser. You’ll go back to the title screen.</p>
      ${btn('cancelWipe','Keep my save','Check')}${btn('wipeNow','Clear and restart','','secondary')}</div>`,reopen)
      action('cancelWipe',reopen)
      action('wipeNow',()=>{
        if(!clearLocal())return toast('Unable to access storage. Clear site data in your browser.')
        reset()
        location.reload()
      })
    })
  }
  return {beforePlay,preferences,shared}
}

export function playtest(player,back,{panel,action,toast,save}){
  const local=!recordCount
  let vote=''
  const line=()=>reportText(player,vote)
  panel('Optional feedback','Would you play again?',`<div class="stack">
    <div class="row ratings">${['Yes','Maybe','No'].map(v=>btn('vote'+v,v,'','secondary','aria-pressed="false"')).join('')}</div>
    ${local?`<p class="fine">You choose who receives this summary. Only the text below is included.</p><p class="shareLine" dir="ltr"></p>${btn('send',navigator.share?'Share summary':'Copy summary','Send')}`:
      `<p class="fine">Send only your answer to the game’s private tally. Your vote is separate from sharing progress.</p>${btn('send','Send vote','Send','primary','disabled')}`}
    <small role="status" id="ratingStatus"></small>${btn('back','Back','','chip')}</div>`,back)
  const send=document.querySelector('[data-do=send]'),status=document.getElementById('ratingStatus')
  const choices=[...document.querySelectorAll('.ratings button')]
  function refresh(){
    if(local)document.querySelector('.shareLine').textContent=line()
    else send.disabled=!vote
    for(const b of choices)b.setAttribute('aria-pressed',String(vote===b.textContent.toLowerCase()))
  }
  refresh()
  for(const b of choices)b.onclick=()=>{vote=b.textContent.toLowerCase();refresh()}
  action('back',back)
  action('send',async()=>{
    if(local){
      try{
        if(navigator.share)return await navigator.share({text:line()})
        await navigator.clipboard.writeText(line())
        toast('Summary copied.')
      }catch(e){if(e.name!=='AbortError')status.textContent='Select the text above to copy it.'}
      return
    }
    if(!vote||player.voted)return
    player.voted=true;save()
    choices.forEach(b=>b.disabled=true);send.disabled=true
    status.textContent='Sending…'
    const ok=await recordCount(vote)
    if(!ok){player.voted=false;save()}
    if(!status.isConnected)return
    if(ok){back();toast('Thank you for playing!')}
    else{status.textContent='Couldn’t confirm the vote. Check your connection.';choices.forEach(b=>b.disabled=false);send.disabled=false}
  })
}
