function pet_phoenix(t,p,m,hit,a){
// Fênix Dourada · asas curtas e cauda em fitas de fogo
push(0,1.196+.112*sin(5.33*t),0,0,.097*sin(t*3),0,.577);
oval(0,.162,0,.262,.253,.536,'eb4b22');
oval(0,.407,-.376,.236,.247,.237,'ff9735');
for(let s of [-1,1])tuft320([s*.064,.494,-.283],[s*.18,.84,.014],.072,'ffb137',1);
eyes320(.101,.464,-.577,.047,'ffea7c',t);
beam([0,.395,-.513],[0,.311,-.793],.102,'fedd68',1,.001);
wings320(t,p,m,hit,1.79,.275,-.158,'ed5929','ffd254','ffb12b',6.83);
for(let k=-2;k<=2;k++){
 let tail=[0,.147,.277];for(let j=1;j<=8;j++){let u=j/8,q=[.188*k*u,.163+(.22*sin(t*5-u*4+k)-.155)*u,.277+u*(1.564-abs(k)*.222)];
 beam(tail,q,.083-.059*u,k%2?'ffb128':'ff6330',2,.076-.065*u);tail=q}
}
pop()
}
