// Variações de relevo registradas no modelo em repouso. Os materiais acompanham os ossos.
export function shade109(s){
 s.vertexShader='varying vec2 relief109;\n'+s.vertexShader.replace('cavity108=_pigment.y/255.;','cavity108=_pigment.y/255.;relief109=_pigment.zw/255.;');
 s.fragmentShader='varying vec2 relief109;\n'+s.fragmentShader
 .replace('float cavity=mix',`
   float zenith109=smoothstep(.08,.89,relief109.x);
   float ridge109=smoothstep(.54,.94,relief109.y);
   float crease109=1.-smoothstep(.18,.56,relief109.y);
   vec3 wash109=mix(vec3(.61,.633,.727),vec3(1.146,1.089,1.009),zenith109);
   vec3 enamel109=mix(wash109,vec3(.9,.939,1.083),metal*.54);
   vec3 nap109=diffuseColor.rgb;
   float mantle109=smoothstep(-.27,.37,restN.y);
   vec3 down109=mix(nap109*.83+vec3(.057,.042,.032),nap109,mantle109);
   diffuseColor.rgb=mix(mix(nap109,down109,ink<.5?.74:0.)*enamel109*(1.-.37*crease109+.211*ridge109),nap109,lume);
   float cavity=mix`)
 .replace('roughnessFactor=clamp(finish107.a+.033*grain,.19,.94);','roughnessFactor=clamp(finish107.a+.042*grain+.12*crease109-.119*ridge109,.162,.96);')
 .replace('#include <opaque_fragment>',`
  vec3 R109=inverseTransformDirection(reflection108,viewMatrix);
  float world109=smoothstep(-.116,.115,R109.y+.067*sin(8.*R109.x+3.*R109.z));
  float horizon109=exp(-abs(R109.y+.053*R109.z)*15.);
  float glint109=pow(max(0.,dot(R109,vec3(-.363,.698,.616))),52.);
  vec3 radiance109=mix(vec3(.109,.067,.033),vec3(.188,.255,.345),world109)+vec3(1.,.821,.47)*(.72*glint109+.19*horizon109);
  outgoingLight+=(1.-lume)*cavity*(metal*(.52+.32*ridge109)*radiance109
    +rim108*ridge109*(1.-metal)*mix(vec3(.11,.09,.076),vec3(.25,.201,.164),zenith109));
  #include <opaque_fragment>`)
}

// As poses são funções do instante de simulação, também para o catálogo e a sala online.
export function kinetics109(b,id,r,t,flight,guard,cast){
 const {sin,cos,abs,PI,max,min}=Math;
 const seed=(r.e.x||0)*.021+id.length*.84;
 const run=r.move||0,p=r.phase||0,w=r.wind||0,k=r.hit||0;
 const tense=Math.min(1,w+k),arc=sin(k*PI),stride=sin(p);
 const heavy=/golem|titan|knight|king|vael|automaton|guard/.test(id);
 const wing=!!b.wing1,animal=!!(b.fore1&&b.back1),mage=/staff|oracle|specter|fairy|vespera|shaman|lich/.test(id);
 const cycle=t*1.729+.122*sin(3.2*t)+seed;
 const blink=1-.944*Math.pow(max(0,cos(cycle)),141)*(1-.61*tense);
 for(const name in b)if(name.startsWith('lid'))b[name].scale.y=blink;
 if(b.head){
   b.head.rotation.x+=.033*cos(t*1.67+seed)*(1-tense)-.079*guard;
   b.head.rotation.z+=.041*sin(t*1.289+seed)*(.86-.63*tense);
   b.head.rotation.y+=.097*sin(t*.871+seed)*(1-tense)*(1-run);
 }
 if(animal){
   // Quatro apoios. A pata na fase de extensão compensa o encurtamento da passada.
   for(const s of [-1,1])for(const end of ['fore','back']){
    const leg=b[end+s],foot=b['foot'+end+s],front=end==='fore';
    const u=p+(front?0:PI+.51)+(s<0?PI:0),stand=max(0,-cos(u));
    const reach=run*stand*(1-tense);
    leg.position.copy(leg.userData.origin);
    leg.position.y-=reach*(.078+.084*sin(u)*sin(u));
    if(foot){
     foot.rotation.x-=reach*.41*sin(u);
     foot.rotation.z=s*.082*arc*(front?1:-1);
    }
    leg.rotation.x+=s*(front?.11:-.065)*arc;
   }
   if(!r.ally?.startsWith('m_')){
    b.body.rotation.z+=.059*run*stride+.074*arc;
    if(b.jaw)b.jaw.rotation.x-=.238*arc;
   }
 }else if(b.arm1){
   // Duelista, lanceiro e conjurador transferem o peso em arcos distintos.
   const pierce=/spear|lancer|ranger|skeleton/.test(id);
   const drift=(heavy?.093:.055)*arc;
   b.body.position.x+=drift-.041*w;
   b.body.rotation.y+=(pierce?-.127:mage?.088:.224)*arc;
   b.body.rotation.x+=.051*w-(heavy?.198:.102)*arc;
   for(let s of [-1,1]){
    const leg=b['leg'+s],knee=b['knee'+s],el=b['elbow'+s],grip=b['grip'+s],arm=b['arm'+s];
    if(leg)leg.rotation.x+=.109*w+.078*arc+s*.13*k;
    if(knee)knee.rotation.x-=(.225*w+.186*arc)*(1+s*.36);
    if(arm)arm.rotation.x+=s===1?(pierce?.55:mage?.217:.35)*arc:.238*guard-.181*arc;
    if(el)el.rotation.y=s*((mage?.172:.347)*w-.167*arc);
    if(grip)grip.rotation.z+=s*((pierce?.09:.31)*arc+.034*run*cos(p));
   }
 }
 if(wing){
  const rate=id==='wasp'?32:id==='bat'?14:flight?8.6:3.4;
  const beat=t*rate+(r.e.x||0)*.064;
  for(let s of [-1,1]){
   let fan=b['fan'+s];if(!fan)continue;
   const wing=b['wing'+s],recover=max(0,cos(beat-.78));
   wing.rotation.x+=flight?.12*cos(beat-.7):.047*sin(beat);
   fan.rotation.y+=s*(flight?.282:.072)*recover;
   fan.rotation.z+=s*(flight?.13:.03)*sin(2*beat-.36);
  }
 }
 if(b.tail0)b.tail0.rotation.y+=.23*run*cos(p-.48);
}
