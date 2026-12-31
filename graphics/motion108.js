const {sin,cos,min,max}=Math;
// Pose aditiva a partir do avanço do golpe que o combate já calculou.
export function motion108(b,id,wind,hit,move,phase,breath,t,flight,guard,cast,riding,impact,e){
 const curve=x=>x*x*(3-2*x),prep=curve(min(1,max(0,wind))),strike=curve(min(1,max(0,hit)));
 const body=b.body,pace=sin(phase)*move,load=prep*(1-strike);
 const beast=b['fore1']&&b['back1'],flier=b['wing1']||b['wing-1'];
 const heavy=['titan','golem','king','knight','vael2','automaton','p_golem'].includes(id);
 const mage=['oracle','specter','vampire','shaman','p_fairy','p_vespera','lich'].includes(id);
 const counter=sin((prep-strike)*Math.PI)*.064;
 if(beast){
  if(!riding){
   body.rotation.y=.052*pace+.057*(strike-load);
   body.rotation.x=.221*load-.19*strike-.045*move;
   body.position.z+=.042*load-.082*strike;
   body.position.y-=.069*load;
   if(b.head){
    b.head.rotation.x+=-.245*load+.163*strike;
    b.head.rotation.y*=1-.89*max(prep,strike)
   }
   if(b.jaw)b.jaw.rotation.x-=.184*load-.109*strike
  }
  for(let s of [-1,1])for(const end of ['fore','back']){
   let fore=end==='fore',q=fore?0:Math.PI+.51,side=s<0?Math.PI:0;
   const a=phase+q+side,swing=sin(a),lift=max(0,cos(a)),stride=move*(riding?.65:.56);
   const joint=b[end+s],foot=b['foot'+end+s];
   joint.rotation.x=swing*stride+(fore?.43*load+.29*strike:-.17*load-.37*strike);
   if(foot)foot.rotation.x=-stride*lift*(fore?1.17:1.39)+(fore?-.78*load+.188*strike:.49*load);
   joint.rotation.z=s*(.042*lift*move+.087*load)
  }
  if(riding&&b.head)b.head.rotation.x+=.091*move*sin(phase*2-.43);
 }else if(b.arm1&&b['arm-1']){
  const arc=mage?.28:heavy?.75:.57;
  body.rotation.y+=arc*(strike-load)*.43;
  body.rotation.z+=.115*load-.084*strike+.068*guard;
  body.position.y-=load*(heavy?.085:.032);
  if(b.head)b.head.rotation.y+=.28*(load-strike);
  for(let s of [-1,1]){
   const main=s===1,arm=b['arm'+s],elbow=b['elbow'+s],hand=b['grip'+s];
   let tip=mage?.682*(cast+load):main?.21*load+.426*strike:-.29*strike;
   arm.rotation.x+=tip+.075*breath;
   arm.rotation.z+=s*((mage?.22:.12)*load+(main?.21:-.177)*strike);
   if(elbow)elbow.rotation.x+=(main?.29*load:.29*guard)-counter;
   if(hand)hand.rotation.y+=s*(.22*strike-.321*load+counter);
   const leg=b['leg'+s];
   if(leg)leg.rotation.z=s*(.088*load+.072*strike);
  }
 }
 if(flier){
  let fast=id==='wasp'?32:id==='bat'?14:flight?8.6:3.4;
  const beat=t*fast+(e.x||0)*.064;
  for(let s of [-1,1]){
   const fan=b['fan'+s];if(!fan)continue;
   fan.rotation.z=s*((flight?.36:.139)*sin(beat-1.16)+.109*load-.18*strike);
   fan.rotation.y=s*((flight?.187:.091)*cos(beat-.52)+.136*cast-.083*strike);
   fan.rotation.x=.138*sin(beat-.633);
  }
 }
 if(b.jaw)b.jaw.rotation.x+=impact*.117;
 body.rotation.x+=.112*impact;
 body.position.z+=.074*impact
}


// Sombra de contato pré-calculada, acabamento e reflexo rasante.
export function relief108(shader){
 shader.vertexShader='varying float cavity108;\n'+shader.vertexShader.replace('pigment=_pigment.x;', 'pigment=_pigment.x; cavity108=_pigment.y/255.;');
 shader.fragmentShader='varying float cavity108;\n'+shader.fragmentShader
 .replace('diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.79,.54)',`
    float cavity=mix(.29,1.06,cavity108);
    float groove=1.-smoothstep(.032,.16,abs(finish107.b-.251));
    vec3 glaze=vec3(1.026,1.002,.944)*(.94+.15*finish107.b);
    diffuseColor.rgb*=mix((glaze-.098*groove)*cavity,vec3(1.),lume);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.79,.54)`)
 .replace('#include <opaque_fragment>',`
    float rim108=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    vec3 reflection108=reflect(-normalize(vViewPosition),normal);
    float window108=smoothstep(.36,.73,abs(reflection108.y))*smoothstep(-.69,.4,reflection108.x);
    outgoingLight+=cavity*(1.-lume)*(
     rim108*mix(vec3(.089,.111,.136),sparkTone*.73,metal)
     +metal*mix(vec3(.039,.026,.021),vec3(.247,.29,.355),window108)*(.39+finish107.b));
    #include <opaque_fragment>`)
}

