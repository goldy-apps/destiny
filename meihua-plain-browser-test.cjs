const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox'],headless:true});
try{for(const width of [320,390,430]){
 const page=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const files=['meihua-engine.js','meihua-library.js','meihua-classics.js','meihua-stories.js','meihua-body-use.js','meihua-line-knowledge.js','meihua-line-fusion.js','meihua-combined.js','meihua-plain-knowledge.js','meihua-ui.js'];
 // Isolated real module integration with official local CSS, no remote services or fake AI.
 await page.route('https://destiny.test/**',async route=>{
 const u=new URL(route.request().url());if(u.pathname==='/fixture')return route.fulfill({contentType:'text/html',body:'<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+['destiny.css','destiny-new.css','meihua-result-rail.css','meihua-body-use.css','meihua-line-fusion.css'].map(f=>'<link rel="stylesheet" href="/'+f+'">').join('')+'</head><body><main id="meihua-root"></main>'+files.map(f=>'<script src="/'+f+'"></script>').join('')+'<script>GoldyMeihuaUI.setActive(true);GoldyMeihuaUI.render();</script></body></html>'});
 const p=path.join(__dirname,u.pathname.slice(1));return fs.existsSync(p)&&fs.statSync(p).isFile()?route.fulfill({body:fs.readFileSync(p),contentType:p.endsWith('.js')?'application/javascript':'text/css'}):route.fulfill({status:404,body:''});
 });
 await page.goto('https://destiny.test/fixture'); page.setDefaultTimeout(10000);await page.locator('[data-mh="method:manual"]').click();await page.locator('[data-mh="count:3"]').click();
 for(let i=0;i<3;i++)await page.locator('[data-mh-input="'+i+'"]').fill(['5','7','12'][i]);
 await page.locator('[data-mh="cast"]').click();
 const result=page.locator('.mh-result-detail');
 assert.ok(await result.isVisible());const txt=await result.innerText();
 for(const s of ['解卦摘要','本卦 · 初始阶段','动爻 · 变化关键','互卦 · 中间发展','变卦 · 最终趋势','巽木 克 → 艮土','艮土 克 → 坎水','离火 生 → 艮土','渐之进也。','女归吉也。','其羽可用为仪','通用白话解卦'])assert.ok(txt.includes(s),s);
 assert.equal(await result.locator('details').count(),0);assert.equal(await result.locator('.mh-stage-arrow').count(),2);
 assert.equal(await result.locator('.mh-change').count(),1);
 const scroll=await result.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));assert.ok(scroll.scroll<=scroll.client+1,JSON.stringify(scroll));
 for(const tab of ['basis','principle','story','combined']){await page.locator('[data-mh="result-tab:'+tab+'"]').click();assert.ok(await result.isVisible());}
 await page.locator('[data-mh="result-tab:pattern"]').click();await page.locator('[data-mh="view:cast"]').click();await page.locator('[data-mh="view:history"]').click();await page.locator('[data-mh="record:0"]').click();
 assert.ok((await page.locator('.mh-result-detail').innerText()).includes('风山渐'));
 assert.deepEqual(errors,[]);await page.close();console.log('PASS mobile module '+width+'px: casting, expanded timeline, no local horizontal overflow, tabs, history and no JS page errors');
}}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
