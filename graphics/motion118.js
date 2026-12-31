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
 if(b.jaw)b.jaw.rotation.x-=.036*sin(idle*1.62)+.098*j; posture111(b,id,r,t,flight,cast);action112(b,id,r,t,flight,cast);bote113(b,id,r,t,flight,cast);movimento114(b,id,r,t,flight,cast);movimento115(b,id,r,t,flight,cast);pulso116(b,id,r,t,flight,cast);apoio118(b,id,r,t,flight,cast);response117(b,id,r,t,flight,cast);

}

// Reflexo das escamas e fibras em coordenadas de repouso.
export function surface110(s,id){
 const fur=['fur','ruff'].includes(coat112(id));
 const scale=coat112(id)==='scale';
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
 sheen111(s,id);lustre112(s);
}


// A força do ataque e o passo vêm da simulação. Cada quadro é avaliado sem acumular rotação.
function posture111(b,id,r,t,flight,cast){
 const {sin,cos,PI,max,min}=Math;
 const p=r.phase||0,m=r.move||0,h=r.hit||0,w=r.wind||0;
 const seed=(r.e?.y||0)*.011+id.charCodeAt(0)*.154;
 const brace=min(1,w+h+cast),thrust=sin(h*PI),rest=1-brace;
 const feline=/cat|panther|tiger/.test(id),steed=/horse|pegasus|unicorn/.test(id);
 const wings=id==='wasp'?32:id==='bat'?14:flight?8.6:3.4;
 for(let s of [-1,1]){
  const ear=b['ear'+s];
  if(ear){
   const twitch=max(0,cos(2.07*t+1.7*s+seed))**12;
   ear.rotation.x=.17*cos(2*p-.3)*m+.22*w-.13*h;
   ear.rotation.y=s*(.173*sin(t*1.98+s*.59+seed)*rest+.42*twitch+.52*brace);
   ear.rotation.z=s*((feline?.33:.196)*twitch-.144*brace+.055*cos(p*2+s)*m)
  }
  if(b['leg'+s]&&b['knee'+s]){
   const leg=b['leg'+s],knee=b['knee'+s];
   const phase=p+(s===1?0:PI),lift=max(0,cos(phase)),step=m*(1-.6*brace);
   leg.rotation.x+=step*(.295*lift+.065*sin(phase-.31))+.12*w;
   knee.rotation.x+=step*(.13*sin(phase+.52)-.16*lift);
   leg.rotation.z+=s*(.044*w+.032*thrust);
   if(leg.userData?.origin){
    leg.position.copy(leg.userData.origin);
    leg.position.y-=.059*step*sin(phase)**2+.033*brace
   }
  }
  if(b['fan'+s]){
   const angle=t*wings+(r.e?.x||0)*.064;
   const flex=sin(angle-1.37)+.21*sin(angle*2-.86);
   b['fan'+s].rotation.z+=s*(flight?.183:.062)*flex;
   b['fan'+s].rotation.y+=s*(.075*cos(angle-.64)+.104*w-.135*thrust)
  }
 }
 if(b.fore1){
   const spring=sin(p*2-.41)*m;
   b.body.rotation.x+=(steed?.036:.053)*spring+.032*m*cos(p);
   if(b.head){
    b.head.rotation.x-=.074*spring+.057*m*sin(p-.58);
    b.head.rotation.z-=.032*m*sin(p);
    b.head.rotation.y+=rest*(.147*cos(t*.923+seed)+.066*sin(t*2.005+seed))*(1-.72*m);
   }
   for(let i=0;b['tail'+i];i++){
    let a=t*(feline?2.96:2.19)-i*.52+seed;
    b['tail'+i].rotation.x+=.047*m*sin(2*p-.51*i)-.082*thrust;
    b['tail'+i].rotation.y+=(feline?.094:.061)*sin(a)+.066*m*sin(p-.35*i)
   }
 }else if(b.head0){
   for(let k=0;b['head'+k];k++){
     const dir=k-1;
     b['head'+k].rotation.y+=.117*sin(t*1.92+seed+k)-dir*.148*thrust;
     if(b['jaw'+k])b['jaw'+k].rotation.x-=.18*max(0,sin(t*2.52+k*1.9))+.168*thrust;
   }
 }else if(b.elbow1&&b['arm-1']){
  const counter=sin(p-.64)*m;
  b['arm-1'].rotation.x+=.134*counter-.26*thrust;
  b['arm-1'].rotation.z-=.105*cast+.098*thrust;
  if(b.head)b.head.rotation.y+=.061*counter+.108*w-.079*thrust;
  if(id.startsWith('vael')){
   const lunge=id==='vael2'?1.35:1;
   b.body.rotation.y+=.167*lunge*(thrust-.61*w);
   b['arm-1'].rotation.y+=.31*cast-.272*thrust;
   if(b.jaw)b.jaw.rotation.x-=.204*cast;
  }
 }
}

