import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir, readdir } from 'node:fs/promises'
const base=process.env.QA_BASE||'http://127.0.0.1:4173'
const out=new URL('../qa-results/',import.meta.url)
await mkdir(out,{recursive:true})
const pages=['/','/basics/','/topics/','/tools/','/feedback/','/about/','/topics/global-models.html','/tools/obsidian-agent-knowledge.html','/scenarios/','/news/']
const browser=await chromium.launch({headless:true})
const failures=[]
try {
 for(const viewport of [{width:320,height:568},{width:360,height:640},{width:390,height:844},{width:1440,height:900}]){
   const context=await browser.newContext({viewport,isMobile:viewport.width<500,deviceScaleFactor:1,hasTouch:viewport.width<500})
   const page=await context.newPage()
   for(const path of viewport.width<=360?['/']:pages){
     const errors=[]
     const onError=e=>errors.push(e.message)
     page.on('pageerror',onError)
     try{
       const response=await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:15000})
       assert.equal(response?.status(),200)
       await page.locator('h1').first().waitFor({state:'visible',timeout:5000})
       const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+3)
       assert.equal(overflow,false,'horizontal page overflow')
       if(path!=='/'){
         const section=path.split('/')[1]
         const theme=['basics','start','models','compare','guides'].includes(section)?'seedling':['tools','scenarios','prompts'].includes(section)?'harvest':section==='about'?'orange':section==='feedback'?'message':'canopy'
         assert.equal(await page.locator('.garden-section-'+theme).count(),1,'missing section-specific theme')
         const heading=await page.locator('.VPDoc .vp-doc h1').first().evaluate(el=>({image:getComputedStyle(el).backgroundImage,padding:parseFloat(getComputedStyle(el).paddingRight)}))
         assert.doesNotMatch(heading.image,/data:image\/svg\+xml/,'standalone heading illustration should be removed')
         assert.ok(heading.padding<30,'heading should not reserve illustration space')
         const shell=await page.locator('.VPDoc').first().evaluate(el=>({image:getComputedStyle(el,'::before').backgroundImage,display:getComputedStyle(el,'::before').display}))
         if(path==='/feedback/')assert.equal(shell.display,'none','message tree should not compete with extra flowers')
         else assert.match(shell.image,/garden-flowers\/daisy-.*\.webp|data:image\/svg\+xml/,'missing restrained page accent')
         if(path!=='/feedback/'){
           const body=await page.locator('.VPDoc .vp-doc').first().evaluate(el=>getComputedStyle(el,'::after').backgroundImage)
           assert.match(body,/garden-flowers\/daisy-.*\.webp|data:image\/svg\+xml/,'missing restrained closing accent')
         }
       }
       if(path==='/'){
         const fern=await page.locator('.garden-cell-basics').evaluate(el=>getComputedStyle(el,'::before').backgroundImage)
         assert.match(fern,/data:image\/svg\+xml/,'missing fern watermark')
         const flower=await page.locator('.garden-cell-export').evaluate(el=>getComputedStyle(el,'::before').backgroundImage)
         assert.match(flower,/garden-flowers\/daisy-cosmos\.webp/,'missing floral accent')
         for(const selector of ['.garden-cell-tests','.garden-cell-office','.garden-legend']){
           assert.equal(await page.locator(selector).evaluate(el=>getComputedStyle(el,'::before').display),'none','keep this surface undecorated: '+selector)
         }
       }
       if(path==='/'){
         const map=page.locator('.garden-ai-map')
         assert.equal(await map.count(),1,'one ecosystem map inside homepage banner')
         assert.equal(await map.locator('a.garden-ai-item').count(),20,'twenty representative tool and practice entries')
         assert.equal(await map.locator('.garden-ai-layer').count(),5,'five ecosystem dimensions')
         assert.equal(await map.getByText('数据库',{exact:true}).count(),1,'database category is explicit')
         const box=await map.boundingBox()
         assert.ok(box && box.x>=0 && box.x+box.width<=viewport.width+2,'ecosystem map fits viewport')
         if(viewport.width<=920){
           assert.ok(box.height<=viewport.height*.6+2,'ecosystem map exceeds 60% mobile viewport: '+box.height)
           const actions=await page.locator('.garden-hero-actions').boundingBox()
           assert.ok(actions && actions.y>=box.y+box.height-1,'mobile CTAs should follow the ecosystem map')
           const overflow=await map.evaluate(el=>el.scrollWidth>el.clientWidth+2)
           assert.equal(overflow,false,'ecosystem map horizontal overflow')
         }
       }
       if(path==='/about/'){
         const details=page.locator('details.privacy-details')
         assert.equal(await details.count(),1,'complete privacy disclosure preserved')
         assert.equal(await details.evaluate(el=>el.open),false,'privacy detail collapsed by default')
         await details.locator('summary').click()
         assert.equal(await details.evaluate(el=>el.open),true,'privacy details expandable')
         await details.locator('summary').click()
       }
       if(path==='/feedback/')await page.getByRole('button',{name:'挂一条留言',exact:true}).waitFor()
       const broken=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>i.complete&&i.naturalWidth===0&&i.getAttribute('src')).map(i=>i.src))
       assert.deepEqual(broken,[],'broken images')
       assert.deepEqual(errors,[],'browser exceptions')
       await page.screenshot({path:new URL(viewport.width+'-'+(path.replace(/[^a-z0-9]+/gi,'-')||'home')+'.png',out).pathname,fullPage:false})
       console.log('PASS',viewport.width,path)
     }catch(e){failures.push(viewport.width+' '+path+': '+e.message)}
     finally{page.off('pageerror',onError)}
   }
   await context.close()
 }
 // Production-origin interaction with all network traffic intercepted by a local fixture.
 // No real verification, AI calls or guestbook writes are made.
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const page=await context.newPage()
 let posted=false
 await page.route('**/*',async route=>{
   const u=new URL(route.request().url())
   if(u.hostname!=='simonai.pages.dev'){await route.abort();return}
   if(u.pathname==='/api/visitor'){await route.fulfill({json:{verified:true}});return}
   if(u.pathname==='/api/guestbook'){
     if(route.request().method()==='POST'){const data=route.request().postDataJSON();assert.equal(data.body,'QA fixture only');posted=true;await route.fulfill({status:201,json:{ok:true,status:'pending',nickname:'QA'}})}
     else await route.fulfill({json:{entries:[],next:null}})
     return
   }
   if(u.pathname==='/api/ask'){await route.fulfill({json:{available:false}});return}
   const r=await fetch(base+u.pathname+u.search)
   await route.fulfill({status:r.status,contentType:r.headers.get('content-type')||'application/octet-stream',body:Buffer.from(await r.arrayBuffer())})
 })
 await page.goto('https://simonai.pages.dev/feedback/',{waitUntil:'domcontentloaded'})
 await page.getByRole('button',{name:'挂一条留言',exact:true}).click()
 await page.getByRole('textbox',{name:'网名'}).fill('QA')
 await page.getByRole('textbox',{name:'留言内容'}).fill('QA fixture only')
 await page.getByRole('button',{name:'提交留言',exact:true}).click()
 await page.getByText('留言提交成功！审核通过后将在留言树展示。').waitFor({timeout:15000})
 assert.ok(posted,'fixture POST missing')
 await page.getByRole('button',{name:'完成',exact:true}).click()
 assert.equal(await page.locator('dialog.native-compose').evaluate(el=>el.open),false)
 console.log('PASS mocked guestbook submit and close (no production write)')
 await context.close()
}finally{await browser.close()}
if(failures.length){console.error(failures.join('\n'));process.exitCode=1}
