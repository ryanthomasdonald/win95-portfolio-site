const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
await p.goto('http://localhost:5173/?scale=1.5'); await p.waitForTimeout(400);
for (const i of [3,0]) await p.locator('.desktop-icon').nth(i).dblclick();
await p.waitForTimeout(200);
const tb=await p.locator('.window.active .title-bar').boundingBox();
const sx=tb.x+150, sy=tb.y+10;
const r = await p.evaluate(async ({sx,sy})=>{
  const el=document.querySelector('.window.active .title-bar');
  const fire=(type,x,y)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,clientX:x,clientY:y,pointerId:1,button:0,buttons:1,isPrimary:true}));
  fire('pointerdown',sx,sy);
  const times=[]; let last=performance.now();
  for(let i=1;i<=120;i++){ const t0=performance.now(); fire('pointermove',sx+i*3,sy+i); const t1=performance.now();
    await new Promise(r=>requestAnimationFrame(()=>r())); const t2=performance.now(); times.push([t1-t0,t2-last]); last=t2; }
  fire('pointerup',sx+360,sy+120);
  const h=times.map(t=>t[0]).sort((a,b)=>a-b), f=times.map(t=>t[1]).sort((a,b)=>a-b);
  return {handlerMedian:h[60].toFixed(2), handlerP95:h[114].toFixed(2), frameMedian:f[60].toFixed(1), frameP95:f[114].toFixed(1)};
},{sx,sy});
console.log(JSON.stringify(r)); await b.close();})();
