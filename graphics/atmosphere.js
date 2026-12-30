import * as T from './three-runtime.js';
export function atmosphere(uniforms) {
  const m=new T.ShaderMaterial({
    uniforms,depthWrite:false,side:T.BackSide,
    vertexShader:`varying vec3 dir;
     void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
    fragmentShader:`varying vec3 dir; uniform float dusk,seconds,ice;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);}
      float fractal(vec2 p){return noise(p)*.52+noise(p*2.2)*.24+noise(p*4.4)*.155+noise(p*9.2)*.085;}
      void main(){
       vec3 d=normalize(dir);
       float h=max(0.,d.y), radius=distance(d,normalize(vec3(-.265,.122,-1.)));
       vec2 p=d.xz/max(.17,h+.125);
       float cloud=fractal(p*vec2(1.43,3.7)+seconds*.004);
       vec3 day=mix(vec3(.77,.695,.615),vec3(.132,.345,.68),smoothstep(.0,.185,h));
       day+=vec3(.47,.478,.56)*smoothstep(.46,.81,cloud);
       day=mix(day,vec3(.74,.84,.955)+.55*cloud,ice*.43);
       float shine=pow(max(0.,dot(d,normalize(vec3(-.75,.55,.5)))),22.);
       day+=vec3(2.4,2.,1.3)*shine;
       vec2 uv=vec2(atan(d.x,-d.z),asin(d.y));
       vec2 star=uv*146.;
       float over=hash(floor(star));
       float spark=(1.-smoothstep(.0,.26,length(fract(star)-.5)))*step(.956,over);
       float band=exp(-16.*abs(uv.y-.08-uv.x*.35));
       vec3 night=mix(vec3(.036,.066,.102),vec3(.003,.009,.026),smoothstep(0.,.26,h));
       night+=vec3(.068,.102,.17)*(band+.14)*pow(fractal(uv*24.)*1.6,3.)+spark*(.27+.19*sin(seconds+over*946.));
       float moon=(1.-smoothstep(.031,.032,radius))*smoothstep(.029,.03,distance(d,normalize(vec3(-.253,.134,-1.))));
       night+=vec3(.69,.88,1.)*(moon*(1.14+.53*noise(d.xy*233.))+.126*exp(-radius*16.)+.045*exp(-radius*4.));
       gl_FragColor=vec4(mix(day,night,dusk),1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }`
  });
  const o=new T.Mesh(new T.SphereGeometry(156,40,24),m);
  o.renderOrder=-10;o.frustumCulled=false;return o;
}

export function particles(uniforms) {
  const data=[];
  for(let i=0;i<310;i++)data.push((i*.61803%1)*40-20,(i*.97132%1)*6,(i*.34607%1)*38-19);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));
  const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float seconds,ice;uniform vec2 hero; varying float fading;
     void main(){
       vec3 p=position;
       p.x=mod(p.x+seconds*.39-hero.x+20.,40.)-20.+hero.x;
       p.z=mod(p.z-hero.y+19.,38.)-19.+hero.y;
       if(ice>.5)p.y=mod(p.y+seconds*(-.43-.14*sin(position.x)),6.);
       p.y+=.26*sin(p.x*.42+seconds*.73);
       vec4 mv=modelViewMatrix*vec4(p,1.);
       fading=smoothstep(1.,5.,-mv.z)*(1.-smoothstep(10.,21.,-mv.z));
       gl_PointSize=clamp(35./max(.1,-mv.z),1.,7.);
       gl_Position=projectionMatrix*mv;
     }`,
    fragmentShader:`uniform float ice;varying float fading;
     void main(){float q=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.,.628,.19),vec3(.72,.86,1.),ice),fading*(1.-smoothstep(.1,.49,q)));}`});
  const points=new T.Points(g,m);points.frustumCulled=false;return points;
}

