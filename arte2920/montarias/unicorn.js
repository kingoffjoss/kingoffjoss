function mount_unicorn(t,p,m,hit,a){
// Unicórnio Solar · crina nacarada e rastro de faíscas
horse(t,p*.95,m,{kind:'unicorn',coat:1,hit});mantle244('unicorn',t,p,m,hit);
for(let s of [-1,1]){
 for(let k=0;k<9;k++){
 let u=k/8,y=1.53+.613*u+.038*m*cos(p*2),z=-.364-.55*u;
 tuft320([s*.078,y,z],[s*.356,y-.37+.046*sin(t*3-u*4),z+.228+m*.169],.067,k%2?'fff3cc':'daabed')
 }
 for(let j=0;j<4;j++)tuft320([s*.32,1.4-j*.077,-.727],[s*.415,1.12-j*.094,-.44],.075,j%2?'ffcc78':'fff5ce',1);
}
crestGem320(0,1.24,-1.11,.121,'ffb654');
for(let k=0;k<11;k++){let u=(t*.78+k*.38)%1;let a=k*4.1;
 jewel10(.42*sin(a),.74+.75*u,1.15+u*(.52+.812*m),.026,.071*(1-u),'ffe4a3')}
}
