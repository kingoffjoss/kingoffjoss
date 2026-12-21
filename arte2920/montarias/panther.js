function mount_panther(t,p,m,hit,a){
// Pantera das Sombras · coluna flexível, rosetas e passos baixos
let c='302d48',up=m*.041*cos(p*2);
push(0,up,0);oval(0,1.154,.074,.368,.397,1.199,c,0,15,8);
oval(0,1.123,-.702,.376,.338,.541,'3f3a58');
gait319('panther',t,p,m,hit,c,.361,1.2,1.054,up);
plume319('panther',t,p,m,c);saddle319('panther',m,t,p,.363);
for(let s of [-1,1])for(let i=0;i<12;i++){
 let u=i/12,z=-.979+.486*u,h=1.178+.117*sin(i*2),x=.324+.049*sin(u*PI);
 oval(x*s,h,z,.031,.039,.057,i%3?'181729':'655578',0,6,3)
}
push(0,1.3+.057*m*sin(p)-.132*hit,-1.2-.34*hit,.046*sin(p),.086);
feline320(t,m,hit,'332f47','53516b','a9f1a6');pop();
for(let s of [-1,1])beam([s*.307,1.358,-.923],[s*.115,.948,-1.22],.033,'8b78c6',1);
crestGem320(0,.958,-1.228,.084,'c88fff');pop()
}
