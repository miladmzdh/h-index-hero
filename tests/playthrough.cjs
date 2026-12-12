const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const build = pathToFileURL(path.resolve(__dirname, '../dist/index.html')).href
const saveKey = 'h-index-hero.v1'
const campaign = ('gate ideas intro read lab write first cake revision resubmit email parking poster party date study field '+
    'data third viva jobs moving move fund mentor last review done').split(' ')

;(async()=>{
  const browser = await chromium.launch({
    executablePath:process.env.CHROMIUM || undefined,
    args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']
  })
  const page = await browser.newPage({
    viewport:{width:393,height:852},hasTouch:true,isMobile:true,deviceScaleFactor:1,serviceWorkers:'block'
  })
  page.setDefaultTimeout(7500)
  const errors = [], outside = [], snapshots = [], overflow = []
  const get = () => page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey)
  const card = page.locator('#popup .card')
  const button = key=>page.locator('[data-do="'+key+'"]')
  const tap = async key=>button(key).tap()
  const capture = async stage=>{
    if(!process.env.SHOTS && stage!=='failure')return
    await page.evaluate(()=>window.draw=true)
    await page.waitForTimeout(500)
    await page.screenshot({path:path.resolve(__dirname, '../dist/family-'+stage+'.png'),timeout:22000})
    await page.evaluate(()=>window.draw=false)
  }
  const checkCard = async stage=>{
    const layout = await card.evaluate(c=>[c.clientWidth,c.scrollWidth,c.clientHeight,c.scrollHeight])
    if(layout[1]>layout[0]+1||layout[3]>layout[2]+2)overflow.push([stage,layout])
    assert(layout[1]<=layout[0]+1,'Horizontal overflow '+stage+' '+layout)
  }
  const privatePlay = async()=>{
    assert.deepEqual(outside,[],'The game tried to contact a server')
    assert.equal(await page.locator('textarea, [contenteditable=true], input:not([type=checkbox],[type=range],[type=radio])').count(),0)
    assert.equal(await page.locator('[data-do=feedback], [data-do^=vote], .ratings, #optCounts').count(),0)
  }
  const postcard = async()=>{
    if(!await button('continueLevel').isVisible())return
    const text = await card.locator('article.letter').innerText()
    assert.match(text,/Dear Pip,/)
    assert.match(text,/\?$/)
    assert(!snapshots.includes(text))
    snapshots.push(text)
    await checkCard('postcard-'+snapshots.length)
    if(snapshots.length===1)await capture('postcard')
    await tap('continueLevel')
  }
  const workshop = async stage=>{
    const button = page.locator('button[data-wk]')
    await button.waitFor()
    await checkCard(stage+' puzzle')
    for(let i=0;i<20;i++) {
      const action = await button.getAttribute('data-wk')
      assert(['finish','next','help'].includes(action))
      await button.tap()
      if(action==='finish')return
    }
    throw Error('Could not solve '+stage+' with help')
  }
  const papers = async stage=>{
    const ready=page.locator('.pm-board[aria-busy=false]')
    const finish=page.locator('[data-paper-finish]')
    const hint=page.locator('[data-paper-hint]')
    const pair=page.locator('[data-paper].pm-tip')
    await ready.waitFor()
    await checkCard(stage+' match')
    for(let i=0;i<20;i++){
      await ready.or(finish).filter({visible:true}).first().waitFor({timeout:15000})
      if(await finish.isVisible()){
        assert(i>0,'An unsolved journal cannot be submitted')
        await finish.tap()
        return
      }
      await hint.tap()
      assert.equal(await pair.count(),2)
      await pair.first().tap()
      await pair.last().tap()
    }
    throw Error('Could not match the papers in '+stage)
  }
  const parking = async stage=>{
    const hint=page.locator('[data-pk=hint]')
    const next=page.locator('[data-pk=next]')
    const finish=page.locator('[data-pk=finish]')
    await hint.waitFor()
    await checkCard(stage)
    let parks=0
    for(let i=0;i<40;i++){
      if(await finish.isVisible()){
        assert.equal(parks,1,'Both parking lots should have been played')
        await finish.tap()
        return
      }
      if(await next.isVisible()){
        parks++
        await next.tap()
        continue
      }
      await hint.tap()
      await page.locator('[data-pk=move][data-tip]').tap()
    }
    throw Error('Could not clear the parking lot in '+stage)
  }
  // Follow rendered game pieces with touch input. No game state is injected.
  const follow = async stage=>{
    const inbox=stage==='mentor'
    const controls=inbox?'bb':'catch'
    const board=inbox?'.bb-board':'.ct-stage'
    const piece=inbox?'.bb-ball':'.ct-drop[data-good=true]'
    const finish=page.locator('[data-'+controls+'=finish]')
    const mode=stage==='data'?'start':'easy'
    await page.locator('[data-'+controls+'='+mode+']').tap()
    await checkCard(stage+' arcade')
    if(stage==='lab'){
      await page.locator('[data-catch=pause]').tap()
      await page.locator('[data-catch=resume]').tap()
    }
    const deadline=Date.now()+95000
    let taps=0
    while(Date.now()<deadline){
      if(await finish.isVisible()){
        assert(taps>0,'Expected at least one move in '+stage)
        await finish.tap()
        return
      }
      const point=await page.evaluate(([board,piece])=>{
        const area=document.querySelector(board)?.getBoundingClientRect()
        const target=document.querySelector(piece)?.getBoundingClientRect()
        if(!area?.width||!target?.width)return null
        const x=Math.min(area.right-3,Math.max(area.left+3,target.x+target.width/2))
        return [x,area.y+area.height*.75]
      },[board,piece])
      if(point){
        await page.touchscreen.tap(...point)
        taps++
      }
      await page.waitForTimeout(100)
    }
    throw Error('Did not finish '+stage+' after '+taps+' moves')
  }
  const write = async()=>{
    const hint = page.locator('[data-hint]')
    await hint.waitFor()
    await checkCard('notebook')
    for(let i=0;i<45;i++){
      if (await hint.isDisabled())return
      await hint.tap()
    }
    throw Error('Pen never reached its goal')
  }
  const viva = async()=>{
    for (const [round,answer] of ['answer0','answer1','answer0'].entries()) {
      await button(answer).waitFor()
      assert((await card.innerText()).includes((round+1)+' / 3'))
      await checkCard('viva-'+round)
      if(round===1){
        await tap('answer0')
        assert(await button('answer0').isDisabled())
        assert((await card.locator('[role=status]').innerText()).length>0)
        assert.equal((await get()).step,'viva')
        await privatePlay()
      }
      await tap(answer)
    }
  }
  try {
    page.on('pageerror',err=>{errors.push(err.message);console.error(err.message,err.stack?.slice(0,260))})
    // Nothing may leave the offline build. Capture only the kind of attempt,
    // including keepalive requests that can outlive a page or bypass routing.
    await page.context().route(/^https?:\/\//i,r=>{
      outside.push(r.request().resourceType())
      return r.abort()
    })
    await page.context().routeWebSocket(/.*/,socket=>{
      outside.push('WebSocket')
      return socket.close()
    })
    await page.exposeFunction('unexpectedNetwork',kind=>{outside.push(kind)})
    await page.addInitScript(()=>{
      window.fetch=async()=>{await window.unexpectedNetwork('fetch');throw Error('Network access during gameplay')}
      navigator.sendBeacon=()=>{void window.unexpectedNetwork('beacon');return false}
      window.draw=false
      for(const k of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced','clear']){
        const original=WebGL2RenderingContext.prototype[k]
        WebGL2RenderingContext.prototype[k]=function(...args){if(window.draw)return original.apply(this,args)}
      }
    })
    await page.goto(build)
    await tap('prefs')
    await tap('instant')
    await tap('resume')
    await tap('play')
    await privatePlay()
    assert.equal(await card.locator('input[type=checkbox]').count(),2)
    assert(await button('accept').isDisabled())
    await tap('terms')
    await tap('back')
    await page.locator('#terms').check()
    await tap('notice')
    await tap('back')
    assert(await page.locator('#terms').isChecked())
    assert(await button('accept').isDisabled())
    await page.locator('#privacy').check()
    assert(await button('accept').isEnabled())
    await tap('accept')
    await page.locator('select#name').selectOption({label:'Alex'})
    await page.locator('#field').selectOption({label:'Linguistics'})
    await tap('woman')
    await privatePlay()
    await tap('ready')
    await privatePlay()
    assert.match(await card.innerText(),/Doodlebrook/)
    await tap('skipIntro')
    assert(!(await get()).arrival)
    await postcard()
    await tap('pause')
    await privatePlay()
    await tap('mail')
    assert.match(await card.innerText(),/Pip/)
    await tap('mail0')
    assert.equal((await get()).mail,0)
    for (const [index,stage] of campaign.entries()) {
      await postcard()
      const save = await get()
      console.log(index,stage,save.papers.length+' papers',save.town)
      assert.equal(save.step,stage)
      await privatePlay()
      if(stage==='done')break
      if(['ideas','field'].includes(stage)){
        const n = stage==='ideas'?3:4
        for(let i=0;i<n;i++){
          const s=await get()
          if(s.step!==stage)break
          await tap('goal')
          await page.waitForFunction(([k,stage,j])=>{
            const saved=JSON.parse(localStorage.getItem(k))
            return saved.step!==stage||saved.collected.length>j
          },[saveKey,stage,s.collected.length],{timeout:17000})
        }
        continue
      }
      if(stage==='email'){
        await page.reload()
        await tap('play')
        await button('goal').waitFor()
        const restored=await get()
        assert.equal(restored.step,stage)
        assert.deepEqual(restored.papers,save.papers)
        assert.deepEqual(restored.badges,save.badges)
        await privatePlay()
        console.log('Reload restored publication offline')
      }
      await tap('goal')
      await button('pick0').waitFor({timeout:26000})
      const dialogue=await card.innerText()
      assert.doesNotMatch(dialogue,/bank|permit|accept the terms|optional sharing|account|api key|playtest|supabase/i)
      await checkCard(stage)
      if(['gate','intro','date','move','review'].includes(stage))await capture(stage)
      await tap('pick0')
      if(['read','resubmit'].includes(stage))await papers(stage)
      if(['parking','moving'].includes(stage))await parking(stage)
      if(['lab','data','mentor'].includes(stage))await follow(stage)
      if(['poster','fund'].includes(stage))await workshop(stage)
      if(stage==='write')await write()
      if(stage==='cake')await tap('bite')
      if(stage==='revision'){
        await tap('dragonGuide')
        await checkCard('dragon')
        await button('dragonDone').waitFor({timeout:30000})
        await tap('dragonDone')
      }
      if(stage==='viva')await viva()
      await page.waitForFunction(([k,s])=>JSON.parse(localStorage.getItem(k)).step!==s,[saveKey,stage],{timeout:6500})
    }
    const end=await get()
    assert.equal(end.name,'Alex')
    assert.equal(end.woman,true)
    assert.equal(end.field,'Linguistics')
    assert.equal(end.papers.length,4)
    assert.equal(end.town,'Northport')
    assert.equal(end.ending,'Industry scientist')
    assert.equal(end.doctor,true)
    assert.equal(end.step,'done')
    for(const badge of ['First draft','Piece of cake','Ink tamer','Dr. Alex'])assert(end.badges.includes(badge))
    const storage=await page.evaluate(()=>Object.values(localStorage).join('\n'))
    assert.doesNotMatch(storage,/"(?:id|uid|uuid|visitorId|playerId|run|sessionId|deviceId|email|feedbackId|tallies|sharedCounts|countedVote|voted|elapsed)":/i)
    assert.equal(snapshots.length,8,'One postcard is earned for every level')
    await capture('ending')
    await privatePlay()
    await tap('free')
    await tap('pause')
    await tap('album')
    const keepsakes=card.locator('details.keepsake')
    assert.equal(await keepsakes.count(),8)
    for(let i=0;i<8;i++){
      const saved = keepsakes.nth(i)
      if(i)await saved.locator('summary').tap()
      assert.equal(await saved.locator('article.letter').innerText(),snapshots[7-i])
    }
    await tap('back')
    await tap('home')
    await tap('play')
    await tap('goal')
    await button('again').waitFor({timeout:26000})
    await privatePlay()
    await tap('free')
    await tap('pause')
    await tap('prefs')
    await tap('privacy')
    await tap('wipe')
    await Promise.all([page.waitForNavigation(),tap('wipeNow')])
    await button('play').waitFor()
    assert.equal(await page.evaluate(()=>localStorage.length),0)
    await privatePlay()
    assert.deepEqual(errors,[])
    console.log('Postcards',snapshots.length)
    console.log('Cards needing vertical scroll',overflow)
    console.log('PASS full mobile career, reload, revisit and wipe with zero network attempts')
  } catch(err) {
    console.error(err,'outside',outside,'errors',errors,'overflow',overflow)
    console.error('stage',(await get().catch(()=>null))?.step,await page.locator('#popup').innerText().catch(()=>'No popup'))
    await capture('failure').catch(()=>{})
    process.exitCode=1
  } finally {await browser.close()}
})()
