import * as T from './three-runtime.js';
import { legacyMaterial } from './materials.js';

// Projeção em coordenadas de mundo para manter a escala entre lotes e edifícios.
function material(maps,uniforms,fixed){
  const mat=legacyMaterial(), compile=mat.onBeforeCompile;
  const pbr=Object.keys(maps).length===6;
  mat.customProgramCacheKey=()=> 'winter-'+fixed+'-'+pbr;
  mat.onBeforeCompile=s=>{
    compile(s);
    Object.assign(s.uniforms,uniforms);
    for(const [id,map] of Object.entries(maps))s.uniforms[id]={value:map};
    s.vertexShader='varying vec3 vP,vN;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vP=position;vN=normal;');
    s.fragmentShader=(fixed&&pbr?'#define ARCHITECTURE\n':'')+`
      varying vec3 vP,vN;
      uniform float seconds,dusk;
      uniform vec2 hero;
      uniform mat4 mirrorVP;
      uniform sampler2D mirrorMap;
      uniform float mirrorOn;
      #ifdef ARCHITECTURE
      uniform sampler2D laje_Diffuse,laje_nor_gl,laje_Rough,tabua_Diffuse,tabua_nor_gl,tabua_Rough;
      #endif
      float randF(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
      float flurry(vec2 v){
        vec2 a=floor(v),b=fract(v);b=b*b*(3.-2.*b);
        return mix(mix(randF(a),randF(a+vec2(1,0)),b.x),mix(randF(a+vec2(0,1)),randF(a+vec2(1)),b.x),b.y);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 N=normalize(vN);
      bool water=abs(vKind-4.)<.1;
      bool metal=abs(vKind-1.)<.1;
      vec2 u=vP.xz;
      vec3 bump=vec3(0.);
      float gloss=.85;
      vec3 wetLight=vec3(0.);
      if(water){
        vec2 ripples=vec2(sin(u.x*16.+u.y*5.+seconds)+sin(u.x*30.-u.y*26.+seconds*2.7),
           sin(u.y*25.-seconds*2.8+sin(u.x*4.))+sin(u.x*21.+u.y*42.-seconds*2.));
        bump=vec3(ripples.x,0.,ripples.y)*.058;
        vec3 view=normalize(cameraPosition-vP);
        float f=pow(1.-abs(dot(view,normalize(N+bump))),2.);
        vec3 refl=mix(vec3(.57,.77,.88),vec3(.055,.12,.21),dusk);
        if(mirrorOn>.5 && vP.y<.65){
          vec4 clip=mirrorVP*vec4(vP,1.);
          vec2 coord=clip.xy/clip.w*.5+.5+ripples*.004;
          if(clip.w>0.&&min(coord.x,coord.y)>.01&&max(coord.x,coord.y)<.99)
            refl=mix(refl,texture2D(mirrorMap,coord).rgb,.84);
        }
        float foam=smoothstep(1.54,1.99,ripples.y)*.25;
        wetLight=refl*(.19+.53*f)+vec3(.56,.86,1.)*(foam+.028)*(1.-dusk*.5);
        diffuseColor.rgb=mix(vec3(.023,.145,.176),vec3(.32,.77,.91),smoothstep(.36,1.9,vP.y));gloss=.1;
      }
      #ifdef ARCHITECTURE
      else if(vKind<.45||abs(vKind-7.)<.12||abs(vKind-8.)<.12){
        bool ground=vP.y<.07&&abs(N.y)>.68;
        bool wood=!ground&&(abs(vKind-7.)<.1||vColor.r>vColor.b*2.04);
        vec2 uv=abs(N.y)>.56?u:abs(N.x)>abs(N.z)?vP.zy:vP.xy;
        vec2 tc=uv*.195;
        vec2 d;
        float snow=0.;
        float ice=flurry(u*.82)*.66+flurry(u*3.25)*.25+flurry(u*13.)*.09;
        if(wood){
          vec2 timber=uv.yx*vec2(.31,.57);
          diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(tabua_Diffuse,timber).rgb,.76)*vec3(1.12,.81,.63);
          d=(texture2D(tabua_nor_gl,timber).gr-.5)*.68;
          gloss=texture2D(tabua_Rough,timber).r;
        }else{
          vec3 rock=texture2D(laje_Diffuse,tc).rgb;
          d=texture2D(laje_nor_gl,tc).rg-.5;
          gloss=.85*texture2D(laje_Rough,tc).r;
          if(ground){
            vec2 paving=u*vec2(.91,1.31);paving.x+=.5*mod(floor(paving.y),2.);
            vec2 border=.5-abs(fract(paving)-.5);
            float seam=min(border.x,border.y*.71);
            float gap=smoothstep(.0,max(.018,fwidth(seam)),seam);
            diffuseColor.rgb=(rock+.032)*vec3(1.22,1.11,1.03)*(.76+.34*randF(floor(paving)))*(.54+.46*gap);
            snow=smoothstep(.59,.75,ice+(vP.y<.001?.42:-.035));
            gloss*=.78+.26*ice;
          }else diffuseColor.rgb=mix(diffuseColor.rgb,rock*vec3(.94,.899,.82),.52);
        }
        if(!ground)snow=smoothstep(.955,1.32,abs(N.y)*.84+ice*.7)*smoothstep(.09,.41,vP.y);
        gloss=mix(gloss,.6,snow);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.918,.999)*(.87+.22*ice),snow);
        if(ground)diffuseColor.rgb*=1.-.54*exp(-1.87*dot(u-hero,u-hero));
        bump=(abs(N.y)>.56?vec3(d.x,0.,d.y):abs(N.x)>abs(N.z)?vec3(.0,d.y,d.x):vec3(d,.0))*(1.-.86*snow);
      }
      #endif
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal=normalize(normal+mat3(viewMatrix)*bump);
      roughnessFactor=metal?.25:clamp(gloss,.1,1.);
      if(metal)metalnessFactor=.8;
    `).replace('#include <opaque_fragment>',`if(water)outgoingLight+=wetLight;
      if(metal)outgoingLight+=vColor.rgb*mix(.285,.17,dusk);
      if(abs(vKind-9.)<.1||abs(vKind-2.)<.1)outgoingLight+=vColor.rgb*(-.35+dusk*.76);
      #include <opaque_fragment>`);
  };
  return mat;
}

