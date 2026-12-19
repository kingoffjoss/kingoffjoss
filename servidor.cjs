function destino291(){
const races=['Humano','Orc','Fada','Gigante','Elfo','Pessoa-fera'],jobs=['kingoffjoss','kaelen','assassin','mage','ranger','paladin'],titles=['Soberano','Guerreiro','Assassino','Mago','Atirador','Paladino']
const gods='Auron Selene Kael Thora Lume Nym Varek Lyra Fenrir Eron Mira Orion'.split(' '),ranks='E D C B A S SS SSS'.split(' '),need=[0,100,250,500,900,1500,2400,3600]
const color=i=>'hsl('+i*30+' 80% 70%)',roll=n=>Math.floor(Math.random()*n)
function fate(p=player){return p.destiny??={race:roll(6),god:roll(12),sex:'Legado',rank:Math.max(0,ranks.indexOf(p.baseRank)),points:0,count:0,faith:Array(12).fill(0),seen:[],cd:0}}
function hit(k){
 let d=fate(),m=d.task,q=d.ritual
 if(m&&m.kind===k&&m.left>0)m.left--
 if(q&&q[k]>0)q[k]--
 if(d.trial&&d.trial.kind===k&&d.trial.left>0)d.trial.left--
}
function temple(i){
 let d=fate(),a=d.faith[i],t=d.trial
 if(t&&t.id===i&&!t.left){d.faith[i]++;d.trial=null;player.gold+=50;showToast(gods[i]+' · Afinidade '+(a+1))}
 else if(a===5)showToast(gods[i]+' · Culto concluído')
 else if(t)showToast(gods[t.id]+' · '+t.kind+' × '+t.left)
 else{d.trial={id:i,kind:['Caça','Gruta','Chefe','Caça','Chefe'][(i+a)%5],left:1+a};showToast(gods[i]+' · '+d.trial.kind+' × '+d.trial.left)}
 saveGame()
}
function guild(k,i){
 if(k==='Cancelar'){fate().task=null;saveGame();renderInventory();return}
 if(k==='Dom'&&fate().faith[i]===5){fate().chosen=i;saveGame();showToast(powers[i]);return}
 if(!inVillage)return
 let d=fate(),m=d.task,t=d.rank
 if(k==='Trocar'&&jobs[i]&&player.id!==jobs[i]&&d.ritual&&!Object.values(d.ritual).some(Boolean)){
 change291(i);d.ritual=null;player.sovereignMode=false;player.rank=player.baseRank;updateActionBar()
 }else if(k==='Ritual'&&!d.ritual)d.ritual={'Caça':15,'Chefe':1,'Relíquia':1}
 else if(k==='Entregar'&&m&&!m.left){
 if(m.exam){d.rank++;d.count=0;player.baseRank=player.rank=ranks[d.rank]}
 else{d.points+=(t+1)*m.value;d.count++}
 d.task=null;showToast(m.exam?"Promoção · "+ranks[d.rank]:"Missão entregue · "+d.points+" pontos")
 }else if(!m){
 if(k==='Prova'&&t<7&&d.count>=3&&d.points>=need[t+1])d.task={kind:'Chefe',left:t+1,exam:true}
 else if(['Caça','Gruta','Chefe','Relíquia','Escolta','Defesa','Procurado'].includes(k))d.task={kind:k,left:k==='Caça'?8:1,value:k==='Caça'?25:k==='Chefe'?50:35}
 }
 saveGame();renderInventory();updateHud()
}
function sheet(){
 let d=fate(),m=d.task,t=d.trial,q=d.ritual
 const btn=(k,i=0)=>'<button class="v12-button" onclick="G291(\''+k+'\','+i+')">'+(k==='Trocar'?titles[i]:k==='Dom'?powers[i]:k)+'</button>'
 let s='<div class="v13-banner"><h2>'+races[d.race]+' · '+d.sex+' · '+titles[jobs.indexOf(player.id)]+'</h2><p>Bênção de '+gods[d.god]+' · Rank '+ranks[d.rank]+' · '+d.points+' pontos · '+d.count+' missões</p>'
 s+='<p>'+bless[d.god]+' · '+traits[d.race]+'</p><p>Escolta e Defesa começam na estrada ao sul da aldeia. Procurado exige o guardião secreto de uma gruta.</p>'
 s+='<p>Escolha uma habilidade no grau 5 e use Alt+B em combate. Recarga de 45 s.</p>'+gods.map((g,i)=>d.faith[i]===5?btn('Dom',i):'').join('');if(t)s+='<p>Templo de '+gods[t.id]+' · '+(t.left?t.kind+' × '+t.left:'Volte ao templo')+'</p>'
 if(m)s+='<p>Guilda · '+m.kind+' × '+m.left+'</p>'
 if(q)s+='<p>Renascimento · '+Object.entries(q).map(([a,b])=>a+' × '+b).join(' · ')+'</p>'
 if(inVillage){
 s+=m?(!m.left?btn('Entregar'):btn('Cancelar')):['Caça','Chefe','Gruta','Relíquia','Escolta','Defesa','Procurado'].map(k=>btn(k)).join('')
 if(!m&&d.rank<7)s+=d.count>=3&&d.points>=need[d.rank+1]?btn('Prova'):'<p>Prova exige 3 entregas e '+need[d.rank+1]+' pontos</p>'
 if(!q)s+=btn('Ritual')+' · Troca de classe após 15 abates, um chefe e uma relíquia.'
 else if(!Object.values(q).some(Boolean))s+=jobs.map((j,i)=>j===player.id?'':btn('Trocar',i)).join('')
 }else s+='<p>Volte à praça para falar com a guilda.</p>'
 return s+'<p>F3 · Templos no nordeste das 12 primeiras regiões. Recolha uma relíquia ao visitar um templo durante a missão.</p>'+gods.map((g,i)=>'<div style="color:'+color(i)+'">'+g+' · '+towns27[i]+' · '+d.faith[i]+'/5</div>').join('')+'</div>'
}

const bless=['Força +8%','Custo de magia −10%','Crítico +4 pontos','Vida +10%','Poções +12%','Velocidade +8%','Defesa +10%','Experiência +8%','Dano do pet +15%','Montaria +10% de velocidade','Ouro de combate +10%','Dano a chefes +10%']
const traits=['Experiência +8%','Força +12%','Custo de magia −15%','Vida +15%, força +5%','Agilidade +12%, crítico +3 pontos','Velocidade e dano do pet +10%']
const lore=['Auron manteve a última ponte contra a legião.','Selene selou a lua em um poço de prata.','Kael roubou a sombra de um rei.','Thora ergueu as serras com o próprio escudo.','Lume salvou o último jardim da peste.','Nym abriu caminhos entre as tempestades.','Varek jurou guardar a muralha caída.','Lyra escondeu as crônicas na floresta.','Fenrir ensinou as feras a proteger os viajantes.','Eron domou a primeira montaria alada.','Mira dividiu sua fortuna entre os exilados.','Orion prendeu o Vazio sob o altar.']
const powers=['Fúria','Maré arcana','Olho da noite','Bastião','Renovação','Vendaval','Égide','Memória','Matilha','Galope','Tesouro','Julgamento']
const tones=['ff7345','998aff','d28afa','f6b343','fdf6bc','79efe2','85b4e2','78cffe','b2e662','e9a77d','fadd52','ff6788']
function change291(i){
 const p=player,j=jobs.indexOf(p.id),a=base291[jobs[j]],b=base291[jobs[i]]
 for(let k of Object.keys(b.stats))p.stats[k]=Math.max(1,p.stats[k]+b.stats[k]-a.stats[k])
 for(let [k,h] of [['hp','maxHp'],['mp','maxMp']]){
 let f=p[k]/p[h];p[h]+=b[k]-a[k];p[k]=Math.max(k==='hp'?1:0,Math.round(f*p[h]))
 }
 p.speed+=([2,4].includes(i)?20:0)-([2,4].includes(j)?20:0)
 p.id=jobs[i];p.sovereignTimer=0
 for(let index of b.sp){let sp=SPELL_CATALOG[index];if(sp&&!p.spells.some(x=>x.id===sp.id))p.spells.push(sp)}
 if(!p.weapons.some(w=>w.id===b.eqW.id))p.weapons.push(normalizeWeapon(b.eqW))
 clearEncounter17()
}
function empowered(i){return fate().active===i&&fate().time>0}
function use(i){
 let d=fate()
 if(!running||isPaused()||inVillage||d.faith[i]!==5||d.cd>0)return
 d.cd=45;d.active=i;d.time=12
 if(i===1)player.mp=player.maxMp
 if(i===3)player.invuln=Math.max(player.invuln,6)
 if(i===4)player.hp=Math.min(player.maxHp,player.hp+Math.round(player.maxHp*.6))
 showToast(powers[i]+' · '+gods[i]);spawnParticles(player.x,player.y,'#'+tones[i],24,120)
}
function tick(dt){
 let d=fate()
 d.time=Math.max(0,(d.time||0)-dt);d.cd=Math.max(0,(d.cd||0)-dt)
 let a=atlas27
 if(!a||!a.watch291)return
 let v=a.watch291
 if(v.kind==='Escolta'){
 let dx=player.x-v.x,dy=player.y-v.y,r=Math.hypot(dx,dy)
 if(r>46&&r<220){v.x+=dx/r*105*dt;v.y+=dy/r*105*dt}
 if(Math.hypot(v.x-432,v.y-494)>125)return
 }else{
 if(Math.hypot(player.x-600,player.y-940)>220)v.left=15
 else v.left-=dt
 if(v.left>0||enemies.some(e=>e.hp>0))return
 }
 hit(v.kind);a.watch291=null;terrain27();showToast('Objetivo concluído · volte à praça');saveGame()
}
function watch(){
 let a=atlas27,k=fate().task?.kind
 if(!a||a.watch291||!['Escolta','Defesa'].includes(k))return
 a.watch291={kind:k,x:600,y:940,left:15}
 if(k==='Defesa'){invoke27(false);a.wave='watch';saveGame()}
 showToast(k==='Defesa'?'Defenda o posto por 15 segundos e derrote os invasores':'Guie o viajante devagar até o chefe da aldeia')
}
function apply291(){
 let d=fate(),p=player
 if(d.applied)return
 d.applied=true
 let extra=Math.round(p.maxHp*((d.race===3?.15:0)+(d.god===3?.1:0)))
 p.hp+=extra;p.maxHp+=extra
 p.stats.for=Math.round(p.stats.for*(1+(d.race===1?.12:d.race===3?.05:0)+(d.god===0?.08:0)))
 if(d.race===4)p.stats.agi=Math.ceil(p.stats.agi*1.12)
 if(d.god===6)p.stats.def=Math.ceil(p.stats.def*1.1)
}
function begin(){
 let d=fate(),p=player
 p.appearance={armor:'#'+tones[roll(12)],cape:'#'+tones[roll(12)],eyes:'#'+tones[d.god]}
 d.hair=roll(5)
 d.sex=document.getElementById('sex291').value
 d.rank=0;p.rank=p.baseRank='E';apply291()
 showToast(races[d.race]+' · '+titles[jobs.indexOf(p.id)]+' · '+gods[d.god]+' · Abra Legado')
}
function install(){
 let el=id=>document.getElementById(id)
 for(let id of ['start-rank-select','cc-cape','cc-mount','launch1811-kingoffjoss','char-preview']){
 let n=el(id);if(n)(id==='cc-cape'?n.parentElement.parentElement:n.parentElement).style.setProperty('display','none','important')
 }
 let name=el('cc-name');name.placeholder='Digite seu nome'
 name.insertAdjacentHTML('afterend','<p>Sexo</p><select id="sex291" style="color:white;background:#172639;padding:10px"><option>Feminino</option><option>Masculino</option></select> <button id="born291" class="v12-button">Nascer</button>')
 el('born291').onclick=()=>{if(!name.value.trim()){name.focus();return}startClass1811(jobs[0])}
 document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='b'&&e.altKey&&running&&!isPaused()){e.preventDefault();use(fate().chosen??fate().god)}})
}
return {apply291,begin,install,sheet,hit,temple,watch,tick,guild,fate,empowered,tones,roll,jobs,gods,use}
}
function patch291(s){
 const rep=(a,b)=>{if(!s.includes(a))throw Error('Trecho ausente: '+a);s=s.replace(a,()=>b)}
 rep('initLaunch1811();requestAnimationFrame(loop);',destino291.toString()+'\nconst D291=destino291(),F291=D291.fate,B291=D291.empowered,G291=D291.guild;let base291;D291.install();initLaunch1811();requestAnimationFrame(loop);')
 rep('Escolha sua classe para começar a campanha nos 20 reinos.','Escolha nome e sexo. O destino revela sua raça, classe e bênção.')
 rep("const pr = presets[id]", "base291=presets;const pr = presets[id]")
 rep("function runNew1811(id){try{","function runNew1811(id){try{if(!document.getElementById('cc-name').value.trim())return;id=D291.jobs[D291.roll(6)];")
 rep("startGame(id,true);if(!running","startGame(id,true);D291.begin();updateHud();if(!running")
 rep("function promoteRank(){","function promoteRank(){if(player.destiny)return;")
 rep("function update(dt) {","function update(dt) {D291.tick(dt);")
 rep("function panel28(){","function panel28(){return D291.sheet()+oldLegado291()}function oldLegado291(){")
 rep("recordCompanionKill(e);","D291.hit('Caça');if(e.isBoss)D291.hit('Chefe');if(e.secret27)D291.hit('Procurado');recordCompanionKill(e);")
 rep("let s=step271();if(s)a.spots","if(i<12)a.spots.push(spot27(1210,110,'Templo de '+D291.gods[i],'temple','#'+D291.tones[i]));if(['Escolta','Defesa'].includes(F291().task?.kind)&&F291().task.left)a.spots.push(spot27(600,940,F291().task.kind,'watch'));let s=step271();if(s)a.spots")
 rep("case 'chief':","case 'temple':D291.temple(i);break;case 'watch':D291.watch();break;case 'chief':")
 rep("case 'in':enter27","case 'in':D291.hit('Gruta');enter27")
 rep("r.relic=true;terrain27()", "D291.hit('Relíquia');r.relic=true;terrain27()")
 rep("else r.eventDone=true;","else if(a.wave==='event')r.eventDone=true;")
 rep("ring3(x,z,.71,c);",`ring3(x,z,.71,c);
 if(p.action==='temple'){
 cyl(x,.12,z,2.1,2,.24,stone,12);rune(x,z,1.84,c);
 for(let j of [-1,1])for(let k of [-1,1]){cyl(x+j*1.27,1.5,z+k, .22,.15,3,stone,8);oval(x+j*1.27,2.91,z+k,.19,.35,.19,c,2,6,2)}
 box(x,3.14,z,3.6,.27,3.1,stone);cyl(x,3.86,z,2.34,.08,1.2,c,6,1)
 }`)
 rep("let g=newActor(X(432),Z(494)",`if(a.watch291?.kind==='Escolta'){let v=a.watch291,h=newActor(X(v.x),Z(v.y),PI,'npc');h.job=4;h.move=1;citizen(h,tm)}
 let g=newActor(X(a.spots[0].x),Z(a.spots[0].y)`)
 rep("worldMarks();",`worldMarks();let fateActor=F291();if(!mount)primary.size=[1,1.09,.79,1.2,.97,1.04][fateActor.race];if(fateActor.faith.includes(5)){let hue291=D291.tones[fateActor.chosen??fateActor.faith.indexOf(5)];ring3(x,z,1+.08*sin(tm*3),hue291);rune(x,z,1.3,hue291)}`)
 rep('const critChance = 0.08','const critChance = 0.08+(F291().race===4?.03:0)+(F291().god===2?.04:0)+(B291(2)?.4:0)')
 rep('rawDmg * power28()', 'rawDmg * power28()*(B291(0)?1.45:1)*(e.isBoss?1+(F291().god===11?.1:0)+(B291(11)?.65:0):1)')
 rep('Math.round(e.gold *','Math.round(e.gold*(1+(F291().god===10?.1:0)+(B291(10)?.6:0))*')
 rep('amount * (1 + gBonus','amount * (1 + (F291().race===0?.08:0)+(F291().god===7?.08:0)+(B291(7)?.5:0)+ gBonus')
 rep('player.maxHp * 0.45','player.maxHp * 0.45*(F291().god===4?1.12:1)')
 rep('const spd=(player.speed+', 'const spd=(1+(F291().god===5?.08:0)+(F291().race===5?.10:0)+(B291(5)?.35:0))*(player.speed+')
 rep("function mountBondMultiplier(){return player.mountType", "function mountBondMultiplier(){return (player.mountType&&player.mountType!=='none'?1+(F291().god===9?.10:0)+(B291(9)?.45:0):1)*oldMount291()}function oldMount291(){return player.mountType")
 rep("function petPower28(){return 1+", "function petPower28(){return 1+(F291().god===8?.15:0)+(F291().race===5?.10:0)+(B291(8)?.7:0)+")
 rep("player.hp=Math.max(0,player.hp-dmg);chargeSovereign","player.hp=Math.max(0,player.hp-Math.round(dmg*(B291(6)?.35:1)));chargeSovereign")
 rep("if (player.mp < sp.mana)","const mana291=Math.ceil(sp.mana*(1-(F291().god===1?.1:0)-(F291().race===2?.15:0))*(B291(1)?0:1));if (player.mp < mana291)")
 rep("player.mp -= sp.mana;", "player.mp -= mana291;")
 rep("if(player.mp<s.mana)","const sig291=Math.ceil(s.mana*(1-(F291().god===1?.1:0)-(F291().race===2?.15:0))*(B291(1)?0:1));if(player.mp<sig291)")
 rep("player.mp-=s.mana;", "player.mp-=sig291;")
 rep("startGame(p.id,true);Object.assign(player,p);","startGame(p.id,true);Object.assign(player,p);if(!p.destiny){delete player.destiny;D291.apply291()}")
 rep("const initRank = pr.rank;", "const initRank = 'E';")
 rep("bootStatus1811('Motor pronto — escolha um personagem ou continue o progresso.');","bootStatus1811('Escolha seu nome e sexo ou continue a jornada.');")
 rep("if(i<12)a.spots","if(i<12)a.spots")
 rep("let x=X(p.x),z=Z(p.y),c=p.tint.slice(1);","let x=X(p.x),z=Z(p.y),c=p.tint.slice(1);")
 rep("if(!mount)primary.size=", "primary.plate=player.appearance?.armor?.replace('#','')||primary.plate;primary.cape=player.appearance?.cape?.replace('#','')||primary.cape;if(!mount)primary.size=")
 rep("function update(dt) {D291.tick(dt);","function update(dt) {if(player)D291.tick(dt);")
 rep("function runNew1811(id){try{if(!document","function runNew1811(id){try{if(!document")
 rep("headOrnament(a,A,enemy,npc);",`headOrnament(a,A,enemy,npc);
 if(a.owner&&a.owner===player&&a.owner.destiny&&!enemy&&!npc){
 let d=a.owner.destiny,hair=['49291a','1b1625','c59558','9a412d','e7dec1'][d.hair||0]
 for(let sign of [-1,1]){
 let long=d.sex==='Feminino'?.31:.17;oval(sign*.14,-.045,.125,.063,long,.082,hair,1,6,3)
 if(d.race===1)cyl(sign*.11,-.021,-.206,.047,.006,.189,'ffefc7',6,1)
 if(d.race===2)oval(sign*.33,-.36,.25,.19,.4,.04,D291.tones[d.god],2,7,5)
 if(d.race===4)beam([sign*.16,.01,.012],[sign*.38,.23,.12],.048,'dcac85',1)
 if(d.race===5)cyl(sign*.16,.235,.011,.109,.009,.26,hair,4,1)
 if(d.race===3)box(sign*.237,.1,.065,.13,.25,.13,'967f63')
 }
 }`)
 rep("primary.plate=player.appearance", "primary.eyes=player.appearance?.eyes?.replace('#','')||primary.eyes;primary.plate=player.appearance")
 rep("if(a.wave==='boss')r.boss=true;","if(a.wave==='boss')r.boss=true;")
 return s.replaceAll('V29 •','V29.1 •')
}

