const {chromium}=require('/home/claude/nexora/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:640}});p.on('pageerror',e=>console.log('pageerror',e.message.slice(0,150)));
const jobs=JSON.parse(process.argv[2]);
for(const [u,v,out] of jobs){await p.goto(`http://localhost:8767/cmp2.html?u=${encodeURIComponent(u)}&v=${v}`);
await p.waitForFunction(()=>document.title==='done'||document.title.startsWith('err'),null,{timeout:90000});
const t=await p.title();if(t!=='done')console.log(out,t);await p.locator('#c').screenshot({path:out});}
await b.close()})()