// Rugosidade e anisotropia local. O relevo permanece preso à pele na animação.
function sheen111(s,id){
 const feather=['ruff','down'].includes(coat112(id));
 const fur=coat112(id)==='fur';
 s.fragmentShader=s.fragmentShader
 .replace('float cavity=mix',`
   float mask111=1.-smoothstep(.008,.053,length(fwidth(p)));
   float bands111=sin(p.z*21.+sin(17.*p.x+2.*sin(p.y*11.)))+cos(p.y*18.+sin(p.z*13.));
   float wear111=clamp(.5+.17*bands111+.18*grain,.0,1.);
   float flow111=${feather?'sin(90.*(p.y+.58*abs(p.x)) +1.48*bands111+21.*p.z)*sin(6.*p.z+28.*p.x)':fur?'sin(161.*p.z+4.16*bands111+cos(p.x*21.)+42.*p.y)*sin(84.*p.x+31.*p.y)':'sin(43.*p.y+27.*p.z+1.4*bands111)*sin(37.*p.x-26.*p.z+bands111)'};
   float fibers111=mask111*flow111;
   diffuseColor.rgb*=1.+(1.-lume)*(.163*bands111*.51+fibers111*.161+.115*metal*(wear111-.5));
   float cavity=mix`)
 .replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   float etched111=(1.-lume)*mask111;
   roughnessFactor=clamp(roughnessFactor+etched111*(wear111-.5)*.235,.19,.94);
   normal=normalize(normal+etched111*.064*vec3(flow111,grain*.71,grooves));
 `)
 .replace('#include <opaque_fragment>',`
   float side111=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   outgoingLight+=cavity*(1.-lume)*pow(side111,3.)*vec3(.168,.21,.244)*(.5+.22*bands111+.21*mask111);
   outgoingLight*=1.+.29*metal*(wear111-.42)*mask111;
   #include <opaque_fragment>
 `)
}


// A classe da superfície faz parte da chave WebGL. Os pigmentos são uniformes por objeto.
export function coat112(id){
 if(/griffin/.test(id))return 'ruff';
 if(/phoenix|owl|raven|angel|harpy|queen/.test(id))return 'down';
 if(/wolf|horse|tiger|cat|bear|pegasus|unicorn|panther|hound|fox|ram|hart/.test(id))return 'fur';
 if(/dragon|serpent|snake|hydra|leviathan|wyvern|koi|wyrm|void|salamander|beetle|scorpion|chaos|demon|vael/.test(id))return 'scale';
 return 'hide'
}
function action112(b,id,r,t,flight,cast){
 const {sin,cos,PI,max,min}=Math;
 const p=r.phase||0,m=r.move||0,h=r.hit||0,w=r.wind||0;
 const seed=.167*id.length+.073*(r.e?.x||0),mount=id.startsWith('m_'),crest=coat112(id);
 const guard=r.guard||r.e?.guard326>0;
 const suck=sin(PI*h),speed=min(1,m+.38*flight);
 const t0=t*(flight?3.84:2.13)+seed,flap=sin(t0-.9);
 // O balanço do pescoço compensa o apoio diagonal. O ponto da sela permanece no mesmo lugar.
 if(b.fore1&&b.back1){
   const feline=/panther|cat|tiger/.test(id),horse=/horse|pegasus|unicorn/.test(id);
   const lift=m*sin(p*2-.8),lead=m*sin(p-.572);
   b.body.rotation.z+=(feline?.058:.034)*lead;
   b.body.rotation.y+=.026*m*cos(p);
   if(!mount)b.body.position.y+=.018*lift;
   if(b.head){
    b.head.rotation.x+=(horse?.078:.047)*lift+.081*w-.111*suck;
    b.head.rotation.y-=.032*lead;
    b.head.rotation.z-=(feline?.063:.04)*lead;
   }
   for(let s of [-1,1]){
    const swing=p+(s>0?0:PI);
    for(let k of ['fore','back']){
     let f=k==='fore',stride=swing+(f?0:PI)+(horse?.06:feline?-.43:-.23);
     const push=m*max(0,-cos(stride)),raise=m*max(0,cos(stride));
     const knee=b['foot'+k+s],u=b[k+s];
     u.rotation.x+=(f?.085:.148)*raise-.074*push;
     if(knee)knee.rotation.x+=.12*push-.16*raise;
     u.rotation.z+=s*(.036*raise+.021*w)
    }
   }
 }else if(b.leg1){
   let torque=(guard?.34:1)*(id==='vael2'?1.27:.88);
   const snap=sin(PI*h)**2,anticipate=w*w,catchUp=h*h;
   b.body.rotation.y+=torque*(.22*snap-.13*anticipate-.068*catchUp);
   b.body.rotation.z+=torque*(.042*snap-.037*anticipate)+.022*cos(p-.312)*m;
   if(b.head)b.head.rotation.y+=torque*(.103*anticipate-.151*snap);
   if(b.grip1)b.grip1.rotation.z+=torque*(.16*anticipate-.213*snap+.122*catchUp);
   if(b.elbow1)b.elbow1.rotation.y+=torque*(.18*anticipate-.27*snap+.081*catchUp);
   if(b['arm-1'])b['arm-1'].rotation.x+=torque*(.173*snap-.127*anticipate);
 }
 if(b.climb1_0){
   for(let s of [-1,1])for(let k=0;b['climb'+s+'_'+k];k++){
    const leg=b['climb'+s+'_'+k],lift=m*max(0,s*sin(p+(k%2)*PI));
    leg.rotation.y+=s*.16*m*cos(p+k*PI);
    leg.rotation.z+=s*.082*lift;
   }
 }
 for(let k in b){
  if(!k.startsWith('plume_'))continue;
  let side=k.endsWith('-1')?-1:1;
  const delay=t0+.421*side+.61*k.length;
  const lag=.057*sin(delay)+.101*speed*sin(p-.98)+.08*flap*flight;
  let x=lag+.16*w-.22*suck+.077*cast,y=side*(.067*cos(delay)+.047*h),z=.033*cos(delay*1.47);
  if(b.leg1){x+=.224*m+.098*cast;z+=side*(.11*speed+.048*h)}
  else if(b.climb1_0){y+=side*(.184*w-.157*suck);x+=.087*sin(delay*2.4)}
  else if(b.head0){z+=side*(.233*w+.08*suck+.093*sin(delay));x*=.73}
  else if(crest==='fur'||crest==='ruff'){x+=.081*m*cos(2*p-.673);z+=side*.063*speed}
  else if(b.wing1){x+=.143*cos(delay*1.98);y+=side*(.177*flight+.088*w)}
  b[k].rotation.set(x,y,z)
 }
}
function lustre112(s){
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>', `
   float rim112=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
   float satin112=pow(clamp(.56+.37*normal.y-.24*normal.x,0.,1.),5.);
   float bounce112=clamp(.44-.56*normal.y,.0,1.);
   vec3 sky112=mix(vec3(.127,.066,.037),vec3(.18,.251,.311),.5+.5*normal.y);
   outgoingLight+=cavity*(1.-lume)*(.47+.53*mask111)*(sky112*rim112*(.29+.29*metal)+
      (.052+.182*metal)*satin112*vec3(1.,.835,.696)+.14*bounce112*diffuseColor.rgb*vec3(.73,.41,.29));
   #include <opaque_fragment>`)
}

