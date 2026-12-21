function mount_horse(t,p,m,hit,a){
// Cavalo de Guerra · peitoral de couro e manta de campanha
horse(t,p,m,{kind:'horse',coat:a.coat||0,hit});
mantle244('horse',t,p,m,hit);tack22('horse',t,p,m,gold);
let breath=.025*sin(t*2.41)*(1-m)+.036*m*cos(2*p);
push(0,breath,0);
for(let s of [-1,1]){
 let root=[s*.352,1.483,-.63],b=[s*.393,1.201,-.786],end=[0,1.078,-1.104];
 beam(root,b,.057,'53281e',0,.052);beam(b,end,.059,'703d28',0,.064);
 for(let j=1;j<=4;j++)oval(s*.393*j/5,1.08+j*.025,-1.153+j*.059,.022,.023,.027,'f4c376',1,5,3);
 oval(.407*s,1.328,.689,.088,.108,.25,'43241a',0,9,5);
 for(let u of [.603,.775])beam([.48*s,1.41,u],[.48*s,1.253,u],.018,'ce9756',1);
}
crestGem320(0,1.079,-1.115,.109,'eb5641');pop();
ribbons320(t,p,m,1.394,.575,'92261b',.877);
}
