import * as T from "./three-runtime.js";
// Atlas procedural. Uma só leitura de profundidade pelo teste normal do WebGL.
// Os tons quentes e frios são calculados em espaço linear antes do mapeamento de tons.
const vertexShader=`
attribute vec4 tint122;
attribute vec3 mode122;
varying vec4 tint;
varying vec3 params;
varying vec2 local;
void main(){
 tint=tint122; params=mode122; local=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fragmentShader=`
uniform sampler2D grain122;
uniform float clock122;
varying vec4 tint;
varying vec3 params;
varying vec2 local;
const float TAU=6.283185307;
float band(float x,float w){return 1.-smoothstep(w*.23,w,abs(x));}
float noise2(vec2 p){return texture2D(grain122,p/64.).r;}
float cloud(vec2 p){return .54*noise2(p)+.31*noise2(p*2.13+3.)+.15*noise2(p*4.24-5.);}
float hex(vec2 p){
 const vec2 h=vec2(1.,1.73205);
 vec2 q=abs(mod(p,h)-.5*h),s=abs(mod(p+.5*h,h)-.5*h);
 vec2 v=dot(q,q)<dot(s,s)?q:s;
 return max(v.x,dot(v,vec2(.5,.8660254)));
}
void main(){
 vec2 p=local;
 float k=params.x,t=params.y,seed=params.z;
 vec3 c=tint.rgb, light=c;
 float r=length(p),a=atan(p.y,p.x+.00001);
 float alpha=0., cover=.35;
 float hot=clock122+seed*4.9;
 if(k<.5){
   // Halo com bordas suaves.
   alpha=exp(-5.1*r*r)*(1.-smoothstep(.68,1.,r));light*=1.55;cover=.16;
 }else if(k<1.5){
   // Selo concêntrico, losangos e constelações de seis pontas.
   if(r>1.)discard;
   float aa=clamp(fwidth(r),.003,.027);
   float b=a+1.36*t+seed;
   float cell=abs(fract(b*18./TAU)-.5);
   float knot=band(abs(r-.819)+cell*.17-.055,.012+aa);
   float ray=band(cell,.035+aa*1.7)*band(r-.894,.038);
   float star=band(r*cos(mod(b+1.0472,2.0944)-1.0472)-.333,.009+aa)+band(r*cos(mod(b,2.0944)-1.0472)-.333,.009+aa);
   float runes=knot+ray+star*(1.-smoothstep(.63,.705,r))*.58;
   float rim=band(r-.948,.012+aa)+band(r-.754,.008+aa)+band(r-.708,.009+aa)*step(-.6,cos(6.*b));
   float arc=.5+.5*cos(3.*a-t*12.);
   float lines=rim*.9+runes*.85;
   alpha=clamp(lines*.86+.43*band(r-.846,.215)*(.28+.67*arc)+.16*band(r-.55,.61),0.,1.);
   light=c*(.52+lines*1.38)+vec3(1.,.87,.6)*pow(arc,9.)*rim*.52;cover=.53;
 }else if(k<2.5){
   // Chama, com núcleo, turbulência e línguas que sobem.
   float y=p.y*.5+.5;
   float g=cloud(vec2(p.x*3.4+seed*7.,y*4.-hot*4.3));
   float d=length(vec2((p.x+.35*(g-.5)+.09*sin(y*8.-hot*6.)*y)*(.99+y*.55),p.y+.25));
   float f=(.77-d)+(g-.5)*.75;
   alpha=smoothstep(-.2,.26,f)*(1.-smoothstep(.78,1.,r));
   light=mix(vec3(.65,.025,.007),c*1.5,smoothstep(-.14,.12,f));
   light=mix(light,vec3(3.6,1.34,.055),smoothstep(.03,.45,f));
   light+=vec3(1.4,2.1,1.2)*smoothstep(.35,.58,f);cover=.88;
 }else if(k<3.5){
   // Vórtice. O centro absorve a luz do fundo.
   vec2 q=vec2(cos(a+5.*r-hot*2.55),sin(a+5.*r-hot*2.55))*r;
   float f=cloud(q*5.+seed+clock122*.38);
   float core=1.-smoothstep(.24,.32,r);
   float stripe=band(r-.345+.13*(f-.5),.089);
   float arm=pow(.5+.5*cos(a*3.+r*14.-t*8.+f*3.2),2.);
   alpha=(1.-smoothstep(.44,1.,r))*clamp(.33+core+.7*arm+stripe,0.,1.);
   light=mix(c*(.29+arm*1.57+stripe*1.81)+vec3(.72,.45,.95)*stripe,vec3(.018,.004,.057),core);
   cover=.67+.33*core;
 }else if(k<4.5){
   // Faísca com pontas afiladas e cauda.
   float s=band(p.x,.043+.25*(1.-abs(p.y)))*band(p.y,1.);
   alpha=s+band(p.x,.68)*band(p.y,.065)*.76+exp(-7.*r*r)*.52;
   light=c*1.75+vec3(.86,.89,.98)*s;cover=.34;
 }else if(k<5.5){
   float v=p.y*.5+.5,w=abs(p.x);
   alpha=(exp(-6.*w*w)*.61+band(w,.123)*.78)*smoothstep(0.,.13,v)*(1.-smoothstep(.38,1.,v));
   light=c*1.76+vec3(.7)*band(w,.13);cover=.2;
 }else if(k<6.5){
   // Frente de choque que se desfaz em poeira.
   float f=cloud(p*5.+seed);
   float d=r-.68+.18*(f-.5);
   alpha=(.79*band(d,.066)+.61*band(d,.265)*f)*(1.-smoothstep(.87,1.,r));
   light=c*(1.55+f)+.41*band(d,.056);cover=.38;
 }else if(k<7.5){
   // Membrana de gelo. A posição local é contínua a cada segmento da cúpula.
   float f=hex(p*vec2(1.,1.73205));
   float edge=smoothstep(.42,.5,f);
   float trace=pow(.5+.5*cos(p.x*1.0472+clock122*4.+p.y*3.),7.);
   alpha=(.12+.4*edge+.23*trace)*(.92-.35*p.y/3.);
   light=c*(.51+.35*trace+edge*.88)+vec3(.19,.43,.61)*trace;cover=.91;
 }else if(k<8.5){
   float v=p.y*.5+.5,w=abs(p.x);
   float f=cloud(vec2(p.x*2.5+seed,v*4.-hot*4.6));
   float d=(w+f*.35)*(.63+v)-.55*(1.-v);
   alpha=(1.-smoothstep(-.17,.18,d))*(1.-smoothstep(.47,1.,v));
   light=mix(vec3(.9,.032,.003),c*1.52,band(w,.67));
   light+=vec3(2.6,1.43,.48)*band(w,.4)*(1.-v);cover=.93;
 }else if(k<9.5){
   // Raio com filamento central.
   float w=abs(p.x);
   alpha=band(w,.125)+.52*exp(-6.*w*w)+.12*band(w,1.);
   light=c*2.1+vec3(.87)*band(w,.2);cover=.58;
 }else{
   float branch=abs(sin(3.*a))*r;
   float feather=abs(fract(r*4.+branch*2.)-.5);
   alpha=(band(branch,.081)+band(branch,.34)*band(feather,.12)+.36*exp(-3.2*r*r))*(1.-smoothstep(.53,1.,r));
   light=c*1.7+vec3(.58)*band(branch,.09);cover=.57;
 }
 alpha=clamp(alpha*tint.a,0.,1.);
 if(alpha<.002)discard;
 gl_FragColor=vec4(max(light,vec3(0.)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*alpha,alpha*cover);
}`;


// Todos os efeitos usam a mesma malha dinâmica. O relógio e as posições vêm do
// combate, inclusive ao pausar, voar ou mudar de câmera. Não consome o RNG do jogo.
export function spellcraft122(scene){
 const max=320, tau=2*Math.PI, {sin,cos,min,max:hi,abs}=Math;
 const clamp=v=>hi(0,min(1,v));
 const geometry=new T.BufferGeometry(), data=new Float32Array(max*48);
 const buffer=new T.InterleavedBuffer(data,12).setUsage(T.DynamicDrawUsage);
 for(const [key,n,start] of [['position',3,0],['uv',2,3],['tint122',4,5],['mode122',3,9]])
  geometry.setAttribute(key,new T.InterleavedBufferAttribute(buffer,n,start));
 const indices=[];
 for(let i=0;i<max*4;i+=4) indices.push(i,i+1,i+2,i,i+2,i+3);
 geometry.setIndex(indices);
 const pixels=new Uint8Array(64*64);
 for(let i=0,s=3647;i<pixels.length;i++){
  s=(Math.imul(s,1664525)+1013904223)>>>0;pixels[i]=s>>>24
 }
 const grain=new T.DataTexture(pixels,64,64,T.RedFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;
 grain.minFilter=grain.magFilter=T.LinearFilter;grain.needsUpdate=true;
 const uniforms={grain122:{value:grain},clock122:{value:0}};
 const material=new T.ShaderMaterial({
  vertexShader,fragmentShader,uniforms,transparent:true,depthTest:true,depthWrite:false,
  side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor
 });
 material.forceSinglePass=true;
 const mesh=new T.Mesh(geometry,material);
 mesh.frustumCulled=false;mesh.renderOrder=12;mesh.visible=false;mesh.name='Magia · Âmbar';scene.add(mesh);
 const tint=new T.Color(), side=new T.Vector3(),up=new T.Vector3(),view=new T.Vector3(),cross=new T.Vector3(),toEye=new T.Vector3();
 const lamps=Array.from({length:3},()=>({position:new T.Vector3(),magic122:true}));
 const rgb=s=>typeof s==='number'?s:parseInt(String(s).replace('#',''),16)||0xffcf68;
 let count=0,lights=0,limit=0,budget=0,lite=false,ultra=false,eye,time,list;
 function glow(x,y,z,c,power,r=5){
  if(power<.18||lights>=budget)return;
  const a=lamps[lights++];
  a.position.set(x,y,z);a.color=c;a.intensity=power;a.distance=r;list.push(a)
 }
 function point(i,x,y,z,u,v,a,k,t,s){
  data[i]=x;data[i+1]=y;data[i+2]=z;data[i+3]=u;data[i+4]=v;
  data[i+5]=tint.r;data[i+6]=tint.g;data[i+7]=tint.b;data[i+8]=a;
  data[i+9]=k;data[i+10]=t;data[i+11]=s
 }
 function quad(x,y,z,ax,ay,az,bx,by,bz,c,a,k,t,s){
  if(count>=limit||a<=.008)return;
  const i=count++*48;tint.setHex(c);
  point(i,x-ax-bx,y-ay-by,z-az-bz,-1,-1,a,k,t,s);
  point(i+12,x+ax-bx,y+ay-by,z+az-bz,1,-1,a,k,t,s);
  point(i+24,x+ax+bx,y+ay+by,z+az+bz,1,1,a,k,t,s);
  point(i+36,x-ax+bx,y-ay+by,z-az+bz,-1,1,a,k,t,s)
 }
 function sprite(x,y,z,w,h,c,a,k,t,s=0){
  quad(x,y,z,side.x*w,side.y*w,side.z*w,up.x*h,up.y*h,up.z*h,c,a,k,t,s)
 }
 function disc(x,y,z,r,c,a,k,t,s=0){
  quad(x,y+.085,z,r,0,0,0,0,r,c,a,k,t,s)
 }
 function beam(x,y,z,X,Y,Z,w,c,a,k,t,s=0){
  const dx=(X-x)*.5,dy=(Y-y)*.5,dz=(Z-z)*.5;
  cross.set(dx,dy,dz).cross(toEye.set(eye[0]-x,eye[1]-y,eye[2]-z));
  if(cross.lengthSq()<.00001)return;
  cross.setLength(w);quad(x+dx,y+dy,z+dz,cross.x,cross.y,cross.z,dx,dy,dz,c,a,k,t,s)
 }
 function sparks(x,y,z,r,c,a,t,n,ice=false){
  for(let j=0;j<n&&count<limit;j++){
   const v=(t+j*.618)%1,b=j*2.4+v*.57,d=r*(.28+.74*v),w=(.038+.073*abs(sin(j+4)))*(ice?1.9:1);
   sprite(x+cos(b)*d,y+v*r*(.58+abs(sin(b))),z+sin(b)*d,w,w*(ice?1:1.73),c,a*sin(v*Math.PI),ice?10:4,t,j)
  }
 }
 function shield(x,y,z,t,c,a){
  // Faixas da cúpula com hexágonos contínuos nas emendas.
  const n=lite?10:ultra?20:14,layers=lite?3:5,r=1.35*(.7+.3*clamp(t*18))+.035*sin(6*time);
  tint.setHex(c);
  for(let j=0;j<layers;j++){
   const a0=j/layers,a1=(j+1)/layers,u=a0*1.57,v=a1*1.57;
   const y0=y+.06+sin(u)*2.37,y1=y+.06+sin(v)*2.37;
   for(let i=0;i<n&&count<limit;i++){
    const p=tau*i/n,q=tau*(i+1)/n,m=i*12/n,o=(i+1)*12/n,b=count++*48;
    point(b,x+cos(p)*r*cos(u),y0,z+sin(p)*r*cos(u),m,3*a0,a,7,t,0);
    point(b+12,x+cos(q)*r*cos(u),y0,z+sin(q)*r*cos(u),o,3*a0,a,7,t,0);
    point(b+24,x+cos(q)*r*cos(v),y1,z+sin(q)*r*cos(v),o,3*a1,a,7,t,0);
    point(b+36,x+cos(p)*r*cos(v),y1,z+sin(p)*r*cos(v),m,3*a1,a,7,t,0)
   }
  }
  sparks(x,y,z,1.68,c,a,t*2,lite?4:11,true)
 }
 function lightning(x,y,z,X,Y,Z,t,c,a,seed){
  let px=x,py=y,pz=z;
  const n=lite?7:12,s=Math.floor(t*12)+seed;
  for(let i=1;i<=n;i++){
   const q=i/n,f=.225*sin(Math.PI*q),b=i*2.38+s;
   const dx=x+(X-x)*q+sin(b)*f,dy=y+(Y-y)*q+sin(2*b)*f,dz=z+(Z-z)*q+cos(b)*f;
   beam(px,py,pz,dx,dy,dz,.139,c,a,9,t);
   if(i%4===2&&!lite){
    const ax=dx+.34*cos(b),ay=dy+.39,az=dz+.41*sin(b);
    beam(dx,dy,dz,ax,ay,az,.074,c,a*.8,9,t);
    beam(ax,ay,az,ax-.26,ay+.1*sin(b),az+.32,.044,c,a*.5,9,t)
   }
   px=dx;py=dy;pz=dz
  }
  sprite(X,Y,Z,.75,.75,c,a*.44,0,t);sprite(X,Y,Z,.35,.66,0xcafaff,a,4,t);
  glow(X,Y,Z,c,6.3*a)
 }
 function missile(p){
  const {x,y,z,dx,dy,dz,id}=p,c=rgb(p.c),fire=id==='s1'||id==='s4',dark=id==='s3',ice=id==='s10';
  const r=dark?.7:ice?.24:id==='s4'?.28:.43,len=id==='s4'?2.5:dark?1.88:ice?.91:1.74;
  const X=x-dx*len,Y=y-dy*len,Z=z-dz*len;
  glow(x,y,z,c,fire?8:5);
  if(id==='s2')lightning(X,Y,Z,x,y,z,time,c,.84,1);
  else beam(x,y,z,X,Y,Z,r*(fire?1.26:.59),c,.91,fire?8:5,time);
  sprite(x,y,z,r*1.72,r*1.72,c,.37,0,time);
  sprite(x,y,z,r,r*(fire?1.24:1),c,1,dark?3:fire?2:ice?10:4,time);
  if(id==='s4'){
   // Uma ponta de lança com duas aletas incandescentes.
   const tipX=x+dx*.44,tipY=y+dy*.44,tipZ=z+dz*.44;
   beam(tipX,tipY,tipZ,X,Y,Z,.17,0xff9917,1,9,time);
   for(const sign of [-1,1])beam(tipX,tipY,tipZ,x-.4*dx+sign*.31*dz,y-.4*dy,z-.4*dz-sign*.31*dx,.077,0xff6a17,1,9,time)
  }else if(id==='s5'){
   sprite(x,y,z,.62,.62,0xffcb26,.95,1,time,2);
   for(let j=0;j<6;j++){
    const b=tau*j/6+3*time;
    beam(x,y,z,x+.85*cos(b),y+.83*sin(b),z+.28*sin(2*b),.062,c,.83,5,time)
   }
  }
  if(!ice)sparks(X,Y-.3,Z,r*1.38,fire?0xffb12f:c,1,time*1.42,lite?3:8)
 }
 function rain(x,y,z,r,t,a){
  const n=lite?7:12;
  for(let j=0;j<n;j++){
   const v=t*1.9-.7*(j%4)/3;
   if(v<0||v>1.48)continue;
   const phi=time*.39+tau*j/n,d=r*(.29+.61*(j%3)/2);
   const h=6.7*hi(0,1-v),X=x+sin(phi)*d+.29*h,Y=y+h+.19,Z=z+cos(phi)*d;
   const f=clamp(v*7)*clamp((1.48-v)*2.1)*a;
   if(h>.2)beam(X,Y,Z,X+.76,Y+2.65,Z,.65,0xff610d,f,8,t,j);
   else{
    const p=clamp((v-1)*2.1);
    disc(X,y,Z,.38+1.55*p,0xff7416,f,6,t,j);
    sparks(X,Y,Z,1.33,0xffbe52,f,p,lite?2:6)
   }
   sprite(X,Y+.17,Z,.82,.94,0xff580e,.63*f,0,t);
   sprite(X,Y+.23,Z,.44,.64,0xff7313,f,2,t,j);
   if(h<2.3)glow(X,Y+.64,Z,0xff6519,11*f,5.7)
  }
 }


 function burst(o,f,frame,seed){
  const t=o.t/o.d;if(!(t>=0&&t<1))return;
  const k=o.kind,ice=k==='ice_shield',x=ice?frame.x:f.X(o.x),z=ice?frame.z:f.Z(o.y),y=ice?frame.air:o.up120||0;
  if(!near(x,z)&&!(o.end&&near(f.X(o.end[0]),f.Z(o.end[1]))))return;
  const c=rgb(o.c),a=clamp(t*16)*clamp((1-t)*3.7),r=min(4.5,hi(.84,o.r/f.scale)),rad=r*(1-(1-t)**3);
  if(o.end){
   const X=f.X(o.end[0]),Y=1.11+(o.to120||0),Z=f.Z(o.end[1]);
   if(k==='bolt'&&!o.style121)lightning(x,y+1.14,z,X,Y,Z,t,c,a,seed);
   if(k==='drain'){
    const u=t*t*(3-2*t);
    sprite(x+(X-x)*u,y+1.1+(Y-y-1.1)*u+sin(t*3.14)*1.5,z+(Z-z)*u,.37,.37,c,a,3,t);
    disc(x,y,z,1.56-.87*u,c,.79*a,6,t)
   }
   return
  }
  if(k==='meteor_rain'){
   disc(x,0,z,r,0xff781d,.69*a,1,t);
   rain(x,0,z,r,t,a);return
  }
  if(k==='spark'&&!o.style121){
   sprite(x,y+1,z,.65,.65,c,.6*a,0,t);
   sparks(x,y+.79,z,min(1.4,r),c,a,t,lite?3:7);return
  }
  const wake=o.style121==='awakening',heal=k==='area_heal'||['druid','cleric','paladin','bard'].includes(o.style121);
  const seal=ice?1.56:heal||wake||k==='moon'?min(r,2.58):min(r,1.67);
  disc(x,y,z,seal*(.59+.41*clamp(t*7)),c,a*.86,1,t);
  glow(x,y+.94,z,c,(wake?10:ice?2.4:4.7)*a,4.9);
  if(ice){shield(x,y,z,t,c,a);return}
  if(heal||wake||k==='bloom'||k==='moon'){
   const n=lite?5:10;
   for(let j=0;j<n;j++){
    const q=t*1.86+tau*j/n,d=seal*(.69+.19*sin(j*2));
    const X=x+d*cos(q),Z=z+d*sin(q),h=(wake?4.9:2.5)*(.74+.28*sin(j*4+t*5));
    beam(X,y,Z,X,y+h,Z,.16,c,a*.43,5,t,j);
    sprite(X,y+.22+h*((j*.7+t)%1),Z,.096,.16,c,a,4,t)
   }
   if(k==='moon')disc(x,y+.024,z,1.54,c,.71*a,3,t);
   if(wake||heal)disc(x,y,z,rad*1.25,c,.65*a,6,t)
  }else{
   if(['wind','roar','quake'].includes(k))disc(x,y,z,rad*1.38,c,.82*a,6,t);
   sparks(x,y+.14,z,seal,c,a,t,lite?4:9,k==='fan')
  }
 }
 function impact(h,f){
  const t=(1-h.life)/.54;
  if(t<0||t>1)return;
  const x=f.X(h.x),z=f.Z(h.y);if(!near(x,z))return;
  const s=(h.scale||1)*(h.crit?1.21:1),y=(h.lift||0)+s*.88,a=(1-t)**1.38;
  const c=rgb(h.color),ice=h.el==='Água'||h.el==='Gelo',fire=h.el==='Fogo',dark=h.el==='Trevas';
  const r=(.45+.64*Math.sqrt(t))*s;
  sprite(x,y,z,r*1.46,r*1.46,c,a*.38,0,t);
  sprite(x,y+.14,z,r,r*(fire?1.4:1),fire?0xff5e0b:c,a,ice?10:fire?2:dark?3:4,t);
  if(h.el||h.crit){
   glow(x,y,z,c,6*a);
   disc(x,h.lift||0,z,r*1.88,c,a*.73,6,t);
   sparks(x,y-.34,z,r*1.5,c,a,t,lite?3:8,ice)
  }
 }
 function flare(o,f){
  const x=f.X(o.x),z=f.Z(o.y),t=1-o.life/o.total;
  if(!near(x,z)||!(t>=0&&t<1))return;
  const c=rgb(o.color),a=sin(t*Math.PI),r=min(3.9,hi(1,o.r/f.scale));
  const moon=o.key==='moon319'||o.key==='veil318',sun=o.key==='star318'||o.key==='forge318';
  const y=o.key==='star318'?0:f.air;
  disc(x,y,z,r*(.52+.46*t),c,.85*a,moon?3:sun?1:6,t);
  if(sun)beam(x,y,z,x,y+5,z,1.3,c,a,5,t);
  sparks(x,y+.13,z,r*.77,c,a,t,lite?4:12);
  glow(x,y+1,z,c,7*a)
 }
 function near(x,z){return (x-eye[0])**2+(z-eye[2])**2<32*32}
 function tick(frame,emitters,quality){
  count=lights=0;mesh.visible=false;
  const f=frame.magic122;
  if(!f||!(f.shots.length||f.bursts.length||f.hits.length||f.flares.length))return;
  eye=frame.eye;time=frame.tm;list=emitters;
  lite=quality==='low'||frame.W<700||frame.H<520;ultra=!lite&&quality==='ultra';
  limit=lite?88:ultra?max:194;budget=lite?1:ultra?3:2;
  uniforms.clock122.value=time;
  view.fromArray(frame.focus).sub(toEye.fromArray(eye)).normalize();
  side.set(-view.z,0,view.x).normalize();up.crossVectors(side,view).normalize();
  for(const p of f.shots)if(near(p.x,p.z)&&count<limit)missile(p);
  for(let j=f.bursts.length-1;j>=0&&count<limit;j--)burst(f.bursts[j],f,frame,j);
  for(let j=f.flares.length-1;j>=0&&count<limit;j--)flare(f.flares[j],f);
  for(let j=f.hits.length-1;j>=0&&count<limit;j--)if(f.hits[j].impact120)impact(f.hits[j],f);
  if(count){
   buffer.clearUpdateRanges();buffer.addUpdateRange(0,count*48);buffer.needsUpdate=true;
   geometry.setDrawRange(0,count*6);mesh.visible=true
  }
 }
 return {tick,stats:()=>({quads:count,lights}),dispose(){grain.dispose()}}
}

