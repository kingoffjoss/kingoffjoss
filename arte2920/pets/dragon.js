function pet_dragon(t,p,m,hit,a){
// Dragãozinho do Vazio · cauda articulada e asas membranosas
push(0,1.071+.11*cos(t*3.72),0,0,.1-.25*hit,0,.664);
oval(0,.27,0,.283,.327,.534,'6c4a97');oval(0,.215,-.153,.232,.288,.421,'bd97e7');
for(let s of [-1,1]){
 let q=[s*.682,.792+.257*sin(t*5),-.15],last=null;
 beam([0,.42,-.03],q,.071,'46255d',0,.042);
 for(let k=0;k<8;k++){
 let u=k/7,v=[s*(1.441-.827*u*u),.549+.464*sin(5*t-.47)-.279*u-.114*(k%2),-.178+1.04*u];
 if(last)tri(pt(...q),pt(...v),pt(...last),k%2?'7c58b2':'9572d2');
 if(!(k%2))beam(q,v,.039,'44285e',0,.01);last=v
 }
 tri(pt(0,.39,0),pt(...q),pt(...last),'634187');
 for(let j of [-1,1]){let paw=[s*.241,.027+.046*cos(t*4+j),j*.299+.03-.103*hit];beam([s*.152,.289,j*.18],paw,.092,'684585',0,.059);oval(...paw,.083,.06,.101,'caabf0')}
}
push(0,.599,-.428,.179*sin(t*2),.098*hit);
oval(0,0,0,.382,.335,.369,'7955a9',0,13,7);oval(0,-.089,-.308,.221,.145,.211,'a682c8');
for(let s of [-1,1]){tuft320([s*.165,.206,.089],[s*.311,.517,.333],.093,'f2be69',1);tuft320([s*.226,.026,0],[s*.478,.189,.268],.091,'af87e5')}
eyes320(.182,.051,-.304,.083,'ffe585',t,true);pop();
let prev=[0,.282,.202];for(let k=1;k<=10;k++){let u=k/10,next=[.278*u*sin(4*t-4*u),.24+.187*cos(u*4+t*3)*u,.243+u];beam(prev,next,.158-.117*u,'6d469b',0,.139-.113*u);prev=next}jewel10(...prev,.071,.166,'c293fa');pop()
}
