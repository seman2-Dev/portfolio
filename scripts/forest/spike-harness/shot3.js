const {chromium}=require('/home/claude/nexora/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const [u,out]=process.argv.slice(2);const p=await b.newPage({viewport:{width:2048,height:1024}});p.on('pageerror',e=>console.log('pageerror',e.message.slice(0,150)));
await p.goto('http://localhost:8767/impostor.html?u='+encodeURIComponent(u));await p.waitForFunction(()=>document.title==='done'||document.title.startsWith('err'),null,{timeout:90000});
console.log(await p.title(),JSON.stringify(await p.evaluate(()=>window.__meta)));
await p.locator('#c').screenshot({path:out,omitBackground:true});await b.close()})()
