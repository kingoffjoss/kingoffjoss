import * as T from './three-runtime.js';
// Os mapas são periódicos. RG codifica inclinação, B pigmentação e A microrrugosidade.
const grainCache=new Map();
const family={
 pelagem:'wolf hound fox hart ram cat panther bear tiger horse unicorn pegasus griffin bat wyvern',
 escama:'dragon void wyrm leviathan hydra snake serpent salamander chaos demon gargoyle vael1 vael2 chimera koi',
 pluma:'phoenix owl raven angel queen harpy fairy moth',
 pedra:'golem titan automaton crystal ice kraken',
 casca:'wasp spider snail scorpion crab beetle fungus flower slime ray'
};
export function relief(id){
 let k=id.replace(/^[pm]_/,'');
 let kind=Object.keys(family).find(name=>family[name].split(' ').includes(k))||'couro';
 return {skin:map(kind),steel:map('metal')}
}
function map(type){
 if(grainCache.has(type))return grainCache.get(type);
 const N=192,L=N*N,h=new Float32Array(L),rgb=new Uint8Array(L*4),{sin,cos,PI,floor,abs,sqrt}=Math;
 const wrap=(x,y)=>((x+N)%N)+N*((y+N)%N);
 let seed=17;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
 const noise=Float32Array.from({length:L},rand);
 const sample=(x,y,d)=>{
  let a=floor(x/d)*d,b=floor(y/d)*d,v=(x-a)/d,w=(y-b)/d;
  v=v*v*(3-2*v);w=w*w*(3-2*w);
  return (noise[wrap(a,b)]*(1-v)+noise[wrap(a+d,b)]*v)*(1-w)+(noise[wrap(a,b+d)]*(1-v)+noise[wrap(a+d,b+d)]*v)*w
 };
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=x+y*N,q=noise[i],s=sample(x,y,24),r=sample(x,y,6),f=sample(x,y,3),t=2*PI;
  let level=.47+.14*s+.105*r+.14*f+.098*q;
  if(type==='pelagem'){
   const v=x+3*sin(t*y/N)+1.5*r+2*s;
   level+=.203*sample(v,y*.125,2)+.19*sin(t*(v/4+y/16)+f*.6)+.105*cos(t*(v/3-y/24)+q)+.11*s;
  }else if(type==='escama'||type==='casca'){
   const u=x/24+.045*r,v=y/16+.07*s;
   let row=floor(v),z=0;
   for(let j=row-1;j<=row;j++){
    let a=u+.5*(j&1),m=a-Math.round(a),d=sqrt(4*m*m+.54*(v-j)**2);
    if(d<1)z=.11+.58*(1-d*d)+.17*Math.exp(-((d-.89)**2)*300)
   }
   level=level*.5+z*(type==='escama'?.93:.68);
  }else if(type==='pluma'){
   let a=(x%32)/32-.5;
   level+=.16*sin(t*(y/4+abs(a)*4)+r)+.23*cos(t*a)+.223*Math.exp(-a*a*801);
  }else if(type==='pedra'){
   level+=.42*s+.28*r+.12*f-.26*Math.exp(-abs(s+.15*r)*39)
  }else if(type==='metal'){
   level+=.12*sample(x,y*.0625,1)-.28*(abs(s+r*.14)<.012?1:0)+q*.07
  }else level+=.13*sin(t*x/4)*cos(t*y/4)+r*.19;
  h[i]=level
 }
 const byte=v=>Math.max(0,Math.min(255,Math.round(v*255)));
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=x+y*N,v=h[i],u=i*4;
  rgb[u]=byte(.5+.74*(h[wrap(x-1,y)]-h[wrap(x+1,y)]));
  rgb[u+1]=byte(.5+.74*(h[wrap(x,y-1)]-h[wrap(x,y+1)]));
  rgb[u+2]=byte(v);rgb[u+3]=byte((type==='metal'?.326:type==='casca'?.406:type==='escama'?.458:.745)+(.5-v)*.32)
 }
 const a=new T.DataTexture(rgb,N,N,T.RGBAFormat);
 a.wrapS=a.wrapT=T.RepeatWrapping;a.minFilter=T.LinearMipmapLinearFilter;a.magFilter=T.LinearFilter;
 a.generateMipmaps=true;a.needsUpdate=true;grainCache.set(type,a);return a
}
export function weave(shader,params){
 const m=relief(params);
 shader.uniforms.skinRelief={value:m.skin};shader.uniforms.steelRelief={value:m.steel};
 shader.vertexShader='varying vec3 restN;\n'+shader.vertexShader.replace('localPoint=position;', 'restN=normal;localPoint=position;');
 shader.fragmentShader='uniform sampler2D skinRelief,steelRelief; varying vec3 restN;\n'+shader.fragmentShader
 .replace('float ink=',`
 vec3 blend=pow(abs(restN),vec3(4.));
 blend/=max(.001,dot(blend,vec3(1.)));
 float ink=`)
 .replace('vec3 p=localPoint;',`
 vec3 p=localPoint;
 vec3 pTex=p*1.085;
 vec4 surf=texture2D(skinRelief,pTex.zy)*blend.x+texture2D(skinRelief,pTex.xz)*blend.y+texture2D(skinRelief,pTex.xy)*blend.z;
 vec4 iron=texture2D(steelRelief,vec2(pTex.x+.52*pTex.z,pTex.y+pTex.z*.41));
 vec4 finish107=mix(surf,iron,metal);
 float textureWeight=(1.-lume)*(ink==7.?.52:1.);
 vec2 slope=(finish107.xy-.5)*textureWeight;
 `)
 .replace('1.+.083*grooves+.065*grain','1.+(.037*grooves+.042*grain+.91*(finish107.b-.51))*textureWeight')
 .replace('roughnessFactor=.66-.35*metal+.055*grain;', 'roughnessFactor=clamp(finish107.a+.033*grain,.19,.94);')
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 tangent107=normalize(cross(normal,abs(normal.y)>.972?vec3(1,0,0):vec3(0,1,0)));
 normal=normalize(normal+(.52-.21*metal)*(tangent107*slope.x+cross(tangent107,normal)*slope.y));`)
}

