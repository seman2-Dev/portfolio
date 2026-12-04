const {chromium}=require('/home/claude/nexora/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const [tier,w,h,out]=process.argv.slice(2);const p=await b.newPage({viewport:{width:+w,height:+h}});let bytes=0;
p.on('response',async r=>{try{const l=r.headers()['content-length'];if(l&&/spike\//.test(r.url()))bytes+=+l}catch{}});
p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.type()+':',m.text().slice(0,160))});p.on('pageerror',e=>console.log('pageerror',e.message.slice(0,200)));
await p.goto(`http://localhost:8767/blockout2.html?tier=${tier}&w=${w}&h=${h}`);
await p.waitForFunction(()=>document.title==='done'||document.title.startsWith('err'),null,{timeout:150000});
console.log(tier,JSON.stringify(await p.evaluate(()=>window.__info)),'transferKB',Math.round(bytes/1024));
await p.locator('#c').screenshot({path:out,timeout:150000});await b.close()})()
