import {dynamics110,surface110,coat112,design116} from './motion118.js';
import {shade109,kinetics109} from './depth109.js';
import {weave} from './textures107.js';
import {motion108,relief108} from './motion108.js';
// Articulações dos modelos GLB. A simulação fornece apenas a pose e a matriz do quadro atual.
import * as T from './three-runtime.js';
const files={"beetle":"ambar","wasp":"ambar","guard":"guardas","ranger":"guardas","smith":"guardas","rogue":"guardas","lancer":"ordens","oracle":"ordens","samurai":"ordens","reaper":"ordens","goblin":"legiao","orc":"legiao","skeleton":"legiao","zombie":"legiao","shaman":"legiao","knight":"torres","golem":"torres","titan":"torres","automaton":"torres","king":"torres","specter":"sombras","vampire":"sombras","lich":"sombras","pharaoh":"sombras","demon":"abismo","gargoyle":"abismo","chaos":"abismo","angel":"celestes","queen":"celestes","harpy":"celestes","vael1":"trono","vael2":"trono","wolf":"feras","hound":"feras","hart":"feras","ram":"feras","fox":"feras","dragon":"dracos","wyvern":"dracos","wyrm":"dracos","griffin":"lendas","chimera":"lendas","salamander":"lendas","bat":"asas","owl":"asas","raven":"asas","phoenix":"asas","moth":"brisa","ray":"brisa","koi":"brisa","spider":"patas","crab":"patas","scorpion":"patas","kraken":"aguas","hydra":"aguas","leviathan":"aguas","snake":"aguas","snail":"brejo","slime":"brejo","fungus":"brejo","ice":"brejo","flower":"brejo"};
Object.assign(files,{"h0m":"party/racas0","h0f":"party/racas0","h1m":"party/racas0","h1f":"party/racas0","h2m":"party/racas0","h2f":"party/racas0","h3m":"party/racas3","h3f":"party/racas3","h4m":"party/racas3","h4f":"party/racas3","h5m":"party/racas3","h5f":"party/racas3","h6m":"party/racas6","h6f":"party/racas6","h7m":"party/racas6","h7f":"party/racas6","h8m":"party/racas6","h8f":"party/racas6","m_horse":"party/corceis","m_unicorn":"party/corceis","m_pegasus":"party/corceis","m_wolf":"party/predadores","m_tiger":"party/predadores","m_bear":"party/predadores","m_panther":"party/predadores","m_griffin":"party/voadores","m_phoenix":"party/voadores","m_dragon":"party/voadores","m_void":"party/voadores","p_wolf":"party/lacaios","p_cat":"party/lacaios","p_dragon":"party/lacaios","p_unicorn":"party/lacaios","p_owl":"party/aluas","p_phoenix":"party/aluas","p_serpent":"party/aluas","p_golem":"party/parceiros","p_skeleton":"party/parceiros","p_vespera":"party/corte","p_fairy":"party/corte"});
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
 const path=new URL('../assets/models/atelier118/'+file.replace(/^party\//,'')+'.glb',import.meta.url);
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
function finish(id){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.58,metalness:.14});
 const u=m.userData.params={crest116:{value:new T.Color('#'+design116[id][1])},hideTone:{value:new T.Color()},sparkTone:{value:new T.Color()},strikeTone:{value:0},impactTone:{value:0}};
 m.customProgramCacheKey=()=>'ambar118-'+coat112(id);
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,u);
  const decl='varying vec3 localPoint; varying float pigment;\n';
  shader.vertexShader=decl+"attribute vec4 _pigment;\n"+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localPoint=position; pigment=_pigment.x;');
  shader.fragmentShader=decl+'uniform vec3 hideTone,sparkTone,crest116;uniform float strikeTone,impactTone;\n'+shader.fragmentShader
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
          float filter116=1.-smoothstep(.012,.047,length(fwidth(p)));
     float polish116=filter116*(.5+.5*sin(43.*p.y+6.*p.z+9.*abs(p.x)));
     float band116=smoothstep(.32,.86,sin(11.6*p.z+4.*p.y+sin(p.y*12.+p.z*7.)));
     float dorsal116=smoothstep(.035,.42,abs(p.x))*(1.-smoothstep(.31,.9,abs(p.z)));
     float contrast116=(ink<1.9?1.:0.)*dorsal116*(.057+.082*band116);
     diffuseColor.rgb=mix(diffuseColor.rgb,crest116,contrast116);
     diffuseColor.rgb*=1.+.061*grooves*filter116+.058*grain*filter116+.13*metal*polish116;
     diffuseColor.rgb*=.87+.16*smoothstep(-.26,1.312,p.y);


     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.79,.54),impactTone*.52);`)
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=mix(.086,.63,metal);')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=.67-.39*metal+.084*grain-.057*polish116;')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     totalEmissiveRadiance+=sparkTone*(lume*(1.37+strikeTone*1.29)+(ink==2.?.139:.0)+.066*strikeTone)+vec3(.34,.16,.058)*impactTone;`)
  weave(shader,id);relief108(shader);shade109(shader);surface110(shader,id);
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
 mesh.material=finish(id);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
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
 const bob=r.ally?.startsWith('m_')?.033*Math.abs(sw):flight?.104*sin(sway*1.5):squash?max(0,sin(f))*.313*run:.042*Math.abs(sw);
 const form=e.lord326&&e.morph326>0?min(1,e.morph326/2.1):0;
 root.matrix.fromArray(m);root.matrixWorldNeedsUpdate=true;
 b.root.position.set(0,(air||(floats?1.15:0))+bob,0);
 b.root.rotation.set(0,e.spin326>0?(1-e.spin326/.4)*Math.PI*2:0,e.bank316||0);
 b.root.scale.setScalar((r.scale||1)*(1-.135*form));
 const riding=r.ally?.startsWith('m_');const dive=hit*(riding?.068:.31)-wind*.157;
 b.body.position.copy(b.body.userData.origin);
 b.body.position.y+=.022*breath-.106*wind+.106*cast+.065*hit;
 b.body.position.z-=dive;
 if(riding)b.body.rotation.set(-.033*run-.057*hit,.042*sw+.085*hit,.019*breath+.028*sw);
 else b.body.rotation.set(.18*wind-.31*hit-.081*run+.095*guard-.092*cast,.152*sw-.39*wind+.492*hit,.037*breath+.071*sw);
 const squashY=squash?.082*breath-.265*wind+.159*hit:.014*breath;
 b.body.scale.set(1-squashY*.56,1+squashY,1-squashY*.47);
 for(const [k,o] of (a.pairs118??=Object.entries(b))){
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
 motion108(b,id,wind,hit,run,f,breath,t,flight,guard,cast,riding,u.impactTone.value,e);
 kinetics109(b,id,r,t,flight,guard,cast);
 dynamics110(b,id,r,t,flight,cast);
}

