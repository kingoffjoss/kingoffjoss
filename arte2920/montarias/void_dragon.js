function mount_void_dragon(t,p,m,hit,a){
// Dragão do Vazio · esqueleto e asas próprios
const hide='201937',rim='8770b8',shell='383461',ice='8cf9ff',fire='b55aff',ink='100f25',bone='c8bcfa';
let cycle=t*2.72+.23*sin(p)*m,breath=.042*sin(t*2.15),flap=sin(cycle)+.18*sin(2*cycle+.4),sweep=.3+.7*m;
oval(0,1.086,0,.482,.456,.978,hide,0,11,6);
oval(0,1.139,-.574,.534,.51,.511,shell);
for(let k=0;k<6;k++)oval(0,.872+.088*k,-.74-.061*k,.363-.023*k,.131,.224,k%2?shell:rim,1,8,3);
let prev=[0,1.136,.594];
for(let j=1;j<=14;j++){
let f=j/14,r=.312-.266*f,next=[sin(2.52*t-f*4)*f*.58,1.136-.65*sin(f*2.11)+.236*f*sin(3*t-f*4)+.36*m*f,.594+2.08*f];
beam(prev,next,r+.025,j%2?shell:hide,0,r,8);
beam([next[0],next[1]+r*.72,next[2]],[next[0],next[1]+r+.21-.104*f,next[2]+.115],r*.41,j%3?rim:fire,j%3?1:2,.004);
if(j===14){for(let s of [-1,1])beam(next,[next[0]+s*.142,next[1]+.171,next[2]+.326],.073,fire,2,.004);beam(next,[next[0],next[1]+.162,next[2]+.524],.095,ice,2,.003)}
prev=next
}
for(let s of [-1,1]){
for(let j=0;j<2;j++){
let z=j?.644:-.626,v=p+(s===1?PI:0)+j*PI,l=sin(v)*m;
let hip=[.329*s,1.078,z],knee=[.489*s,.631+.132*l,z+(j?-.232:.206)+.15*l],foot=[.437*s,.112+m*(.22+.11*cos(v)),z+.34*l+.287*m];
oval(...hip,.231,.326,.32,shell);
beam(hip,knee,.205,hide,0,.148);beam(knee,foot,.149,shell,0,.078);
oval(...knee,.151,.133,.16,rim,1,6,3);oval(...foot,.152,.103,.216,hide,0,7,3);for(let j=0;j<3;j++){let u=j/3;oval(knee[0]+s*.07,knee[1]-.114*j,knee[2]*(1-u)+foot[2]*u,.109,.097,.148,j===1?rim:shell,1,8,4)}
for(let i=-1;i<=1;i++)beam([foot[0]+i*.084,foot[1],foot[2]-.094],[foot[0]+i*.114,foot[1]-.078,foot[2]-.315],.052,bone,1,.004)
}
push(s*.337,1.425,-.528,-s*(1.05-.87*sweep),0,s*(.16+.43*sweep*flap));
let elbow=[s*.735,.43+.09*sweep*flap,-.148],wrist=[s*(1.17+.49*sweep),.688+.241*sin(cycle-.77),-.466];
beam([0,0,0],elbow,.163,shell,0,.108);beam(elbow,wrist,.114,rim,1,.069);
beam(wrist,[wrist[0]+s*.188,wrist[1]+.248,-.614],.082,bone,1,.003);
let last=null;
for(let j=0;j<=12;j++){
let u=j/12,q=j%3===0?1:0,x=(2.61-1.91*u*u)*(.695+.305*sweep),y=.414-.96*u+.205*sweep*sin(cycle-1.22-u)-.118*q,z=-.276+2.22*u+.184*q;
let tip=[s*x,y,z],mid=[(tip[0]+wrist[0])*.5,(y+wrist[1])*.5-.135,(z+wrist[2])*.5];
if(last){tri(pt(...wrist),pt(...last[0]),pt(...mid),j%3?'543896':'7040b6');face(pt(...last[0]),pt(...mid),pt(...tip),pt(...last[1]),j%3?'35205c':'452680');beam(last[1],tip,.014,fire,2,.01,4)}
if(q){beam(wrist,mid,.047,hide,0,.034);beam(mid,tip,.034,rim,1,.012);beam(tip,[s*(x+.076),y-.046,z+.108],.034,ice,2,.001)}
else oval(...mid,.025,.025,.025,j%2?fire:ice,2,4,2);
last=[mid,tip]
}
tri(pt(...wrist),pt(...last[1]),pt(0,0,.663),shell);tri(pt(...wrist),pt(0,0,.663),pt(0,0,0),hide);pop()
}
let neck=[0,1.19,-.61];
for(let k=1;k<=5;k++){
let f=k/5,r=.366-.14*f,next=[.07*sin(t*1.4)*f,1.19+.697*f+breath*f-.238*hit*f,-.61-.76*f-.228*hit*f];
beam(neck,next,r+.046,k%2?hide:shell,0,r,9);
beam([next[0],next[1]+r*.56,next[2]+.088],[0,next[1]+r+.172,next[2]+.267],.082,k%2?fire:rim,1,.004);
neck=next
}
push(...neck,.083*sin(t*1.4),-.09+.062*sin(t*2));
oval(0,.043,-.121,.32,.263,.389,shell,0,10,5);oval(0,.012,-.432,.224,.127,.297,hide);
push(0,-.113,-.18,0,.092+hit*.47);oval(0,0,-.259,.191,.065,.273,rim,1);pop();
for(let s of [-1,1]){
let root=[s*.185,.159,-.05],bend=[s*.373,.394,.184];
beam(root,bend,.124,rim,1,.068);beam(bend,[s*.422,.673,.461],.071,bone,1,.004);
beam([s*.13,.156,-.442],[s*.325,.214,-.126],.067,rim,1,.091);for(let j=0;j<5;j++)beam([s*.173,.129-j*.038,-.358+j*.091],[s*.464,.297-j*.085,.114+j*.061],.062,j%2?rim:shell,1,.002);
beam([s*.166,.095,-.451],[s*.29,.138,-.233],.039,ice,2,.022);
for(let k=0;k<3;k++){beam([s*.216,.075-.091*k,-.136],[s*(.536-.053*k),.2-.16*k,.214],.091,k===1?fire:shell,k===1?2:1,.004);
beam([s*.166,-.037,-.595+.124*k],[s*.147,-.174,-.63+.124*k],.034,bone,0,.003)}
}
oval(0,.251,-.311,.062,.104,.086,ice,2,6,4);
if(hit>.01){for(let i=0;i<21;i++){let f=i/20,a=t*17+f*9;oval(sin(a)*f*.304,-.144-.41*f+cos(a)*f*.281,-.641-f*4.12,.079+.127*f,.094+.112*f,.203,i%3?fire:ice,2,6,3)}}
pop()
for(let s of [-1,1]){
 for(let k=0;k<5;k++){
 let y=1.414-k*.079,x=s*(.413+.041*sin(k)),z=.096+k*.095;
 tuft320([x,y,z],[x+s*.155,y-.11,z+.342],.083,k%2?'584683':'342855',1);
 if(k%2)jewel10(x+s*.123,y-.038,z+.239,.046,.081,'83f8ff')
 }
}
saddle319('void_dragon',m,t,p,.494);
for(let k=0;k<9;k++){let u=(k/9+t*.55)%1;jewel10(.351*sin(k*2),.77+1.085*u,1.064+.7*cos(k),.034,.105*(1-u),'ac82fc')}
}
