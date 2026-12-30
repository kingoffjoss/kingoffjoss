import * as T from './three-runtime.js';
const common=(shader,uniforms)=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader='varying vec3 vLand;\nuniform vec2 hero;\n'+shader.vertexShader;
  shader.fragmentShader='varying vec3 vLand;\nuniform float dusk;\n'+shader.fragmentShader;
};
export function windSand(material,uniforms){
  material.onBeforeCompile=s=>{
    common(s,uniforms);
    s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float k = smoothstep(4.,20.,distance(position.xz,hero));
      transformed.y=mix(-.018,position.y,k);
      vLand=transformed;`);
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 v=vLand.xz;
      float drift=sin(v.x*1.13+v.y*.74)+.69*sin(v.y*2.12);
      float a=dot(v,vec2(11.,26.))+drift*3.+sin(v.y*.71+sin(v.x*.38))*6.;
      float wave=sin(a)+.265*sin(2.*a+.54);
      float crest=(1.-smoothstep(.38,3.4,fwidth(a)))*(.54+.43*sin(drift*2.+v.y*.44));
      diffuseColor.rgb *= (1.+wave*crest*.17)*mix(vec3(1.81,1.67,1.44),vec3(1.18,1.12,.99),dusk);
      diffuseColor.rgb += vec3(.05,.033,.019);
      float path=1.-smoothstep(.78,1.75,min(abs(v.x),abs(v.y)));
      diffuseColor.rgb*=1.-.16*path;
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal=normalize(normal+(mat3(viewMatrix)*vec3(.048,0.,.17))*(cos(a)+.56*cos(2.*a+.54))*crest);
    `);
  };
  return material;
}
export function sandstone(material,uniforms){
  material.onBeforeCompile=s=>{
    common(s,uniforms);
    s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      #ifdef USE_INSTANCING
      vLand=(instanceMatrix*vec4(position,1.)).xyz;
      #else
      vLand=position;
      #endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float strata = vLand.y+.052*sin(.77*vLand.x+vLand.z*.5)+.021*sin(vLand.z*3.4+vLand.x*1.9);
      float rim=.77+.13*sin(strata*7.2)+.06*sin(strata*38.)+.04*sin(strata*88.);
      diffuseColor.rgb=(diffuseColor.rgb+vec3(.032,.018,.011))*rim*mix(vec3(2.33,1.87,1.69),vec3(1.66,1.61,1.62),dusk);
      diffuseColor.rgb*=.76+.24*smoothstep(.0,.35,vLand.y);`);
  };
  return material;
}

// Posições, normais, cores e identificador de superfície chegam do animador original.
export function legacyMaterial(){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85});
  m.onBeforeCompile=s=>{
    s.vertexShader='attribute float kind; varying float vKind;\n'+s.vertexShader.replace('#include <color_vertex>',
      '#include <color_vertex>\nvKind=kind;vColor.rgb=pow(max(vColor.rgb,vec3(.001)),vec3(1.94));');
    s.fragmentShader='varying float vKind;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>',
      `#include <metalnessmap_fragment>
       if(abs(vKind-1.)<.1){metalnessFactor=.49;roughnessFactor=.29;}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
       if(abs(vKind-2.)<.1||abs(vKind-9.)<.1)totalEmissiveRadiance+=vColor.rgb*1.06;`);
  };
  return m;
}
export function gameMesh(data,mat,moving=false) {
  const geo=new T.BufferGeometry();
  const array=moving?new Float32Array(Math.max(327680,data.length*2)):data;
  const buffer=new T.InterleavedBuffer(array,10);
  if(moving)buffer.setUsage(T.DynamicDrawUsage);
  for(const [k,n,i] of [['position',3,0],['normal',3,3],['color',3,6],['kind',1,9]]){
    geo.setAttribute(k,new T.InterleavedBufferAttribute(buffer,n,i));
  }
  const o=new T.Mesh(geo,mat);
  o.castShadow=o.receiveShadow=true;o.frustumCulled=false;
  return o;
}
