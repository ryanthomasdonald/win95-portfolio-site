const { chromium } = require('playwright');
const box = async (l) => await l.boundingBox();
(async()=>{const b=await chromium.launch(); const errs=[];
const p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:5173/?scale=1'); await p.evaluate(()=>localStorage.clear()); await p.goto('http://localhost:5173/?scale=1'); await p.waitForTimeout(400);
await p.locator('.desktop-icon').nth(3).dblclick();
const win=p.locator('.window').first(); const before=await box(win);
// drag title bar by (+200,+100)
const tb=await box(p.locator('.title-bar').first());
await p.mouse.move(tb.x+60,tb.y+8); await p.mouse.down(); await p.mouse.move(tb.x+160,tb.y+60,{steps:5}); await p.mouse.move(tb.x+260,tb.y+108,{steps:5}); await p.mouse.up();
const after=await box(win); console.log('drag delta', after.x-before.x, after.y-before.y);
// resize from SE corner wider (+300)
const se=await box(p.locator('.resize.se').first());
await p.mouse.move(se.x+6,se.y+6); await p.mouse.down(); await p.mouse.move(se.x+306,se.y+6,{steps:8}); await p.mouse.up();
const cols = await p.evaluate(()=>{const xs=new Set([...document.querySelectorAll('.folder-item')].map(e=>e.getBoundingClientRect().x));return xs.size});
console.log('window width', (await box(win)).width, 'folder columns', cols);
await p.screenshot({path:'i_resized.png'});
// maximize via double-click
await p.locator('.title-bar').first().dblclick(); const mx=await box(win); console.log('maximized box', mx.x, mx.y, mx.width, mx.height);
await p.screenshot({path:'i_max.png'});
await p.locator('.title-bar').first().dblclick();
// minimize via taskbar click (active -> minimize)
await p.locator('.task-button').first().click(); console.log('visible after taskbar click:', await win.isVisible());
await p.locator('.task-button').first().click(); console.log('visible after 2nd click:', await win.isVisible());
// right-click desktop -> Properties
await p.mouse.click(900,600,{button:'right'}); await p.waitForTimeout(100);
await p.screenshot({path:'i_ctx.png'});
await p.locator('.popup-menu .mi', {hasText:'Properties'}).click(); await p.waitForTimeout(100);
await p.screenshot({path:'i_display.png'});
// outline-drag mode via Plus! tab
await p.locator('.tab',{hasText:'Plus!'}).click(); await p.locator('.checkbox input').click();
const dtb=await box(p.locator('.window.active .title-bar'));
await p.mouse.move(dtb.x+80,dtb.y+8); await p.mouse.down(); await p.mouse.move(dtb.x-120,dtb.y+40,{steps:6});
console.log('outline visible mid-drag:', await p.locator('.drag-outline').isVisible());
await p.screenshot({path:'i_outline.png'}); await p.mouse.up();
console.log('outline gone after drop:', !(await p.locator('.drag-outline').count()));
console.log(errs.join('\n')||'no page errors'); await b.close();})();
