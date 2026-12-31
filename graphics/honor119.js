import * as T from './three-runtime.js';

// Galeria dos campeões. A base é de ardósia, o revestimento segue a posição no placar.
const alloys=[
 [0xffb634,0xffeda4,0x8b521a,'OURO','#ffdf8f'],
 [0xb3d7ef,0xf2fdff,0x46607d,'PRATA','#daf3ff'],
 [0xce6435,0xffbc83,0x733019,'BRONZE','#ffb783']
];
function inscription(row,j,status){
 const i=row?row.pos-1:j,c=document.createElement('canvas');c.width=768;c.height=268;
 const g=c.getContext('2d'),col=alloys[i][4];
 const grad=g.createLinearGradient(0,0,0,268);
 grad.addColorStop(0,'#263141');grad.addColorStop(.61,'#07101f');grad.addColorStop(1,'#171e2b');
 g.fillStyle=grad;g.fillRect(0,0,768,268);
 g.strokeStyle=col;g.fillStyle=col;g.lineWidth=5;
 for(const d of [6,16]){
  g.beginPath();g.moveTo(d+25,d);g.lineTo(768-d-25,d);g.lineTo(768-d,d+25);
  g.lineTo(768-d,243-d);g.lineTo(743-d,268-d);g.lineTo(d+25,268-d);
  g.lineTo(d,243-d);g.lineTo(d,d+25);g.closePath();g.stroke();g.lineWidth=1.7;
 }
 g.textAlign='center';g.shadowBlur=7;g.shadowColor='#000';
 g.font='bold 44px Georgia';g.fillText('✦   '+(i+1)+'º   ·   '+alloys[i][3]+'   ✦',384,72);
 g.font='bold 76px Georgia';g.fillStyle='#fffaed';g.fillText(row?.name||'Pódio da Guilda',384,156,692);
 g.font='bold 37px Georgia';g.fillStyle=col;
 g.fillText(row?'Nível '+row.level:status==='offline'?'Entre com uma conta verificada':status==='error'?'Placar indisponível':status==='loading'?'Consultando a Guilda':'Lugar disponível',384,221,680);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return new T.MeshBasicMaterial({map:tex,toneMapped:false})
}
function metal119(j){
 const m=new T.MeshStandardMaterial({color:alloys[j][0],roughness:.315,metalness:.78,vertexColors:true,side:T.DoubleSide});
 // Os planos claros e escuros do céu dão leitura ao metal em qualquer bioma.
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 v119=normalize(vViewPosition);
   vec3 r119=inverseTransformDirection(reflect(-v119,normal),viewMatrix);
   float h119=r119.y;
   float edge119=pow(1.0-clamp(dot(normal,v119),0.0,1.0),3.0);
   float arch119=pow(abs(dot(r119,normalize(vec3(.76,.29,-.51)))),14.0);
   float highlight119=.11+smoothstep(.01,.52,h119)*.341+.24*(1.-smoothstep(-.94,-.49,h119))
      +1.07*arch119+1.19*pow(max(.0,1.-abs(h119-.076)),26.)+.63*edge119;
   outgoingLight+=highlight119*diffuseColor.rgb+.113*edge119*vec3(1.,.91,.8);
   #include <opaque_fragment>`)
 };
 return m
}
function cast(raw,material,j){
 const len=raw.length/10,pos=new Float32Array(3*len),norm=new Float32Array(3*len),colors=new Float32Array(3*len);
 for(let k=0;k<len;k++){
  const i=k*10,p=k*3;
  for(let n=0;n<3;n++){pos[p+n]=raw[i+n];norm[p+n]=raw[i+n+3]}
  // Patine o tecido e os sulcos, dando mais polimento aos relevos da armadura.
  const a=Math.min(1,(raw[i+6]*.31+raw[i+7]*.51+raw[i+8]*.18)),d=raw[i+9];
  const value=Math.min(1.14,.133+a*.905+(d===1?.19:d===2?.35:0));
  colors[p]=colors[p+1]=colors[p+2]=value
 }
 const geo=new T.BufferGeometry();
 for(const [k,a] of [['position',pos],['normal',norm],['color',colors]])geo.setAttribute(k,new T.BufferAttribute(a,3));
 geo.computeBoundingBox();
 const b=geo.boundingBox,s=geo.boundingBox.getSize(new T.Vector3());
 if(!(s.y>.6&&s.y<15&&s.x<20&&s.z<20)){geo.dispose();throw Error('Dimensões inválidas')}
 const scale=Math.min((j===0?3.74:3.07)/s.y,4.27/s.x,4.8/s.z);
 const body=new T.Mesh(geo,material);body.scale.setScalar(scale);body.position.y=-b.min.y*scale-.014;
 body.castShadow=body.receiveShadow=true;
 return body
}
// Agrupa as pequenas peças das molduras em uma única malha com cores por vértice.
function base119(i,j,h){
 const p=[],n=[],c=[],temp=new T.Object3D(),v=new T.Vector3(),color=new T.Color(),normalMatrix=new T.Matrix3();
 const [ore,tip,dark]=alloys[i],stone=0x192538,slate=0x334557;
 function part(g,x,y,z,tint,ay=0,az=0,ax=0){
  temp.position.set(x,y,z);temp.rotation.set(ax,ay,az,'YXZ');temp.updateMatrix();
  normalMatrix.getNormalMatrix(temp.matrix);color.set(tint);
  const a=g.attributes;
  for(let k=0;k<(g.index?.count||a.position.count);k++){
   const id=g.index?g.index.getX(k):k;
   v.fromBufferAttribute(a.position,id).applyMatrix4(temp.matrix);p.push(v.x,v.y,v.z);
   v.fromBufferAttribute(a.normal,id).applyMatrix3(normalMatrix);n.push(v.x,v.y,v.z);
   c.push(color.r,color.g,color.b)
  }g.dispose()
 }
 if(j===0){
  // Pavimento de basalto, entalhes radiais e bússola central.
  for(let k=-6;k<=6;k++)for(let t=-2;t<=2;t++){
   if(Math.abs(k)===6&&Math.abs(t)===2)continue;
   const b=(k*k+13*t+39)%5;
   part(new T.BoxGeometry(.947,.079,.953),k*.962,.003,t*.969+.37,[0x48586a,0x505867,0x4a505d,0x495964,0x394958][b])
  }
  for(let side of [-1,1]){
   part(new T.BoxGeometry(10.54,.026,.062),0,.05,.37+side*2.377,ore);
   for(let r of [1.8,1.87])part(new T.TorusGeometry(r,.016,4,48),4.06*side,.053,.57,tip,0,0,Math.PI/2);
   for(let k=0;k<12;k++)part(new T.OctahedronGeometry(1).scale(.101,.03,.18),k*.888-4.91,.054,.37+side*2.324,ore)
  }
  for(let r of [1.83,1.946])part(new T.TorusGeometry(r,.023,5,64),0,.054,0,tip,0,0,Math.PI/2);
  for(let k=0;k<32;k++){const t=k*Math.PI/16;
   part(new T.OctahedronGeometry(1).scale(.101,.022,k%4?.123:.385),1.9*Math.sin(t),.056,1.9*Math.cos(t),k%4?ore:tip,t)
  }
 }
 function tier(y,b,t,H,col,s=8){part(new T.CylinderGeometry(t,b,H,s),0,y+H/2,0,col,Math.PI/s)}
 tier(.012,1.59,1.48,.132,slate);tier(.145,1.48,1.47,.042,dark);tier(.187,1.466,1.36,.091,stone);
 tier(.278,1.36,1.36,.042,ore);tier(.32,1.31,1.2,.089,slate);
 tier(.4,1.19,1.124,h-.69,stone);
 for(let k=0;k<8;k++){
  const a=Math.PI*(2*k+1)/8,x=Math.sin(a),z=Math.cos(a);
  for(const [radius,col,w] of [[1.145,slate,.101],[1.204,ore,.047]]){
   part(new T.CylinderGeometry(w,w*1.16,h-.65,6),radius*x,(h+.09)/2,radius*z,col,a)
  }
  part(new T.OctahedronGeometry(.107),1.2*x,h-.344,1.2*z,tip,a);
 }
 tier(h-.311,1.15,1.31,.115,slate);tier(h-.196,1.32,1.32,.072,dark);
 tier(h-.124,1.32,1.31,.05,tip);tier(h-.074,1.31,1.24,.074,stone);tier(h,1.01,1.01,.023,ore,36);
 tier(h+.023,.952,.952,.038,slate,36);
 const py=(h+.116)/2;
 for(const [w,H,z,col] of [[1.985,.77,1.1,dark],[1.94,.73,1.13,ore],[1.896,.681,1.151,stone]])part(new T.BoxGeometry(w,H,.05),0,py,z,col);
 for(let side of [-1,1]){
  for(let k=0;k<6;k++)part(new T.SphereGeometry(.043,6,4).scale(1,2.13,.6),side*(1.013+.056*Math.sin(k*.58)),py-.32+.115*k,1.111,k%2?ore:tip,0,side*(k%2?.72:-.12));
 }
 // Sol entalhado com folhas de louro atrás do campeão.
 const y=h+(j===0?2.79:2.21),r=j===0?1.253:1.022;
 for(const [rad,width,col] of [[r,.047,ore],[r-.092,.014,tip],[r+.095,.012,dark]])
  part(new T.TorusGeometry(rad,width,5,64),0,y,-.626,col);
 for(let k=0;k<24;k++){
  const a=k*Math.PI/12,l=k===0?.345:k%6===0?.226:k%3===0?.15:.073,R=r+l*.606;
  part(new T.OctahedronGeometry(1).scale(.043+l*.195,l,.055),R*Math.sin(a),y+R*Math.cos(a),-.62,k%3?ore:tip,0,-a);
 }
 for(const s of [-1,1])for(let k=0;k<12;k++){
  const a=s*(1.435+k*.104);
  part(new T.SphereGeometry(.064,6,4).scale(1,2.44,.455),(r+.08)*Math.sin(a),y+(r+.08)*Math.cos(a),-.576,k%2?tip:ore,0,Math.PI/2-a+s*.56)
 }
 const geo=new T.BufferGeometry();for(const [key,a] of [['position',p],['normal',n],['color',c]])geo.setAttribute(key,new T.Float32BufferAttribute(a,3));
 const obj=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.21,emissive:0x08090d}));
 obj.receiveShadow=obj.castShadow=true;return obj
}
export function honorCourt(scene){
 const group=new T.Group();group.visible=false;scene.add(group);
 let previous='',loaded=0,lastRows=null,stamp='',bad=false;
 function dispose(){
  group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});
  group.clear();previous='';loaded=0
 }
 function draw({honor119:f,x,z,eye}){
  if(!f||bad){group.visible=false;return}
  group.position.set(f.x,0,f.z);
  group.visible=Math.hypot(x-f.x,z-f.z)<36;
  if(!group.visible)return;
  if(f.rows!==lastRows){lastRows=f.rows;stamp=JSON.stringify(lastRows)}
  const key=f.status+f.glb+stamp;
  try{
   if(key!==previous){
    dispose();previous=key;
    for(let j=0;j<3;j++){
     const row=f.rows[j],i=row?row.pos-1:j,h=[1.91,1.515,1.381][j],side=[0,-1,1][j];
     const plinth=new T.Group();
     plinth.position.set(4.06*side,0,side?.57:0);plinth.rotation.y=-side*.133;
     group.add(plinth);
     plinth.add(base119(i,j,h));
     const label=new T.Mesh(new T.PlaneGeometry(1.872,.654),inscription(row,j,f.status));
     label.position.set(0,(h+.116)/2,1.18);plinth.add(label);
     if(row){
      const body=cast(f.sculpt(row,j),metal119(i),j);body.position.y+=h+.049;plinth.add(body);loaded++
     }else{
      const seal=new T.Mesh(new T.OctahedronGeometry(.622),metal119(i));
      seal.material.vertexColors=false;seal.scale.y=1.62;seal.position.y=h+1.2;plinth.add(seal);
     }
    }
   }
   for(const p of group.children){
    const dx=f.x+p.position.x-x,dz=f.z+p.position.z-z,ex=eye[0]-x,ez=eye[2]-z;
    const t=(dx*ex+dz*ez)/Math.max(.001,ex*ex+ez*ez);
    p.visible=!(t>0&&t<1.07&&Math.hypot(dx-ex*t,dz-ez*t)<1.31&&eye[1]*t<5.9)
   }
  }catch(e){dispose();bad=true;group.visible=false;console.warn('Pódio indisponível',e)}
 }
 return {draw,dispose,stats:()=>({visible:group.visible,count:loaded,failed:bad,items:group.children.map(o=>o.visible)})}
}

