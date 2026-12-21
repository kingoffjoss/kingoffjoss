function pet_unicorn(t,p,m,hit,a){
// Unicórnio Astral · potro sem sela com crina bicolor
push(0,.013,0,0,0,0,.628);
let color='efdfef',up=.043*m*cos(p*2);
push(0,up,0);
oval(0,.876,0,.317,.361,.812,color,0,11,6);
gait319('unicorn',t,p,m,hit,color,.319,.777,.826,up);
beam([0,.962,-.424],[0,1.471,-.719],.258,color,0,.162,10);
for(let j=0;j<8;j++){
 let u=j/7;tuft320([0,1.489-u*.458,-.527+u*.293],[.066*sin(t*3+j),1.211-u*.38,-.151+u*.208],.101,j%2?'b387e2':'ec9aba')
}
push(0,1.52,-.732,.03*sin(t*2),.177*m*sin(p)-.22*hit);
oval(0,0,0,.208,.226,.293,color);oval(0,-.084,-.244,.14,.124,.171,'dcbbd3');
eyes320(.156,.011,-.192,.045,'9379fa',t);
for(let s of [-1,1])beam([s*.109,.119,0],[s*.147,.351,.06],.078,color,0,.001);
beam([0,.123,-.181],[0,.644,-.45],.071,'fcda8a',1,.002);pop();
for(let k=-1;k<=1;k++)tuft320([0,1.063,.602],[.111*k+.104*sin(t*4+k),.253+.339*m,1.375],.101,k?'af92e5':'f9b0d5');pop();pop()
}