// A câmera refletida usa a projeção real da partida, com atualização limitada nos celulares.
function reflection(renderer,scene,camera,uniforms){
  const plane=new T.Plane(new T.Vector3(0,1,0),-.052);
  const reflected=camera.clone(), vp=new T.Matrix4();
  const target=new T.WebGLRenderTarget(448,256,{depthBuffer:true});
  let frame=0;
  Object.assign(uniforms,{mirrorMap:{value:null},mirrorOn:{value:0},mirrorVP:{value:vp}});
  return {
    draw(f,quality){
      const {eye,focus,x,z,well}=f;
      if(quality==='low'||(Math.abs(x-6.11)>22&&!well)){
        uniforms.mirrorOn.value=0;return;
      }
      if(frame++%(quality==='ultra'?2:5)&&uniforms.mirrorOn.value)return;
      const clip=renderer.clippingPlanes,rt=renderer.getRenderTarget(),old=renderer.shadowMap.autoUpdate;
      reflected.position.set(eye[0],.09-eye[1],eye[2]);
      reflected.up.set(0,-1,0);reflected.lookAt(focus[0],.09-focus[1],focus[2]);
      reflected.projectionMatrix.copy(camera.projectionMatrix);
      reflected.updateMatrixWorld();
      vp.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
      uniforms.mirrorMap.value=null;uniforms.mirrorOn.value=0;
      try{
        renderer.shadowMap.autoUpdate=false;
        renderer.clippingPlanes=[plane];renderer.setRenderTarget(target);
        renderer.render(scene,reflected);
      }finally{
        renderer.setRenderTarget(rt);renderer.clippingPlanes=clip;renderer.shadowMap.autoUpdate=old;
      }
      uniforms.mirrorMap.value=target.texture;uniforms.mirrorOn.value=1;
    },
    dispose(){target.dispose()}
  };
}
function runes(scene){
  const root=new T.Group(),v=[];
  const arc=(a,r,b,s)=>v.push(r*Math.cos(a),0,r*Math.sin(a),s*Math.cos(b),0,s*Math.sin(b));
  const tau=Math.PI*2;
  for(let i=0;i<128;i++)for(const r of [.721,.742,.937,.958])arc(i*tau/128,r,(i+1)*tau/128,r);
  for(let i=0;i<36;i++){
    const a=i*tau/36;
    const top=i%3===0?1.064:.904;
    arc(a-.035,.785,a,top);arc(a,top,a+.034,.785);
    if(i%3===0){arc(a-.045,.81,a,.71);arc(a,.71,a+.045,.81)}
    else arc(a-.02,.85,a+.023,.85);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
  for(const [color,scale] of [[0xe0abff,1],[0xffbf58,.91]]){
    const ring=new T.LineSegments(geo,new T.LineBasicMaterial({color,transparent:true,opacity:.78,blending:T.AdditiveBlending,depthWrite:false}));
    ring.scale.setScalar(scale);root.add(ring);
  }
  scene.add(root);return root;
}

// Cordilheiras contínuas. As dobras da encosta e a altitude definem a linha da neve.
function range(scene){
  const pos=[],colors=[],idx=[],tau=Math.PI*2,cols=288,rows=18;
  const rock=new T.Color(0x536073),snow=new T.Color(0xdce9ef),c=new T.Color();
  for(let j=0;j<=rows;j++){
    for(let i=0;i<=cols;i++){
      const t=i*tau/cols,s=j/rows,u=t+.015*Math.sin(t*9+s*2);
      const spine=1-Math.abs(Math.sin(9*u+1.8*Math.cos(u*7)));
      const r=79+34*s+6*Math.cos(u*7)+4*Math.sin(u*28+s*2)+1.46*Math.cos(u*83+s*2.3);
      const elevation=s*(17+13*spine+6*Math.sin(u*14.0)+4*Math.sin(u*25)+1.68*Math.cos(u*77))-4;
      pos.push(Math.cos(t)*r,elevation,Math.sin(t)*r);
      const frost=T.MathUtils.smoothstep(elevation+Math.cos(u*68+s*3)*3.9,11,15.7);
      c.copy(rock).lerp(snow,frost).multiplyScalar(.81+.18*Math.sin(36*t+3.5*s));colors.push(c.r,c.g,c.b);
      if(i<cols&&j<rows){let a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1)}
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
  const peaks=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:1}));
  scene.add(peaks);
}