export function collection(scene) {
 const pool=[],active=[],ids=[],drawn=[];
 let step=0,awaiting=0;
 function remove(a){
  a.root.removeFromParent();a.mesh.skeleton.dispose();a.mesh.material.dispose()
 }
 return {
  request(r){
   const id=r.ally||key(r.e);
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
   a.mesh.skeleton.boneMatrices.every(Number.isFinite),a.nodes.neck0?.rotation.x,a.nodes.jaw0?.rotation.x,a.nodes.fang0?.rotation.x])}}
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


// Os nós dos GLBs do jogador seguem os encaixes do esqueleto original.
// A malha da prévia usa os mesmos pivôs e materiais sem criar outro contexto WebGL.
const previewBodies=new Map(),partsSeen=new Set();
const shades={
 m_horse:'8d4f34 ffc55d',m_wolf:'66859e 92edff',m_tiger:'ef8c2f 68eaff',m_panther:'44395f e498ff',m_bear:'714238 ffcd78',
 m_griffin:'b67732 ffe77e',m_pegasus:'dadcee 91dfff',m_unicorn:'ffe2cd ffbd75',m_phoenix:'ee5021 ffd349',m_dragon:'467cc5 7affff',m_void:'652699 fb90ff',
 p_unicorn:'f1c4ed 88eafe',p_skeleton:'72869d 6cdaff',p_phoenix:'ff791c ffe58a',p_owl:'6d50ad 7efffc',p_wolf:'389cc8 c3fbff',p_dragon:'7e4eba ebadff',p_serpent:'52a6e4 cdffff',p_cat:'473260 f589fd',p_fairy:'ffbe56 fff6b2',p_vespera:'84349d ff85cd',p_golem:'239ec0 80ffff'
};
const sizes={p_wolf:.64,p_cat:.48,p_unicorn:.535,p_serpent:.709,p_dragon:.527,p_owl:.497,p_phoenix:.581,p_vespera:.613,p_fairy:.466,p_golem:.608,p_skeleton:.676};
const floats107={p_owl:1.417,p_phoenix:1.406,p_vespera:.343,p_dragon:.655,p_fairy:.578};
function openAsset(id){
 if(!Object.hasOwn(files,id))return;
 if(!loaded.has(id)){seek(id);return}
 partsSeen.add(id);
 return loaded.get(id)
}
function rigParts(id){
 const model=openAsset(id);
 if(!model)return;
 if(model.cache107)return model.cache107;
 const {geometry:g,skeleton}=model.skin,parts={},a=g.attributes;
 const slots=new Map(),indices=new Map();

 for(let i of g.index.array){
  const j=a.skinIndex.getX(i),b=skeleton.bones[j],name=b.userData.part;
  const part=parts[name]??=[],xyz=skeleton.boneInverses[j].elements;
  if(!indices.has(name))indices.set(name,[]);
  const refs=indices.get(name);
  if(slots.has(i)){refs.push(slots.get(i));continue}
  slots.set(i,part.length/7);refs.push(part.length/7);
  part.push(a.position.getX(i)+xyz[12],a.position.getY(i)+xyz[13],a.position.getZ(i)+xyz[14],a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i),a._pigment.getX(i)+Math.min(.499,(a._pigment.getY(i)*.68+a._pigment.getZ(i)*.19+a._pigment.getW(i)*.13)/512))
 }
 for(let k in parts){
    const v=new Float32Array(parts[k]),idx=new Uint16Array(indices.get(k));
    const data=parts[k]=new Float32Array(idx.length*7);
    for(let i=0;i<idx.length;i++)for(let z=0;z<7;z++)data[7*i+z]=v[idx[i]*7+z];
    data.compact118={v,idx};
 }
 return model.cache107=parts
}
function preview107(r,t,emit){
 let a=previewBodies.get(r.ally);
 if(!a){a=copy(r.ally);previewBodies.set(r.ally,a)}
 pose(a,r,t);a.root.updateMatrixWorld(true);a.mesh.skeleton.update();
 let {geometry:g,skeleton}=a.mesh,attr=g.attributes,idx=g.index.array;
 const cm=a.mesh.material.userData.params,colors=[cm.hideTone.value,new T.Color().copy(cm.hideTone.value).multiplyScalar(.36),new T.Color().copy(cm.hideTone.value).lerp(cm.sparkTone.value,.5),new T.Color(0xeac682),cm.sparkTone.value].map(c=>c.clone().convertLinearToSRGB().toArray());
 if(!a.local){
  a.local=new Float32Array(attr.position.count*10);
  const c=new T.Color();
  for(let i=0;i<attr.position.count;i++){
   const tag=attr._pigment.getX(i);
   a.local.set(colors[tag]||c.fromBufferAttribute(attr.color,i).convertLinearToSRGB().toArray(),i*10+6);
   if(tag!==4)for(let j=0;j<3;j++)a.local[i*10+6+j]*=.52+.495*attr._pigment.getY(i)/255;
   a.local[i*10+9]=tag===4?2:tag===6||tag===3?1:8
  }
 }
 const mats=a.matrices??=skeleton.bones.map(()=>new T.Matrix4());
 for(let i=0;i<mats.length;i++)mats[i].multiplyMatrices(skeleton.bones[i].matrixWorld,skeleton.boneInverses[i]);
 const p=new T.Vector3(),n=new T.Vector3(),v=new T.Vector3();
 for(let i=0;i<attr.position.count;i++){
  let m=mats[attr.skinIndex.getX(i)];
  p.fromBufferAttribute(attr.position,i).applyMatrix4(m);
  n.fromBufferAttribute(attr.normal,i).transformDirection(m);
  const w=attr.skinWeight.getY(i);
  if(w>0){
   const other=mats[attr.skinIndex.getY(i)];
   p.lerp(v.fromBufferAttribute(attr.position,i).applyMatrix4(other),w);
   n.lerp(v.fromBufferAttribute(attr.normal,i).transformDirection(other),w).normalize()
  }
  p.toArray(a.local,i*10);n.toArray(a.local,i*10+3)
 }
 emit(a.local,idx)
}
export const party107={
 parts:rigParts,seen:()=>[...partsSeen],
 draw(id,m,t,phase,move,hit,live,emit){
  if(!openAsset(id))return false;
  const [tint,trim]=shades[id].split(' '),air=floats107[id]||0;
  const r={ally:id,tint,trim,m,air,flight:!!air,e:{kind:id},move:move||0,phase,wind:0,hit:hit||0,scale:sizes[id]||1};
  if(live)return live.request(r);
  preview107(r,t,emit);return true
 }
};

