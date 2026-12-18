const { chromium } = require('playwright');
const fs=require('fs');
(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
await p.goto('http://localhost:5173/?scale=1'); await p.waitForTimeout(400);
for (const i of [3,0]) await p.locator('.desktop-icon').nth(i).dblclick();
await p.waitForTimeout(300);
const tb=await p.locator('.window.active .title-bar').boundingBox();
await b.startTracing(p,{path:'trace.json',categories:['devtools.timeline','disabled-by-default-devtools.timeline']});
await p.mouse.move(tb.x+150,tb.y+10); await p.mouse.down();
for(let i=1;i<=60;i++){ await p.mouse.move(tb.x+150+i*5,tb.y+10+i*2); await p.waitForTimeout(16); }
await p.mouse.up(); await b.stopTracing(); await b.close();
const ev=JSON.parse(fs.readFileSync('trace.json')).traceEvents;
const sum={}; for(const e of ev){ if(e.ph==='X'&&e.dur&&['Layout','Paint','RasterTask','UpdateLayoutTree','FunctionCall','EventDispatch','PrePaint','Layerize','Commit'].includes(e.name)){sum[e.name]=(sum[e.name]||0)+e.dur/1000;} }
for(const k in sum) sum[k]=sum[k].toFixed(1)+'ms'; console.log(process.argv[2]||'', JSON.stringify(sum));
})();
