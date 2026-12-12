import {btn} from './ui.js'
import {load,store,clearLocal} from './save.js'
import {shareLink} from './family.js'

import {effective,noticeVersion,terms,privacy} from './notice.js'

export const offline=location.protocol==='file:'||document.documentElement.hasAttribute('data-offline')
const version=noticeVersion+(offline?'-file':'-web')
export function playerOptions({panel,action,close,toast,reset}){
  let choice=load('.welcome')
  const details=(what,back)=>{
    panel('Effective '+effective,what==='terms'?'Terms of play':'Privacy notice',
      `<div class="stack policy">${what==='terms'?terms:privacy(offline)}${btn('back','Back','','secondary')}</div>`,back)
    action('back',back)
  }
  function beforePlay(then){
    if(choice?.version===version)return then()
    let termsOK=false,seen=false
    function open(){
      panel('Lindenhaven University','Before you play',`<div class="stack welcome">
        <p>${offline?'Read this with a grown-up. This copy works offline.':'For ages 13+ online. Under 13? Ask a grown-up for the offline game.'} Pick a character. We don’t ask your name or get your scores.</p>
        <div class="agree"><label><input id="terms" type="checkbox" ${termsOK?'checked':''}>I accept the terms of play.</label>${btn('terms','Read','','read','aria-label="Read terms of play"')}</div>
        <div class="agree"><label><input id="privacy" type="checkbox" ${seen?'checked':''}>I’ve read the privacy notice.</label>${btn('notice','Read','','read','aria-label="Read privacy notice"')}</div>
        <small class="fine">${offline?'Progress and settings stay here if your browser allows saving.':'Progress stays here. GitHub logs IP addresses for site security.'}</small>
        ${offline?'':'<a class="download" href="./h-index-hero-offline.zip" download>Offline game for families ↓</a>'}
        ${btn('accept','Play & save here','Play','primary','disabled')}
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
    panel('For families','Terms & privacy',`<div class="stack">
      <p>${offline?'This game works offline. Progress stays on this device.':'The website is for adults and players aged 13+. For younger players, a grown-up can download the game and open the file offline on a computer.'}</p>
      ${offline?'':'<a class="download" href="./h-index-hero-offline.zip" download>Download the offline game ↓</a><small>Unzip the folder and open H-Index-Hero.html in your browser.</small>'}
      ${btn('terms','Terms of play','BookOpen','switch')}
      ${btn('notice','Privacy notice','NotebookTabs','switch')}
      ${offline?'':btn('shareGame','Share website link','Send','switch')}
      ${btn('wipe','Clear my data','RotateCcw','switch')}
      ${btn('back','Back','','primary')}</div>`,back)
    action('back',back);action('shareGame',()=>shareLink(toast))
    action('terms',()=>details('terms',reopen))
    action('notice',()=>details('privacy',reopen))
    action('wipe',()=>{
      panel('On this device','Clear your data?',`<div class="stack"><p>This permanently removes your saved career, arcade stars, preferences and acknowledgements from this browser. You’ll go back to the title screen.</p>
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
