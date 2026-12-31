import * as T from './three-runtime.js';
// Apenas relevo miúdo, abaixo dos tornozelos ou em tufos. A navegação não consulta estas malhas.
const plants={
 meadow:['667532','9cb851','ffe195','f7eee0','868af2'],
 autumn:['805425','e18835','ffca64','bf451e','f7cd74'],
 moss:['264d2d','62a04d','a9e58e','e8adfa','67d5c3'],
 wet:['355d43','688a51','aed68b','b87542','ffbc63'],
 coast:['817041','a29d66','e3d695','f5c8b8','bb9f95'],
 sand:['7e592a','b38545','fbdb86','e7a974','794835'],
 snow:['55707e','9eafc7','f4fcff','9cd8ff','f0f6fc']
};
export function detailField(scene,zone,region,u){
 if(region?.village)return;
 const name=region?.floor||({desert:'sand',mine:'quarry',citadel:'slab',frost:'snow'}[zone]);
 if(!name||zone==='frost')return;
 const meadow=plants[name],ore=region?.glow||({mine:'ffb055',citadel:'ffdc85'}[zone])||'74e3ff';
 const wall=region?.stone||'746553',glassy=['glass','dark','lava','quarry'].includes(name)||region?.inside;
 const rocky=name==='slab'||name==='rock';
 let state=(region?.seed||51)*1771+9;
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const pos=[],col=[],L=30,tones=new Map();
 function tint(c,m=1){
  if(!tones.has(c))tones.set(c,new T.Color('#'+c));
  let a=tones.get(c);col.push(a.r*m,a.g*m,a.b*m)
 }
 function tri(a,b,c,l,h=l,k=1){pos.push(...a,...b,...c);tint(l,.56*k);tint(l,.82*k);tint(h,k)}
 function chip(x,z,r,h,base,light,shine){
  const tip=[x+(rand()-.5)*r*1.4,h,z+(rand()-.5)*r*1.4],a=rand()*5;
  const p=(j,y)=>[x+Math.cos(a+j*1.25664)*r*(y?.79:1),y,z+Math.sin(a+j*1.25664)*r*(y?.8:1)];
  for(let j=0;j<5;j++){
   const mid=h*(shine?.54:.31),f=.69+.66*rand();
   let d=p(j,mid),e=p(j+1,mid);
   tri(p(j,-.01),p(j+1,-.01),d,base,light,f);tri(d,p(j+1,-.01),e,base,light,f);
   tri(d,e,tip,shine?light:base,light,f*(shine?1.65:1.14));
  }
 }
 function tuft(x,z,r,n){
  const [root,leaf,tip,d,e]=meadow,flower=rand()<.28,petal=rand()<.5?d:e;
  const straw=name==='meadow'||name==='autumn',fern=name==='moss'||name==='wet';
  for(let j=0;j<n;j++){
   const a=rand()*6.283,u=Math.sin(a),v=Math.cos(a),l=r*(.55+.64*rand()),w=l*(fern?.126:.063);
   const p=(f,h,b)=>[x+u*f*l+v*w*b,h*l,z+v*f*l-u*w*b];
   tri(p(.05,-.06,-1),p(.05,-.06,1),p(.37,.66,.54),root,leaf);
   tri(p(.05,-.06,-1),p(.37,.66,.54),p(.37,.66,-.62),root,leaf);
   tri(p(.37,.66,-.62),p(.37,.66,.54),p(fern?.99:.61,.87+rand()*.38,0),leaf,tip);
   if(fern)for(let i of [-1,1])tri(p(.34,.61,0),p(.65,.826,0),p(.48,.78,1.51*i),root,tip);
   if(flower&&j<2&&straw){
    for(let m=0;m<6;m++){
     let q=m*1.047197;
     tri(p(.47,1,0),p(.47+.167*Math.cos(q),1.065,2.58*Math.sin(q)),p(.47+.158*Math.cos(q+1),1.07,2.6*Math.sin(q+1)),petal,petal,1.7)
    }
    tri(p(.38,1.026,-1.23),p(.56,1.029,-.6),p(.453,1.044,1.1),'ffac2e','ffe596',1.45)
   }
  }
 }
 const limits=[];
 const count=meadow?305:183;
 for(let k=0;k<count;k++){
  const x=(rand()-.5)*L,z=(rand()-.5)*L;
  const patch=Math.sin(.419*x+1.13*Math.cos(z*.36))+Math.sin(z*.427);
  if(meadow&&rand()<.76){
   const r=(.108+.207*rand())*(patch>.1?1.17:.67);
   tuft(x,z,r,5+Math.floor(rand()*4));
   if(patch>.26)for(let j=0;j<3;j++)tuft(x+rand()-.5,z+rand()-.5,r*(.51+rand()*.42),4);
  }else if(glassy&&rand()<.29){
   for(let s=0;s<3;s++){
    const r=.021+.047*rand();chip(x+rand()*.17,z+rand()*.16,r, (.117+rand()*.271)*(s?.663:1),wall,ore,true)
   }
  }else{
   let stone=meadow?meadow[0]:wall;
   let cap=meadow?meadow[1]:name==='lava'?'994935':name==='snow'?'ffffff':rocky?'baa993':'918080';
   for(let j=0;j<3;j++){let r=.024+rand()*(rocky?.062:.129);chip(x+rand()*.45,z+rand()*.56,r,r*(.164+.64*rand()),stone,cap,false)}
  }
  limits.push(pos.length/3)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide,metalness:glassy?.28:.025});
 mat.onBeforeCompile=shader=>{
  shader.uniforms.center107=u.hero;shader.uniforms.time107=u.seconds;
  shader.vertexShader='uniform vec2 center107; uniform float time107;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec2 wp=(modelMatrix*vec4(position,1.)).xz;
   float far107=smoothstep(9.,14.8,distance(wp,center107));
   transformed.y=position.y*(1.-far107)-.06*far107;
   ${meadow?'transformed.x+=.154*transformed.y*sin(1.6*time107+wp.x*.9+wp.y);':''}
  `);
 };
 const cluster=new T.Group();
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  let m=new T.Mesh(g,mat);m.position.set(i*L,0,j*L);m.receiveShadow=true;cluster.add(m)
 }
 scene.add(cluster);
 return {count,fit(x,z,quality){
   cluster.position.set(Math.floor(x/L+.5)*L,0,Math.floor(z/L+.5)*L);
   g.setDrawRange(0,limits[Math.floor((limits.length-1)*({low:.26,medium:.61,ultra:1}[quality]||.5))])
 },dispose(){cluster.removeFromParent();g.dispose();mat.dispose()}}
}
