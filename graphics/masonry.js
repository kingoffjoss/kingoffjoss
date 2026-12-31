import {legacyMaterial} from './materials.js';

// Coordenadas globais nas faces do terreno, com tangentes apropriadas a cada projeção.
export function masonry(maps,uniforms,fixed,citadel=false){
  const mat=legacyMaterial(),compile=mat.onBeforeCompile;
  const rock=Object.keys(maps).length===9;
  mat.customProgramCacheKey=()=> 'masonry-104-'+citadel+'-'+fixed+'-'+rock;
  mat.onBeforeCompile=s=>{
    compile(s);
    Object.assign(s.uniforms,uniforms);
    if(rock)for(const [id,map] of Object.entries(maps))s.uniforms[id]={value:map};
    s.vertexShader='varying vec3 vP,vN;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vP=position;vN=normal;');
    if(citadel&&fixed){
      s.vertexShader='uniform float seconds;\n'+s.vertexShader.replace('vP=position;',`vP=position;
        if(kind>16.&&kind<16.95){
          float tip=kind-16.;
          transformed.z+=tip*.27*sin(position.x*3.5+seconds*3.+position.z);
          transformed.y+=tip*.06*cos(position.x*4.+seconds*2.7);
        }`);
    }
    s.fragmentShader=(citadel?'#define CITADEL\n':'')+(rock?'#define GALLERY\n':'')+`
      varying vec3 vP,vN;
      uniform float seconds,dusk;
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
      if(abs(vKind-10.)<.2||abs(vKind-17.)<.1||abs(vKind-14.)<.1){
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
      #ifdef CITADEL
      if(abs(vKind-17.)<.1){
        vec2 course=vec2(dot(U,vP)*1.02,dot(V,vP)*2.14);
        course.x+=.5*mod(floor(course.y),2.);
        float tone=fract(sin(dot(floor(course),vec2(74.7,31.4)))*2749.73);
        vec2 edge=fract(course)-.5;
        vec2 m=smoothstep(vec2(.005),vec2(.024,.044),.5-abs(edge));
        float seam=m.x*m.y;
        albedo=(.347+.613*albedo)*(.8+tone*.29)*(.49+.51*seam);
        bumpM=bumpM*.43+sign(edge)*(1.-m)*.14;
        albedo*=.64+.36*smoothstep(0.,.76,vP.y);
      }
      if(abs(vKind-14.)<.1){
        float row=fract(vP.y*3.85);
        albedo=(.65+.33*albedo)*(.6+.4*smoothstep(.0,.22,row));bumpM*=.37;roughM=.64;
      }
      if(abs(vKind-11.)<.1){ 
        vec2 slab=vec2(vP.x/1.72,vP.z/1.185);
        slab.x+=.42*mod(floor(slab.y),2.);
        vec2 inset=fract(slab)-.5;
        vec2 border=smoothstep(vec2(.001),vec2(.013,.018),.5-abs(inset));
        float slabTone=.89+.17*fract(sin(dot(floor(slab),vec2(17.13,5.76)))*2752.);
        albedo=(.52+.41*albedo)*vec3(.89,.926,.904)*slabTone*(.39+.61*border.x*border.y);
        bumpM=bumpM*.45+sign(inset)*(1.-border)*.234;
        roughM=.72; }
      if(abs(vKind-7.)<.1){ albedo*=vec3(.96,.91,.85);bumpM*=.69; }
      diffuseColor.rgb*=albedo;
      #else
      diffuseColor.rgb*=albedo;
      diffuseColor.rgb*=1.-.34*smoothstep(3.8,5.7,vP.y);
      #endif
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
      #ifdef CITADEL
      if(abs(vKind-9.)<.1)outgoingLight+=vColor.rgb*dusk*1.3;
      if(abs(vKind-1.)<.1){
        float rim=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
        outgoingLight+=pow(rim,3.)*mix(vec3(.185,.14,.091),vec3(.04,.06,.115),dusk);
      }
      #elif defined(GALLERY)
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