// Movimento visual, sem avançar o relógio da simulação.
function bote113(b,id,r,t,flight,cast){
 const {sin,cos,min,max,PI}=Math;
 const w=min(1,max(0,r.wind||0)),h=min(1,max(0,r.hit||0)),m=min(1,r.move||0),p=r.phase||0;
 const load=w*w,follow=h*h;
 const beat=t*2.43+.037*(r.e?.x||0)+id.length*.16;
 if(b.tongue0){
  // O corpo enrolado permanece no chão enquanto o pescoço prepara o bote.
  b.body.rotation.x*=.27;b.body.rotation.y*=.54;b.body.rotation.z*=.51;
  b.body.position.y=b.body.userData.origin.y+.014*sin(beat)+.019*m*cos(p);
  for(let j=0;b['head'+j];j++){
   const phase=beat+2.14*j,lag=j*.078;
   const neck=b['neck'+j],head=b['head'+j],jaw=b['jaw'+j],tongue=b['tongue'+j],teeth=b['fang'+j];
   // O jogo entrega a intensidade do impacto já suavizada, com valor 1 no contato.
   const strike=h**(1.15+lag);
   const hiss=max(0,sin(phase*.597))**8,flare=min(1,.78*w+.75*strike+.61*cast);
   neck.rotation.x=.052*cos(phase)+.181*load-.336*strike;
   neck.rotation.y=.18*sin(phase*.74)+.107*m*cos(p-j);
   head.rotation.x=.042*sin(phase)+.127*w+.184*strike+.088*hiss;
   head.rotation.y=.082*sin(phase*.96+.17)-neck.rotation.y*.76+(j-1)*(b.head1?-.112:0);
   jaw.rotation.x=-.048-.021*sin(phase)-.19*hiss-.756*flare;
   teeth.rotation.x=.446+.384*flare;
   const flick=max(0,sin(phase*.827))**12*(1-flare);
   tongue.scale.z=.028+.917*flick;
   tongue.rotation.set(.029+.126*flick*sin(phase*9),.142*sin(phase*3),.085*sin(phase*7))
  }
  for(let j=0;b['tail'+j];j++)b['tail'+j].rotation.set(.044*sin(beat-j*.71),.088*sin(beat*1.66-j*.78),.029*cos(beat-j*.2))
 }else if(b.leg1){
   const big=/vael|king|titan|golem|demon/.test(id),swing=(big?1.22:.88)*(.196*load-.284*follow+.078*cast);
   b.body.rotation.x+=.049*m*cos(2*p-.71)+.227*swing;
   if(b.head){b.head.rotation.z+=.044*sin(beat+.63)*(1-m)+.173*swing;b.head.rotation.x-=.38*swing}
   for(let s of [-1,1]){
    const arm=b['arm'+s],el=b['elbow'+s],hand=b['grip'+s];
    if(arm)arm.rotation.z+=s*(s>0?.77:.49)*swing;
    if(el)el.rotation.x+=swing*(s>0?.759:-.415);
    if(hand)hand.rotation.z+=s*(.072*sin(beat-.34)-.148*follow+.059*m*sin(p-.98))
   }
 }else if(b.fore1){
   const paw=/wolf|panther|tiger|cat/.test(id),mount=id.startsWith('m_');
   const pace=p-.34,transfer=.081*sin(pace*2)*m;
   b.body.rotation.x+=(mount?.29:.46)*transfer-.04*follow;
   if(b.head){
    b.head.rotation.z+=.054*sin(beat)*(1-m)+.039*sin(p)*m;
    b.head.rotation.x+=.06*cos(beat*.813)*(1-m)+.071*m*sin(2*p-.928)-.083*follow
   }
   if(b.jaw)b.jaw.rotation.x-=.069*m*(1+.57*sin(beat*2.32))+.19*follow;
   for(let s of [-1,1]){
    const a=pace+(s===1?0:PI),u=b['fore'+s],v=b['back'+s];
    u.rotation.x+=(paw?.114:.097)*m*sin(a*2)+.143*load-.263*follow;
    if(v)v.rotation.x+=.091*m*cos(a*2-.58)+.088*follow;
   }
 }else if(b.head)b.head.rotation.x+=.067*sin(beat*.73)+.068*follow;
 for(let s of [-1,1]){
  let wing=b['wing'+s];if(!wing)continue;
  const phase=t*(id==='bat'?14:id==='wasp'?32:flight?8.6:3.4)+.064*(r.e?.x||0);
  wing.rotation.x+=.061*sin(phase-.88)+.097*cast;
  wing.rotation.z+=s*((flight?.092:.031)*sin(phase*2-.53)-.093*load+.144*follow);
  wing.rotation.y+=s*.098*cos(phase-.34)
 }
}



