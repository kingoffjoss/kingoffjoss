import * as T from './three-runtime.js';
import { loadAssets } from './modelLoader.js';
import { legacyMaterial,gameMesh } from './materials.js';
import { landscape } from './dunes.js';
import { atmosphere,particles } from './atmosphere.js';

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

export async function createDesert(api) {
  const assets=await loadAssets();
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.info.autoReset=false;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.09,180);
  const uniforms={hero:{value:new T.Vector2()},dusk:{value:0},seconds:{value:0}};
  const sky=atmosphere(uniforms),dust=particles(uniforms);
  const pipeline=api.createPipeline({...T,THREE:T,renderer,scene,camera,preset:'desertDay'});
  // Luz rebatida na areia e nas paredes de arenito.
  const bounce=new T.DirectionalLight(), ambient=new T.AmbientLight();
  scene.add(sky,dust,bounce,ambient);
  const legacy=legacyMaterial();
  const batches=new T.Group(),bodies=[];
  const colors=new Map();
  const color=hex=>{ if(!colors.has(hex))colors.set(hex,new T.Color(hex));return colors.get(hex); };
  const dir=new T.Vector3(),temp=new T.Vector3();
  let land,dynamic,terrainQuality,mode='desertDay',visible=0,frames=0;
  function refresh(blocks) {
    if(land)release(land.root);
    land=landscape(scene,assets,uniforms,blocks,api.quality);
    terrainQuality=api.quality.id;
    dust.geometry.setDrawRange(0,{low:55,medium:160,ultra:310}[terrainQuality]);
  }
  function build(blocks){
    release(batches,legacy);batches.clear();
    for(const b of blocks.slice(1)){
      if(b.sandFloor||b.sandEdge||b.sandRock&&assets.models.rocha)continue;
      // Os polígonos planos da trilha antiga são substituídos pela faixa do material da areia.
      let data=b;
      if(!b.cover) {
        let n=0;
        data=new Float32Array(b.length);
        for(let i=0;i<b.length;i+=30){
          if(Math.max(b[i+1],b[i+11],b[i+21])<.207)continue;
          data.set(b.subarray(i,i+30),n);n+=30;
        }
        if(!n)continue;
        data=data.subarray(0,n);
      }
      const o=gameMesh(data,legacy);
      o.userData.cover=b.cover;
      batches.add(o);
    }
    scene.add(batches);
    refresh(blocks);
  }
  function updateActors(data){
    if(!dynamic || dynamic.geometry.attributes.position.data.array.length<data.length) {
      if(dynamic)release(dynamic,legacy);
      dynamic=gameMesh(data,legacy,true);scene.add(dynamic);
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
    const key=n>.5?'desertNight':'desertDay';
    if(key!==mode){mode=key;pipeline.setPreset(mode)}
    const {desertDay:a,desertNight:b}=api.lightingPresets;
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
    blend(0xffebca,0xb1cffc,bounce.color);
    bounce.intensity=mix(.75,.79);
    blend(0xffe9d3,0xa8c0ed,ambient.color);
    ambient.intensity=mix(.36,.78);
    fill.intensity=mix(a.hemisphere.intensity,b.hemisphere.intensity);
    blend(a.fog.color,b.fog.color,scene.fog.color);
    scene.fog.density=mix(a.fog.density,b.fog.density)*.78;
    for(const glow of land.glows)emitters.push(glow);
    for(const [a,h,c,r] of frame.lights)emitters.push({position:new T.Vector3(a,h,c),intensity:1.2,distance:r});
    const distance=o=>(o.position.x-x)**2+(o.position.z-z)**2;
    emitters.sort((a,b)=>distance(a)-distance(b));
    pipeline.lights.emitters(emitters,tm);
  }
  function draw(frame,agents){
    if(renderer.getContext().isContextLost())throw Error('Contexto WebGL perdido');
    const {W,H,eye,focus,VP,night,tm,blocks,inSight,x,z,air,dynamic:data}=frame;
    if(terrainQuality!==api.quality.id)refresh(blocks);
    pipeline.resize(W,H);
    uniforms.hero.value.set(x,z);uniforms.seconds.value=tm;uniforms.dusk.value=night;
    camera.position.fromArray(eye);camera.lookAt(...focus);
    const f=Math.hypot(VP[1],VP[5],VP[9]);
    camera.fov=2*Math.atan(1/f)*180/Math.PI;camera.updateProjectionMatrix();
    sky.position.copy(camera.position);
    land.fit(inSight);
    for(const o of batches.children)o.visible=!inSight(o.userData.cover);
    const emitters=[{position:new T.Vector3(x,2.43+air,z+.87),color:0xffce9f,intensity:.25+night*.46,distance:4.7}];
    updateActors(data);animate(agents,tm,emitters);illumination(frame,emitters);
    renderer.info.reset();pipeline.render(0);
    frames++;
    return renderer.domElement;
  }
  function dispose() {
    pipeline.dispose();
    release(scene);
    for(const model of Object.values(assets.models))release(model);
    for(const tex of Object.values(assets.maps))tex.dispose();
    renderer.dispose();renderer.forceContextLoss();
  }
  return {
    supports:id=>!!assets.models[id],build,draw,dispose,
    stats:()=>({mode,frames,agents:visible,models:Object.keys(assets.models),maps:Object.keys(assets.maps).length,
      missing:assets.missing,segments:land?.segments,rocks:land?.rocks,shadow:pipeline.lights.sun.shadow.map?.width,
      quality:terrainQuality,triangles:renderer.info.render.triangles})
  };
}
