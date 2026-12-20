(()=>{
const $=id=>document.getElementById(id), pick=n=>Math.floor(Math.random()*n), races=['Humano','Orc','Fada','Gigante','Elfo','Pessoa-fera'], gods='Auren Brasa Néria Thoran Selene Vento Kael Lumi Umbra Gaia Orin Íris'.split(' '), stat=['esp','for','int','def','agi','for'],classes=['Soberano','Guerreiro','Assassino','Mago','Arqueiro','Paladino'], ranks='E D C B A S SS SSS'.split(' ');
const style=document.createElement('style');style.textContent='#kj,#birth{color:#f6e6bd;background:#101827;border:1px solid #997649;padding:18px;border-radius:16px;text-align:center}#kj{margin:auto;width:min(94vw,500px);max-height:86vh;overflow:auto}#kj::backdrop{background:#050910da}#kj button,#birth button,#guild291,#kj input,#birth input,#birth select{background:#24344a;color:#ffe4a3;padding:9px;border:1px solid #776044;border-radius:9px;margin:4px;font:15px system-ui;max-width:95%}#guild291{position:fixed;right:5px;top:38%;z-index:9999}#kj h2,#birth h2{font:bold 22px Georgia;margin:8px}#kj p{margin:9px}';document.head.append(style)
document.body.insertAdjacentHTML('beforeend','<dialog id="kj"></dialog><button id="guild291">⚜ Guilda</button>')
let d=$('kj'),grid=$('launch1811-kaelen').parentElement;grid.style.display='none'
grid.insertAdjacentHTML('beforebegin','<form id="birth"><h2>Reinos de Âmbar · V29.3 β</h2><input required maxlength="18" placeholder="Seu nome"><select><option>Masculino</option><option>Feminino</option></select><button>Descobrir meu destino</button><p>Câmera 3D • F8 para mover livremente ou arraste com o botão direito. Roda para zoom.</p><p>Seu povo, classe e bênção serão sorteados.</p></form>')
document.querySelectorAll('p').forEach(p=>{if(p.textContent.startsWith('Escolha sua classe'))p.textContent='Crie um aventureiro ou continue sua jornada.'})
function init(){let r=pick(6),g=pick(12);player.stats[stat[r]]+=4;player.stats[stat[g%5]]+=2;return player.destiny={r,g,a:Array(12).fill(0),base:player.totalKills||0,i:0,q:null}}
$('birth').onsubmit=e=>{e.preventDefault();let name=e.target.elements[0].value.trim();if(!/^[\p{L}\p{M}0-9 _-]{1,18}$/u.test(name))return alert('Use letras, números, espaços, _ ou -');if(readSave()&&!confirm('Substituir a campanha salva?'))return;runNew1811(CLASS_IDS[pick(6)]);if(!running||!player)return;player.name=name;player.sex=e.target.elements[1].value;init();saveGame();guild()}
function panel(html){resetInput();d.innerHTML='<button id="back291">Fechar</button>'+html;$('back291').onclick=()=>d.close();if(!d.open)d.showModal()}
function guild(){
if(!running||!player)return coop()
let x=player.destiny||init(),k=player.totalKills||0,pts=(k-x.base)*10,goal=50*(x.i+1),q=x.q
panel('<h2>'+races[x.r]+' · '+classes[CLASS_IDS.indexOf(player.id)]+'</h2><p id="hero291"></p>Bênção de '+gods[x.g]+' · +2 '+stat[x.g%5]+' | Raça +4 '+stat[x.r]+'<p>Guilda '+ranks[x.i]+' · '+pts+' pontos</p>'+(x.i<7?'<button id="up291">Caçar • '+Math.min(pts,goal)+'/'+goal+' pts → '+ranks[x.i+1]+'</button>':'Patente máxima')+'<button id="swap291">'+(q===null?'Missão de troca de classe':'Trocar classe • '+Math.min(10,k-q)+'/10 abates')+'</button><p>Templos · cada oferenda custa 50 ouro e concede +1 no atributo. Saldo '+player.gold+'</p>'+gods.map((n,i)=>'<button data-temple="'+i+'">'+n+' · '+stat[i%5]+' '+x.a[i]+'/5</button>').join('')+'<p><button id="raid291">⚔ Chefe online</button></p>')
$('hero291').textContent=player.name+' · '+(player.sex||'Veterano')
function refresh(){saveGame();guild()}
if($('up291'))$('up291').onclick=()=>{if(pts<goal)return alert('Cada abate vale 10 pontos.');x.i++;x.base=k;player.gold+=50*x.i;refresh()}
$('swap291').onclick=()=>{if(q===null)x.q=k;else if(k-q>=10){let i=(CLASS_IDS.indexOf(player.id)+1+pick(5))%6;player.id=CLASS_IDS[i];let w=player.id===CLASS_IDS[0]?WEAPON_CATALOG[0]:WEAPON_CATALOG.find(w=>w.classes.includes(player.id));if(w){if(!player.weapons.some(v=>v.id===w.id))player.weapons.push(normalizeWeapon(w));player.equippedWeapon=player.weapons.find(v=>v.id===w.id)}x.q=null}else return alert('Derrote mais '+(10-k+q)+' inimigos.');refresh()}
d.querySelectorAll('[data-temple]').forEach(b=>b.onclick=()=>{let i=+b.dataset.temple;if(x.a[i]>=5||player.gold<50)return alert('Confira o limite e o saldo.');player.gold-=50;x.a[i]++;player.stats[stat[i%5]]++;refresh()})
$('raid291').onclick=coop;saveGame()}
$('guild291').onclick=guild
let peer,host=false,code='',state='',timer,epoch=0,loader,won=false
const links=new Map(),LIMIT=6
const fresh=()=>({hp:0,max:0,count:1,attacks:0})
let raid={...fresh(),count:0},me={}
function paint(){
 if(!$('status291'))return
 $('status291').textContent=state
 $('code291').textContent=code
 $('count291').textContent=raid.count+' / 6 jogadores • '+raid.attacks+' golpes'
 $('hp291').max=raid.max||1
 $('hp291').value=raid.max?raid.hp:1
 $('life291').textContent=raid.max?raid.hp+' / '+raid.max+' PV':'300 PV por jogador ao iniciar'
 $('hit291').disabled=won||raid.count<2||!peer
}
function stop(reason='Sala encerrada'){
 epoch++;clearTimeout(timer)
 const p=peer;peer=null;links.clear();code='';raid=fresh();raid.count=0;state=reason;host=false
 p?.destroy();paint()
}
function finish(){
 if(won||!raid.max||raid.hp!==0)return
 won=true;state='Vitória do grupo!'
 if(player&&running){player.gold+=100;saveGame();state+=' +100 ouro'}
}
function sync(){
 raid.count=1+links.size
 finish()
 if(!won)state=raid.count===1?'Convide mais alguém para atacar.':'Grupo conectado • '+(raid.max?'Ataquem juntos!':'O primeiro golpe inicia a batalha.')
 for(const c of links.keys())if(c.open)c.send({...raid})
 paint()
}
function hit(member){
 if(!host||!peer||won||!links.size||!member)return
 const now=Date.now()
 if(now-member.last<450)return
 member.last=now
 if(!raid.max)raid.hp=raid.max=300*(1+links.size)
 member.hit=true;raid.attacks++
 const helpers=[me,...links.values()].filter(m=>m.hit).length
 raid.hp=Math.max(helpers>=2?0:1,raid.hp-20)
 sync()
}
function bind(c,p){
 function leave(){
  if(peer!==p||!links.delete(c))return
  if(host)sync();else stop('O anfitrião encerrou a conexão.')
 }
 c.on('close',leave);c.on('error',leave)
 c.on('open',()=>{
  if(peer!==p)return c.close()
  if(host&&(links.size>=LIMIT-1||won)){
   c.send(won?'finished':'full');setTimeout(()=>c.close(),1200);return
  }
  links.set(c,{last:0,hit:false})
  if(host)sync()
 })
 c.on('data',n=>{
  if(peer!==p||!links.has(c)||won)return
  if(host){if(n==='hit')hit(links.get(c));return}
  if(n==='full'||n==='finished')return stop(n==='full'?'Sala cheia • limite de 6 jogadores':'Batalha encerrada')
  if(!n||![n.hp,n.max,n.count,n.attacks].every(Number.isInteger)||n.count<2||n.count>6||n.hp<0||n.hp>n.max||n.max>1800||n.max<0)return
  clearTimeout(timer);raid=n;state=n.max?'Ataquem juntos!':'Conectado • aguarde o grupo antes de atacar.'
  finish();paint()
 })
}
async function connect(id){
 stop('Conectando…');const token=epoch
 try{
 if(!window.Peer)await(loader??=new Promise((resolve,reject)=>{
  const s=document.createElement('script')
  s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'
  s.onload=resolve;s.onerror=reject;document.head.append(s)
 }))
 if(token!==epoch)return
 host=!id;won=false;raid=fresh();me={last:0,hit:false}
 const p=peer=new Peer()
 timer=setTimeout(()=>{if(peer===p)stop('Tempo esgotado. Confira o código e a rede.')},25000)
 p.on('error',e=>{if(peer===p&&!(host&&code&&['webrtc','peer-unavailable'].includes(e.type)))stop('Conexão indisponível • '+e.type)})
 p.on('connection',c=>peer===p&&host?bind(c,p):c.close())
 p.on('open',key=>{
  if(peer!==p)return
  if(host){clearTimeout(timer);code=key;sync()}
  else bind(p.connect(id,{reliable:true}),p)
 })
 }catch{loader=null;if(epoch===token)stop('Falha ao iniciar a conexão. Tente novamente.')}
}
function coop(){
 panel('<h2>⚔ Guardião de Âmbar</h2><p>2 a 6 jogadores • Aguarde todos antes do primeiro golpe. O anfitrião precisa permanecer online.</p><p>Jogue com amigos. A conexão direta pode revelar seu IP. Entre na campanha para ganhar ouro.</p><button id="make291">Criar sala</button><button id="copy291">Copiar código</button><p id="code291" style="user-select:text;overflow-wrap:anywhere"></p><input placeholder="Código do anfitrião" id="room291"><button id="join291">Entrar</button><p id="status291"></p><p id="count291"></p><progress id="hp291"></progress><p id="life291"></p><button id="hit291">Atacar • 20</button><button id="end291">Sair da sala</button>')
 paint()
 $('make291').onclick=()=>connect('')
 $('join291').onclick=()=>{const id=$('room291').value.trim();if(/^[a-zA-Z0-9-]{6,64}$/.test(id))connect(id);else alert('Confira o código.')}
 $('copy291').onclick=async()=>{if(code)try{await navigator.clipboard.writeText(code);state='Código copiado';paint()}catch{prompt('Copie o código',code)}}
 $('end291').onclick=()=>stop()
 $('hit291').onclick=()=>{if(host)hit(me);else for(const c of links.keys())if(c.open)c.send('hit')}
}
const paused=isPaused;isPaused=()=>d.open||paused()
openOnline=coop
d.addEventListener('keydown',e=>e.stopPropagation())
})()
;(()=>{
 const cv=document.getElementById('game'), k=kingdoms22
 const btn=document.createElement('button')
 btn.textContent='🖱 Câmera [F8]'
 btn.style.cssText='position:fixed;right:6px;top:calc(38% + 56px);z-index:9999;background:#172539;color:#ffe4a3;border:1px solid #997649;border-radius:9px;padding:8px;pointer-events:auto'
 btn.hidden=true
 document.body.append(btn)
 let drag=null,until=0,free=false
 const locked=()=>document.pointerLockElement===cv
 const active=()=>running&&player&&k.enabled()&&!isPaused()&&!interior20.active&&!realm20.active
 const reset=()=>{drag=null;free=false;if(locked())document.exitPointerLock()}
 function fallback(){if(active()&&!locked()){free=true;showToast('Mova o mouse para girar • F8 para sair')}}
 function toggle(){
  if(locked()||free){reset();return}
  if(!active())return
  if(!cv.requestPointerLock)return fallback()
  try{cv.requestPointerLock()?.catch(fallback)}catch{fallback()}
 }
 btn.onclick=toggle
 document.addEventListener('pointerlockerror',fallback)
 document.addEventListener('pointerlockchange',()=>{free=false;drag=null;mouse.down=false})
 window.addEventListener('blur',reset)
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&free)reset()
  if(e.key==='F8'&&!e.repeat&&active()){e.preventDefault();toggle()}
 },true)
 window.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||!active()||e.target.closest?.('button,input,select,a,dialog,textarea'))return
  if(e.button===2||e.button===1){
   e.stopImmediatePropagation();e.preventDefault()
   drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  }
 },true)
 window.addEventListener('contextmenu',e=>{if(active())e.preventDefault()},true)
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{if(drag?.id===e.pointerId)drag=null},true)
 window.addEventListener('mousemove',e=>{
  if(!(locked()||free||drag)||!active())return
  let dx=e.movementX,dy=e.movementY
  if(drag&&!locked()){
   if(!(e.buttons&6)){drag=null;return}
   dx=e.clientX-drag.x;dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY
  }
  if(Number.isFinite(dx)&&Number.isFinite(dy)&&(dx||dy)){
   k.orbit24(dx*.006/2.55*20,dy*.004/1.35*20,.05)
   until=performance.now()+1400
  }
 },true)
 const aim=k.aim
 k.aim=e=>aim(locked()||free?undefined:e)
 const render=k.paint
 k.paint=function(){
  const on=active()
  btn.hidden=!on
  if(!on&&(locked()||free||drag))reset()
  const label=locked()||free?'Soltar [F8]':'🖱 Câmera [F8]'
  if(btn.textContent!==label)btn.textContent=label
  if(!on||!(locked()||free||drag||performance.now()<until))return render()
  // Suspende o reenquadramento do alvo apenas durante a renderização.
  const rx=pad23.rx
  try{pad23.rx=rx||Number.EPSILON;return render()}finally{pad23.rx=rx}
 }
})()
