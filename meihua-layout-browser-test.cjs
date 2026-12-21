const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
// Local application pages only. Shared loader/home/remote services are deliberately not simulated as real services.
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
let cases=0;
for(const width of [320,375,390,430]){
 const page=await browser.newPage({viewport:{width,height:850},isMobile:true,deviceScaleFactor:1,hasTouch:true,timezoneId:'Australia/Hobart'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Serve official index and its verified local sources from memory using the browser's route handler.
 await page.route('https://destiny.test/**',async route=>{const u=new URL(route.request().url()),p=path.join(__dirname,u.pathname.replace(/^\/destiny\//,''));
 if(u.pathname.startsWith('/destiny/')&&fs.existsSync(p)&&fs.statSync(p).isFile()){const ext=path.extname(p),type={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webmanifest':'application/manifest+json'}[ext]||'application/octet-stream';return route.fulfill({body:fs.readFileSync(p),contentType:type});}
 return route.fulfill({status:404,body:''});});
 // Engine-independent shell routes are tested without invoking real profile calculations.
 await page.clock.install({time:new Date('2026-12-22T08:24:10+11:00')});
 await page.goto('https://destiny.test/destiny/index.html');
 const $=sel=>page.locator(sel), click=k=>$('[data-mh="'+k+'"]').click(), pressed=k=>$('[data-mh="'+k+'"]').getAttribute('aria-pressed');
 const history=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('goldy.destiny.meihua.history.v1')||'[]'));
 assert.deepEqual(await $('#destiny-nav button').evaluateAll(a=>a.map(n=>n.dataset.destinyTab)),['meihua','bazi','ziwei','home']);
 assert.equal(await $('#destiny-nav button[aria-current=page]').getAttribute('data-destiny-tab'),'meihua');
 assert.equal(await $('#destiny-me').count(),0);
 assert.equal(await $('#destiny-home').isVisible(),false);
 for(const lang of ['zh','en']){await page.evaluate(l=>GoldyOnboardingAdapter.restore(l),lang);
 for(const colors of [['#654280','#e2d0f4'],['#8a4967','#f0bfd0'],['#326a54','#d6f2e3']]){
  await page.evaluate(([ink,selected])=>{document.documentElement.style.setProperty('--gh-ink',ink);document.documentElement.style.setProperty('--gh-selected',selected);},colors);
  await click('method:time');await click('count:3');
  assert.equal(await pressed('now'),'false');assert.equal(await pressed('cast'),'false');
  const row=await page.evaluate(()=>{let r=s=>document.querySelector(s).getBoundingClientRect();return [r('.mh-method'),r('#mh-clock'),r('[data-mh=now]'),r('.mh-topic-select'),r('.mh-scene'),r('.mh-cast-preview'),r('[data-mh=cast]')].map(x=>({x:x.x,y:x.y,w:x.width,h:x.height}));});
  assert.ok(row[0].y<row[1].y&&row[1].y===row[2].y&&row[1].w===row[2].w&&row[3].y<row[4].y&&row[4].y<row[5].y&&row[5].y===row[6].y&&row[5].w===row[6].w,JSON.stringify(row));
  assert.equal(await $('.mh-rule-inline > *').count(),2);
  assert.equal(await $('.mh-controls .mh-rule-title').count(),0);assert.equal(await $('.mh-cast-bottom-links button').count(),3);assert.equal(await $('[data-mh=ai-share]').count(),0);const widths=await $('.mh-cast-bottom-links button').evaluateAll(a=>a.map(n=>n.getBoundingClientRect().width));assert.ok(widths.every(w=>Math.abs(w-widths[0])<1));
  const color=k=>$('[data-mh="'+k+'"]').evaluate(n=>getComputedStyle(n).backgroundColor);
  assert.equal(await color('now'),'rgb(255, 255, 255)');
  await click('now');assert.equal(await pressed('now'),'true');assert.equal(await color('now'),await color('count:3'));
  const numbers=await $('.mh-cast-preview').innerText();
  // 30 seconds after click, no draft data loss.
  await page.clock.fastForward(31000);assert.equal(await pressed('now'),'false');assert.equal(await $('.mh-cast-preview').innerText(),numbers);
  await page.clock.setSystemTime(new Date('2026-12-22T08:24:55+11:00'));await click('now');assert.equal(await pressed('now'),'true');await page.clock.fastForward(6000);assert.equal(await pressed('now'),'false');assert.equal(await $('.mh-cast-preview').innerText(),'8 · 24 · 32');
  await click('topic:mind');await click('scene-category:沟通');await click('scene-option:我发出信息');await $('#mh-scene-description').fill('Regression check');
  if(width===390&&lang==='zh'&&colors[0]==='#8a4967'&&process.env.SCREEN_DIR)await page.screenshot({path:path.join(process.env.SCREEN_DIR,'casting-390.png'),fullPage:true});
  const before=(await history()).length;await click('cast');assert.equal(await $('.mh-controls').count(),0);assert.equal(await $('.mh-result-common').count(),1);assert.equal(await $('.mh-result-detail').count(),0);assert.equal((await history()).length,before+1);
  const common=await $('.mh-result-common').innerHTML();assert.equal(await $('.mh-hex-row').count(),3);assert.equal(await $('.mh-moving-summary').count(),1);assert.equal(await $('[data-mh=ai-share]').count(),1);const hexRows=await $('.mh-hex-row').evaluateAll(a=>a.map(n=>{let r=n.getBoundingClientRect(),l=n.querySelector('.mh-hex-symbol').getBoundingClientRect(),t=n.querySelector('.mh-hex-copy').getBoundingClientRect();return {y:r.y,x:r.x,l:l.right,t:t.left};}));assert.ok(hexRows.every((n,i)=>n.l<n.t&&(!i||n.y>hexRows[i-1].y)));
  await click('view:cast');assert.equal(await $('#mh-scene-description').inputValue(),'Regression check');assert.equal(await pressed('cast'),'true');assert.equal(await color('cast'),await color('count:3'));
  await click('cast');assert.equal((await history()).length,before+2);
  for(const tab of ['principle','story','reading']){await click('result-tab:'+tab);assert.equal(await $('.mh-result-common').count(),0);assert.equal(await $('.mh-result-detail').count(),1);assert.equal(await $('.mh-hex-row').count(),0);assert.equal(await $('[data-mh=ai-share]').count(),1);
   const metrics=await $('.mh-result-nav button').evaluateAll(a=>a.map(n=>{let r=n.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(n);let t=range.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,tx:t.x,tw:t.width};}));assert.equal(metrics.length,4);assert.ok(metrics.every((n,i)=>Math.abs(n.y-metrics[0].y)<1&&(i===0||Math.abs(n.w-metrics[1].w)<1)&&Math.abs(n.h-metrics[0].h)<1&&n.tx>=n.x-.5&&n.tx+n.tw<=n.x+n.w+.5),JSON.stringify(metrics));
   if(tab==='story'){assert.equal(await $('[data-story-key]').count(),4);assert.equal(await $('.mh-result-detail').locator('p b').filter({hasText:/^(卦辞|爻辞|Judgment|Line text)$/}).count(),0);}
   if(tab==='principle')assert.equal(await $('.mh-result-detail').locator('p b').filter({hasText:/^(卦辞|爻辞|Judgment|Line text)$/}).count(),0);await click('result-tab:pattern');assert.equal(await $('.mh-result-common').innerHTML(),common);assert.equal(await $('.mh-result-detail').count(),0);
  }
  if(width===390&&lang==='zh'&&colors[0]==='#8a4967'&&process.env.SCREEN_DIR)await page.screenshot({path:path.join(process.env.SCREEN_DIR,'result-390.png'),fullPage:true});
  await click('view:cast');assert.equal(await pressed('cast'),'false');assert.equal((await history()).length,before+2);cases++;
 }
 }
 await click('now');await $('#destiny-nav [data-destiny-tab=home]').click();assert.equal(await $('#destiny-home').isVisible(),true);await $('#destiny-nav [data-destiny-tab=meihua]').click();assert.equal(await pressed('now'),'false');
 assert.deepEqual(errors,[]);await page.close();
}
await browser.close();console.log(cases+' mobile width/language/theme cases passed; actual app shell, locks, result and history checks; external shared assets not verified');})().catch(e=>{console.error(e);process.exit(1)});
