import * as T from './three-runtime.js';
import {legacyMaterial} from './materials.js';

// Coordenadas globais nas faces do terreno, com tangentes apropriadas a cada projeção.
export function surface(maps,uniforms,fixed){
  const mat=legacyMaterial(),compile=mat.onBeforeCompile;
  const rock=Object.keys(maps).length===9;
  mat.customProgramCacheKey=()=> 'mine-103-'+fixed+'-'+rock;
  mat.onBeforeCompile=s=>{
    compile(s);
    Object.assign(s.uniforms,uniforms);
    if(rock)for(const [id,map] of Object.entries(maps))s.uniforms[id]={value:map};
    s.vertexShader='varying vec3 vP,vN;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vP=position;vN=normal;');
    s.fragmentShader=(rock?'#define GALLERY\n':'')+`
      varying vec3 vP,vN;
      uniform float seconds;
      #ifdef GALLERY
      uniform sampler2D bounceMap;
      uniform sampler2D laje_Diffuse,laje_nor_gl,laje_Rough;
      uniform sampler2D tabua_Diffuse,tabua_nor_gl,tabua_Rough;
      uniform sampler2D rocha_Diffuse,rocha_nor_gl,rocha_Rough;
      #endif
    `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      #ifdef GALLERY
      vec3 N=abs(vN);
      vec3 U=vec3(1,0,0),V=vec3(0,1,0);
      if(N.y>max(N.x,N.z))V=vec3(0,0,1);
      else if(N.x>N.z)U=vec3(0,0,1);
      vec2 uvM=vec2(dot(U,vP),dot(V,vP));
      vec3 albedo=vec3(1.);vec2 bumpM=vec2(0.);float roughM=.46;
      if(abs(vKind-10.)<.2){
        uvM*=.28;
        albedo=texture2D(rocha_Diffuse,uvM).rgb;
        albedo=mix(albedo,vec3(dot(albedo,vec3(.299,.587,.114))),.69);
        albedo*=vec3(5.9,6.5,7.4);
        bumpM=texture2D(rocha_nor_gl,uvM).xy-.5;
        roughM=texture2D(rocha_Rough,uvM).r;
      }else if(abs(vKind-11.)<.2){
        uvM*=.34;
        albedo=texture2D(laje_Diffuse,uvM).rgb*vec3(3.8,3.66,3.54);
        bumpM=texture2D(laje_nor_gl,uvM).xy-.5;
        roughM=texture2D(laje_Rough,uvM).r;
      }else if(abs(vKind-7.)<.2){
        uvM*=vec2(.77,.39);
        albedo=texture2D(tabua_Diffuse,uvM).rgb*vec3(3.7,4.9,6.4);
        bumpM=texture2D(tabua_nor_gl,uvM).xy-.5;
        roughM=texture2D(tabua_Rough,uvM).r;
      }
      diffuseColor.rgb*=albedo;
      diffuseColor.rgb*=1.-.34*smoothstep(3.8,5.7,vP.y);
      #endif
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      #ifdef GALLERY
      normal=normalize(normal+mat3(viewMatrix)*(U*bumpM.x+V*bumpM.y)*1.46);
      if(vKind>6.5)roughnessFactor=clamp(roughM*.8+.165,.44,.98);
      #endif
    `).replace('#include <opaque_fragment>',`
      if(abs(vKind-13.)<.1){
        float rim=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
        float grain=sin(dot(vP,vec3(18.,8.,11.))+seconds);
        outgoingLight+=vColor.rgb*(.5+rim*.8+.153*grain);
      }
      #ifdef GALLERY
      vec2 pools=texture2D(bounceMap,vP.xz/48.+.5).rg;
      vec3 reflected=pools.x*vec3(.89,.409,.165)+pools.y*vec3(.041,.48,.76);
      outgoingLight+=diffuseColor.rgb*reflected*(1.-.15*abs(vP.y-1.9));
      #endif
      if(abs(vKind-15.)<.1)outgoingLight+=vColor.rgb*(.59+.23*sin(vP.y*4.+seconds*1.6));
      if(abs(vKind-9.)<.1)outgoingLight+=vColor.rgb*.43;
      #include <opaque_fragment>`);
  };
  return mat;
}

