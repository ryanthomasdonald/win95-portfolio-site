const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:800,height:600},deviceScaleFactor:1,timezoneId:'UTC'});
const p=await ctx.newPage(); await p.clock.setFixedTime(new Date('2026-12-18T18:02:00Z'));
await p.goto('http://localhost:5173/?scale=1'); await p.waitForTimeout(600);
await p.screenshot({path:'tray_ours.png',clip:{x:800-104,y:572,width:104,height:28}}); await b.close();})();
