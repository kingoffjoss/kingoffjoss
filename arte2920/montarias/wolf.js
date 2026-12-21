function mount_wolf(t,p,m,hit,a){
// Lobo Gigante · focinho longo, pelagem em camadas e orelhas móveis
let coat='536579',mane='dce4ec',up=.043*m*cos(p*2);
push(0,up,0);
oval(0,1.153,0,.387,.411,1.105,coat,0,14,7);oval(0,1.299,-.612,.428,.476,.501,'748599');
gait319('wolf',t,p,m,hit,coat,.407,1.08,1.124,up);
plume319('wolf',t,p,m,coat);saddle319('wolf',m,t,p,.39);
for(let s of [-1,1])for(let k=0;k<7;k++){
 let u=k/6;
 tuft320([s*.24,1.655-.481*u,-.741],[s*(.42+.09*sin(PI*u)),1.453-u*.56,-.378+.066*sin(t*4+k)],.107,k%2?mane:'97adbf')
}
oval(0,1.343,-.899,.33,.419,.343,mane);
push(0,1.661-.148*hit,-1.09-.27*hit,.077*sin(t*2)*(1-m),.059*cos(p)*m-.23*hit);
oval(0,0,0,.338,.316,.356,coat,0,13,7);
for(let s of [-1,1]){
 let ear=[s*(.266+.04*sin(t*3+s)),.532,.099];
 beam([s*.18,.154,.02],ear,.137,'354457',0,.01);
 beam([s*.191,.207,-.062],[ear[0],.446,.037],.083,'9baac0',0,.003);
 tuft320([s*.209,-.034,-.12],[s*.406,-.254,.14],.129,mane);
 beam([s*.122,-.139,-.388],[s*.118,-.204-.066*hit,-.444],.023,ivory,0,.003)
}
oval(0,-.065,-.318,.169,.143,.292,mane);oval(0,-.013,-.56,.112,.069,.081,'131c28');
eyes320(.155,.06,-.291,.049,'87e7ff',t);
push(0,-.12,-.228,0,.04+hit*.56);oval(0,-.066,-.129,.137,.061,.178,'c4cfdd');pop();pop();
crestGem320(0,1.19,-1.223,.094,'86efff');pop();
}
