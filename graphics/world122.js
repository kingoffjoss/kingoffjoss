import {spellcraft122} from './spellcraft122.js';
import {honorCourt} from './honor119.js';
import {contactComposer,carpet,townFinish} from './nature118.js';
import {groundShade,landscapeFinish,skyline} from './land109.js';
import {detailField} from './terrain107.js';
import {collection} from './bestiary.js?v=118';
import * as T from './three-runtime.js';
import { loadAssets } from './modelLoader.js?v=105';
import { legacyMaterial,gameMesh } from './materials.js';
import { winter } from './winter.js';
import { landscape } from './dunes.js';
import { atmosphere,particles } from './atmosphere.js?v=102';

function release(root,keep=null) {
  const objects=new Set();
  root.traverse(o=>{
    if(o.isInstancedMesh)objects.add(o);
    if(o.geometry)objects.add(o.geometry);
    if(o.material&&o.material!==keep)objects.add(o.material);
  });
  for(const resource of objects)resource.dispose();
  root.removeFromParent();
}

export async function createWorld(api,zone) {
  const frost=zone==='frost',mine=zone==='mine',citadel=zone==='citadel';
  const regional=zone==='realms',fortress=mine||citadel||regional;
  const stonework=regional?await import('./realms.js?v=118'):citadel?await import('./citadel.js?v=104'):mine?await import('./mine.js?v=104'):null;
  let day=regional?"default":citadel?'skyCitadel':mine?'deepMine':frost?'frostVillage':'desertDay', afterDark=regional?"default":citadel?'watchNight':mine?'deepMine':frost?'frostNight':'desertNight';
  const assets=await loadAssets(frost,fortress,regional);
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.info.autoReset=false;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.09,180);
  const magic=spellcraft122(scene);
  const uniforms={ice:{value:+frost},hero:{value:new T.Vector2()},dusk:{value:0},seconds:{value:0}};
  const sky=atmosphere(uniforms),dust=particles(uniforms);
  if(regional)stonework.prepare(uniforms,sky,dust);
  uniforms.track108={value:null};uniforms.height108={value:0};skyline(sky);
  const tracker={active:false};let understory;
  const pipeline=api.createPipeline({...T,THREE:T,EffectComposer:contactComposer(camera,api,tracker),renderer,scene,camera,preset:day});
  // Luz de preenchimento refletida pelo solo.
  const bounce=new T.DirectionalLight(), ambient=new T.AmbientLight();
  scene.add(sky,dust,bounce,ambient);
  if(mine){
    sky.visible=false;scene.background=new T.Color(0x1e1b21);
  }
  if(frost||fortress){
    const shadow=pipeline.lights.sun.shadow;
    Object.assign(shadow.camera,{left:-22,right:22,top:22,bottom:-22});
    shadow.camera.updateProjectionMatrix();
    shadow.normalBias=.015;
  }
  const mirror=frost?winter.reflection(renderer,scene,camera,uniforms):null;
  const podium=honorCourt(scene);const actors=collection(scene);const legacy=legacyMaterial();
  const staticSurface=fortress?stonework.surface(assets.maps,uniforms,true):frost?winter.material(assets.maps,uniforms,true):legacy;
  const movingSurface=fortress?stonework.surface(assets.maps,uniforms,false):frost?winter.material(assets.maps,uniforms,false):legacyMaterial();
  landscapeFinish(staticSurface,true,uniforms);townFinish(staticSurface,uniforms);
  if(movingSurface!==staticSurface)landscapeFinish(movingSurface,false,uniforms);
  const effects=fortress?stonework.effects(scene,uniforms):frost?winter.fx(scene,uniforms):null;
  const hidden=new Set();
  const batches=new T.Group(),bodies=[];
  const colors=new Map();
  const color=hex=>{ if(!colors.has(hex))colors.set(hex,new T.Color(hex));return colors.get(hex); };
  const dir=new T.Vector3(),temp=new T.Vector3();
  let detail107,land,dynamic,terrainQuality,mode=day,visible=0,frames=0;
  function refresh(blocks) {
    if(land)release(land.root);
    land=frost||fortress?null:landscape(scene,assets,uniforms,blocks,api.quality);
    terrainQuality=api.quality.id;
    dust.geometry.setDrawRange(0,{low:55,medium:160,ultra:310}[terrainQuality]);
  }
  function build(blocks){
    uniforms.track108.value?.dispose();uniforms.track108.value=groundShade(blocks);
    understory?.dispose();understory=carpet(scene,zone,blocks.realm105,uniforms);uniforms.civic110.value=+(frost||!!blocks.realm105?.village);
    detail107?.dispose();detail107=detailField(scene,zone,blocks.realm105,uniforms);
    release(batches,staticSurface);batches.clear();
    if(regional){
      const style=blocks.realm105;
      day=style.day; afterDark=style.night;
      stonework.apply(style,uniforms,sky,scene);
    }
    for(const b of blocks.slice(regional&&!blocks.realm105.roof?0:1)){
      if(!regional&&(b.sandFloor||b.sandEdge||b.sandRock&&assets.models.rocha))continue;
      // Os polígonos planos da trilha antiga são substituídos pela faixa do material da areia.
      let data=b;
      if(!b.cover&&!frost&&!fortress) {
        let n=0;
        data=new Float32Array(b.length);
        for(let i=0;i<b.length;i+=30){
          if(Math.max(b[i+1],b[i+11],b[i+21])<.207)continue;
          data.set(b.subarray(i,i+30),n);n+=30;
        }
        if(!n)continue;
        data=data.subarray(0,n);
      }
      const o=gameMesh(data,staticSurface);o.frustumCulled=true;
      o.userData.ceiling=b.ceiling;
      if(b.ceiling)o.castShadow=false;
      else if(fortress&&b.cover)o.geometry.computeBoundingBox();
      o.userData.cover=b.cover;
      if(fortress)o.userData.block=b;
      batches.add(o);
    }
    scene.add(batches);
    refresh(blocks);
  }
  function updateActors(data){
    if(!dynamic || dynamic.geometry.attributes.position.data.array.length<data.length) {
      if(dynamic)release(dynamic,movingSurface);
      dynamic=gameMesh(data,movingSurface,true);scene.add(dynamic);
    }
    const buffer=dynamic.geometry.attributes.position.data;
    buffer.array.set(data);
    buffer.clearUpdateRanges();buffer.addUpdateRange(0,data.length);
    buffer.needsUpdate=true;
    dynamic.geometry.setDrawRange(0,data.length/10);
    dynamic.visible=!!data.length;
  }
  function animate(items,t,emitters) {
    visible=items.length;
    for(const b of bodies)b.visible=false;
    for(const {id,m,phase,wing,flash} of items) {
      let body=bodies.find(o=>!o.visible&&o.name===id);
      if(!body) {
        body=assets.models[id].clone();
        body.name=id;body.matrixAutoUpdate=false;scene.add(body);bodies.push(body);
        body.traverse(o=>{
          if(!o.isMesh)return;
          o.material=o.material.clone();
          o.userData.base=o.material.color.clone();
          o.userData.part=o.name.split('_')[0];
        });
      }
      body.visible=true;
      body.matrix.fromArray(m);
      body.matrixWorldNeedsUpdate=true;
      body.traverse(o=>{
        if(!o.isMesh)return;
        const part=o.userData.part,side=part[0]==='L'?-1:1;
        o.material.color.copy(o.userData.base);
        if(flash>0)o.material.color.lerp(color(0xffde95),.87);
        if(part.includes('wing')) {
          const angle=side*(.145+.61*wing);
          o.rotation.z=angle;
          o.position.set(.125*Math.sin(angle),.125*(1-Math.cos(angle)),0);
        }else if(part.includes('leg')){
          const beat=Math.sin((id==='vespa'?t*6:phase)+Number(part.at(-1))*2.1+side*1.57);
          o.rotation.y=.17*beat;
          o.position.y=.078*beat;
        }
      });
      const pos=new T.Vector3().setFromMatrixPosition(body.matrix); pos.y+=.38; pos.z+=.72;
      emitters.push({position:pos,color:0xff9e00,intensity:id==='vespa'?2.08:.57,distance:3.3});
    }
  }
  function illumination(frame,emitters) {
    const {night:n,focus,x,z,tm}=frame;
    const key=n>.5?afterDark:day;
    if(key!==mode){mode=key;pipeline.setPreset(mode)}
    const a=api.lightingPresets[day],b=api.lightingPresets[afterDark];
    const {sun,sky:fill}=pipeline.lights;
    const blend=(hex1,hex2,c)=>c.copy(color(hex1)).lerp(color(hex2),n);
    const mix=(start,end)=>start+(end-start)*n;
    renderer.toneMappingExposure=mix(a.exposure,b.exposure);
    blend(a.key.color,b.key.color,sun.color);
    sun.intensity=mix(a.key.intensity,b.key.intensity);
    dir.fromArray(a.key.direction).lerp(temp.fromArray(b.key.direction),n).normalize();
    sun.target.position.set(Math.round(focus[0]),0,Math.round(focus[2]));
    sun.position.copy(sun.target.position).addScaledVector(dir,50);
    blend(a.hemisphere.sky,b.hemisphere.sky,fill.color);
    blend(a.hemisphere.ground,b.hemisphere.ground,fill.groundColor);
    bounce.position.set(12,9,17);
    blend(frost?0xe0ecff:0xffebca,0xb1cffc,bounce.color);
    bounce.intensity=mix(frost?.34:citadel?.45:.51,citadel?.36:.56);
    blend(frost?0xe8effa:0xffe9d3,0xa8c0ed,ambient.color);
    ambient.intensity=mix(frost?.17:citadel?.22:.218,citadel?.36:.59);
    fill.intensity=mix(a.hemisphere.intensity,b.hemisphere.intensity);
    blend(a.fog.color,b.fog.color,scene.fog.color);
    scene.fog.density=mix(a.fog.density,b.fog.density)*(frost?1:.78);
    if(mine||regional&&frame.blocks.realm105.roof){
      ambient.color.set(0xfff0dd);ambient.intensity=.418;
      bounce.color.set(0xffdcaf);bounce.intensity=.317;
    }
    if(frost||fortress)effects.tick(frame,emitters,terrainQuality,hidden);
    else for(const glow of land.glows)emitters.push(glow);
    if(!fortress||regional)for(const [a,h,c,r] of frame.lights)emitters.push({position:new T.Vector3(a,h,c),intensity:regional?(.46+3.4*n+(frame.blocks.realm105.roof?2.8:0)):frost?1.1+2.7*n:1.2,distance:r});

    const sheltered=mine||(regional&&frame.blocks.realm105.roof);
    const dayStrength=1-n;
    if(sheltered){
      ambient.intensity*=.793;
      bounce.color.set(0x99bde9);
      bounce.intensity*=.882;
      scene.fog.density*=1.09;
    }else{
      fill.groundColor.multiplyScalar(.83);
      ambient.intensity*=.84;
      bounce.position.set(-dir.x*13,4.2,-dir.z*13);
      bounce.intensity*=1.18;
      sun.color.lerp(color(frost?0xfff3d6:0xffdfaf),.148*dayStrength);
      sun.intensity*=1.+.134*dayStrength;
      scene.fog.density*=.861;
    }
    const distance=o=>(o.position.x-x)**2+(o.position.z-z)**2;
    emitters.sort((a,b)=>(!!b.magic122)-(!!a.magic122)||distance(a)-distance(b));
    pipeline.lights.emitters(emitters,tm);
  }
  function draw(frame,agents){
    if(renderer.getContext().isContextLost())throw Error('Contexto WebGL perdido');
    const {W,H,eye,focus,VP,night,tm,blocks,inSight,x,z,air,dynamic:data}=frame;
    if(terrainQuality!==api.quality.id)refresh(blocks);
    pipeline.resize(W,H);
    uniforms.height108.value=Math.max(0,air||0);uniforms.hero.value.set(x,z);uniforms.seconds.value=tm;uniforms.dusk.value=night;
    camera.position.fromArray(eye);camera.lookAt(...focus);
    const f=Math.hypot(VP[1],VP[5],VP[9]);
    camera.fov=2*Math.atan(1/f)*180/Math.PI;camera.updateProjectionMatrix();
    sky.position.copy(camera.position);
    land?.fit(inSight);detail107?.fit(x,z,terrainQuality);understory?.fit(x,z,terrainQuality);
    hidden.clear();
    for(const o of batches.children){
      const {cover,ceiling}=o.userData;
      o.visible=ceiling ? eye[1]<4.65&&focus[1]<4.1 :
        !inSight(cover)&&!(fortress&&cover&&stonework.obscuresHero(o.geometry.boundingBox,eye,x,air,z));
      if(fortress&&!o.visible)hidden.add(o.userData.block);
    }
    const emitters=[{position:new T.Vector3(x,2.43+air,z+.87),color:0xffce9f,intensity:regional?.61+night*.67:citadel?.5+night*.78:mine?1.3:.25+night*.46,distance:4.7}];
    podium.draw(frame);updateActors(data);actors.tick(tm);animate(agents,tm,emitters);magic.tick(frame,emitters,terrainQuality);illumination(frame,emitters);
    mirror?.draw(frame,terrainQuality);
    renderer.info.reset();pipeline.render(0);
    frames++;
    return renderer.domElement;
  }
  function dispose() {
    uniforms.track108.value?.dispose();effects?.dispose?.();mirror?.dispose();magic.dispose();pipeline.dispose();
    understory?.dispose();detail107?.dispose();podium.dispose();actors.dispose();release(scene);
    for(const model of Object.values(assets.models))release(model);
    for(const tex of Object.values(assets.maps))tex.dispose();
    renderer.dispose();renderer.forceContextLoss();
  }
  return {
    actors,props:assets.props,supports:id=>!!assets.models[id],build,draw,dispose,
    magic122:true,stats:()=>({magic:magic.stats(),podium:podium.stats(),mode,frames,depthPass:tracker.active,civic110:!!uniforms.civic110.value,foliage:understory?.count||0,bestiary:actors.stats(),field107:detail107?.count||0, ...effects?.stats(),agents:visible,models:Object.keys(assets.models),maps:Object.keys(assets.maps).length,
      missing:assets.missing,segments:land?.segments,rocks:land?.rocks,shadow:pipeline.lights.sun.shadow.map?.width,
      quality:terrainQuality,triangles:renderer.info.render.triangles})
  };
}

