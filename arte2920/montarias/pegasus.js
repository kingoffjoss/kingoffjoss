function mount_pegasus(t,p,m,hit,a){
// Pégaso Divino · duas camadas de penas e freios de prata
horse(t,p,m,{coat:1,kind:'pegasus',hit});mantle244('pegasus',t,p,m,hit);
wings320(t,p,m,hit,2.5,1.432,-.484,'f2faff','a7d5f3','bcd7ec',3.21);
for(let s of [-1,1])for(let k=0;k<6;k++){
 let y=1.395-k*.047;
 tuft320([s*.289,y,-.826],[s*(.45+.016*k),y-.241,-.325+.081*sin(t*3-k)],.078,k%2?'bddef6':'fffff9')
}
ribbons320(t,p,m,1.387,.467,'399acf',1.01);crestGem320(0,1.193,-1.111,.084,'7fe4ff');
}