// Movimento relativo à pose de cada quadro, sem relógio adicional ou alteração no deslocamento.
const perfis114={
 m_horse:[2.54,.123,.096],m_pegasus:[2.86,.17,.091],m_unicorn:[2.12,.112,.157],p_unicorn:[3.74,.193,.206],
 m_dragon:[2.4,.125,.097],m_void:[1.83,.211,.14],p_dragon:[4.66,.198,.223],m_griffin:[3.24,.156,.068],
 p_owl:[2.09,.059,.216],m_phoenix:[2.71,.174,.177],p_phoenix:[3.51,.211,.152],m_tiger:[2.18,.092,.109],
 m_panther:[1.97,.041,.083],p_cat:[3.97,.146,.118],m_wolf:[2.78,.111,.14],p_wolf:[4.15,.173,.167],
 m_bear:[1.69,.094,.071],p_serpent:[3.7,.116,.177],p_golem:[1.98,.057,.046],p_skeleton:[3.22,.139,.084],
 p_vespera:[2.96,.138,.116],p_fairy:[4.53,.199,.14]
};
function movimento114(b,id,r,t,flight,cast){
 const {sin,cos,PI,min,max}=Math,p=r.phase||0,m=min(1,max(0,r.move||0)),h=min(1,r.hit||0),w=min(1,r.wind||0);
 const [rate,tilt,yaw]=perfis114[id]||[2.3,.087,.096],time=t*rate+.037*(r.e?.x||0),a=sin(time),l=sin(p),c=cos(p);
 const f=b['vida_'+id];
 if(f){
  f.rotation.set(tilt*(.46*a+.87*l*m+.61*w-.75*h),yaw*cos(.73*time-.4)+.066*m*c,.61*yaw*sin(.88*time+.604));
  if(b.head){
    b.head.rotation.y+=yaw*(1-m)*(.6*sin(time*.627)+.2*cos(time*1.334));
    b.head.rotation.x+=tilt*(.27*cos(time)+.31*sin(p-.74)*m);
    if(id==='p_owl')b.head.rotation.y+=.569*Math.tanh(2.4*sin(time*.463))*(1-m);
    if(id==='p_cat')b.head.rotation.z+=.124*sin(time*.613)*(1-m)
  }
 }
 if(b.pasternfore1){
  // Fases diagonais do trote, recuperação dobrando joelho, jarrete e quartela.
  const fast=id==='p_unicorn',pulse=sin(2*p-.24);
  b.body.rotation.x=.021*m*pulse+.061*w-.062*h;
  b.body.position.y=b.body.userData.origin.y+.015*a+.019*m*cos(2*p-.11);
  b.head.rotation.x=.049*a+.096*m*sin(2*p-.59)+.106*w-.146*h-.057*(1-m);
  b.flow_mane.rotation.set(.059*sin(time-.82)+.134*m*sin(2*p-1.04),.043*sin(time*.86),.055*cos(time*.68));
  for(let s of [-1,1]){
    b['ear'+s].rotation.set(.076*sin(time+.48*s)+.32*w,.274*s*sin(.711*time+s)+s*.21,s*.065*sin(time*1.8+s));
    const stirrup=b['stirrup'+s];if(stirrup)stirrup.rotation.set(.011*a+.157*m*sin(p+s-.735),0,.037*s*c*m);
    for(let k of ['fore','back']){
     const n=k+s,fore=k==='fore',d=p+(s>0?0:PI)+(fore?0:PI-.185),swing=max(0,cos(d))*m,reach=sin(d)*m;
     b[n].rotation.x=(fast?.44:.349)*reach+(fore?.214:.122)*swing+(fore?.352*w:0);
     b['foot'+n].rotation.x=-(fore?.684:.401)*swing+.086*reach;
     b['pastern'+n].rotation.set((fore?-.334:.191)*swing-.239*reach,0,0)
    }
  }
  for(let j=0;b['tail'+j];j++)b['tail'+j].rotation.set(-.038*sin(time-.53*j)-m*.085*(1+.44*sin(p-.427*j)),.048*sin(time*.719-j*.611),.059*cos(time-.39*j)+m*.024*l)
 }else if(/dragon|wyrm|wyvern|m_void/.test(id)){
  b.jaw.rotation.x=-.081-.026*a-(id==='p_dragon'?.347:.566)*w-.188*h-.22*cast;
  b.head.rotation.x+=.102*w-.132*h+.031*sin(time-.437);
  for(let s of [-1,1]){
    b['wing'+s].rotation.z+=s*(tilt*sin(time*.81-.51)+.081*m*sin(p+.617));
    if(b['fan'+s])b['fan'+s].rotation.y+=s*.121*sin(time-.88)
  }
 }else if(b.leg1){
   const impulse=.115*w*w-.164*h*h+.041*cast;
   b.body.rotation.z+=impulse*.459+.025*m*l;
   if(b.head)b.head.rotation.y-=impulse;
   for(let s of [-1,1])if(b['arm'+s])b['arm'+s].rotation.z+=s*(impulse+.016*sin(time-.32*s))
 }
}

// As coberturas das asas cedem depois da batida. O recuo segue o impacto de combate.
function movimento115(b,id,r,t,flight,cast){
 const {sin,cos,min,max}=Math,m=min(1,max(0,r.move||0)),p=r.phase||0;
 const h=min(1,r.hit||0),w=min(1,r.wind||0),impact=w*w-h*(1.49-.53*h);
 const pulse=(perfis114[id]?.[0]||2.33)*t+(r.e?.x||0)*.047;
 const glide=/owl|phoenix|griffin|angel|harpy|pegasus/.test(id);
 for(let s of [-1,1]){
   const layer=b['cover115_'+s],wing=b['wing'+s];
   if(layer&&wing){
     const bend=s*wing.rotation.z;
     layer.rotation.set(.049*cos(pulse-.76)-.076*impact,s*(.046*sin(pulse-.88)-.028*m),s*(.035*sin(pulse+.14)-.12*bend));
     if(b['fan'+s])b['fan'+s].rotation.z+=s*((glide?.073:.048)*sin(pulse*1.72-.81)-.089*impact)
   }
 }
 if(b.pasternfore1){
  b.head.rotation.y+=.032*sin(pulse*.697)*(1-m)+.016*m*sin(p+.5);
  b.body.rotation.z+=.021*sin(p-.62)*m;
  b.flow_mane.rotation.z+=.031*m*sin(2*p-1.53)
 }else if(b.leg1){
   // A cabeça acompanha o alvo enquanto os ombros giram.
   if(b.head)b.head.rotation.x+=.074*impact-.012*m*sin(p*2+.21);
   b.body.rotation.x+=.062*impact;
   for(let s of [-1,1])if(b['elbow'+s])b['elbow'+s].rotation.x-=.082*w+.035*h
 }else if(b.head0){
   b.head0.rotation.z+=.057*sin(pulse*.89)-.107*impact
 }else if(b.fore1&&b.head){
   b.head.rotation.x+=.026*sin(2*p-.58)*m+.061*impact;
   b.head.rotation.z+=.042*(1-m)*sin(pulse*.632);
   if(b.tail0)b.tail0.rotation.y+=.058*sin(p-.93)*m
 }else if(b.head){
   b.head.rotation.x+=.033*cos(pulse)+.083*impact
 }
}

