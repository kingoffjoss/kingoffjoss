import * as T from './three-runtime.js';
import {masonry} from './masonry.js?v=104';
export {obscuresHero} from './masonry.js?v=104';
export const surface=(maps,uniforms,fixed)=>masonry(maps,uniforms,fixed,true);

// Aloca as fontes por cenário. O pipeline escolhe as mais próximas a cada quadro.
export function effects(scene,uniforms){
  let last,lamps=[],visible=0;
  function tick(frame,emitters,quality,hidden){
    if(frame.blocks!==last){
      last=frame.blocks;
      lamps=last.braziers.map(([x,y,z,index])=>({
        position:new T.Vector3(x,y,z),owner:last[index],color:0xffae52,distance:7,flicker:true
      }));
    }
    visible=0;
    const dusk=uniforms.dusk.value;
    for(const lamp of lamps){
      if(hidden.has(lamp.owner))continue;
      const dist=Math.hypot(frame.x-lamp.position.x,frame.z-lamp.position.z);
      if(dist>18)continue;
      lamp.intensity=.19+4.1*dusk;
      emitters.push(lamp);visible++
    }
  }
  return {tick,stats:()=>({lanterns:lamps.length,glows:visible})};
}

