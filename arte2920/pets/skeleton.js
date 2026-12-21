function pet_skeleton(t,p,m,hit,a){
// Esqueleto Escudeiro · broquel de bronze, capacete e espada curta
push(0,.024,0,0,0,0,.667);
for(let s of [-1,1]){
 let v=m*sin(p)*s,knee=[s*.128,.394,-.087+.128*v],foot=[s*.134,.072+.168*max(0,s*cos(p))*m,.277*v];
 beam([s*.092,.671,0],knee,.056,ivory);beam(knee,foot,.046,ivory);oval(...foot,.113,.076,.146,'625354')
}
push(0,.693+.028*m*cos(p*2),0,.352*hit);
cyl(0,.226,0,.053,.062,.507,ivory,6);
for(let k=0;k<4;k++)oval(0,.091+.088*k,0,.176+.021*k,.041,.145,ivory,0,8,3);
for(let s of [-1,1]){
 let elbow=[s*.324,.236,.043],palm=[s*.36,.162+.191*hit,-.224-.301*hit];
 oval(s*.239,.446,0,.124,.1,.133,'53657a',1);beam([s*.237,.433,0],elbow,.047,ivory);beam(elbow,palm,.041,ivory);
 push(...palm,0,s>0?-.98*hit:0);
 if(s<0){oval(0,0,-.06,.305,.343,.062,'c59553',1,10,5);oval(0,0,-.094,.264,.305,.064,'324d65',1);crestGem320(0,0,-.163,.088,'78dae4')}
 else{box(0,.121,0,.241,.045,.045,gold,1);beam([0,.131,0],[0,.703,-.111],.066,'ccddec',1,.004)}
 pop()
}
oval(0,.744,0,.226,.236,.213,'e6dacc');box(0,.554,-.104,.232,.083,.127,ivory);
for(let s of [-1,1]){oval(s*.091,.712,-.184,.068,.063,.043,'211d2d');oval(s*.091,.709,-.222,.024,.031,.016,'8ffafb',2)}
cyl(0,.94,0,.263,.177,.159,'526880',9,1);tuft320([0,1.004,0],[0,1.211,.221],.092,'b74543');pop();pop()
}
