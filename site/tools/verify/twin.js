const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:900,height:600},deviceScaleFactor:1});
await p.goto('http://localhost:5173/?scale=1'); await p.waitForTimeout(500);
await p.locator('.desktop-icon').nth(0).dblclick(); await p.waitForTimeout(200);
const r=await p.locator('.window').first().boundingBox();
await p.screenshot({path:'tw_left.png',clip:{x:r.x,y:r.y,width:24,height:26}});
await p.screenshot({path:'tw_right.png',clip:{x:r.x+r.width-60,y:r.y,width:60,height:26}}); await b.close();})();
