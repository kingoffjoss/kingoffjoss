// Articulações dos modelos GLB. A simulação fornece apenas a pose e a matriz do quadro atual.
import * as T from './three-runtime.js';
const files={"beetle":"ambar","wasp":"ambar","guard":"guardas","ranger":"guardas","smith":"guardas","rogue":"guardas","lancer":"ordens","oracle":"ordens","samurai":"ordens","reaper":"ordens","goblin":"legiao","orc":"legiao","skeleton":"legiao","zombie":"legiao","shaman":"legiao","knight":"torres","golem":"torres","titan":"torres","automaton":"torres","king":"torres","specter":"sombras","vampire":"sombras","lich":"sombras","pharaoh":"sombras","demon":"abismo","gargoyle":"abismo","chaos":"abismo","angel":"celestes","queen":"celestes","harpy":"celestes","vael1":"trono","vael2":"trono","wolf":"feras","hound":"feras","hart":"feras","ram":"feras","fox":"feras","dragon":"dracos","wyvern":"dracos","wyrm":"dracos","griffin":"lendas","chimera":"lendas","salamander":"lendas","bat":"asas","owl":"asas","raven":"asas","phoenix":"asas","moth":"brisa","ray":"brisa","koi":"brisa","spider":"patas","crab":"patas","scorpion":"patas","kraken":"aguas","hydra":"aguas","leviathan":"aguas","snake":"aguas","snail":"brejo","slime":"brejo","fungus":"brejo","ice":"brejo","flower":"brejo"};
const loaded=new Map(),pending=new Map(),failures=new Map();
const loader=new T.GLTFLoader();
const tribes=['goblin wolf','golem skeleton','spider snake','salamander wyrm','specter raven','golem wolf','angel lancer','hart spider','scorpion snake','automaton oracle','specter leviathan','skeleton reaper','snake spider','automaton smith','dragon salamander','skeleton crab','oracle titan','golem wolf','wyrm specter','specter knight'].map(s=>s.split(' '));
const bosses='king golem chimera titan chaos king angel hart pharaoh golem titan lich hydra automaton dragon kraken oracle samurai demon chaos'.split(' ');
const beasts='slime goblin wolf orc skeleton zombie golem salamander spider scorpion harpy griffin knight specter vampire demon angel chimera wyvern dragon titan phoenix leviathan chaos chaos'.split(' ');
const night='knight demon oracle gargoyle reaper vampire titan angel knight lich lancer oracle chaos'.split(' ');
const specials='- bat wasp owl beetle shaman slime ice crab fungus ray moth leviathan phoenix'.split(' ');
const trials='guard ranger smith rogue lancer oracle samurai reaper'.split(' ');
const hunts='demon reaper oracle gargoyle knight titan vampire wyrm chaos'.split(' ');
const islands=['','','beetle wasp queen','snail hound titan','ram owl oracle','fox specter fox','crab ray crab','bat specter rogue','raven leviathan griffin','automaton golem pharaoh','koi flower dragon'];
const shores=['','','hart spider hart','dragon salamander dragon','golem wolf king','specter raven chaos','skeleton crab leviathan','specter dragon wyrm'];
const pigments={slime:'59aa30',ice:'58bada',crab:'ce4625',fungus:'b74229',wasp:'e29a36',beetle:'284368',owl:'a2a0b5',shaman:'558447',bat:'b32039',ray:'226abb',moth:'c94443',leviathan:'3094cb',phoenix:'f45416',vael1:'44313d',vael2:'841d73'};
const lights={slime:'b6f564',ice:'6feeff',crab:'ff9d2e',fungus:'ffdb84',wasp:'ffca46',beetle:'ffa847',owl:'87dbff',shaman:'8eff9f',bat:'ff704d',ray:'54ffff',moth:'ffbd41',leviathan:'84edff',phoenix:'ffcf58',vael1:'ffb939',vael2:'ff328e'};
function key(e){
 if(e.lord326)return e.form326===2?'vael2':'vael1';
 if(e.ring336)return (e.hunt336?hunts:trials)[e.step336]||'guard';
 if(beasts[e.species347])return beasts[e.species347];
 if(night[e.skin322])return night[e.skin322];
 if(e.form316>0&&specials[e.form316])return specials[e.form316];
 if(e.core299)return 'golem';
 const island=e.island299;
 const group=(e.trip12?islands:shores)[island];
 if(group)return group.split(' ')[e.isBoss?2:+!!e.alt24];
 if(tribes[e.tribe24])return e.isBoss?bosses[e.tribe24]:tribes[e.tribe24][+!!e.alt24];
 return Object.hasOwn(files,e.kind)?e.kind:e.kind==='serpent'?'snake':e.kind==='void'?'specter':e.isBoss?'titan':'goblin'
}
function seek(id){
 const file=files[id];
 if(!file||pending.has(file)||failures.get(file)>Date.now())return;
 const path=new URL('../assets/models/fauna/'+file+'.glb',import.meta.url);
 pending.set(file,loader.loadAsync(path.href).then(({scene})=>{
  for(const skin of scene.children.filter(n=>n.isSkinnedMesh)){
   const group=new T.Group();group.add(skin.skeleton.bones[0],skin);
   if(!skin||!skin.skeleton.bones.length)throw Error(file);
   loaded.set(skin.name.slice(6),{group,skin});
  }
  failures.delete(file)
 }).catch(()=>{failures.set(file,Date.now()+30000);console.warn('Modelo alternativo em uso',file)}).finally(()=>pending.delete(file)))
}
const valid=(c,d)=>Array.isArray(c)&&c.length===3?c.map(v=>Math.min(255,Math.max(0,Math.round(v*255))).toString(16).padStart(2,'0')).join(''):/^[a-f0-9]{6}$/i.test(c)?c:d;
function finish(){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.58,metalness:.14});
 const u=m.userData.params={hideTone:{value:new T.Color()},sparkTone:{value:new T.Color()},strikeTone:{value:0},impactTone:{value:0}};
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,u);
  const decl='varying vec3 localPoint; varying float pigment;\n';
  shader.vertexShader=decl+"attribute vec4 _pigment;\n"+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localPoint=position; pigment=_pigment.x;');
  shader.fragmentShader=decl+'uniform vec3 hideTone,sparkTone;uniform float strikeTone,impactTone;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
     float ink=floor(.5+pigment);
     float metal=ink==6.||ink==3.?1.:0.;
     float lume=ink==4.?1.:0.;
     vec3 p=localPoint;
     float grooves=sin(151.*p.y+13.*sin(15.*p.x)+4.*cos(p.z*21.))*sin(46.*p.x+2.*sin(p.z*27.));
     float grain=sin(76.*p.z+1.4*cos(62.*p.y))*sin(95.*p.x-15.*p.y);
     if(ink==0.)diffuseColor.rgb=hideTone;
     if(ink==1.)diffuseColor.rgb=hideTone*.34+vec3(.009,.011,.015);
     if(ink==2.)diffuseColor.rgb=mix(hideTone,sparkTone,.66);
     if(ink==3.)diffuseColor.rgb=mix(diffuseColor.rgb,sparkTone,.38);
     if(ink==4.)diffuseColor.rgb=sparkTone;
     diffuseColor.rgb*=1.+.083*grooves+.065*grain;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.79,.54),impactTone*.87);`)
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=mix(.086,.63,metal);')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=.66-.35*metal+.055*grain;')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     totalEmissiveRadiance+=sparkTone*(lume*(1.37+strikeTone*1.29)+(ink==2.?.139:.0)+.066*strikeTone)+vec3(.34,.16,.058)*impactTone;`)
 };
 return m
}
function copy(id){
 const {group,skin}=loaded.get(id),root=group.clone(true),nodes={},map=new Map();
 let mesh;
 function pair(src,dst){
  map.set(src,dst);
  if(dst.isBone){const name=src.userData.part;nodes[name]=dst;dst.userData.origin=dst.position.clone()}
  if(dst.isSkinnedMesh)mesh=dst;
  src.children.forEach((child,i)=>pair(child,dst.children[i]))
 }
 pair(group,root);
 const bones=skin.skeleton.bones.map(o=>map.get(o));
 mesh.bind(new T.Skeleton(bones,skin.skeleton.boneInverses),skin.bindMatrix);
 mesh.material=finish();mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
 root.matrixAutoUpdate=false;
 return {id,root,mesh,nodes,stamp:0,live:false}
}
const {sin,cos,min,max}=Math;
function pose(a,r,t){
 const {id,mesh,nodes:b,root}=a,{m,e,phase,move,wind,hit,air}=r;
 const u=mesh.material.userData.params;
 const pa=e.form316||e.lord326;
 let col=pa&&pigments[id]||valid(r.tint,valid(String(e.color||'').replace('#',''),pigments[id]||'74627a'));
 let light=pa&&lights[id]||valid(r.trim,lights[id]||'ffab43');
 if(id==='vael1'||id==='vael2'){col=pigments[id];light=lights[id]}
 u.hideTone.value.set('#'+col);u.sparkTone.value.set('#'+light);
 u.impactTone.value=min(1,max(0,(e.hitFlash||0)*11));u.strikeTone.value=wind+hit*.52;
 const floats=['bat','wasp','owl','phoenix','ray','koi','raven','moth'].includes(id);
 const flight=!!(e.air316||r.flight||floats),sway=t*2.31+(e.x||0)*.031;
 const f=Number.isFinite(phase)?phase:0,run=move||0,sw=sin(f)*run,breath=sin(sway);
 const cast=e.cast326?min(1,max(0,1-e.cast326.left/(e.cast326.span||1))):0;
 const guard=e.guard326>0||r.guard?1:0;
 const squash=id==='slime'||id==='ice'||id==='fungus';
 const bob=flight?.104*sin(sway*1.5):squash?max(0,sin(f))*.313*run:.042*Math.abs(sw);
 const form=e.lord326&&e.morph326>0?min(1,e.morph326/2.1):0;
 root.matrix.fromArray(m);root.matrixWorldNeedsUpdate=true;
 b.root.position.set(0,(air||(floats?1.15:0))+bob,0);
 b.root.rotation.set(0,e.spin326>0?(1-e.spin326/.4)*Math.PI*2:0,e.bank316||0);
 b.root.scale.setScalar((r.scale||1)*(1-.135*form));
 const dive=hit*.31-wind*.157;
 b.body.position.copy(b.body.userData.origin);
 b.body.position.y+=.022*breath-.106*wind+.106*cast+.065*hit;
 b.body.position.z-=dive;
 b.body.rotation.set(.18*wind-.31*hit-.081*run+.095*guard-.092*cast,.152*sw-.39*wind+.492*hit,.037*breath+.071*sw);
 const squashY=squash?.082*breath-.265*wind+.159*hit:.014*breath;
 b.body.scale.set(1-squashY*.56,1+squashY,1-squashY*.47);
 for(const [k,o] of Object.entries(b)){
  if(k==='root'||k==='body')continue;
  const s=k.includes('-')?-1:1;
  const rotate=(x=0,y=0,z=0)=>o.rotation.set(x,y,z);
  if(k.startsWith('head'))rotate(.09*breath-.156*wind+.175*hit,-.098*sw+.145*sin(sway*.59+s),.021*cos(sway));
  else if(k.startsWith('jaw'))rotate(-.069-.047*breath-.488*wind-.193*hit);
  else if(k.startsWith('wing')){
   const flutter=sin(t*(id==='wasp'?32:id==='bat'?14:flight?8.6:3.4)+(e.x||0)*.064);
   rotate(.174*flutter+.091*wind,-s*(.19+.131*flutter-.167*hit),s*((flight?.475:.137)*flutter+.238*wind-.322*hit+.155*cast))
  }else if(k.startsWith('arm')){
   rotate(-.6*s*sw+.956*wind+.482*hit+.503*cast+(s<0?.68*guard:0),s*(-.55*wind+.82*hit),s*(.118+.58*wind+.143*hit+.32*cast))
  }else if(k.startsWith('elbow'))rotate(.034+.56*wind-.365*hit+.38*guard);
  else if(k.startsWith('grip'))rotate(-.128-.212*wind-1.17*hit,s*(.22*wind-.638*hit),-s*(.267-.134*wind+.182*hit));
  else if(k.startsWith('leg'))rotate(s*.631*sw+.27*wind-.27*s*hit);
  else if(k.startsWith('knee'))rotate(-max(0,.735*s*cos(f)*run)-.386*wind);
  else if(k.startsWith('back')||k.startsWith('fore'))rotate(s*(k[0]==='b'?-.469:.553)*sw+(k[0]==='f'?.519*wind:0));
  else if(k.startsWith('foot'))rotate(-.72*max(0,s*cos(f)*(k.includes('fore')?1:-1))*run);
  else if(k.startsWith('climb')||k.startsWith('tip')){
   let j=+k.at(-1),walk=f+Math.PI*j+s*1.57;
   rotate(0,.203*cos(walk)*run,s*(.177*max(0,sin(walk))*run+.044*breath+(j===0?.625*wind-.27*hit:0)))
  }else if(k.startsWith('tail'))rotate(.048*sin(sway-+k.at(-1)*.65)+.122*wind-.142*hit,.122*sin(t*3-+k.at(-1)*.684),0);
  else if(k.startsWith('curl'))rotate(.28*sin(t*3+Number(k.at(-1))),0,.211*cos(sway+Number(k.at(-1))));
  else if(k.startsWith('neck'))rotate(.163*wind-.364*hit,.138*cos(sway+Number(k.at(-1))),.099*sin(sway+Number(k.at(-1))));
 }
}