function realm(){
 const online=new Map()
 let hp=100,round=1,reset=0
 return (id,b,t)=>{
 if(!/^[a-f0-9-]{36}$/.test(id)||!Number.isFinite(b.x)||!Number.isFinite(b.y)||!/^v$|^b[0-9]{1,3}$/.test(b.zone))throw Error('dados')
 for(let [k,v] of online)if(t-v.time>6000)online.delete(k)
 let old=online.get(id)
 if(!old&&online.size>=50)throw Error('lotado')
 if(reset&&t>=reset){hp=100;round++;reset=0}
 let me={name:String(b.name).replace(/[^a-zA-ZÀ-ÿ0-9 _-]/g,'').slice(0,18),x:b.x,y:b.y,zone:b.zone,time:t,last:old?.last||0,hits:old?.hits||0}
 if(b.attack&&hp&&t-me.last>=900){me.last=t;me.hits=round;hp=Math.max(0,hp-4);if(!hp)reset=t+15000}
 online.set(id,me)
 return {hp,round,reward:hp===0&&me.hits===round,count:online.size,others:[...online].filter(([k,p])=>k!==id&&p.zone===me.zone).map(([,p])=>p)}
 }
}
function client291(){
 let id=crypto.randomUUID(),pending=false,attack=false,peers=[],zone=''
 const btn=document.createElement('button')
 btn.style.cssText='position:fixed;right:10px;top:36%;z-index:45;background:#142332;color:#ffd883;border:1px solid #ad8745;border-radius:8px;padding:9px;font:12px sans-serif'
 btn.textContent='Conectando…';btn.hidden=true;document.body.append(btn)
 btn.onclick=()=>{attack=true;btn.blur()}
 const area=()=>inVillage?'v':'b'+biomeIdx
 setInterval(async()=>{
 btn.hidden=!running||!player
 if(btn.hidden||pending)return
 pending=true
 try{
 const p=player,z=area(),body=JSON.stringify({id,x:p.x,y:p.y,name:p.name,zone:z,attack})
 attack=false
 const r=await fetch('/sync',{method:'POST',headers:{'Content-Type':'application/json'},body,signal:AbortSignal.timeout(4000)})
 if(!r.ok)throw Error()
 const data=await r.json()
 if(p!==player||z!==area())return
 zone=z;peers=data.others
 btn.textContent=data.count+' online · '+(data.hp?'Atacar Titã · '+data.hp+'%':'Vitória · aguarde')
 if(data.reward&&p.lastTitan291!==data.key){p.lastTitan291=data.key;p.gold+=50;D291.hit('Chefe');saveGame();updateHud();showToast('Titã derrotado · +50 ouro')}
 }catch{peers=[];btn.textContent='Reconectando…'}finally{pending=false}
 },350)
 return ()=>{
 if(zone!==area())return
 ctx.save();ctx.textAlign='center';ctx.font='bold 14px sans-serif'
 for(let p of peers){
 ctx.fillStyle='#75eddb';ctx.beginPath();ctx.arc(p.x,p.y-17,7,0,Math.PI*2);ctx.fill()
 ctx.beginPath();ctx.moveTo(p.x,p.y-13);ctx.lineTo(p.x-12,p.y+12);ctx.lineTo(p.x+12,p.y+12);ctx.fill()
 ctx.strokeStyle='#081521';ctx.lineWidth=4;ctx.strokeText(p.name,p.x,p.y-31);ctx.fillText(p.name,p.x,p.y-31)
 }
 ctx.restore()
 }
}
function build(original){
 if(!original.includes('KINGOFFJOSS V29 •'))throw Error('Use o HTML original da V29')
 const html=patch291(original.replace(/\r\n/g,'\n')).replace('function renderOnline(){',`function renderOnline(){document.getElementById('online-body').innerHTML='<div class="v13-card"><h3>Reino compartilhado</h3><p>Crie seu personagem ou continue a campanha. A conexão é automática. Compartilhe este endereço com seus amigos para jogar na mesma área. Os marcadores verdes indicam outros jogadores. Use Atacar Titã para participar da batalha coletiva. O progresso fica neste navegador.</p><button class="v12-button" onclick="closeOnline()">Voltar</button></div>';return;`).replace('drawFallen24();','drawFallen24();drawOnline291();').replace('</script>',()=> '\nconst drawOnline291=('+client291.toString()+')();\n</script>')
 if(!html.includes('drawOnline291();'))throw Error('Falha na integração')
 new Function(html.split('<script>')[1].split('</script>')[0])
 return html
}
const fs=require('node:fs'),http=require('node:http')
const html=build(fs.readFileSync(process.argv[2]||'KINGOFFJOSS_V29_Reinos_de_Ambar.html','utf8'))
const sync=realm(),epoch=Date.now()
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.url==='/'&&req.method==='GET'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)}
 if(req.url==='/health')return res.end('ok')
 if(req.url!=='/sync'||req.method!=='POST'||req.headers['content-type']!=='application/json'){res.writeHead(404);return res.end()}
 try{
 let body=''
 req.setEncoding('utf8')
 for await(const part of req){body+=part;if(body.length>1024)throw Error()}
 const b=JSON.parse(body),state=sync(b.id,b,Date.now())
 res.setHeader('Content-Type','application/json')
 res.end(JSON.stringify({...state,key:epoch+'-'+state.round}))
 }catch{res.writeHead(400);res.end()}
}).listen(Number(process.env.PORT||3000),'0.0.0.0')