// Cada modelo tem corte, acento, volume, projeção, cadência e amplitude próprios.
// Os cinco primeiros parâmetros de arte são lidos na construção e no movimento.
export const design116={
 m_horse:['courser','853229',1.08,1.16,2.73,.129],m_pegasus:['gale','9ce0f6',.91,1.26,2.16,.175],
 m_unicorn:['dawn','f5ba4f',.98,1.17,2.07,.143],p_unicorn:['bud','cc8fff',.77,.72,3.69,.216],
 m_wolf:['dire','d5bc87',1.07,1.26,2.4,.153],p_wolf:['frost','c1efff',.83,.93,4.41,.228],
 p_cat:['lynx','ffb8bc',.71,.65,4.16,.251],m_panther:['panther','68528f',.94,1.03,2.02,.125],
 m_tiger:['tiger','ffeebe',1.12,1.21,2.46,.14],m_bear:['bear','936338',1.31,1.18,1.55,.092],
 m_griffin:['eagle','ffe8a3',1.05,1.24,2.79,.15],m_phoenix:['sun','fff295',1.21,1.38,2.38,.204],
 p_phoenix:['ember','ffa536',.83,.99,4.98,.26],p_owl:['mask','ffe6ae',1.09,.81,2.97,.144],
 p_dragon:['young','cfabff',.91,.69,4.22,.247],m_void:['rift','a177fa',1.15,1.44,1.98,.138],
 m_dragon:['astral','64e4ff',1.03,1.28,2.57,.188],p_serpent:['icefin','c6f9fc',.87,1,3.71,.191],
 p_fairy:['petal','fff3c0',.86,1.06,4.8,.164],p_vespera:['mantle','be77d8',.92,1.16,2.78,.13],
 p_golem:['quartz','61dcff',1.05,1.04,1.84,.114],p_skeleton:['buckler','b8a17d',.86,.9,3.16,.141],
 guard:['buckler','b6c4cb',.83,.78,2.5,.115],ranger:['cloak','538a5b',.75,1.2,2.32,.19],
 smith:['forge','a76740',1.14,.75,2.11,.106],rogue:['cowl','75314c',.69,.9,3.85,.221],
 lancer:['plume','a8dcf5',.89,1,2.67,.15],oracle:['veil','8276c3',.84,1.1,1.86,.157],
 samurai:['crescent','c94634',.99,1.14,2.46,.152],reaper:['cowl','494061',1.03,1.26,1.68,.191],
 goblin:['ear','b4793e',.66,.85,4.23,.256],orc:['tusk','e4c9a4',1.14,1.09,2.35,.154],
 skeleton:['rib','bcaca4',.8,.9,3.08,.183],zombie:['stitch','6b5844',.83,.92,1.38,.214],
 shaman:['bone','d3bb87',.91,1.26,2.07,.208],knight:['plume','ce4053',1.13,1.21,2.47,.135],
 golem:['quartz','9ca78d',1.31,1.2,1.66,.118],titan:['forge','df9156',1.32,1.47,1.34,.155],
 automaton:['gear','b0804a',1.22,.89,2.9,.102],king:['lion','b83442',1.14,1.4,1.91,.139],
 specter:['veil','7494bb',.82,1.53,1.42,.217],vampire:['mantle','6e1631',.98,1.41,1.95,.144],
 lich:['rib','6eb1b1',1,1.32,1.54,.202],pharaoh:['nemes','3ea8a5',1.07,1.12,1.82,.134],
 demon:['tusk','b74337',1.04,1.23,3.22,.198],gargoyle:['stone','706678',1.13,1.05,1.77,.151],
 chaos:['rift','ba63c5',1.14,1.34,3.31,.221],angel:['halo','f3db85',.91,1.18,2.28,.168],
 queen:['halo','d793ac',.88,1.33,2.12,.125],harpy:['plume','e29258',.75,1.14,4.21,.263],
 vael1:['regent','b32655',1.16,1.31,1.94,.166],vael2:['inferno','ff9a45',1.37,1.6,3.27,.239],
 wolf:['pack','b9b599',.88,1.05,3.42,.178],hound:['hound','783a35',1,.95,4.01,.174],
 hart:['antler','d8bc80',.81,1.14,2.04,.126],ram:['wool','dac8a2',1.1,1,2.25,.206],
 fox:['brush','fbe8ce',.74,1.25,4.57,.251],griffin:['eagle','ecdcbb',1,1.1,2.95,.192],
 chimera:['chimera','b15637',1.15,1.32,3.17,.16],salamander:['sail','f6903c',.83,1.1,3.54,.151],
 dragon:['red','ffc183',1.29,1.16,2.24,.185],wyvern:['sabre','b6bb9a',.86,1.33,3.53,.226],
 wyrm:['cinder','ff7042',1.19,1.57,1.81,.164],bat:['leaf','743756',.76,.71,6.23,.308],
 owl:['snow','e4d7bf',.98,1.07,2.75,.157],raven:['quill','43587d',.84,1.21,3.29,.195],
 phoenix:['flame','e36635',1.12,1.32,3.46,.251],moth:['silk','bd96df',.9,1.39,4.99,.265],
 ray:['veilfin','4ba9bb',1.11,1.48,1.96,.183],koi:['carp','f2ab52',.82,1.12,3.6,.213],
 spider:['venom','8da655',.91,1.15,4.97,.223],crab:['coral','dd6837',1.13,1.12,2.83,.204],
 scorpion:['stinger','c79452',1.04,1.19,2.77,.183],wasp:['antenna','edaa28',.78,1.03,6.3,.238],
 beetle:['rhino','506c9b',1.13,1.32,2.81,.155],kraken:['crest','945b92',1.29,1.34,2.37,.243],
 hydra:['cobra','a4bc67',1.03,1.13,2.65,.222],leviathan:['reef','48ada9',1.17,1.33,2.43,.248],
 snake:['viper','7caa55',.92,.84,3.34,.171],snail:['tentacle','b49a6a',1.08,.74,1.33,.16],
 slime:['bubble','b2e769',.76,.91,4.05,.295],fungus:['cap','de8468',1.1,1.04,2.96,.179],
 ice:['shard','a5ecff',.87,1.23,2.87,.188],flower:['rose','ed7e9b',.93,1.09,2.92,.238]
};
for(const [i,[key,c,w,l,v]] of [
 ['lion','bd5643',1,1,2.53],['cliff','7b9cb4',1.17,1.24,1.91],['bud','92cdaf',.83,1.15,3.21],
 ['fang','b1ad65',1.09,1.08,2.29],['leaf','549c9d',.85,1.17,2.69],['fur','bc754a',1,1.11,3.03],
 ['forge','c79252',1.12,.91,2.11],['gale','d6dbed',.9,1.27,2.62],['rift','cc534b',1.08,1.21,2.38]
].entries())for(let f of [0,1])design116['h'+i+(f?'f':'m')]=[key,c,w*(f?.937:1),l+(f?.067:0),v,.123+i*.008+f*.022];