// Uma única chamada para a névoa luminosa, as chamas e as fagulhas da galeria.
export function effects(scene,uniforms){
  // Projeção de luz indireta calculada só na troca de galeria. Não multiplica as luzes por fragmento.
  const n=192, pixels=new Uint8Array(n*n*4);
  const map=new T.DataTexture(pixels,n,n,T.RGBAFormat);
  map.minFilter=map.magFilter=T.LinearFilter;
  uniforms.bounceMap={value:map};
  let last;
  function project(seams){
    pixels.fill(0);
    for(const [kind,x,,z] of seams){
      const u=x*4+n/2,v=z*4+n/2,cold=kind==='blue',r=cold?9:17;
      for(let i=Math.max(0,Math.floor(u-r));i<=Math.min(n-1,u+r);i++){
        for(let j=Math.max(0,Math.floor(v-r));j<=Math.min(n-1,v+r);j++){
          const w=Math.max(0,1-((i-u)**2+(j-v)**2)/(r*r));
          const a=4*(i+j*n)+Number(cold);
          pixels[a]=Math.min(255,pixels[a]+219*w*w)
        }
      }
    }
    map.needsUpdate=true;last=seams
  }
  const geo=new T.BufferGeometry(),limit=420;
  const pos=new T.BufferAttribute(new Float32Array(limit*3),3);
  const attrs=new T.BufferAttribute(new Float32Array(limit*4),4);
  geo.setAttribute('position',pos);geo.setAttribute('tint',attrs);
  const fire=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec4 tint;
      varying vec4 lightM;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp(tint.a*580./max(1.,gl_Position.w),1.,220.);
        lightM=vec4(tint.rgb,tint.a);
      }`,
    fragmentShader:`
      varying vec4 lightM;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        if(lightM.a>.16&&lightM.a<.4)p.x*=2.2;
        float m=max(1.-length(p),0.);
        gl_FragColor=vec4(lightM.rgb,m*m);
      }`
  });
  const flame=new T.Points(geo,fire);flame.frustumCulled=false;scene.add(flame);
  let count=0;
  function point(x,y,z,r,g,b,d){
    if(count>=limit)return;
    pos.setXYZ(count,x,y,z);attrs.setXYZW(count,r,g,b,d);count++
  }
  function tick(f,emitters,q,hidden){
    count=0;
    if(last!==f.blocks.seams)project(f.blocks.seams);
    const tm=uniforms.seconds.value;
    function shine(kind,x,y,z){
      const d=Math.hypot(f.x-x,f.z-z);
      if(d>23)return;
      const hot=kind==='fire',amber=kind==='amber',t=tm+x-z,w=.93+.07*Math.sin(17*t);
      emitters.push({position:new T.Vector3(x,y,z),color:hot?0xffb96a:amber?0xffab41:0x38c3ff,
        distance:hot?8:amber?5:4,intensity:hot?6.72*w:amber?8.2:2.34,flicker:hot});
      if(hot){
        point(x,y,z,.831,.391,.113,1.48*w);
        point(x+.027*Math.sin(7*t),y,z,1.33,.815,.38,.34*w);
        for(let i=0;i<(q==='low'?1:6);i++){
          let h=(tm*.67+.173*i+.6*Math.abs(x))%1;
          point(x+h*.17*Math.sin(t*3+i),y+h*.95,z+h*.16*Math.cos(t*2+i),1.6,.82,.19,.064*(1-h))
        }
      }else if(amber)point(x,y,z,.96,.413,.073,2.27);
      else point(x,y,z,.022,.39,.78,.94)
    }
    for(const [x,y,z] of f.ores)shine('amber',x,y,z);
    for(const [kind,x,y,z,index] of f.blocks.seams){
      if(!hidden.has(f.blocks[index]))shine(kind,x,y,z)
    }
    geo.setDrawRange(0,count);pos.needsUpdate=attrs.needsUpdate=true
  }
  return {tick,dispose:()=>map.dispose(),stats:()=>({glows:count})};
}
// Teste no plano vertical que vai dos pés até a câmera. O centro da parede pode
// ficar abaixo do raio mesmo quando a borda mais próxima ainda oculta o herói.
export function obscuresHero(box,eye,x,y,z){
  if(!box)return false;
  const feet=[x,y+.05,z];
  let start=.012,end=1;
  for(let i=0;i<3;i++){
    const margin=i===1?0:.31;
    const a=box.min.getComponent(i)-margin-feet[i],b=box.max.getComponent(i)+margin-feet[i];
    const d=eye[i]-feet[i];
    if(Math.abs(d)<1e-6){
      if(a>0||b<0)return false
    }else{
      start=Math.max(start,Math.min(a/d,b/d));
      end=Math.min(end,Math.max(a/d,b/d));
      if(start>end)return false
    }
  }
  return true;
}

