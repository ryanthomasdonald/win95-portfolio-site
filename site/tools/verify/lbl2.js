const { chromium } = require('playwright');
const L=[['My Computer','1-14-20',40],['Internet',"1-14-20",115],['Explorer','1-14-20',128],['Recycle Bin','1-14-20',190],['Control Panel','1-14-20',340],['System','1-14-20',415],['Network','1-15-57',158],['Neighborhood','1-15-57',171],['Microsoft Age','1-15-57',233],['of Empires I...','1-15-57',246]];
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:200,height:30*L.length},deviceScaleFactor:1});
await p.goto('http://localhost:5173/?scale=1'); await p.waitForTimeout(400);
await p.evaluate(async(L)=>{const m=await import('/src/shell/textLayout.ts'); await document.fonts.load('11px "W95FA Grid"');
 document.body.innerHTML=''; document.body.style.cssText='margin:0;background:#008080;font:11px/13px "W95FA Grid";-webkit-font-smoothing:none';
 L.forEach(([t],i)=>{const w=m.measureText(t); const d=document.createElement('div'); d.textContent=t; d.style.cssText=`position:absolute;white-space:pre;color:#fff;left:${Math.floor((75-w)/2)}px;top:${i*30}px`; document.body.appendChild(d);});},L);
await p.screenshot({path:'lbl_ours.png'}); await b.close();})();
