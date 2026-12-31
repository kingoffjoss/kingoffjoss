import * as T from './three-runtime.js';

// Sombreamento de proximidade. As duas amostras opostas se cancelam em uma rampa.
// Somente Ultra lê a profundidade. O HUD é desenhado depois desta passagem.
function contour(camera){
 const params={colorMap:{value:null},rangeMap:{value:null},scale:{value:new T.Vector2()},clipPlanes:{value:new T.Vector2()}};
 const geometry=new T.PlaneGeometry(2,2);
 const surface=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:params,
  vertexShader:`varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D colorMap,rangeMap;
  uniform vec2 clipPlanes,scale;varying vec2 st;
  float zEye(vec2 p){
   float z=texture2D(rangeMap,p).r;
   return clipPlanes.x*clipPlanes.y/(clipPlanes.y-z*(clipPlanes.y-clipPlanes.x));
  }
  float horizon(vec2 off,float z,float r){
   vec2 delta=vec2(z-zEye(st+off),z-zEye(st-off));
   vec2 halfspaces=delta*inversesqrt(vec2(r*r)+delta*delta);
   halfspaces*=1.-smoothstep(vec2(.36),vec2(.98),abs(delta));
   return max(.0,halfspaces.x+halfspaces.y-.087);
  }
  void main(){
    vec4 c=texture2D(colorMap,st);
    float z=zEye(st);
    if(z<50.){
     float occ=0.;
     vec2 v=vec2(1.,0.);
     float R=clamp(z*.022,.056,.32);
     for(int j=0;j<7;j++){
       float radius=R*(.27+.169*float(j));
       occ+=horizon(scale*v*(radius/max(z,.49)),z,radius);
       v=mat2(.415415,.909632,-.909632,.415415)*v;
     }
     float d=min(.58,occ*.132)*(1.-smoothstep(19.,50.,z));
     c.rgb*=vec3(1.)-vec3(1.02,.964,.87)*d;
     c.rgb*=mix(vec3(.934,.968,1.038),vec3(1.058,1.026,1.),smoothstep(.037,.569,dot(c.rgb,vec3(.24,.65,.11))));
    }
    gl_FragColor=c;
  }`});
 const quad=new T.Mesh(geometry,surface);quad.frustumCulled=false;
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 return {enabled:true,needsSwap:true,setSize(){},
   render(renderer,write,read){
    params.clipPlanes.value.set(camera.near,camera.far);
    const p=camera.projectionMatrix.elements;
    params.scale.value.set(.5*p[0],.5*p[5]);
    params.rangeMap.value=read.depthTexture;params.colorMap.value=read.texture;
    renderer.setRenderTarget(write);renderer.render(quad,ortho);
   },
   dispose(){surface.dispose();geometry.dispose()}
 };
}
// Os alvos alternam a cada passagem. A profundidade pertence ao alvo da cena.
export function contactComposer(camera,api,tracker){
 return class extends T.EffectComposer{
   addPass(pass){
    super.addPass(pass);
    if(pass instanceof T.RenderPass){this.contours=contour(camera);super.addPass(this.contours)}
   }
   render(dt){
    let rt=this.readBuffer;
    tracker.active=this.contours.enabled=api.quality.id==='ultra';
    if(tracker.active&&!rt.depthTexture){
     rt.dispose();rt.depthTexture=new T.DepthTexture(rt.width,rt.height,T.UnsignedIntType);
    }
    super.render(dt)
   }
   dispose(){tracker.active=false;super.dispose()}
 }
}