// Avaliação absoluta para os apêndices e relativa à pose reconstruída para o corpo.
function pulso116(b,id,r,t,flight,cast){
 const cfg=design116[id];if(!cfg)return;
 const [cut,,width,length,rate,gain]=cfg,{sin,cos,PI,min,max}=Math;
 const m=min(1,max(0,r.move||0)),p=r.phase||0;
 const w=max(0,min(r.wind||0,1)),hit=max(0,min(r.hit||0,1)),idle=(1-m)*(1-hit)*(1-w);
 const phase=t*rate+(r.e?.x||0)*.045,turn=sin(phase*.65),breath=sin(phase);
 const load=w*w*(3-2*w),lift=sin(hit*PI),fall=hit*hit;
 const drag=(.31*breath+.29*turn)*idle+.54*m*sin(p-.15)+.77*load-.98*lift+.25*fall;
 const shield=cut==='buckler',boss=cut==='regent'||cut==='inferno';
 const sway=b.sway116;
 if(sway){
   const cloth=!!b.leg1||id==='p_fairy'||id==='p_vespera';
   sway.rotation.set(gain*(drag-.324*cast)+(cloth?-.138*m:0),
     gain*(.39*cos(phase*.67)*idle+.53*sin(p-.73)*m+.513*lift),
     gain*(.34*cos(phase-.29)+.22*sin(p-.45)*m))
 }
 if(b.head){
   b.head.rotation.y+=gain*(.54*turn*idle-.23*sin(p)*m);
   b.head.rotation.x+=gain*(.24*breath*idle-.241*load+.46*lift-.22*fall);
   if(cut==='lynx')b.head.rotation.z+=.188*max(0,sin(phase*.527))**5*idle;
   if(cut==='bear')b.head.rotation.y+=.144*m*sin(p-.83);
   if(cut==='mask')b.head.rotation.x-=.113*max(0,cos(phase*.47))**4
 }
 if(b.leg1){
   const side=shield?-1:1,force=(boss?1.45:1)*gain;
   const ready=force*(.74*load-1.24*lift+.38*fall);
   b.body.rotation.y+=side*ready;b.body.rotation.z+=.395*ready;
   b.body.position.y-=.028*m*(1-cos(p*2))+.036*load;
   if(b.head)b.head.rotation.y-=side*.78*ready;
   if(boss)b.body.rotation.x-=.056*cos(phase*.78)*idle+.124*cast;
   if(shield&&b['elbow-1']){
    const defend=+!!(r.guard||r.e?.guard326>0);
    b['elbow-1'].rotation.x+=.12+.33*defend+.126*load;
    b['arm-1'].rotation.y+=.228*defend+.12*load;
   }
   if(cut==='stitch'){b.body.rotation.z+=.131+.059*sin(p);b.head.rotation.z-=.138}
   if(cut==='gear')b.body.rotation.y+=.064*Math.tanh(4.6*sin(phase))*idle
 }else if(b.fore1){
    const bounce=m*cos(2*p-.26),spring=.054*load-.073*lift;
    b.body.position.y+=gain*.092*bounce-.46*spring;
    b.body.rotation.x+=.66*spring+.071*gain*m*sin(p-.51);
    if(b.pasternfore1){
      const gallop=.6+.4*Number(cut==='courser'),landing=max(0,-cos(p*2))*m;
      b.body.position.y-=.022*landing;
      b.head.rotation.x+=.054*gallop*m*sin(p*2-.82);
      for(let s of [-1,1]){
       let beat=p+(s>0?0:PI),fold=max(0,cos(beat))*m;
       b['pasternfore'+s].rotation.x+=.13*fold-.074*m*sin(beat+.12);
       b['footback'+s].rotation.x+=.132*max(0,sin(beat-.19))*m
      }
    }else for(let s of [-1,1]){
     const q=p+(s>0?0:PI),toeF=m*max(0,cos(q-.4)),toeB=m*max(0,-cos(q+.22));
     b['fore'+s].rotation.z+=s*.07*toeF;
     b['back'+s].rotation.z+=s*.069*toeB;
     if(b['footfore'+s])b['footfore'+s].rotation.x+=gain*(-.81*toeF+.44*sin(q)*m);
     if(b['footback'+s])b['footback'+s].rotation.x+=gain*(-.64*toeB-.37*sin(q+.21)*m)
    }
    if(b.jaw&&!b.pasternfore1)b.jaw.rotation.x-=.12*lift+.038*(1+cos(phase))*idle
 }
 if(b.wing1){
    const freq=flight?(id==='wasp'?31.7:id==='bat'?13.9:rate*1.24+4.31):rate+.39;
    const wave=t*freq+(r.e?.x||0)*.064,amp=flight?.52:.181;
    const flap=sin(wave)+.14*sin(2*wave-.51),pause=1-.47*max(0,turn)*idle;
    for(let s of [-1,1]){
     const wing=b['wing'+s],fan=b['fan'+s];
     wing.rotation.z+=s*amp*(pause*flap-sin(t*(id==='wasp'?32:id==='bat'?14:flight?8.6:3.4)+(r.e?.x||0)*.064));
     wing.rotation.x+=.094*cos(wave-.32)*pause;
     if(fan)fan.rotation.z+=s*gain*sin(wave-.921)*pause
    }
    if(flight)b.body.position.y+=.049*cos(wave-.421)
 }
 if(b.head0)for(let i=0;b['head'+i];i++){
  const v=i*1.916+phase*.75;
  b['head'+i].rotation.y+=.64*gain*cos(v-.36)*idle;
  b['neck'+i].rotation.z+=gain*.47*sin(v)*idle
 }
 for(let j=0;b['tail'+j];j++){
   let tail=b['tail'+j],u=phase*.84-.67*j;
   tail.rotation.y+=gain*(.61*sin(u)+m*.31*sin(p-.45*j));
   tail.rotation.x+=gain*.29*cos(u-.53)
 }
}


