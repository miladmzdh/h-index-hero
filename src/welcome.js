import {btn} from './ui.js'
import {load,store,clearLocal} from './save.js'
import {recordCount} from './counts.js'
import {reportText} from './report.js'

import {effective,noticeVersion,terms,privacy} from './notice.js'

const version=noticeVersion+(recordCount?'-online':'-local')
export function playerOptions({panel,action,close,toast,reset}){
  let choice=load('.welcome')
  const details=(what,back)=>{
    panel('Effective '+effective,what==='terms'?'Terms of play':'Privacy notice',
      `<div class="stack policy">${what==='terms'?terms:privacy(!!recordCount)}${btn('back','Back','','secondary')}</div>`,back)
    action('back',back)
  }
  function beforePlay(then){
    if(choice?.version===version)return then()
    let termsOK=false,seen=false
    function open(){
      panel('Lindenhaven University','Before you play',`<div class="stack welcome">
        <p>Use a made-up nickname for your player profile. It stays on this device. No email needed. Kids, read this with a grown-up.</p>
        <div class="agree"><label><input id="terms" type="checkbox" ${termsOK?'checked':''}>I accept the terms of play.</label>${btn('terms','Read','','read','aria-label="Read terms of play"')}</div>
        <div class="agree"><label><input id="privacy" type="checkbox" ${seen?'checked':''}>I’ve read the privacy notice.</label>${btn('notice','Read','','read','aria-label="Read privacy notice"')}</div>
        ${recordCount?'<small class="fine">Online play counts starts, first papers, defences and endings in private daily totals. No names or player IDs are sent.</small>':''}
        ${btn('accept','Continue','Play','primary','disabled')}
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
      const enter=()=>{
        if(!termsOK||!seen)return
        choice={version}
        store(choice,'.welcome')
        close();then()
      }
      action('accept',enter)
    }
    open()
  }
  function preferences(back){
    const reopen=()=>preferences(back)
    panel('H-Index Hero','Terms & privacy',`<div class="stack">
      ${btn('terms','Terms of play','BookOpen','switch')}
      ${btn('notice','Privacy notice','NotebookTabs','switch')}
      ${btn('wipe','Clear my data','RotateCcw','switch')}
      ${btn('back','Back','','primary')}</div>`,back)
    action('back',back)
    action('terms',()=>details('terms',reopen))
    action('notice',()=>details('privacy',reopen))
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
  return {beforePlay,preferences}
}

export function playtest(player,back,{panel,action,toast,save}){
  const local=!recordCount
  let vote=''
  const line=()=>reportText(player,vote)
  panel('Optional feedback','Would you play again?',`<div class="stack">
    <div class="row ratings">${['Yes','Maybe','No'].map(v=>btn('vote'+v,v,'','secondary','aria-pressed="false"')).join('')}</div>
    ${local?`<p class="fine">You choose who receives this summary. Only the text below is included.</p><p class="shareLine" dir="ltr"></p>${btn('send',navigator.share?'Share summary':'Copy summary','Send')}`:
      `<p class="fine">Send only your answer to the game’s private tally. Voting is optional.</p>${btn('send','Send vote','Send','primary','disabled')}`}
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
