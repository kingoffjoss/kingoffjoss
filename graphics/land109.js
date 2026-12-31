import * as T from './three-runtime.js';

// Campo de contato no solo. Uma passagem por cenário, sem leituras da GPU.
// Os três canais livres do mapa de contato guardam fibras, poros e uma máscara mineral.
// O mesmo campo serve todas as regiões. O canal vermelho é reconstruído por mapa.
let pores109;
function base109(){
 if(pores109)return pores109.slice();
 let seed=905;
 const N=256,a=new Uint8Array(4*N*N).fill(255),s=new Float32Array(N*N);
 for(let j=0;j<s.length;j++)s[j]=(seed=(1664525*seed+1013904223)>>>0)/4294967296-.5;
 const blend=(a,b,w)=>a+(b-a)*(w*w*(3-2*w)),pixel=(x,y)=>s[(x&255)+256*(y&255)];
 const f=(x,y,i,j=i)=>{
  let k=Math.floor(x/i)*i,l=Math.floor(y/j)*j;
  return blend(blend(pixel(k,l),pixel(k+i,l),(x-k)/i),blend(pixel(k,l+j),pixel(k+i,l+j),(x-k)/i),(y-l)/j)
 };
 function q(x){return Math.max(0,Math.min(255,Math.round(127.5+239*x)))}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let i=4*(x+N*y),low=f(x,y,64),grit=f(x,y,4),r=f(x,y,16),b=s[i/4];
  const d=.577*r+.438*low+.32*grit+.16*b;
  const p=x+7*f(x,y,32,64)+1.34*f(x,y,4,32)+8*Math.sin(y*.024543693);
  a[i+1]=q(.63*f(p,y,2,32)+.33*f(p,y,1,8)+.22*f(p,y,8,128)+.14*b);
  a[i+2]=q(.69*grit+.55*b+.32*r);
  a[i+3]=q(d-.232*Math.exp(-Math.abs(d-.012)*33));
 }
 pores109=a;return a.slice()
}
export function contactMap(blocks){
 const half=128,n=half*2,cell=.375,data=base109(),height=new Uint8Array(n*n);
 for(const b of blocks){
  if(b.ceiling)continue;
  for(let i=0;i<b.length;i+=10){
   const y=b[i+1];if(y<.27||y>2.7||b[i+9]===2||b[i+9]===13)continue;
   const u=half+Math.round(b[i]/cell),v=half+Math.round(b[i+2]/cell);
   if(u<5||v<5||u>=n-5||v>=n-5)continue;
   let p=u+v*n;
   height[p]=Math.max(height[p],Math.min(108,44+48*y));
  }
 }
 for(let i=0;i<height.length;i++)if(height[i]){
  for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){
   const f=Math.max(0,1-Math.sqrt(x*x+z*z)*.241),p=4*(i+x+z*n);
   data[p]=Math.min(data[p],255-Math.round(height[i]*f*f));
  }
 }
 return {data,half,cell}
}
export function groundShade(blocks){
 const {data,half,cell}=contactMap(blocks),map=new T.DataTexture(data,2*half,2*half,T.RGBAFormat);
 map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;return map
}
export function landscapeFinish(mat,fixed,u){
 const before=mat.onBeforeCompile,cache=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>cache+'-109-'+fixed;
 mat.onBeforeCompile=function(s,...args){
  before.call(this,s,...args);
  s.uniforms.track108=u.track108;s.uniforms.wind109=u.seconds;s.uniforms.lead108=u.hero;s.uniforms.height108=u.height108;
  s.vertexShader='varying vec3 point108; uniform float wind109;\n'+s.vertexShader.replace('#include <project_vertex>', 'point108=transformed;\n'+(fixed?`
   if(abs(kind-20.)<.1&&position.y>.08){
     float breeze=sin(wind109*1.577+.83*position.x+.71*position.z)+.38*cos(wind109*3.57+.942*position.z+position.y*2.4);
     transformed.xz+=vec2(.026,.014)*breeze*min(1.,.142+position.y*.31);
   }`:'')+'\n#include <project_vertex>');
  s.fragmentShader='varying vec3 point108; uniform sampler2D track108; uniform vec2 lead108; uniform float height108;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
  (fixed?`
   vec3 pt108=point108;
   vec3 anchor109=abs(inverseTransformDirection(normal,viewMatrix));
   vec2 uv109=anchor109.y>.53 ? pt108.xz:vec2(anchor109.x>anchor109.z?pt108.z:pt108.x,pt108.y);
   vec3 strata109=texture2D(track108,fract(uv109*.148+.17)).gba;
   vec3 bits109=texture2D(track108,fract(uv109*.653-.27)).gba;
   float strength109=1.-smoothstep(6.3,29.,length(vViewPosition));
   float grain109=(strata109.z-.45)*.68+(bits109.y-.5)*.59*strength109+(bits109.z-.45)*.45;
   if(abs(vKind-10.)<.18||abs(vKind-17.)<.12){
    float bands109=sin(17.*pt108.y+grain109*2.58+.42*uv109.x);
    float crag109=1.-smoothstep(.034,.185,abs(bands109-.96));
    outgoingLight*=clamp(1.+grain109*.81+.31*(strata109.y-.5)-.11*crag109,.42,1.48);
    outgoingLight*=mix(vec3(1.07,.991,.914),vec3(.832,.953,1.036),strata109.z);
   }else if(abs(vKind-7.)<.12){
    vec2 ray109=vec2(uv109.x+uv109.y*.018,uv109.y);
    float knot109=texture2D(track108,fract(ray109*.317)).g;
    outgoingLight*=mix(vec3(.609,.498,.381),vec3(1.39,1.44,1.32),mix(knot109,strata109.x,.44));
   }else if(abs(vKind-20.)<.12||abs(vKind-3.)<.12){
    float light109=smoothstep(.302,.739,.65*bits109.z+.35*bits109.y);
    outgoingLight*=mix(vec3(.62,.716,.687),vec3(1.39,1.229,1.096),light109);
    outgoingLight+=diffuseColor.rgb*.142*light109*anchor109.y;
   }else if(abs(vKind-18.)<.11||abs(vKind-19.)<.11||(pt108.y<.19&&abs(vKind)<.1)){
    float grit109=smoothstep(.707,.923,bits109.y)*strength109;
    outgoingLight*=clamp(.99+.58*grain109+.24*(strata109.y-.5)-.201*grit109,.52,1.421);
    outgoingLight+=diffuseColor.rgb*.068*grit109;
   }
   float ground108=1.-smoothstep(.12,1.37,pt108.y);
   vec2 sample108=pt108.xz/96.+.501953125;
   float contact108=texture2D(track108,sample108).r;
   float shade108=dot(pt108.xz-lead108,pt108.xz-lead108);
   float foot108=exp(-3.95*shade108/(1.+.7*height108))/(1.+height108);
   if(abs(vKind-13.)>.12&&abs(vKind-2.)>.12)outgoingLight*=mix(1.,contact108*(1.-.51*foot108),ground108);
   if(abs(vKind-20.)<.08||abs(vKind-3.)<.08){
     float mottled=sin(pt108.z*8.6+pt108.x*4.3)*cos(pt108.y*7.6-pt108.x*6.48);
     outgoingLight*=vec3(.886,.984,.857)*(.9+.168*mottled+.105*normal.y);
   }
   vec3 shadeFar108=vec3(.334,.443,.565)*(.119+min(1.,length(outgoingLight)));
   outgoingLight=mix(outgoingLight,shadeFar108,.52*smoothstep(14.,72.,length(vViewPosition)));
  `:`
   float edge108=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   if(abs(vKind-1.)<.12) {
     vec3 ref108=reflect(-normalize(vViewPosition),normal);
     float high108=smoothstep(.5,.79,abs(ref108.y+.23*ref108.x));
     outgoingLight=outgoingLight*.84+vec3(.192,.242,.314)*(high108*.41+edge108*.66)+diffuseColor.rgb*(.095+.26*edge108);
     float horizon109=exp(-abs(inverseTransformDirection(ref108,viewMatrix).y+.11)*9.);
     outgoingLight+=vec3(.611,.449,.226)*horizon109*(.084+.582*edge108)+diffuseColor.rgb*(.13+.62*horizon109);
   }else if(abs(vKind-6.)<.1){
     outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.09,.947,.902),.56)+vec3(.136,.045,.032)*edge108+diffuseColor.rgb*.068;
   }else if(abs(vKind-8.)<.1)outgoingLight*=.89+.14*normal.y;
  `)+ '\n#include <opaque_fragment>')
 };
}
export function skyline(sky){
 const old=sky.material.fragmentShader;
 sky.material.fragmentShader=old.replace('float shine=',`
   float plume=fractal(p*vec2(3.,4.)+vec2(23.,seconds*.008));
   day=mix(day,vec3(.157,.413,.768),.62*smoothstep(.005,.173,h));
   day+=vec3(.373,.35,.338)*smoothstep(.393,.76,plume*.52+cloud*.48);
   float shine=`).replace('gl_FragColor=vec4(',`
   vec2 az=normalize(d.xz+.00001);
   float crag=fractal(5.*az+4.)+.33*fractal(az*31.+17.)+.116*fractal(az*94.);
   float sierra=smoothstep(.002,.014,.32*crag+.045-d.y);
   vec3 mountains=mix(vec3(.308,.394,.502),vec3(.81,.872,.965),smoothstep(.165,.389,h+.077*plume));
   day=mix(day,mountains,sierra*.81);
   night=mix(night,vec3(.016,.029,.057),sierra*.84);
   gl_FragColor=vec4(`)
}