// Variação de largura, número de lâminas, inclinação, comprimento e acento por modelo.
// As duas formas do chefe e as espécies aparentadas usam recortes independentes.
const fit117={
 m_horse:[1,3,.34,1,'b76a39'],m_unicorn:[.88,5,.57,1.24,'f6da96'],m_pegasus:[1.17,6,.49,.88,'cceaf8'],p_unicorn:[.83,4,.71,.72,'efade5'],
 p_wolf:[.94,5,.76,.93,'b5edfa'],p_cat:[.83,3,.41,.57,'c59beb'],p_dragon:[.8,4,.63,.68,'f9bbef'],p_fairy:[.9,3,.65,.67,'f8e289'],p_vespera:[1.18,4,.7,1.28,'d697fa'],
 p_golem:[1.34,4,.48,1.07,'97ddec'],p_skeleton:[.89,3,.31,.93,'b2a174'],p_serpent:[.73,6,.81,.83,'87cef9'],p_phoenix:[.88,7,.44,1.16,'ffca55'],p_owl:[1.19,7,.84,.69,'9be3ee'],
 m_tiger:[1.18,4,.53,.85,'e7ab5c'],m_bear:[1.35,6,.34,1.17,'a77e58'],m_panther:[.96,3,.74,1.08,'c881b2'],m_wolf:[1.15,5,.35,1.19,'7998b5'],
 m_griffin:[1.14,6,.96,1.25,'fce5b0'],m_phoenix:[1.12,6,.48,1.42,'ffd087'],m_dragon:[1.29,5,.66,1.14,'b9ebff'],m_void:[1.13,4,.97,1.55,'ce84fc'],
 guard:[.97,3,.43,1,'bc9761'],ranger:[.86,4,.6,.91,'a5bc78'],smith:[1.18,3,.27,1.09,'a47049'],rogue:[.76,2,.73,1.18,'946376'],
 lancer:[1.12,3,.59,1.13,'b2d2e3'],oracle:[.79,5,.49,.74,'b880d5'],samurai:[1.13,5,.39,1.24,'b83628'],reaper:[.79,3,.82,1.33,'9184a3'],
 goblin:[.81,2,.62,.64,'a6a859'],orc:[1.21,2,.42,.93,'c69a68'],skeleton:[.87,4,.45,1.04,'b2b2a6'],zombie:[.96,2,.69,.82,'707864'],
 shaman:[.89,4,.39,1.15,'8c9257'],knight:[1.17,4,.34,1.26,'bf4854'],golem:[1.25,4,.4,.98,'7e9282'],titan:[1.3,5,.49,1.27,'d38449'],automaton:[1.23,6,.37,1.09,'c9a669'],
 king:[1.16,5,.7,1.11,'d99447'],specter:[.91,2,.65,1.55,'a4cfde'],vampire:[1.18,3,.86,1.39,'aa3240'],lich:[.93,3,.71,1.26,'78c7b3'],
 pharaoh:[1.24,6,.28,1.09,'3da898'],demon:[1.27,3,.88,1.27,'e8654d'],gargoyle:[1.04,4,.82,.93,'99889a'],chaos:[1.12,5,.88,1.42,'d079cb'],
 angel:[1.13,7,.58,1.07,'fadf98'],queen:[.9,6,.79,1.32,'ffb8d4'],harpy:[.93,5,.79,1.23,'b7785d'],vael1:[1.34,5,.86,1.3,'de9a47'],vael2:[1.43,7,.94,1.45,'ff622c'],
 wolf:[.98,4,.63,1.04,'b5ac98'],hound:[1,3,.32,.75,'b27755'],hart:[.78,5,.3,.83,'dcc29d'],ram:[1.09,5,.35,1.22,'d7c3a6'],fox:[.86,5,.69,1.08,'fff3cd'],
 dragon:[1.14,6,.67,1.21,'cfab61'],wyvern:[.94,4,.76,1.31,'acce8a'],wyrm:[1.29,5,.73,1.36,'fc7b40'],griffin:[1.08,6,.57,1.03,'ddbc87'],chimera:[1.17,5,.53,1.28,'aa7c52'],salamander:[.95,3,.22,.69,'cc6735'],
 bat:[.77,2,.89,.65,'bb7074'],owl:[1.14,6,.83,.65,'efe6bf'],raven:[.79,3,.51,.94,'5a7397'],phoenix:[.92,6,.71,1.19,'fb9f3f'],moth:[.98,4,.69,.82,'b99ad3'],ray:[.87,4,.23,.93,'699bce'],koi:[.83,5,.45,.9,'ffaf56'],
 wasp:[.68,3,.62,.89,'ee9d39'],beetle:[1.11,4,.45,1.11,'6687ae'],spider:[.91,4,.65,.84,'9bb879'],crab:[1.1,3,.35,1.14,'e7875e'],scorpion:[.86,3,.8,1.14,'d9a65b'],
 kraken:[1.18,6,.38,1.06,'b46b88'],hydra:[1.17,4,.74,1.25,'8cc884'],leviathan:[1.14,5,.77,1.37,'69c4be'],snake:[.88,3,.64,.75,'83ac65'],
 snail:[1.13,3,.52,.79,'ad855c'],slime:[.82,3,.21,.91,'b5ef8b'],fungus:[.94,5,.38,1.07,'ffe8b0'],ice:[1.19,4,.77,1.21,'98e6ff'],flower:[1.3,6,.95,1.17,'fdaaa7']
};
for(let [i,[width,count,tilt,len,dye]] of [
 [1,3,.49,.87,'d49953'],[1.21,3,.83,1.12,'be864b'],[.77,5,.79,1.04,'b8e0fa'],
 [1.28,4,.48,1.17,'afcddd'],[.89,5,.68,1.03,'a7dda9'],[1.12,3,.53,.94,'daa374'],
 [1.16,5,.29,.85,'da9956'],[1.1,7,.81,1.17,'fce9bc'],[1.13,4,.96,1.24,'ed7058']
].entries())for(let f of [0,1])fit117['h'+i+(f?'f':'m')]=[width*(f?.87:1),count,tilt+f*.06,len*(f?1.14:1),dye];

