function mount_dragon(t,p,m,hit,a){
// Dragão Astral · arcos das asas, escamas e maxilar
let c='474273',up=.036*sin(t*2.71);
push(0,up,0);
oval(0,1.116,0,.46,.49,1.114,c,0,14,7);
gait319('dragon',t,p,m,hit,c,.481,1.044,1.141,up);saddle319('dragon',m,t,p,.439);plume319('dragon',t,p,m,c);
for(let s of [-1,1]){
 push(s*.29,1.434,-.472,-s*(.922-.728*m),0,s*(.26+(.174+.468*m)*sin(2.91*t+.1*p)));
 let joint=[s*.932,.612,-.056],last=null;
 beam([0,0,0],joint,.134,'544182',0,.086);
 for(let j=0;j<=16;j++){
 let v=j/16,end=[s*(2.39-1.681*v*v),.374-.761*v+.19*sin(t*2.91-.85-v)+.141*abs(sin(4*PI*v)),-.285+2.01*v];
 if(last){tri(pt(...joint),pt(...last),pt(...end),j%4<2?'625195':'7863ae');beam(last,end,.024,'b29ad9',1)}
 if(j%4===0){beam(joint,end,.068,'443c73',0,.024);tuft320(end,[end[0]+s*.151,end[1]+.121,end[2]],.04,'ffc96a',1)}
 last=end
 }
 tri(pt(0,0,0),pt(...joint),pt(...last),'584684');pop()
}
for(let j=0;j<8;j++){
 let u=j/7;oval(0,1.133+u*.618,-.579-.701*u,.432-.161*u,.396-.133*u,.386-.102*u,j%2?'645788':'554b7d',0,10,5);
 oval(0,.916+u*.677,-.751-.731*u,.332-.143*u,.189,.212,'b5a4cb',0,8,4)
}
push(0,1.776,-1.351-.196*hit,.056*sin(1.91*t),.137*hit);
oval(0,0,0,.367,.307,.452,c,0,13,7);oval(0,-.03,-.401,.261,.144,.32,'57477c');
for(let s of [-1,1]){
 tuft320([s*.21,.15,.066],[s*.478,.62,.568],.125,'dbad63',1);
 for(let k=0;k<4;k++){tuft320([s*.234,.141-.089*k,-.077],[s*.511,.212-.151*k,.431],.077,k%2?'9283dd':'8273ac');
 beam([s*.179,-.082,-.614+k*.094],[s*.171,-.218,-.617+k*.094],.028,ivory,0,.002)}
}
eyes320(.216,.091,-.332,.066,'5efafe',t,true);push(0,-.146,-.166,0,.071+.521*hit);oval(0,-.048,-.214,.213,.09,.329,'8b83ae');pop();
if(hit>.1)oval(0,-.141,-.637,.133*hit,.117*hit,.224*hit,'8cffff',2);
pop();pop()
}
