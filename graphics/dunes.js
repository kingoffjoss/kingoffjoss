import * as T from './three-runtime.js';
import {sandstone,windSand} from './materials.js';
const {sin,cos,PI,hypot,abs}=Math,TAU=PI*2;
const smooth=(a,b,t)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};
function wind(x,z) {
  const ridge=x*.36+z*.44+sin(x*.53-z*.17)+.47*sin(z*.76);
  return .38+.69*(.5+.5*cos(ridge))**1.8+.26*sin(x*.57)*cos(z*.44);
}
// Ruído com semente local. Nunca consome a sequência de sorteios da partida.
function randomize(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function duneHeight(x,z) {
  const border=smooth(40,66,Math.max(abs(x)*.74,abs(z)));
  const trail=smooth(1,6,Math.min(abs(x),abs(z)));
  return -.019+trail*(.47+4.7*border)*wind(x*.76,z*.69);
}
function mesas(material){
  const p=[],uv=[],ix=[],r=randomize(454);
  // Perfil de arenito erodido com quebras e cornijas.
  for(let i=0;i<61;i++){
    const a=i*2.4,dist=69+29*r(),x=sin(a)*dist,z=cos(a)*dist;
    const height=5+12*r()**2+4*cos(i*1.53),radius=4+8*r(),k=24;
    const profile=[[-3,1.65],[.16*height,1.17],[.36*height,.9],[.63*height,.8],
      [.66*height,.73],[.7*height,.77],[.774*height,.7],[.93*height,.68],[height,.585],[height+.27,.16],[height+.29,0]];
    const sections=Array.from({length:k},()=>.84+.32*r());
    for(let j=0;j<profile.length;j++){
      const [y,w]=profile[j];
      for(let s=0;s<=k;s++){
        const t=s/k*TAU,b=sections[s%k],u=radius*w*(b+.036*sin(s%k+j*1.43));
        const v=p.length/3;
        p.push(x+u*cos(t), y+(b-1)*w*1.8+sin(t*3)*w*.27,z+u*sin(t));
        uv.push(s*radius*.09,y*.41);
        if(j&&s)ix.push(v-k-2,v-1,v,v-k-2,v,v-k-1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(ix);geo.computeVertexNormals();
  const cliffs=new T.Mesh(geo,material);cliffs.receiveShadow=true;
  return cliffs;
}
function rockModel(model) {
  let raw;
  model.traverse(o=>{if(o.isMesh)raw=o.geometry});
  const g=raw.index?raw.toNonIndexed():raw.clone(),pos=g.attributes.position;
  const uv=[];
  for(let i=0;i<pos.count;i+=3){
    let a=new T.Vector3().fromBufferAttribute(pos,i);
    let b=new T.Vector3().fromBufferAttribute(pos,i+1);
    let c=new T.Vector3().fromBufferAttribute(pos,i+2);
    const n=b.sub(a).cross(c.sub(a)).normalize();
    for(let v=i;v<i+3;v++){
      let x=pos.getX(v),y=pos.getY(v),z=pos.getZ(v);
      const side=abs(n.x)>abs(n.z),top=abs(n.y)>.7;
      uv.push((side&&!top?z:x)*.44,(top?z:y)*.52);
      const chip=1+(sin(x*14+z*9)*cos(y*17)+sin(31*z+y))*.024;
      pos.setXYZ(v,x*chip,y,z*chip);
    }
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  return g;
}
function grass(){
  const points=[],r=randomize(946);
  for(let j=0;j<31;j++){
    const a=r()*TAU,h=.15+r()*.49,w=.012+.014*r(),x=sin(a),z=cos(a);
    points.push(x*.086-w,0,z*.086-w,x*.086+w,0,z*.086+w,x*h*.88,h*(1-.9*r()),z*h*.88);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();return g;
}
function instanced(parent,geometry,material,count){
  const o=new T.InstancedMesh(geometry,material,count);
  o.castShadow=o.receiveShadow=true;
  o.frustumCulled=false;parent.add(o);return o;
}
export function landscape(scene,assets,uniforms,blocks,quality){
  const root=new T.Group();scene.add(root);
  const ground=windSand(assets.surface(false),uniforms);
  const rock=sandstone(assets.surface(true),uniforms);
  const n={low:96,medium:160,ultra:256}[quality.id];
  const sand=new T.PlaneGeometry(182,164,n,n).rotateX(-PI*.5);
  const {position,uv}=sand.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i);
    position.setY(i,duneHeight(x,z));uv.setXY(i,x*.222,z*.25);
  }
  sand.computeVertexNormals();
  const field=new T.Mesh(sand,ground);field.receiveShadow=true;root.add(field,mesas(rock));
  const g=assets.models.rocha?rockModel(assets.models.rocha):new T.DodecahedronGeometry(1,0);
  const all=blocks.filter(b=>b.sandRock&&assets.models.rocha);
  const cairns=instanced(root,g,rock,Math.max(all.length*4,1));
  const ledge=new T.CylinderGeometry(.91,1.095,.95,9).translate(0,.445,0);
  const far=instanced(root,ledge,rock,Math.max(all.length*4,1));far.castShadow=false;
  const detail={low:14,medium:23,ultra:36}[quality.id];
  const tmp=new T.Object3D(),glows=[],r=randomize(4356);
  function instance(o,k,x,y,z,w,h,d,yaw,pitch=0,roll=0){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(pitch,yaw,roll);
    tmp.updateMatrix();o.setMatrixAt(k,tmp.matrix);
  }
  const crystals=instanced(root,new T.OctahedronGeometry(1),new T.MeshStandardMaterial({
    color:0xffdf83,roughness:.28,emissive:0xff730b,emissiveIntensity:1.45,flatShading:true
  }),Math.max(1,all.length*3));
  for(const {sandRock:{x,z,h,variant:v}} of all){
    if(v<.46&&v>.156)continue;
    const b=x+1.33*cos(v*25),d=z+1.33*sin(v*25);
    glows.push({position:new T.Vector3(b,.65,d),color:0xff9e00,intensity:1.9,distance:4.6,flicker:true});
  }
  // A silhueta acompanha a posição e o tamanho do obstáculo existente.
  function fit(inSight) {
    let i=0,j=0,distant=0;
    for(const block of all){
      if(inSight(block.cover))continue;
      const {x,z,h,variant:v}=block.sandRock,f=h/4.7;
      const close=hypot(x-uniforms.hero.value.x,z-uniforms.hero.value.y)<detail;
      for(let b=0;b<4;b++){
        const width=f*(1.21-.19*b);
        instance(close?cairns:far,close?i++:distant++,x+.048*b*sin(v*33),(.821*b-.05)*f,z+.037*b*cos(v*38),
           width,(1.08-b*.058)*f,width*.92,v*6.28+.54*b,.028*sin(2*b+v),.06*cos(7*v+b));
      }
    }
    for(const {position:p} of glows){
      if(inSight([p.x,p.z,.6]))continue;
      for(let a=-1;a<=1;a++)instance(crystals,j++,p.x+a*.22,.29,p.z,.18,.58+.24*cos(a*1.7+p.x),.215,p.z,0,-a*.48);
    }
    cairns.count=i;far.count=distant;far.instanceMatrix.needsUpdate=true;crystals.count=j;
    cairns.instanceMatrix.needsUpdate=crystals.instanceMatrix.needsUpdate=true;
  }
  const count=quality.id==='low'?320:970;
  const scree=instanced(root,new T.IcosahedronGeometry(1),rock,count);
  scree.castShadow=false;
  const bushes=instanced(root,grass(),new T.MeshStandardMaterial({color:0x9e783b,side:T.DoubleSide,roughness:1}),count);
  bushes.count=Math.floor(count*.62);
  for(let i=0;i<count;i++){
    let x=r()*122-61,z=r()*88-44;
    const w=.052+r()**2*.158;
    instance(scree,i,x,.012,z,w*1.12,w*.71,w,r()*TAU);
    const b=.42+.58*r();
    instance(bushes,i,x+.7,0,z+1,b,b,b,r()*TAU);
  }
  return {fit,root,glows,segments:n,rocks:all.length};
}
