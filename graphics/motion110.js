// O movimento é avaliado por pose, inclusive ao trocar a qualidade ou reusar o esqueleto.
export function dynamics110(b,id,r,t,flight,cast){
 const {sin,cos,PI,min,max}=Math;
 const p=r.phase||0,m=r.move||0,w=r.wind||0,k=r.hit||0;
 const j=sin(k*PI),a=sin(p),q=sin(p-.61),idle=t*1.55+id.length*.87;
 const mount=id.startsWith('m_'),royal=id.startsWith('vael');
 for(const n in b){
  if(!n.startsWith('flow_'))continue;
  const s=n.endsWith('-1')?-1:1,flutter=.067*sin(idle*1.683+s*.67)+m*.089*q;
  const recoil=.17*w-.32*j+.132*k;
  let x=0,y=0,z=0;
  if(n.startsWith('flow_tasset')){
    x=-.071-.136*m-.213*max(0,s*a)*m+.51*recoil-.133*cast;
    y=s*(.046+.151*j)+flutter*.32;z=s*(.022+.065*cast+.066*j)+flutter*.54
  }else if(n.startsWith('flow_feeler')){
    x=.173*sin(t*5.8+s)-.42*w+.237*k;y=s*(.113*cos(t*4.7)+.207*j);
  }else if(n.startsWith('flow_lock')||n.startsWith('flow_sash')){
    x=-(.196*m+.097*cast)+flutter*1.57+recoil;
    y=.105*cos(idle+s)+.11*w;z=s*(.063+.091*j)+.052*sin(idle*2.1+s)
  }else{
    x=flutter+.112*sin(p*2-.92)*m+recoil;
    y=s*(.092*sin(idle+.93)+.121*w-.083*j);z=s*(.056*cos(idle*1.5)+.09*j+.048*cast);
  }
  b[n].rotation.set(x,y,z);
 }
 // As patas de trás impulsionam antes que o peito alcance o alvo.
 if(b.fore1&&b.back1){
  const crouch=w*(1-k),rear=.154*j-.118*crouch;
  if(!mount){
   b.body.rotation.x+=.089*crouch-.119*j;
   b.body.position.y+=.064*j-.037*crouch;
   b.body.position.z-=.122*j
  }
  for(let s of [-1,1]){
   b['back'+s].rotation.x-=rear*(1-.113*s);
   b['fore'+s].rotation.x+=rear*(1+.282*s);
   const ankle=b['footfore'+s];
   if(ankle)ankle.rotation.x+=.165*j+.094*s*q*m;
   if(b.head)b.head.rotation.x+=.019*m*sin(2*p-.82)
  }
 }else if(b.elbow1){
  const staff=/mage|queen|oracle|specter|fairy|vespera|shaman|lich/.test(id);
  const hold=.13*w+.214*cast;
  b.body.rotation.y+=(staff?.083:.144)*j-.098*w;
  b.body.rotation.z+=.054*w-.047*j;
  b.elbow1.rotation.x+=hold-.374*j;
  if(b.grip1)b.grip1.rotation.y+=.106*w-.312*k;
  if(royal){
    b['arm-1'].rotation.z-=.397*cast+.196*w;
    b['elbow-1'].rotation.x+=.241*cast;
    b.head.rotation.x-=.179*cast;
  }
  if(b.head)b.head.rotation.y+=.086*w-.127*j;
 }
 if(b.wing1&&b['wing-1'])for(let s of [-1,1]){
   const fan=b['fan'+s],pace=flight?(id==='wasp'?32:id==='bat'?14:8.6):3.4;
   if(fan)fan.rotation.x+=.11*sin(t*pace-1.04)+.18*cast;
   b['wing'+s].rotation.z+=s*(.09*w+.113*cast-.157*j);
 }
 if(b.jaw)b.jaw.rotation.x-=.036*sin(idle*1.62)+.098*j;
}

// Reflexo das escamas e fibras em coordenadas de repouso.
export function surface110(s,id){
 const fur=/wolf|bear|cat|tiger|horse|panther|unicorn|pegasus|fox|ram|hart|hound|griffin/.test(id);
 const scale=/dragon|serpent|snake|hydra|leviathan|wyvern|koi|wyrm|void|salamander|beetle|scorpion/.test(id);
 s.fragmentShader=s.fragmentShader.replace('float cavity=mix',`
   float face110=1.-smoothstep(.32,.92,fwidth(p.y)*32.);
   float hide110=1.-step(1.9,ink);
   float surface110=0.;
   vec2 flank110=vec2(p.x*.83+p.z,p.y);
   ${fur?`
   float strand110=sin(192.*flank110.x+3.7*sin(20.*p.y+8.*p.z)+71.*p.y);
   surface110=hide110*(.153*strand110+.116*grooves);
   `:scale?`
   vec2 row110=flank110*vec2(8.5,10.);
   row110.x+=.5*mod(floor(row110.y),2.);
   vec2 tile110=fract(row110)-.5;
   float bevel110=abs(tile110.y+.76*tile110.x*tile110.x-.225);
   surface110=hide110*(-.356*(1.-smoothstep(.02,.101,bevel110))+.145*tile110.y);
   `:`
   surface110=.071*grain*hide110;
   `}
   diffuseColor.rgb*=1.+surface110*face110;
   float cavity=mix`)
 .replace('#include <opaque_fragment>',`
   float glint110=pow(max(0.,1.-abs(reflection108.y-.484+.26*reflection108.x)),16.);
   float silk110=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),1.86);
   vec3 warmth110=mix(vec3(.281,.197,.138),vec3(.127,.173,.291),smoothstep(.23,.82,relief109.x));
   outgoingLight*=mix(vec3(.842,.859,.904),vec3(1.101,1.051,.989),smoothstep(.26,.83,cavity108));
   outgoingLight+=cavity*(1.-lume)*(silk110*warmth110*(.537+.43*surface110)+glint110*metal*vec3(.482,.382,.237));
   #include <opaque_fragment>`);
}