export function collection(scene) {
 const pool=[],active=[],ids=[],drawn=[];
 let step=0,awaiting=0;
 function remove(a){
  a.root.removeFromParent();a.mesh.skeleton.dispose();a.mesh.material.dispose()
 }
 return {
  request(r){
   const id=key(r.e);
   if(!loaded.has(id)){seek(id);awaiting++;return false}
   active.push([id,r]);return true
  },
  tick(t){
   step++;ids.length=0;drawn.length=0;
   for(const a of pool)a.root.visible=false;
   for(const [id,r] of active){
    let body=pool.find(a=>a.id===id&&!a.root.visible);
    if(!body){body=copy(id);pool.push(body);scene.add(body.root)}
    body.root.visible=true;body.stamp=step;
    pose(body,r,t);ids.push(id);drawn.push(body);
   }
   active.length=0;
   for(let i=pool.length-1;i>=0;i--)if(step-pool[i].stamp>90)remove(pool.splice(i,1)[0]);
  },
  reset(){active.length=0;awaiting=0},
  dispose(){for(const a of pool)remove(a);pool.length=active.length=0},
  stats(){return {ids:ids.slice(),awaiting,available:loaded.size,errors:[...failures.keys()],loading:pending.size,rigs:drawn.map(a=>[a.mesh.skeleton.bones.length,a.nodes.body.rotation.x,a.nodes.head?.rotation.y||0,
   a.mesh.skeleton.boneMatrices.every(Number.isFinite)])}}
 }
}
// A galeria tem câmera própria. As malhas e a rotina de pose são as mesmas da partida.
let studio,close;
export function display(out,r,t){
 const id=key(r.e);
 if(!loaded.has(id)){seek(id);return false}
 if(!studio){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.05,35),actors=collection(scene);
  const sun=new T.DirectionalLight(0xffdfbd,2.68),back=new T.DirectionalLight(0x87c6ff,3.9);
  sun.position.set(2,5,3);back.position.set(-2,3,-4);
  scene.add(new T.HemisphereLight(0xe2ecff,0xcab299,1.68),sun,back);
  renderer.toneMapping=T.ACESFilmicToneMapping;studio={scene,camera,renderer,actors}
 }
 const {scene,camera,renderer,actors}=studio;
 clearTimeout(close);close=setTimeout(()=>{actors.dispose();renderer.dispose();renderer.forceContextLoss();studio=null},4500);
 const aspect=out.width/out.height;
 if(renderer.domElement.width!==out.width||renderer.domElement.height!==out.height)renderer.setSize(out.width,out.height,false);
 camera.aspect=aspect;camera.position.set(0,1.73,Math.max(4.25,4.03/aspect));camera.lookAt(0,1.11,0);camera.updateProjectionMatrix();
 actors.reset();actors.request(r);actors.tick(t);renderer.render(scene,camera);
 out.dataset.modelo106=id;return renderer.domElement
}

