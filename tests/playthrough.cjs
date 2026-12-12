const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const build = pathToFileURL(path.resolve(__dirname, '../dist/index.html')).href
const saveKey = 'h-index-hero.v1'
const campaign = ('gate ideas intro read lab write first cake revision resubmit email poster party date study field '+
    'data third viva jobs move fund mentor last review done').split(' ')
const workshops = new Set(['read','lab','poster','data','fund','mentor'])
const milestones = ['start','published','defend','finish']

;(async()=>{
  const browser = await chromium.launch({
    executablePath:process.env.CHROMIUM || undefined,
    args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']
  })
  const page = await browser.newPage({
    viewport:{width:393,height:852},hasTouch:true,isMobile:true,deviceScaleFactor:1,serviceWorkers:'block'
  })
  page.setDefaultTimeout(7500)
  const errors = [], outside = [], snapshots = [], metrics = [], overflow = []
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
  const tally = async expect=>{
    const reports = await page.evaluate(()=>window.mockReports.splice(0))
    for (const r of reports) {
      assert(r.targetOK, 'Only the count RPC, over HTTPS, without a query string')
      assert.equal(r.method,'POST')
      assert.equal(r.keepalive,true)
      assert.equal(r.credentials,'omit')
      assert.equal(r.cache,'no-store')
      assert.equal(r.redirect,'error')
      assert.equal(r.referrerPolicy,'no-referrer')
      assert.deepEqual(r.headerKeys,['apikey','content-type'])
      assert(r.publicKey,'No secret keys')
      assert.equal(r.type,'application/json')
      const body = JSON.parse(r.body)
      assert.deepEqual(Object.keys(body),['metric'])
      assert.equal(r.body,JSON.stringify({metric:body.metric}))
      assert.ok(milestones.includes(body.metric))
      metrics.push(body.metric)
    }
    assert.deepEqual(metrics,milestones.slice(0,expect))
    assert.deepEqual(outside,[])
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
        await tally(2)
      }
      await tap(answer)
    }
  }
  try {
    page.on('pageerror',err=>{errors.push(err.message);console.error(err.message,err.stack?.slice(0,260))})
    // Block real HTTP traffic even if counting changes to a beacon or XHR.
    await page.context().route(/^https?:\/\//i,r=>{
      outside.push(r.request().resourceType())
      return r.abort()
    })
    await page.addInitScript(()=>{
      window.mockReports=[]
      window.fetch=async (input,init={})=>{
        const url = new URL(input?.url||input,location.href)
        const headers = new Headers(init.headers)
        window.mockReports.push({
          targetOK:/^https:\/\/[a-z\d]{20}\.supabase\.co\/rest\/v1\/rpc\/record_game_count$/.test(url.href),
          method:init.method,keepalive:init.keepalive,credentials:init.credentials,cache:init.cache,
          redirect:init.redirect,referrerPolicy:init.referrerPolicy,headerKeys:[...headers.keys()].sort(),
          publicKey:headers.get('apikey')?.startsWith('sb_publishable_'),type:headers.get('content-type'),body:init.body
        })
        return new Response(null,{status:204})
      }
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
    await page.locator('#name').fill('Pat')
    await page.locator('#field').selectOption({label:'Linguistics'})
    await tap('woman')
    await tally(0)
    await tap('ready')
    await tally(1)
    assert.match(await card.innerText(),/Doodlebrook/)
    await tap('skipIntro')
    assert(!(await get()).arrival)
    await postcard()
    await tap('pause')
    await tap('mail')
    assert.match(await card.innerText(),/Pip/)
    await tap('mail0')
    assert.equal((await get()).mail,0)
    for (const [index,stage] of campaign.entries()) {
      await postcard()
      const save = await get()
      console.log(index,stage,save.papers.length+' papers',save.town)
      assert.equal(save.step,stage)
      const expect = stage==='done'?4:save.doctor?3:save.papers.length?2:1
      await tally(expect)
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
        await tally(2)
        console.log('Reload restored publication without recounting')
      }
      await tap('goal')
      await button('pick0').waitFor({timeout:26000})
      const dialogue=await card.innerText()
      assert.doesNotMatch(dialogue,/bank|permit|accept the terms|optional sharing|account|api key|playtest|supabase/i)
      await checkCard(stage)
      if(['gate','intro','date','move','review'].includes(stage))await capture(stage)
      await tap('pick0')
      if(workshops.has(stage))await workshop(stage)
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
    assert.equal(end.name,'Pat')
    assert.equal(end.woman,true)
    assert.equal(end.field,'Linguistics')
    assert.equal(end.papers.length,4)
    assert.equal(end.town,'Northport')
    assert.equal(end.ending,'Industry scientist')
    assert.equal(end.doctor,true)
    assert.equal(end.step,'done')
    for(const badge of ['First draft','Piece of cake','Ink tamer','Dr. Pat'])assert(end.badges.includes(badge))
    assert.doesNotMatch(JSON.stringify(end),/"(?:id|uid|uuid|visitorId|playerId|run|sessionId|deviceId|email|feedbackId|tallies|sharedCounts|countedVote)":/i)
    assert.equal(snapshots.length,8,'One postcard is earned for every level')
    await capture('ending')
    await tap('feedback')
    assert(await button('send').isDisabled())
    await tap('voteYes')
    assert(await button('send').isEnabled())
    await tap('back')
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
    await tally(4)
    assert.deepEqual(errors,[])
    console.log('Postcards',snapshots.length)
    console.log('Cards needing vertical scroll',overflow)
    console.log('PASS full mobile career, save reload, revisit and mock counts',metrics)
  } catch(err) {
    console.error(err,'metrics',metrics,'outside',outside,'errors',errors,'overflow',overflow)
    console.error('stage',(await get().catch(()=>null))?.step,await page.locator('#popup').innerText().catch(()=>'No popup'))
    await capture('failure').catch(()=>{})
    process.exitCode=1
  } finally {await browser.close()}
})()