// Agrupamentos reprodutíveis em volta do observador, sem consumir o sorteio do jogo.
export function carpet(scene,zone,style,u){
 if(style?.village||zone==='frost')return;
 const type=style?.floor||({mine:'quarry',citadel:'slab',desert:'sand'})[zone];
 const palette={
  meadow:['44552a','91963d','d2c772'],coast:['788342','a9a95b','edd68c'],
  wet:['28443a','567646','abb875'],autumn:['734827','b36931','e6ae44'],
  moss:['253937','426043','89b654'],sand:['825737','af814b','dfbb7c'],
  snow:['467077','80a3a0','e5f5ff']
 }[type];
 let seed=((style?.seed||71)+783)*19;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const vertices=[],colors=[],limit=[],span=28;
 const tones=(palette||[style?.stone||'68554b',type==='lava'?'a3411e':'927564',type==='glass'?'9cdfff':'ccb898']).map(c=>new T.Color('#'+c));
 function point(x,y,z,t,h){vertices.push(x,y,z);colors.push(tones[t].r*h,tones[t].g*h,tones[t].b*h)}
 const count=palette?296:135;
 for(let n=0;n<count;n++){
   const a=(rand()-.5)*span,d=(rand()-.5)*span,hue=.68+rand()*.63;
   let clumps=palette?(type==='sand'?1:3):4;
   const wet=type==='wet'||type==='moss';
   for(let k=0;k<clumps;k++){
    const x=a+rand()*.41,z=d+rand()*.53;
    const size=(.084+rand()*.192)*(k?.764:1)*(wet?1.53:1);
    let spoke=rand()*6.28;
    if(palette){
     for(let j=0;j<7;j++){
      let alpha=spoke+j*2.399963,c=Math.cos(alpha),s=Math.sin(alpha);
      let h=size*(.452+.712*rand()),r=size*(.115+.166*rand());
      let l=h*(.481+.652*rand()),b=h*(.055+rand()*.141);
      const P=(dx,y,dz,i,q)=>point(x+c*dx-s*dz,y,z+s*dx+c*dz,i,q*hue);
      P(r,-.009,0,0,.448);P(.4*l,.566*h,b,1,.853);P(.4*l,.556*h,-b,1,1);
      P(.4*l,.566*h,b,1,.853);P(l,h,.043*h,2,1.125);P(.4*l,.556*h,-b,1,1);
     }
    }else{
     const r=size*.48,height=r*(.218+.445*rand());
     for(let j=0;j<6;j++){
      let an=spoke+j*1.0472;
      point(x+r*Math.cos(an),-.007,z+r*.66*Math.sin(an),0,hue);
      point(x+r*Math.cos(an+1.0472),-.007,z+r*.66*Math.sin(an+1.0472),1,hue);
      point(x+r*.24,height,z,2,hue*.72);
     }
    }
   }
   limit.push(vertices.length/3)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mat=new T.ShaderMaterial({vertexColors:true,uniforms:{clock110:u.seconds,dark110:u.dusk,lead110:u.hero},
  side:T.DoubleSide,vertexShader:`
   uniform float clock110;uniform vec2 lead110;varying vec3 dye;
   void main(){
    vec3 p=(modelMatrix*vec4(position,1.)).xyz;
    float h=clamp(position.y*4.,0.,1.);
    vec2 d=p.xz-lead110;
    p.xz+=h*h*(vec2(.043,.022)*sin(clock110*1.97+p.x*.86+p.z*.37)+d*.29*exp(-dot(d,d)*3.));
    dye=color;
    p.y-=smoothstep(10.,13.9,length(d))*.56;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`uniform float dark110;varying vec3 dye;void main(){
    gl_FragColor=vec4(dye*mix(vec3(.881,.852,.793),vec3(.085,.129,.211),dark110),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
 const cluster=new T.Group();
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const m=new T.Mesh(g,mat);m.position.set(i*span,0,j*span);cluster.add(m)
 }
 scene.add(cluster);
 return {count,fit(x,z,q){
   const fraction=q==='low'?.19:q==='ultra'?1:.55;
   g.setDrawRange(0,limit[Math.ceil(count*fraction)-1]);cluster.position.set(Math.round(x/span)*span,0,Math.round(z/span)*span);
   for(const m of cluster.children)m.visible=Math.abs(m.position.x+cluster.position.x-x)<span&&Math.abs(m.position.z+cluster.position.z-z)<span
 },dispose(){cluster.removeFromParent();g.dispose();mat.dispose()}}
}