// Reação em cadeia do apoio à cabeça. Cada gesto usa a fase reconstruída no quadro atual.
function response117(b,id,r,t,flight,cast){
 const [width,count,slope,reach]=fit117[id],rate=design116[id][4];
 const phase=(r.phase||0),run=Math.min(1,Math.max(0,r.move||0));
 const wind=Math.min(1,Math.max(0,r.wind||0)),hit=Math.min(1,Math.max(0,r.hit||0));
 const at=t*rate+(r.e?.x||0)*.013;
 const sway=Math.sin(at*.74)*.75+Math.sin(at*1.7+.87)*.25;
 const idle=(1-run)*(1-hit)*(1-wind);
 const brace=(wind-.61*hit)*slope;
 let lift=Math.sin(phase-.43)*run;
 if(b.head){
   b.head.rotation.y+=.106*sway*idle*slope;
   b.head.rotation.x+=.046*lift*width-.074*brace;
   if(id==='p_owl'||id==='owl')b.head.rotation.y+=.68*Math.sin(at*.62)**7*idle;
   if(id==='m_horse'||id==='p_unicorn')b.head.rotation.x+=.18*idle*Math.max(0,Math.sin(at*.43))**5
 }
 if(b.leg1){
   const twist=(id==='vael2'?.19:.094)*reach;
   b.body.rotation.z-=.028*lift*width;
   b.body.rotation.x+=twist*(.73*wind-.46*hit+.47*cast);
   for(let s of [-1,1]){
    if(b['arm'+s])b['arm'+s].rotation.z+=s*twist*(.24*sway*idle+.89*cast+.52*wind);
    if(b['elbow'+s])b['elbow'+s].rotation.x-=.1*run*Math.max(0,s*Math.sin(phase-.392))
   }
 }else if(b.fore1){
   let load=Math.max(0,Math.cos(phase*2-.25))*run;
   b.body.rotation.z+=.034*lift*slope;
   if(b.head)b.head.rotation.x-=.049*load;
   for(let s of [-1,1]){
    let kick=run*Math.max(0,-s*Math.sin(phase-.38));
    if(b['footfore'+s])b['footfore'+s].rotation.x+=.14*slope*kick;
    if(b['back'+s])b['back'+s].rotation.x-=.088*kick*reach
   }
 }
 if(b.wing1){
   let f=at*(flight?1.24:1)+(flight?4.31:.39)*t+(r.e?.x||0)*.064;
   if(id==='wasp'||id==='bat')f=t*(id==='wasp'?31.7:13.9)+(r.e?.x||0)*.064;
   let fold=.5+.5*Math.cos(f-.36);
   for(let s of [-1,1]){
    const fan=b['fan'+s];
    if(fan)fan.rotation.y+=s*(.17+.052*slope)*fold*fold;
    if(b['wing'+s])b['wing'+s].rotation.x+=.049*reach*Math.sin(f-.95)-.08*wind
   }
 }
 if(r.fall117!=null){
    const d=Math.min(1,Math.max(0,r.fall117)),u=Math.min(1,d*(flight?1.58:1.86)),k=u*u*(3-2*u);
    const drop=Math.min(1,Math.max(0,(d-.58)/.42)),fade=1-drop*drop*(3-2*drop);
    const side=Math.sin(r.e.x)>.0?1:-1;
    b.root.position.y=b.root.position.y*(1-k)+k*fade*(b.leg1?.26:.14);
    b.root.rotation.z+=side*k*(b.leg1?1.39:b.fore1?.91:.61);
    b.root.rotation.x+=.21*k;
    b.root.scale.multiplyScalar(Math.max(.002,fade));
    if(b.head)b.head.rotation.x+=.29*k;
    for(let s of [-1,1]){
      let w=b['wing'+s];if(w)w.rotation.z*=1-.92*k;
      if(b['leg'+s])b['leg'+s].rotation.x+=.45*k
    }
 }
}

// Flexão no contato, rotação oposta dos ombros e atraso nas extremidades.
// Calculado pela fase de locomoção. O combate continua com os tempos da simulação.
function apoio118(b,id,r,t,flight,cast){
 const {sin,cos,max,min}=Math,[width,num,angle,length]=fit117[id];
 const p=r.phase||0,m=min(1,max(0,r.move||0)),w=min(1,max(0,r.wind||0)),k=min(1,max(0,r.hit||0)),land=flight?0:1;
 const drift=t*(1.52+angle*.58)+num*.82+(r.e?.y||0)*.013;
 const rest=(1-m)*(1-w)*(1-k), impact=k*k*(3-2*k),lift=sin(p-.51)*m,load=land*m*max(0,cos(2*p-.42))**2;
 const steer=(w*.25-.31*impact+.05*cast)*angle,neck=sin(drift*.82)*.064*rest;
 const horse=!!b.pasternfore1, heavy=/^(vael|king|titan|demon|m_bear|m_dragon|m_void|dragon|golem)/.test(id);
 const mass=heavy?1.28:horse?1.14:id.startsWith('p_')?.77:1;
 b.body.position.y+=.009*rest*sin(drift)-load*.026*mass-.027*w*mass;
 b.body.rotation.z+=.032*lift*width;
 if(b.head){
   b.head.rotation.z-=.035*lift*width;
   b.head.rotation.x+=.037*load-.034*lift+.068*steer;
   b.head.rotation.y+=neck+.23*steer;
   if(id==='p_owl'||id==='owl')b.head.rotation.z+=.219*rest*sin(drift*.67)**5
 }
 if(b.leg1){
   const swing=land*m*sin(p-.14);
   b.body.rotation.y-=.076*swing+.138*steer;
   for(let s of [-1,1]){
     const knee=b['knee'+s],a=b['arm'+s],hand=b['grip'+s];
     if(knee)knee.rotation.x-=.133*m*max(0,s*cos(p-.47))**2;
     if(a){a.rotation.y+=s*steer*.51;a.rotation.z+=s*(.041*load-.026*rest*cos(drift))}
     if(hand)hand.rotation.x+=.107*impact-.071*w+.058*s*lift
   }
 }else if(b.fore1){
   b.body.rotation.x+=mass*(.042*load-.034*lift-.072*impact);
   if(horse)b.head.rotation.x+=.049*m*sin(p*2-.8)-.036*load;
   for(let s of [-1,1]){
     const pas=b['pasternfore'+s],hoof=b['footfore'+s];
     const step=m*max(0,s*cos(p-.58));
     if(pas)pas.rotation.x+=.24*step*step-.086*load;
     if(hoof)hoof.rotation.x-=.113*step*length;
   }
 }
 if(b.wing1){
   const freq=id==='bat'?14:id==='wasp'?32:flight?8.6:3.4;
   const phi=t*freq+(r.e?.x||0)*.064;
   const press=sin(phi-.56),up=max(0,-press);
   b.body.position.y+=flight?.036*mass*press:0;
   for(let s of [-1,1]){
     const wing=b['wing'+s],tip=b['fan'+s];
     if(wing)wing.rotation.y+=s*.118*angle*up*up;
     if(tip)tip.rotation.z+=s*(.16*sin(phi-.91)-.076*sin(phi))*length
   }
 }
 if(b.sway116)b.sway116.rotation.x+=.037*lift-.037*load+.077*steer;
 for(let i=0;b['tail'+i];i++){
  const node=b['tail'+i];
  node.rotation.y+=.058*m*sin(p-.534*i)+rest*.042*sin(drift-.737*i);
  node.rotation.x+=.037*m*cos(2*p-.62*i)
 }
}