function fx(scene,uniforms){
  range(scene);
  const rune=runes(scene);
  const points=(count,color,size,smoke=false)=>{
    const geo=new T.BufferGeometry(),positions=new T.Float32BufferAttribute(new Float32Array(count*3),3);
    geo.setAttribute('position',positions);
    const mat=new T.PointsMaterial({color,size,transparent:true,opacity:smoke?.14:.86,depthWrite:false,
      blending:smoke?T.NormalBlending:T.AdditiveBlending});
    mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
      'diffuseColor.a*=1.-smoothstep(.045,.49,length(gl_PointCoord-.5));\n#include <opaque_fragment>')};
    const o=new T.Points(geo,mat);scene.add(o);o.frustumCulled=false;
    return (where,t,factor,update)=>{
      o.visible=!!where;if(!where)return;
      o.position.fromArray(where);
      const n=Math.ceil(count*factor);geo.setDrawRange(0,n);
      for(let i=0;i<n;i++)positions.setXYZ(i,...update(i,t));
      positions.needsUpdate=true;
    };
  };
  const spray=points(124,0xa4f4ff,.044),sparks=points(33,0xff9a32,.047),smoke=points(14,0x9398aa,.34,true);
  let lit=false,flow=false;
  function tick(f,lights,quality){
    const {x,z,well,camp,tm:t,air,night}=f;
    const density=quality==='low'?.3:quality==='medium'?.68:1;
    lit=!!camp;flow=!!well;
    rune.position.set(x,Math.abs(x-6.11)<3.3?.207:.092,z);
    rune.visible=air<.19;rune.children[0].rotation.y=t*.22;rune.children[1].rotation.y=-t*.14;
    const lamp=(where,y,color,intensity,distance,flicker=false)=>{
      lights.push({position:new T.Vector3(...where).add(new T.Vector3(0,y,0)),color,intensity,distance,flicker});
    };
    if(well)lamp(well,1.85,0x8feeff,1.3+night*1.7,4.1);
    if(camp)lamp(camp,.67,0xff7b29,3,12,true);
    spray(well,t,density,(i,t)=>{
      const a=i*2.399,q=(t*1.21+i*.61803)%1;
      const r=.089+(.64+.053*Math.sin(i*7))*q;
      return [Math.cos(a)*r,2.023+q*.83-2.407*q*q,Math.sin(a)*r];
    });
    sparks(camp,t,density,(i,t)=>{
      const q=(i*.7849+t*(.58+.16*Math.cos(i)))%1;
      return [.21*Math.cos(i*2+t)+q*q*.24,.4+q*1.7,.18*Math.sin(i*5+t)];
    });
    smoke(camp,t,density,(i,t)=>{
      const q=(i*.319+t*.38)%1;
      return [.13*Math.cos(i*7+t)+q*.51,.52+2*q,.146*Math.cos(i+t*.54)];
    });
  }
  return {tick,stats:()=>({hearth:lit,fountain:flow,reflections:!!uniforms.mirrorOn.value})};
}
export const winter={material,fx,reflection};

