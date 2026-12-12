import {I,btn} from './ui.js'

const questions=[
  ['“Your sample is small. Can we trust the result?”','Show the uncertainty and set limits.','Make the chart bigger.',0],
  ['“Can an independent lab repeat it?”','Email them FINAL_version7.zip.','Share the protocol and versioned code.',1],
  ['“Does this correlation prove causation?”','No. Test alternative explanations.','Yes. The line goes up.',0]
]
export function challenge(type,{panel,sound,speak,finish,back}){
  let index=0,stars=0,elapsed=0,stopped=false,frame=0,last=0,lock=false
  const viva=type==='viva',timed=type==='timing',live=type==='crowd'
  const icons=live?['Coffee','Heart','Star']:['Dna','FlaskConical','Microscope']
  const order=[0,1,2].sort(()=>Math.random()-.5)
  const name={timing:'Find the sweet spot',sort:'Match the sequence',crowd:'Read the room',viva:'The defence'}[type]
  const end=()=>{stopped=true;cancelAnimationFrame(frame)}
  const spots=[.28,.72,.48]
  function next(){
    lock=false;elapsed=0;last=0
    const [question,a,b]=questions[index]
    const body=viva?`<p class="words">${question}</p>${btn('0',a,'','choice')}${btn('1',b,'','choice')}`:
    timed?`<p>Tap when the white marker is inside the green zone.</p><div class="track"><b style="left:${spots[index]*100-17}%"></b><i></i></div>${btn('hit','Now!','Target')}`:
    `<p>${live?'Answer the highlighted request. Tap its symbol below.':'Tap the symbols below in the order shown.'}</p>
    <div class="combo">${order.map((n,i)=>'<span class="'+(i===index?'now':i<index?'good':'')+'">'+I(icons[n],32)+'</span>').join('')}</div>
    <div class="bar"><i style="width:100%"></i></div>
    <div class="row mini">${icons.map((ic,i)=>btn(i,'',ic,'secondary','aria-label="'+ic+'"')).join('')}</div>`
    panel('Round '+(index+1)+' of 3',name,`<div class="stack">${body}<div class="spread"><b id="verdict">★ ${stars} / 3</b><small>${timed?'Space or tap':viva?'Take your time':'Keys 1, 2, 3 or tap'}</small></div></div>`,back)
    if(viva)speak('Committee',question)
    const el=document.querySelector('#popup .card')
    let marker=0
    function answer(value){
      if(lock||stopped)return
      lock=true;cancelAnimationFrame(frame)
      const ok=timed?Math.abs(marker-spots[index])<=.17:Number(value)===(viva?questions[index][3]:order[index])
      if(ok)stars++
      sound.play(ok?'combo':'fail')
      el.querySelector('#verdict').textContent=ok?'★ Nice! '+stars+' / 3':viva?'The committee raises an eyebrow.':'Missed! Still in the game.'
      setTimeout(()=>{
        if(stopped)return
        if(++index===3){end();finish(stars)}
        else next()
      },viva?630:390)
    }
    el.querySelectorAll('button:not(.round)').forEach(b=>b.onclick=()=>answer(b.dataset.do))
    function tick(now){
      if(stopped||lock)return
      if(last&&!document.hidden)elapsed+=Math.min(.1,(now-last)/1000)
      last=now
      if(timed){
        marker=1-Math.abs(1-(elapsed*(.71+.1*index))%2)
        el.querySelector('.track i').style.left=marker*100+'%'
      }else{
        const left=1-elapsed/(live?2.55:4)
        el.querySelector('.bar i').style.width=Math.max(left*100,0)+'%'
        if(left<=0){answer(-1);return}
      }
      frame=requestAnimationFrame(tick)
    }
    if(!viva)frame=requestAnimationFrame(tick)
  }
  next()
  return end
}
