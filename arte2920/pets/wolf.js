function pet_wolf(t,p,m,hit,a){
// Lobo Espiritual · patas claras, máscara e cauda de inverno
push(0,.009,0,0,0,0,.828);
let c='397bb2',fur='b3edfa';
oval(0,.657,0,.262,.274,.686,c,0,12,6);oval(0,.764,-.368,.284,.341,.356,'558fbd');
for(let s of [-1,1]){
 petLeg320(s,true,.631,-.398,p,m,c,fur);petLeg320(s,false,.603,.449,p,m,c,fur);
 for(let k=0;k<4;k++)tuft320([s*.165,1.004-k*.08,-.45],[s*.35,.903-k*.135,-.154],.087,k%2?'70bee1':fur)
}
let tail=[0,.704,.503];for(let k=1;k<10;k++){let u=k/9,q=[sin(t*3-u*2)*.228*u,.683+.22*u+.153*sin(5*u),.504+.682*u];beam(tail,q,.113,k<7?c:fur,0,k===9?.006:.113);tail=q}
push(0,1.018-.086*hit,-.611-.104*hit,.105*sin(t*2),.122*m*cos(p));
oval(0,0,0,.25,.254,.284,c);oval(0,-.089,-.249,.131,.112,.184,fur);
for(let s of [-1,1]){beam([s*.126,.115,.01],[s*.228,.422,.107],.112,c,0,.004);tuft320([s*.164,-.021,-.08],[s*.3,-.18,.064],.101,fur)}
eyes320(.119,.026,-.233,.046,'6dfaff',t);oval(0,-.037,-.412,.068,.047,.041,dark);pop();pop()
}
