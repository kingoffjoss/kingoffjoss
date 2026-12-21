function pet_serpent(t,p,m,hit,a){
// Serpente de Gelo · corpo contínuo e capelo de cristal
let from=[0,.106,1.038],c='399db3';
for(let k=1;k<=22;k++){
 let u=k/22,x=.267*sin(t*(2.83+m*2)-u*6.8),y=.089+u**3*.893,z=.993-1.36*u-.262*hit*u*u;
 let q=[x,y,z],r=.034+.079*sin(u*2.55);
 beam(from,q,r,k%4===0?'acddeb':c,0,r+.004,9);oval(...q,r,r,r,c,0,7,4);from=q
}
push(...from,.108*sin(t*3),-.16*hit);
for(let s of [-1,1])for(let k=0;k<5;k++)tuft320([s*.051,-.061,.041],[s*(.309-.031*k),.132-.128*k,.136],.063,k%2?'469bca':'b8ffff',1);
oval(0,.018,-.071,.196,.132,.222,'29779b');eyes320(.109,.057,-.246,.044,'7dffff',t,true);
for(let s of [-1,1]){beam([s*.061,-.031,-.251],[s*.077,-.141,-.282],.024,ivory,0,.003);beam([0,-.041,-.252],[s*.044,-.073,-.351-.114*sin(t*7)],.008,'fc9bb9',0,.002)}
jewel10(0,.157,-.084,.061,.131,'77ffff');pop()
}
