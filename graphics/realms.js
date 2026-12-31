import * as T from './three-runtime.js';
import {masonry} from './masonry.js?v=104';
export {obscuresHero} from './masonry.js?v=104';

const floors=['slab','meadow','moss','autumn','sand','snow','wet','coast','rock','lava','dark','glass','quarry'];
export function prepare(u,sky,dust){
  Object.assign(u,{surfaceId:{value:0},spark:{value:new T.Color()},horizon:{value:new T.Color()},variation:{value:0}});
  sky.material.fragmentShader='uniform vec3 horizon;\n'+sky.material.fragmentShader.replace('mix(day,night,dusk)','mix(mix(day,horizon,.47*(1.-smoothstep(.0,.33,h))),night,dusk)');
  dust.material.fragmentShader='uniform vec3 spark;\n'+dust.material.fragmentShader.replace('vec3(1.,.628,.19)','spark');
}
export function apply(s,u,sky,scene){
  u.surfaceId.value=floors.indexOf(s.floor);
  u.spark.value.set('#'+s.glow);
  u.horizon.value.set('#'+s.haze);
  u.variation.value=s.seed*.52;
  u.ice.value=+(s.floor==='snow');
  sky.visible=!s.roof;
  scene.background=s.roof?new T.Color('#'+s.haze).multiplyScalar(.14):null;
}
export function surface(maps,u,fixed){
  const mat=masonry(maps,u,fixed,true),compile=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=> 'region105-'+fixed;
  mat.onBeforeCompile=shader=>{
    compile(shader);
    // Projeção em espaço do mundo para preservar a escala entre blocos vizinhos.
    const code=`
      float ripple=sin(vP.x*3.4+seconds*1.57+sin(vP.z*4.3))+sin(vP.z*6.6-seconds*1.9+vP.x);
      #ifdef GALLERY
      if(abs(vKind-20.)<.1)diffuseColor.rgb*=1.12+.16*sin(vP.y*3.122+vP.x*.998);
      if(abs(vKind-18.)<.1||abs(vKind-19.)<.1){
        vec2 p=vP.xz;
        vec2 terr=p*.178;
        vec2 st=p*.352+variation;
        float wear=texture2D(laje_Rough,st).r;
        float grain=texture2D(rocha_Diffuse,terr).g;
        vec2 bump=texture2D(rocha_nor_gl,terr).xy-.5;
        float tone=clamp(.51+grain*2.32+wear*.3,.45,1.6);
        vec3 detail=vec3(tone);
        roughM=.86;bumpM=bump*.52;
        if(vKind>18.5) {
          detail*=.855+texture2D(laje_Diffuse,st).rgb*.75;
          bumpM*=.4;
        }else if(surfaceId<.5||surfaceId>9.5){
          vec2 uv=p*.763;uv.y+=.5*mod(floor(uv.x),2.);
          vec2 cuts=abs(fract(uv)-.5);
          float edge=smoothstep(.475,.498,max(cuts.x,cuts.y));
          detail=(vec3(.606)+texture2D(laje_Diffuse,st).rgb*1.36)*tone*(1.-edge*.31);
          bumpM=(texture2D(laje_nor_gl,st).xy-.5)*.69;
          roughM=surfaceId==11.? .21:.63;
          if(surfaceId==11.)detail+=vec3(.072,.082,.144)*(.5+.5*ripple);
        }else if(surfaceId<3.5){
          float turf=sin(p.x*.83+sin(p.y*.84))+sin(p.y*1.32+sin(p.x*1.76))+grain*6.;
          vec3 dry=surfaceId>2.5?vec3(1.57,.96,.52):vec3(1.18,1.,.66);
          detail*=mix(vec3(.68,.914,.676),dry,smoothstep(-.6,1.47,turf));
          float blades=texture2D(laje_Diffuse,p*.89).r;
          
          float moss=texture2D(rocha_Rough,p*.077+variation*.29).g;
          float sprig=texture2D(laje_Diffuse,p*.47+grain).g;
          float path=smoothstep(.41,.9,.3+.38*moss+.27*sin(.29*p.x+1.91*cos(.422*p.y+variation))+sprig*.55);
          detail*=.78+.74*blades+.15*sprig;
          detail*=mix(vec3(.84,1.05,.84),surfaceId>2.5?vec3(1.36,.86,.69):vec3(1.29,1.,.71),.83*path);
          bumpM+=.43*(texture2D(laje_nor_gl,p*.42).xy-.5);
          roughM=.81+.1*path;
 
        }else if(surfaceId<5.5){
          float dune=sin(17.*p.x+2.13*sin(p.y*1.15)+p.y*2.);
          bumpM+=vec2(.096*dune,.012);
          detail=mix(vec3(1.),detail,.68)*(.987+.082*dune);
          if(surfaceId==5.){roughM=.55;detail*=vec3(1.,1.02,1.08);}
        }else if(surfaceId<7.5){
          float pool=smoothstep(.061,.191,grain+.023*ripple);
          detail*=mix(vec3(.86,.75,.53),vec3(.56,.86,1.06),pool);
          roughM=mix(.82,.122,pool);bumpM=mix(bumpM,vec2(ripple*.065),pool);
        }else if(surfaceId==9.){
          float r=sin(p.x*1.29+sin(p.y*1.77)+.615*sin(p.x*4.))+sin(p.y*2.+sin(p.x*1.61)+grain);
          float vein=(1.-smoothstep(.01,.11,abs(r)))*smoothstep(.03,.136,grain);
          diffuseColor.rgb+=spark*vein*(.945+.232*ripple);
        }
        
        if(surfaceId>=8.){
          vec2 cell=p*.236+vec2(variation,variation*.63);
          vec2 sampleAt=cell+.075*bump;
          float dust=texture2D(rocha_Rough,sampleAt*.44).g;
          float seam=texture2D(laje_Rough,sampleAt).r;
          float mineral=smoothstep(.62,.89,(seam+dust)*.5+.16*sin(cell.y*2.4));
          float edge107=(1.-smoothstep(.01,.112,abs(sin(1.1*p.x+6.*grain+.84*sin(1.5*p.y))+sin(1.46*p.y)))) * mineral;
          detail*=mix(vec3(.81+.29*seam),vec3(1.07)+spark*.44,mineral);
          detail*=1.-.23*edge107;
          bumpM+=.31*(texture2D(rocha_nor_gl,cell*1.85).xy-.5);
          roughM=mix(roughM, .34, mineral*.85);
          if(surfaceId==11.||surfaceId==10.) diffuseColor.rgb+=spark*(.04*mineral+.36*edge107);
        }
        
        float pebble108=texture2D(rocha_Diffuse,p*.355+.351*grain).g;
        float cracks108=texture2D(laje_Rough,p*.253+variation).g;
        vec2 relief108=texture2D(rocha_nor_gl,p*.339).xy-.5;
        float trace108=clamp(.719+.943*pebble108+.246*cracks108,.64,1.4);
        if(surfaceId==1.||surfaceId==2.||surfaceId==3.){
          trace108*=.842+.19*smoothstep(.08,.22,pebble108)+.084*sin(.82*p.y+2.2*pebble108);
          detail*=mix(vec3(.769,1.034,.731),vec3(1.142,.918,.62),smoothstep(.432,.774,cracks108));
        }
        if(surfaceId==5.)detail=mix(detail,vec3(1.13,1.18,1.24),.34);
        bumpM+=relief108*.395;
        diffuseColor.rgb*=detail*trace108;
      }
      #ifdef STATIC_REALM
      if(abs(vKind)<.1){
        vec2 sampleAt=uvM*.312;
        vec3 tex=texture2D(rocha_Diffuse,sampleAt).rgb;
        float grit=dot(tex,vec3(.32,.53,.15));
        float plane=abs(vN.y);
        float masonryWall=1.-smoothstep(.0,.07,plane);
        float lawn=step(.938,plane)*step(vP.y,.095);
        vec2 courses=sampleAt*vec2(3.35,6.73);
        courses.x+=.5*mod(floor(courses.y),2.);
        vec2 lines=abs(fract(courses)-.5);
        float joint=smoothstep(.468,.5,max(lines.x,lines.y));
        float luminosity=clamp(.838+grit*1.53,.59,1.25);
        diffuseColor.rgb*=luminosity*(1.-.215*joint*masonryWall);
        bumpM=(texture2D(rocha_nor_gl,sampleAt).xy-.5)*(.245+.37*lawn+.165*masonryWall);
        roughM=.84;
      }
      #endif
      #endif
      if(abs(vKind-4.)<.1)diffuseColor.rgb*=vec3(.43,.7,.87)*(.96+.12*ripple);
    `;
    shader.fragmentShader=(fixed?'#define STATIC_REALM\n':'')+'uniform float surfaceId,variation;uniform vec3 spark;\n'+shader.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat waterSlope=sin(vP.x*3.4+seconds*1.57+sin(vP.z*4.3))+sin(vP.z*6.6-seconds*1.9+vP.x);')
      .replace('#include <alphamap_fragment>',code+'\n#include <alphamap_fragment>')
      .replace('#include <opaque_fragment>',`
        if(abs(vKind-21.)<.15){
          float rim=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
          outgoingLight+=vColor.rgb*(.18+rim*rim*.93)+.32*pow(max(0.,dot(normal,normalize(vec3(-.38,.47,.78)))),31.);
        }
        if(abs(vKind-4.)<.1){
          float fres=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
          outgoingLight+=vec3(.35,.57,.74)*(.68*fres+.188*smoothstep(1.66,2.,waterSlope))*(1.-.48*dusk);
        }
        #include <opaque_fragment>`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        if(abs(vKind-4.)<.1){
          roughnessFactor=.155;
          normal=normalize(normal+mat3(viewMatrix)*vec3(.074*waterSlope,0.,.087*cos(vP.z*7.+seconds)));
        }`);
  };
  return mat;
}
export function effects(){
  let last,lamps=[],lit=0,columns=0,occluded=0;
  return {tick(frame,out,quality,hidden){
    if(last!==frame.blocks){
      last=frame.blocks;columns=last.filter(x=>x.cover).length;
      lamps=(last.beacons||[]).map(([x,y,z,i])=>({position:new T.Vector3(x,y,z),owner:last[i],color:parseInt(last.realm105.glow,16),distance:6.8,flicker:true}));
    }
    lit=0;occluded=hidden.size;
    for(const o of lamps){
      if(hidden.has(o.owner)||(o.position.x-frame.x)**2+(o.position.z-frame.z)**2>225)continue;
      o.intensity=last.realm105.roof?4.35:.74+3.19*frame.night;out.push(o);lit++;
    }
    const add=(p,color,intensity)=>p&&out.push({position:new T.Vector3(...p).add(new T.Vector3(0,1.44,0)),color,intensity,distance:7,flicker:true});
    add(frame.well,0x84e5ff,1.75);add(frame.camp,0xff7732,3.65);
  },stats:()=>({region:last?.realm105.key,crest:last?.realm105.crest,glows:lit,columns,occluded})};
}
