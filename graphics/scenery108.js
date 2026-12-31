import * as T from './three-runtime.js';

// Campo de contato no solo. Uma passagem por cenário, sem leituras da GPU.
export function contactMap(blocks){
 const half=128,n=half*2,cell=.375,data=new Uint8Array(n*n*4).fill(255),height=new Uint8Array(n*n);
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
 mat.customProgramCacheKey=()=>cache+'-108-'+fixed;
 mat.onBeforeCompile=function(s,...args){
  before.call(this,s,...args);
  s.uniforms.track108=u.track108;s.uniforms.lead108=u.hero;s.uniforms.height108=u.height108;
  s.vertexShader='varying vec3 point108;\n'+s.vertexShader.replace('#include <project_vertex>', 'point108=transformed;\n#include <project_vertex>');
  s.fragmentShader='varying vec3 point108; uniform sampler2D track108; uniform vec2 lead108; uniform float height108;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
  (fixed?`
   vec3 pt108=point108;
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
   vec3 shadeFar108=vec3(.205,.288,.435)*(.15+min(1.,length(outgoingLight)));
   outgoingLight=mix(outgoingLight,shadeFar108,.22*smoothstep(19.,78.,length(vViewPosition)));
  `:`
   float edge108=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   if(abs(vKind-1.)<.12) {
     vec3 ref108=reflect(-normalize(vViewPosition),normal);
     float high108=smoothstep(.5,.79,abs(ref108.y+.23*ref108.x));
     outgoingLight=outgoingLight*.9+vec3(.192,.242,.314)*(high108*.64+edge108*.87)+diffuseColor.rgb*(.095+.26*edge108);
   }else if(abs(vKind-6.)<.1){
     outgoingLight+=vec3(.162,.061,.035)*edge108+diffuseColor.rgb*.062;
   }else if(abs(vKind-8.)<.1)outgoingLight*=.89+.14*normal.y;
  `)+ '\n#include <opaque_fragment>')
 };
}
export function skyline(sky){
 const old=sky.material.fragmentShader;
 sky.material.fragmentShader=old.replace('float shine=',`
   float plume=fractal(p*vec2(3.,4.)+vec2(23.,seconds*.008));
   day=mix(day,vec3(.21,.421,.724),.27*smoothstep(.0,.17,h));
   day+=vec3(.206,.205,.19)*smoothstep(.37,.79,plume*.52+cloud*.48);
   float shine=`).replace('gl_FragColor=vec4(',`
   vec2 az=normalize(d.xz+.00001);
   float crag=fractal(5.*az+4.)+.33*fractal(az*31.+17.)+.116*fractal(az*94.);
   float sierra=smoothstep(.002,.014,.32*crag+.045-d.y);
   vec3 mountains=mix(vec3(.308,.394,.502),vec3(.81,.872,.965),smoothstep(.165,.389,h+.077*plume));
   day=mix(day,mountains,sierra*.81);
   night=mix(night,vec3(.016,.029,.057),sierra*.84);
   gl_FragColor=vec4(`)
}

