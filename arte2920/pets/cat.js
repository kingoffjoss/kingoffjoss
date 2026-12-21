function pet_cat(t,p,m,hit,a){
// Gato Sombrio · olhar felino e cauda em ponto de interrogação
push(0,.015,0,0,0,0,.734);
oval(0,.537,0,.223,.224,.547,'473958',0,11,6);
for(let s of [-1,1])for(let j of [-1,1])petLeg320(s,j<0,.529,.324*j,p,m,'3c324c','ccb9e9',.145);
let tail=[0,.578,.438];for(let k=1;k<=12;k++){let u=k/12,q=[.18*u*sin(t*3-2*u),.589+.711*u,.438+.213*sin(5*u)+.27*u];beam(tail,q,.049,k>9?'ba8be1':'3c3356');tail=q}
push(0,.881,-.465,.149*sin(t*1.56),0,.041*cos(t*2));
feline320(t,m,hit,'443756','ab91bc','a7ff90');for(let s of [-1,1]){
 beam([s*.198,.146,.065],[s*.304,.476,.008],.147,'433950',0,.006);
 beam([s*.206,.226,-.042],[s*.28,.414,-.017],.071,'d297a5',0,.003)
}
for(let k=-1;k<=1;k++)beam([k*.074,.283,-.08],[k*.058,.147,-.297],.026,'9676ad',0,.006);
pop();crestGem320(0,.562,-.563,.061,'ffdb77');pop()
}
