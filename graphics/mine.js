import * as T from './three-runtime.js';
export { masonry as surface,obscuresHero } from './masonry.js?v=104';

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

