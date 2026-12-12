import {btn} from './ui.js'
import {load,store,clearLocal} from './save.js'
import {shareLink} from './family.js'
import {effective,noticeVersion,terms,privacy} from './notice.js'
import {available,offline,sharing,startSharing,stopSharing} from './activity.js'
export {offline}

const download='https://github.com/miladmzdh/h-index-hero/releases/latest/download/h-index-hero-offline.zip'
const version=noticeVersion+(offline?'-file':'-web')
export function playerOptions({panel,action,close,toast,reset}){
  let choice=load('.welcome')
  let invited=available&&location.hash==='#playtest'
  let privateOnly=false
  const offer=()=>available&&!privateOnly&&!sharing()&&navigator.onLine
  const button=()=>sharing()?btn('stopCounts','Stop sharing','ShieldCheck','switch stop-counts'):''
  function bind(back){
    action('stopCounts',()=>{
      stopSharing()
      back()
      toast('Sharing stopped. Your game stays private.')
    })
  }
  function options(then){
    if(!offer())return then()
    invited=false
    const skip=()=>{close();then()}
    const solo=()=>{
      panel('Optional playtest','Share play counts?',`<div class="stack play-choice">
        <p>Help improve the game. Count this session, career starts and resumes, milestones, games opened and rounds finished.</p>
        <p>We send event labels to Supabase in Sweden for daily totals. Service logs may include your IP. No names, scores or player IDs.</p>
        <small>Stop in Pause or Arcade, or leave this tab. Stop before handing over your device.</small>
        ${btn('notice','Read privacy notice','','read')}
        ${btn('privatePlay','Keep play private','','secondary')}
        ${btn('shareCounts','Share for this session','','secondary')}
      </div>`,skip)
      action('notice',()=>details('privacy',solo))
      action('privatePlay',skip)
      action('shareCounts',()=>{
        const active=startSharing()
        skip()
        if(!active)toast('Playing privately. No connection.')
        else if(!document.querySelector('.stop-counts'))toast('Sharing play counts this session.')
      })
    }
    panel('Optional playtest','Who’s playing?',`<div class="stack play-choice">
      <p>Everyone gets the same game. Your answer stays here for this visit.</p>
      ${btn('familyPlay','Under 18 or playing together','','secondary')}
      ${btn('soloPlay','One adult aged 18 or over','','secondary')}
      ${btn('skipTest','Prefer not to say','','secondary')}
    </div>`,skip)
    action('familyPlay',()=>{privateOnly=true;skip()})
    action('skipTest',skip)
    action('soloPlay',solo)
  }
  const details=(what,back)=>{
    panel('Effective '+effective,what==='terms'?'Terms of play':'Privacy notice',
      `<div class="stack policy">${what==='terms'?terms:privacy(offline)}${btn('back','Back','','secondary')}</div>`,back)
    action('back',back)
  }
  function beforePlay(then,ask=invited){
    const proceed=()=>ask?options(then):then()
    if(choice?.version===version)return proceed()
    let termsOK=false,seen=false
    function open(){
      panel('Lindenhaven University','Before you play',`<div class="stack welcome">
        <p>${offline?'Read this with a grown-up. This copy works offline.':'Online play is for ages 13+. Under 13? Ask an adult for the offline game.'} Play is private by default.</p>
        <div class="agree"><label><input id="terms" type="checkbox" ${termsOK?'checked':''}>I accept the terms of play.</label>${btn('terms','Read','','read','aria-label="Read terms of play"')}</div>
        <div class="agree"><label><input id="privacy" type="checkbox" ${seen?'checked':''}>I’ve read the privacy notice.</label>${btn('notice','Read','','read','aria-label="Read privacy notice"')}</div>
        <small class="fine">${offline?'Progress and settings stay here if your browser allows saving.':'Progress stays here. GitHub logs IP addresses for site security.'}</small>
        ${offline?'':'<a class="download" href="'+download+'">Offline game for families ↓</a>'}
        ${btn('accept',ask?'Continue':'Play & save here','Play','primary','disabled')}
        ${offer()&&!ask?btn('testPlay','Optional playtest','','read test-link','disabled'):''}
      </div>`)
      const set=()=>{
        termsOK=document.getElementById('terms').checked
        seen=document.getElementById('privacy').checked
        for(const b of document.querySelectorAll('.welcome .primary,.welcome .test-link'))b.disabled=!(termsOK&&seen)
      }
      set()
      document.querySelector('.welcome').onchange=set
      action('terms',()=>details('terms',open))
      action('notice',()=>details('privacy',open))
      const enter=test=>{
        if(!termsOK||!seen)return
        choice={version}
        store(choice,'.welcome')
        close()
        if(test)options(then)
        else proceed()
      }
      action('accept',()=>enter(false))
      action('testPlay',()=>enter(true))
    }
    open()
  }
  function preferences(back){
    const reopen=()=>preferences(back)
    panel('For families','Terms & privacy',`<div class="stack">
      <p>${offline?'This game works offline. Progress stays on this device.':'The website is for adults and players aged 13+. For younger players, a grown-up can download the game and open the file offline on a computer.'}</p>
      ${offline?'':'<a class="download" href="'+download+'">Download the offline game ↓</a><small>Unzip the folder and open H-Index-Hero.html in your browser.</small>'}
      ${button()}
      ${offer()?btn('offerTest','Playtest options','Gamepad2','switch'):''}
      ${btn('terms','Terms of play','BookOpen','switch')}
      ${btn('notice','Privacy notice','NotebookTabs','switch')}
      ${offline?'':btn('shareGame','Share website link','Send','switch')}
      ${btn('wipe','Clear my data','RotateCcw','switch')}
      ${btn('back','Back','','primary')}</div>`,back)
    bind(reopen)
    action('offerTest',()=>beforePlay(reopen,true))
    action('back',back);action('shareGame',()=>shareLink(toast))
    action('terms',()=>details('terms',reopen))
    action('notice',()=>details('privacy',reopen))
    action('wipe',()=>{
      panel('On this device','Clear your data?',`<div class="stack"><p>This permanently removes your saved career, arcade stars, preferences and acknowledgements from this browser. You’ll go back to the title screen.</p>
      ${btn('cancelWipe','Keep my save','Check')}${btn('wipeNow','Clear and restart','','secondary')}</div>`,reopen)
      action('cancelWipe',reopen)
      action('wipeNow',()=>{
        stopSharing()
        if(!clearLocal())return toast('Unable to access storage. Clear site data in your browser.')
        reset()
        location.reload()
      })
    })
  }
  return {beforePlay,preferences,button,bind}
}
