(()=>{
const $=id=>document.getElementById(id), pick=n=>Math.floor(Math.random()*n), races=['Humano','Orc','Fada','Gigante','Elfo','Pessoa-fera'], gods='Auren Brasa Néria Thoran Selene Vento Kael Lumi Umbra Gaia Orin Íris'.split(' '), stat=['esp','for','int','def','agi','for'],classes=['Soberano','Guerreiro','Assassino','Mago','Arqueiro','Paladino'], ranks='E D C B A S SS SSS'.split(' ');
const style=document.createElement('style');style.textContent='#kj,#birth{color:#f6e6bd;background:#101827;border:1px solid #997649;padding:18px;border-radius:16px;text-align:center}#kj{margin:auto;width:min(94vw,500px);max-height:86vh;overflow:auto}#kj::backdrop{background:#050910da}#kj button,#birth button,#guild291,#kj input,#birth input,#birth select{background:#24344a;color:#ffe4a3;padding:9px;border:1px solid #776044;border-radius:9px;margin:4px;font:15px system-ui;max-width:95%}#guild291{position:fixed;right:5px;top:38%;z-index:9999}#kj h2,#birth h2{font:bold 22px Georgia;margin:8px}#kj p{margin:9px}';document.head.append(style)
document.body.insertAdjacentHTML('beforeend','<dialog id="kj"></dialog><button id="guild291">⚜ Guilda</button>')
let d=$('kj'),grid=$('launch1811-kaelen').parentElement;grid.style.display='none'
grid.insertAdjacentHTML('beforebegin','<form id="birth"><h2>Reinos de Âmbar · V29.2 β</h2><input required maxlength="18" placeholder="Seu nome"><select><option>Masculino</option><option>Feminino</option></select><button>Descobrir meu destino</button><p>Câmera 3D • F8 para mover livremente ou arraste com o botão direito. Roda para zoom.</p><p>Seu povo, classe e bênção serão sorteados.</p></form>')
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
let peer,link,host,code='',state='',hp=600,done=false,last=[0,0],hits=[0,0],timer
function paint(){if($('status291'))$('status291').textContent=state;if($('hp291'))$('hp291').value=hp;if($('life291'))$('life291').textContent=hp+' / 600 PV';if($('code291'))$('code291').textContent=code}
function finish(){if(done||hp!==0)return;done=true;state='Vitória em dupla!';if(player&&running){player.gold+=100;saveGame();state+=' +100 ouro'}paint()}
function stop(){clearTimeout(timer);let p=peer;peer=link=null;p?.destroy();code='';state='Sala encerrada';paint()}
function hit(i){if(!host||!link?.open||done||Date.now()-last[i]<450)return;last[i]=Date.now();hits[i]++;hp=Math.max(hits[0]&&hits[1]?0:1,hp-20);link.send(hp);finish();paint()}
function bind(c,p){if(link||peer!==p){c.close();return}link=c;c.on('open',()=>{if(c!==link)return;clearTimeout(timer);state='Dupla conectada • ataquem juntos!';paint()});c.on('data',n=>{if(c!==link||done)return;if(host){if(n==='hit')hit(1)}else if(Number.isInteger(n)&&n>=0&&n<hp){hp=n;finish();paint()}});c.on('close',()=>{if(link===c){stop();state='Conexão encerrada';paint()}});c.on('error',()=>{if(c===link)stop()})}
function connect(id){stop();host=!id;done=false;hp=600;hits=[0,0];state='Conectando…';paint()
if(!window.Peer){let s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';s.onload=()=>connect(id);s.onerror=()=>{state='Falha ao carregar PeerJS';paint()};document.head.append(s);return}
let p=peer=new Peer();p.on('error',e=>{if(peer===p){stop();state='Conexão indisponível • '+e.type;paint()}});p.on('connection',c=>host?bind(c,p):c.close());p.on('open',key=>{if(peer!==p)return;if(host){code=key;state='Envie o código ao segundo jogador.';paint()}else{bind(p.connect(id,{reliable:true}),p);timer=setTimeout(()=>{if(!link?.open)stop()},25000)}})}
function coop(){panel('<h2>⚔ Guardião de Âmbar</h2><p>Duelo cooperativo · 2 jogadores</p><p>Abra apenas com amigos. A conexão direta pode revelar seu IP ao parceiro. Para ganhar ouro, entre na campanha antes da batalha.</p><button id="make291">Criar sala</button><button id="copy291">Copiar código</button><p id="code291" style="user-select:text;overflow-wrap:anywhere"></p><input placeholder="Código do amigo" id="room291"><button id="join291">Entrar</button><p id="status291"></p><progress id="hp291" max="600"></progress><p id="life291"></p><button id="hit291">Atacar • 20</button><button id="end291">Sair da sala</button>');paint()
$('make291').onclick=()=>connect('');$('join291').onclick=()=>{let id=$('room291').value.trim();if(/^[a-zA-Z0-9-]{6,64}$/.test(id))connect(id);else alert('Confira o código.')};$('copy291').onclick=async()=>{if(code)try{await navigator.clipboard.writeText(code);state='Código copiado';paint()}catch{prompt('Copie o código',code)}};$('end291').onclick=stop;$('hit291').onclick=()=>{if(!link?.open||done)return;host?hit(0):link.send('hit')}}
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
