const {chromium}=require('playwright-core'),crypto=require('crypto'),fs=require('fs'),{execFileSync}=require('child_process');
const shard=Number(process.env.SHARD),secret=process.env.ROOM;
const total=20;
(async()=>{
 let net="indisponível";
 try{let ip=execFileSync('curl',['-fsS','--max-time','8','https://www.cloudflare.com/cdn-cgi/trace'],{encoding:'utf8'}).match(/^ip=(.+)$/m)[1];net=crypto.createHash('sha256').update(secret+ip).digest('hex').slice(0,10)}catch{}
 console.log('Identificador efêmero da saída de rede',net);
 const b=await chromium.launch({channel:'chrome',args:['--disable-webgl','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});let errors=[];
 try{
 let players=await Promise.all(Array.from({length:1},async(_,i)=>{
 const n=shard+i,p=await b.newPage();p.on('pageerror',e=>errors.push(e.message.slice(0,80)));
 await p.route('**/*',r=>{let u=new URL(r.request().url()),f=u.pathname.slice(1);if(u.hostname==='127.0.0.1'&&/^[a-zA-Z0-9_.-]+$/.test(f)&&fs.existsSync(f))return r.fulfill({path:f});if(u.hostname==='cdn.jsdelivr.net')return r.continue();return r.abort()});
 await p.addInitScript(()=>{let raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='loop'?1:raf(f)});
 await p.goto("http://127.0.0.1:38253/reinos2975.html",{timeout:90000});await p.waitForFunction(()=>typeof kingdoms22==='object',null,{timeout:90000});
 await p.evaluate(n=>{const f=document.querySelector('#birth');f.elements[0].value='Ambar'+String(n).padStart(2,'0');document.getElementById('class299').value='kaelen';document.getElementById('folk296').value='7';f.requestSubmit();document.getElementById('group294').click()},n);
 return p
 }));
 const join=async(p,i)=>p.evaluate(({n,secret})=>{
 // O anfitrião de teste recebe o mesmo identificador aleatório gerado no início do fluxo.
 if(n===0){
  const orig=crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues=a=>{if(a.length===16){crypto.getRandomValues=orig;a.set(secret.match(/../g).map(v=>parseInt(v,16)));return a}return orig(a)};
  document.getElementById('relay330').click()
 }else{document.getElementById('room291').value='R-'+secret;document.getElementById('join291').click()}
 },{n:shard+i,secret});
 for(let i=0;i<1;i++){await join(players[i],i);await players[i].waitForTimeout(620)}
 let attacked=false,stable=0,peak=0;
 for(let i=0;i<41;i++){
 await players[0].waitForTimeout(4200);
 const results=await Promise.all(players.map(p=>p.evaluate(()=>[new Set(party294.atlas362().map(a=>a.name)).size+1,document.querySelector('#status291').textContent.slice(0,52)])));
 const sizes=results.map(r=>r[0]);peak=Math.max(peak,Math.min(...sizes));console.log(i,sizes,results[0][1]);
 if(sizes.every(n=>n===total)){
 const info=await players[0].evaluate(attack=>{
 const hit=document.querySelector('#hit291');if(attack&&!hit.disabled)hit.click();
 return [document.querySelector('#hp291').value,document.querySelector('#hp291').max,document.querySelector('#count291').textContent,hit.disabled]
 },!attacked);
 if(!info[3])attacked=true;
 console.log('Vida em grupo',...info);
 if(info[1]===Math.round(300*20**1.6)&&info[0]===info[1]-400&&/20 golpes/.test(info[2]))stable++;else stable=0;
 }else stable=0;
 if(stable>=3){console.log('PASS 20 jogadores',net);await players[0].waitForTimeout(11500);break}
 for(let j=0;j<1;j++)if((shard||j)&&sizes[j]===1&&i%8===7)await join(players[j],j)
 }
 if(stable<3||errors.length)throw Error('pico comum '+peak+', erros '+errors.length)
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,145));process.exitCode=1})
