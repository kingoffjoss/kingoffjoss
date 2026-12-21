function pet_fairy(t,p,m,hit,a){
// Fada da Luz · quatro asas de folha e cetro
push(0,1.018+.098*sin(t*3.6),0,0,.094*m,0,.525);
for(let s of [-1,1]){
 push(0,.9,.073,s*(.447+.56*sin(t*12)),0,0);
 for(let j of [-1,1]){
 let last=null;
 for(let i=0;i<=12;i++){
 let u=i*TAU/12,b=[s*(.565+.463*cos(u)),.158*sin(u)+j*(.34+.288*cos(u)),.078];
 if(last){tri(pt(.04*s,0,0),pt(...last),pt(...b),i%2?'72bfc4':'8fd6cf');beam(last,b,.016,'ffe4a8',1)}
 if(i%3===0)beam([.031*s,0,0],b,.011,'effadb',1);
 last=b
 }
 }pop()
}
cyl(0,.638,0,.302,.108,.517,'298d83',10);
for(let k=0;k<7;k++){let v=k*TAU/7;tuft320([.133*sin(v),.754,.133*cos(v)],[.322*sin(v),.311+.041*sin(t*4+k),.322*cos(v)],.094,k%2?'83dbc2':'f9e89d')}
oval(0,.909,0,.138,.214,.144,'ffdb82');push(0,1.237,-.021);face22('f5b68e','fac059',true,false,0);pop();
for(let s of [-1,1]){
 let palm=[s*.316,.803+.115*sin(4*t+s)+.23*hit,-.106-.207*hit];
 beam([s*.12,1,0],palm,.047,'fac399');beam([s*.086,.419,0],[s*.101,.032,.126+.089*s*cos(t*3)],.054,'ebbf94');
 if(s===1){let tip=[.462,palm[1]+.371,palm[2]-.229];beam(palm,tip,.023,gold,1);jewel10(...tip,.072,.157,'ffed94')}
}
for(let k=0;k<7;k++)oval(.463*sin(t*2+k),.739+.63*cos(k*2+t*3),.416*cos(k+t*2),.028,.047,.028,ivory,2,5,3);
pop()
}
