const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:800,height:600},deviceScaleFactor:1});
await p.goto('http://localhost:5173/?scale=1'); await p.waitForTimeout(500);
await p.locator('.desktop-icon').nth(0).dblclick(); await p.waitForTimeout(200);
const r=await p.locator('.task-button').first().boundingBox(); console.log('button box',JSON.stringify(r));
await p.screenshot({path:'tb_active.png',clip:{x:r.x,y:572,width:r.width,height:28}});
await p.locator('.desktop').click({position:{x:700,y:500}}); await p.waitForTimeout(100);
await p.screenshot({path:'tb_inactive.png',clip:{x:r.x,y:572,width:r.width,height:28}}); await b.close();})();
