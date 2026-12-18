const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1000,height:700},deviceScaleFactor:1});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:5173/?scale=1'); await p.waitForTimeout(500);
await p.locator('.desktop-icon').nth(0).dblclick(); await p.locator('.desktop-icon').nth(3).dblclick(); await p.waitForTimeout(200);
const center=async(sel,txt)=>{const l=txt?p.locator(sel,{hasText:txt}):p.locator(sel); const r=await l.first().boundingBox(); return [r.x+r.width/2,r.y+r.height/2];};
const sb=await center('.start-button');
const reset=async()=>{ if(await p.locator('.start-menu').count()) await p.mouse.click(...sb); await p.mouse.click(900,300); await p.waitForTimeout(80); };
const openStart=async()=>{ await p.mouse.click(...sb); await p.waitForTimeout(80); };
const state=async(l)=>console.log(l.padEnd(44),'| Start menu open:',String(await p.locator('.start-menu').count()>0).padEnd(5),'| active window:',await p.locator('.window.active .title-text').textContent().catch(()=>'none'));
const story=await center('.window','Thanks for taking'); 
const tests=[['the desktop',async()=>p.mouse.click(900,300)],
 ['an inactive window (My Story)',async()=>p.mouse.click(story[0]+150,story[1]+120)],
 ['the taskbar button of an inactive window',async()=>p.mouse.click(...await center('.task-button','Web Work'))],
 ['an empty part of the taskbar',async()=>p.mouse.click(700,690)],
 ['the tray',async()=>p.mouse.click(...await center('.tray'))],
 ['a quick-launch icon',async()=>p.mouse.click(...await center('.quick-launch button'))],
 ['the Start button (toggle)',async()=>p.mouse.click(...sb)]];
for(const [l,f] of tests){ await reset(); await openStart(); await f(); await p.waitForTimeout(120); await state('click '+l); }
await reset(); await p.mouse.click(...await center('.task-button','Web Work')); await p.waitForTimeout(100); await state('(no menu) click taskbar button of Web Work');
await openStart(); await p.locator('.start-menu .mi',{hasText:'Settings'}).hover(); await p.locator('.popup-menu .mi',{hasText:'Display Properties'}).click(); await p.waitForTimeout(100); await state('Start > Settings > Display Properties');
console.log(errs.length?errs:'no page errors'); await b.close();})();
