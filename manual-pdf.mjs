// Fonte compartilhada pelo leitor, pelo PDF gerado no navegador e pela publicação.
export function edition(book,release){
 const digits=/^reinos(\d{2})(\d{2,6})\.html$/.exec(release.arquivo)
 if(!digits || !Array.isArray(release.novidades) || !release.novidades.length)
   throw Error('Informe a versão do jogo e as novidades públicas em versao.json')
 const version='V'+digits[1]+'.'+digits[2]
 const news=release.novidades.map(row=>{
   if(!Array.isArray(row)||row.length!==2||!row.every(v=>typeof v==='string' && v.trim()))throw Error('Nota de versão inválida')
   return ['P',...row]
 })
 const chapters=[...book.capitulos,['Atualização','Novidades da '+version,'Mudanças desta edição e orientações para aproveitá-las durante a partida.',news]]
 return {version,chapters,pictures:book.imagens}
}

export function buildPDF({version,chapters,pictures}){
 const W=595,H=842,navy='102437',ink='1a3446',jade='10655f',mist='486170',light='ecf1eb',paper='fcf9f0',gold='eac47c',white='ffffff',sand='f4ecd8';
 const objects=['','',''],pages=[],add=o=>objects.push(o)-1;
 for(const f of ['Helvetica','Helvetica-Bold','Times-Bold','Times-Italic'])add('<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' /Encoding /WinAnsiEncoding >>');
 const cmd=[],num=v=>+v.toFixed(3),rgb=c=>c.match(/../g).map(x=>num(parseInt(x,16)/255)).join(' '),hex=s=>[...s].map(c=>{let n=({'–':150,'—':151,'•':149,'“':147,'”':148,'’':146,'…':133})[c]||c.charCodeAt(0);if(n>255)throw Error('Glifo '+c);return n.toString(16).padStart(2,'0')}).join('');
 const box=(x,y,w,h,c)=>cmd.push(rgb(c)+' rg '+[x,H-y-h,w,h].map(num).join(' ')+' re f');
 const literal=s=>hex(s).replace(/../g,p=>{let n=parseInt(p,16);return (n<32||n>=127||n===40||n===41||n===92)?String.fromCharCode(92)+n.toString(8).padStart(3,'0'):String.fromCharCode(n)}); const txt=(x,y,s,size=12,f=1,c=ink)=>{cmd.push('BT '+rgb(c)+' rg /F'+f+' '+size+' Tf '+x+' '+(H-y)+' Td ('+literal(String(s))+') Tj ET')};
 function diamond(x,y,r,c){cmd.push(rgb(c)+' rg '+x+' '+(H-y+r)+' m '+(x+r)+' '+(H-y)+' l '+x+' '+(H-y-r)+' l '+(x-r)+' '+(H-y)+' l h f')}
 let media=[],links=[];
 function shot(name,n,x,y,w){
  let data=pictures[n];if(!data)throw Error(name+' '+n);
  const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) : Uint8Array.from(atob(data), c=>c.charCodeAt(0));
  if(bytes.at(-1)!==217)throw Error('jpeg truncado');
  let stream='';
  for(let i=0;i<bytes.length;i+=4){
   let v=0;for(let j=0;j<4;j++)v=v*256+(bytes[i+j]||0);
   let a='';for(let j=0;j<5;j++){a=String.fromCharCode(33+v%85)+a;v=Math.floor(v/85)}
   stream+=a.slice(0,Math.min(5,bytes.length-i+1))
  }
  stream+='~>';
  let id=add('<< /Type /XObject /Subtype /Image /Width 864 /Height 540 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCII85Decode /DCTDecode] /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream');
  media.push('/I'+id+' '+id+' 0 R');let h=w*.625;
  cmd.push('q '+w+' 0 0 '+h+' '+x+' '+(H-y-h)+' cm /I'+id+' Do Q')
 }
 const url='https://kingoffjoss.github.io/kingoffjoss/jogar.html';
 function link(x,y,w,h){links.push(add('<< /Type /Annot /Subtype /Link /Rect ['+x+' '+(H-y-h)+' '+(x+w)+' '+(H-y)+'] /Border [0 0 0] /A << /S /URI /URI ('+url+') >> >>')+' 0 R')}
 function finish(){
  const data=cmd.join('\n');const k=add('<< /Length '+data.length+' >>\nstream\n'+data+'\nendstream');cmd.length=0;
  pages.push(add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >> /XObject << '+media.join(' ')+' >> >> /Contents '+k+' 0 R /Annots ['+links.join(' ')+'] >>')+' 0 R');media=[];links=[]
 }
 function head(section,title,lead){
  box(0,0,W,H,paper);box(0,0,W,6,jade);diamond(48,39,5,jade);txt(63,42,'REINOS DE ÂMBAR     /     '+section,9,2,jade);txt(505,42,version,10,2,mist);
  txt(43,92,title,Math.min(30,915/title.length),3,navy);txt(44,118,lead,Math.min(13,1030/lead.length),4,mist);box(44,137,506,1,'ced6ca');
  box(44,789,506,1,'ced6ca');txt(44,813,'ABRIR O JOGO',9,2,jade);link(40,795,110,33);if(pages.length>1)txt(242,813,'SUMÁRIO',9,2,jade);txt(380,813,'MANUAL DO JOGADOR',9,2,mist);txt(529,813,String(pages.length+1).padStart(2,'0'),12,2,ink)
 }
 const ch=chapters, all=['Capa','Sumário',...ch.map(c=>c[1])],stats=[];
function dest(x,y,w,h,n){links.push(add('<< /Type /Annot /Subtype /Link /Rect ['+x+' '+num(H-y-h)+' '+(x+w)+' '+num(H-y)+'] /Border [0 0 0] /Dest [@P'+n+'@ /Fit] >>')+' 0 R')}
const chars=" !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~";
const ws=["278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584","278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584"].map(s=>s.split(' ').map(Number));
function width(t,f=1){return [...String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'')].reduce((a,c)=>a+(ws[f-1][chars.indexOf(c)]||({'·':300,'–':556,'“':510,'”':510,'•':360}[c]||1000)),0)/1000}
function wrap(t,w,z,f=1){
 const lines=[''];for(let q of String(t).split(' ')){let test=lines.at(-1)+' '+q;if(width(test.trim(),f)*z>w-2&&lines.at(-1))lines.push(q);else lines[lines.length-1]=test.trim()}
 return lines
}
box(0,0,W,H,navy);box(0,0,W,8,gold);diamond(51,54,8,gold);diamond(51,54,4,navy);txt(71,58,'MANUAL COMPLETO DO JOGADOR',11,2,gold);txt(500,58,version,11,2,gold);
txt(41,139,'Reinos de Âmbar',57,3,white);txt(44,177,'Da primeira missão ao Portal 21',22,4,gold);
box(41,215,513,323,gold);shot('figura',1,43,217,509);
txt(44,594,'Escolha sua classe, prepare a equipe e explore os reinos.',19,3,white);
[['09','RAÇAS'],['12','CLASSES'],['20','REGIÕES'],['12','TEMPLOS'],['08','MASMORRAS']].forEach(([n,t],i)=>{let x=45+i*104;txt(x,657,n,29,3,gold);txt(x,677,t,9,2,white)});
box(44,732,245,53,gold);txt(87,764,'CONSULTAR O ÍNDICE',12,2,navy);dest(44,732,245,53,2);box(302,732,247,53,jade);txt(378,764,'ABRIR O JOGO',12,2,white);link(302,732,247,53);finish();
head('NAVEGAÇÃO','Sumário','Selecione um título para ir à página. O rodapé traz o caminho de volta.');
const div=Math.ceil(ch.length/2),dy=Math.min(33,595/div);
ch.forEach((a,i)=>{let x=i<div?44:305,y=155+i%div*dy;if(i%div%2===0)box(x,y,245,dy,light);txt(x+7,y+dy/2+4,String(i+3).padStart(2,'0'),10,2,jade);txt(x+31,y+dy/2+4,a[4]||a[1],Math.min(11,208/width(a[4]||a[1],2)),2,navy);dest(x,y,245,dy,i+3)});
txt(44,773,'Os preços e valores desta edição correspondem à versão indicada na capa.',11.6,4,mist);finish();
for(let [sec,title,lead,blocks] of ch){
head(sec.toUpperCase(),title,lead);dest(190,794,140,35,2);
function draw(z,run=false,gap=10,row=9){
 let y=154;
 for(let b of blocks){
 if(typeof b==='number'){if(run)shot('figura',b,44,y,506);y+=316.25}
 else if(b[0]==='T'){
 let [_,cols,rs]=b;
 for(let k=0;k<rs.length;k++){
 const cells=rs[k],size=k?z-.65:z-1.1,hh=size*1.25,lines=cells.map((c,i)=>wrap(c,cols[i]-16,size,!i||!k?2:1)),height=Math.max(...lines.map(a=>a.length))*hh+row;
 if(run){box(44,y,506,height,k?(k%2?light:'f6f2e8'):navy);let x=44;
 lines.forEach((a,i)=>{a.forEach((s,j)=>{let f=!i||!k?2:1;if(width(s,f)*size>cols[i]-13)(()=>{throw Error('Coluna estreita em '+title+' / '+s)})();txt(x+8,y+(height-a.length*hh)/2+size+j*hh,s,size,f,k?(!i?jade:ink):gold)});x+=cols[i]})}
 y+=height
 }
 }else{
 let [type,h,t]=b,n=type==='N',x=n?59:44,hh=z*1.39,lines=wrap(t,n?474:505,z),height=(n?36:25)+lines.length*hh;
 if(run){if(n){box(44,y,506,height,sand);box(44,y,3,height,'bd8845')}
 txt(x,y+(n?18:14),h,n?10.25:17,n?2:3,n?'83511b':jade);
 lines.forEach((s,j)=>txt(x,y+(n?35:22)+z*.59+j*hh,s,z,1,ink))}
 y+=height
 }
 y+=gap
 }
 return y-gap-154
}
let z=12;while(draw(z)>610&&z>9.6)z=+(z-.1).toFixed(1);
let nRows=blocks.map(b=>b[0]==='T'?b[2].length:0).reduce((a,b)=>a+b,0),rest=610-draw(z),pad=Math.max(0,Math.min(7,rest*.65/(nRows||1))),gap=10+Math.max(0,Math.min(32,(rest-pad*nRows)/(blocks.length-1||1)));
let h=draw(z,true,gap,9+pad);stats.push([pages.length+1,title,z,Math.round(h)]);finish()
}
if(stats.some(page=>page[3]>620))throw Error("Divida o capítulo que supera o limite da página: "+stats.filter(page=>page[3]>620).map(p=>p[1]).join(', '));
let outline=add(''),marks=all.map(()=>add(''));
objects[outline]='<< /Type /Outlines /First '+marks[0]+' 0 R /Last '+marks.at(-1)+' 0 R /Count '+marks.length+' >>';
marks.forEach((id,i)=>objects[id]='<< /Title <'+hex(all[i])+'> /Parent '+outline+' 0 R '+(i?'/Prev '+marks[i-1]+' 0 R ':'')+(i<marks.length-1?'/Next '+marks[i+1]+' 0 R ':'')+'/Dest ['+pages[i]+' /Fit] >>');
for(let i=0;i<objects.length;i++)if(objects[i].startsWith('<< /Type /Annot'))objects[i]=objects[i].replace(/@P(\d+)@/g,(_,n)=>pages[n-1]);

 objects[1]='<< /Type /Catalog /Pages 2 0 R /Lang (pt-BR) /Outlines '+outline+' 0 R >>';objects[2]='<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.join(' ')+'] >>';
 let pdf='%PDF-1.5\n',off=[];
 for(let i=1;i<objects.length;i++){off.push(String(pdf.length).padStart(10,'0')+' 00000 n ');pdf+=i+' 0 obj\n'+objects[i]+'\nendobj\n'}
 const start=pdf.length;pdf+='xref\n0 '+objects.length+'\n0000000000 65535 f \n'+off.join('\n')+'\ntrailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n';if(/[^\x00-\x7f]/.test(pdf))throw Error('charset');return pdf
}