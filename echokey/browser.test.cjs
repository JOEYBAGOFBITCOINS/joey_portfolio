// Run against a static HTTP server with Playwright and Chromium available.
const { chromium } = require('playwright');
const assert=require('node:assert/strict');
const origin=process.env.SITE || 'http://127.0.0.1:3141/';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {});
 try {
 for(const width of [1440,390,320]){
  const p=await browser.newPage({viewport:{width,height:840},hasTouch:width<500});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  p.setDefaultTimeout(3000);
  await p.clock.install();
  await p.goto(origin);
  const click=s=>p.locator(s).click();
  const text=s=>p.locator(s).innerText();
  const fits=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  const shot=async name=>{
   await fits();
   if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+name+width+'.png',fullPage:true});
  };
  await shot('home');
  await p.fill('#amount','0');
  await click('#compose .primary');
  assert.match(await text('#error'),/above zero/);
  await click('#reset');
  for (const chain of ['btc','bnb','eth','avax']){
   await click('[data-chain='+chain+']');
   assert.equal(await p.locator('#modes .field').isDisabled(),chain!=='btc');
   await click('#recipients .field');
   await click('#recipients .options button:nth-child(3)');
   await click('#compose .primary');
   assert.match(await text('#review'),/Nova Vault/);
   if(chain==='btc') await shot('review');
   await p.fill('#pin','11');
   await click('#confirm .primary');
   assert.match(await text('#codeError'),/does not match/);
   await click('#use'); await click('#confirm .primary');
   assert.equal(await text('#state'),'Approved');
   await click('#receipt');await click('#close');
   await click('#again');
  }
  await click('#reset');
  for(let i=2;i<=4;i++){
   await click('#scenarios .field');await click('#scenarios .options button:nth-child('+i+')');
   await click('#compose .primary');
   if(i===2)await click('#use');
   await click('#confirm .primary');
   assert.equal(await text('#state'),'Blocked');
   await click('#again');
  }
  await click('#reset');
  await click('#compose .primary');
  await p.clock.fastForward(301000);
  await p.waitForSelector('#again');
  assert.equal(await text('#state'),'Blocked');
  await click('nav [href="#waystone"]');
  await click('#supply [value=shrincs]');
  await shot('lab');
  assert.match(await text('#policyResult'),/Policy blocked/);
  await click('#apply');await click('#compose .primary');
  await click('#use');await click('#confirm .primary');
  assert.equal(await text('#state'),'Blocked');
  assert.match(await text('#review'),/requires/);
  await shot('result');
  await click('nav [href="#activity"]');

  await shot('activity');
  assert.equal(await p.locator('#all .entry').count(),9);
  await p.selectOption('#filter','approved');
  assert.equal(await p.locator('#all .entry').count(),4);
  const download=p.waitForEvent('download');
  await click('#export');
  const csv=require('node:fs').readFileSync(await (await download).path(),'utf8');
  assert.equal(csv.split('\r\n').length,5);
  assert.ok(!csv.includes('code,'));
  assert.ok(!await p.evaluate(()=>localStorage.getItem('echokey-quantum.log.v1')));
  await click('#clearLog');await click('#remove');
  assert.equal(await p.locator('#all .entry').count(),0);
  await click('#help');await click('dialog a');
  await p.waitForSelector('#waystone');
  await click('nav [href="#vault"]');
  for(const mode of ['owner','normal','changed','device']){
   await click('[data-trial='+mode+']');
   await click('#tryVault');
   await p.waitForSelector('#verdict details');
   assert.match(await text('#verdict'),mode==='normal'?/0.9 test ETH/:/1.0 test ETH/);
   await shot('vault'+mode);
  }
  assert.deepEqual(errors,[]);
  console.log(width+'px passed');
  await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
