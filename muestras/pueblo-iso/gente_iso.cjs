const C=require('./pb/p.cjs'),fs=require('fs'),D=__dirname+'/pb/';
function hoja(nom,cw,ch,ax,ay,cols,esc){const n=esc.length,W=cw*cols,H=ch*Math.ceil(n/cols),c=Buffer.alloc(W*H*4),d=Buffer.alloc(W*H*3);esc.forEach(([e,v],k)=>{const r=e.pintar(v),X=(k%cols)*cw+ax-r.ox,Y=Math.floor(k/cols)*ch+ay-r.oy;if(ax-r.ox<0||ay-r.oy<0||ax-r.ox+r.w>cw||ay-r.oy+r.h>ch)console.log('NO CABE',nom,k,r);for(let j=0;j<r.h;j++)for(let i=0;i<r.w;i++){const a=j*r.w+i;if(!r.px[a*4+3])continue;const b=(Y+j)*W+X+i;for(let q=0;q<4;q++)c[b*4+q]=r.px[a*4+q];d[b*3]=r.prof[a]<-1e8?0:Math.max(1,Math.min(255,Math.round(r.prof[a])+128));}});fs.writeFileSync(D+nom+'_c.raw',c);fs.writeFileSync(D+nom+'_d.raw',d);return [nom,W,H];}
const g=[];C.GENTE.forEach(q=>{for(let dir=0;dir<4;dir++)for(let f=0;f<4;f++)g.push([C.persona3D(q,dir,f),0]);});
const a=[];for(let v=0;v<4;v++)for(let f=0;f<8;f++)a.push([C.aspas(f/8),v]);
const h=[hoja('gente',28,40,14,33,16,g),hoja('aspas',116,124,58,62,8,a)];
const N=C.TRANSITABLE,k=new Set(N.map(String)),T=C.T,al=C.altura,W=C.W,ar={};for(const [i,j] of N){ar[i+','+j]=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>{if(!k.has([i+a,j+b]+''))return false;const mx=W(i)+T/2+a*T/2,my=W(j)+T/2+b*T/2;return Math.abs(al(mx-a*2,my-b*2)-al(mx+a*2,my+b*2))<13}).map(([a,b])=>[i+a,j+b]);}
const niv=[];for(let j=0;j<C.N;j++)niv.push([...Array(C.N).keys()].map(i=>C.nivel(i,j)));
const v=[0,1,2,3].map(v=>JSON.parse(fs.readFileSync(D+'v'+v+'.json')));
fs.writeFileSync(D+'datos.json',JSON.stringify({T,N:C.N,ESC:C.ESC,niv,esc:C.ESCALERAS,camino:ar,chim:v[0].p.chimeneas,molino:v[0].p.molino,edificios:v[0].ed,vistas:v.map(({w,h,ox,oy,lo})=>({w,h,ox,oy,lo}))}));
fs.writeFileSync(D+'hojas.json',JSON.stringify(h));console.log(Object.values(ar).filter(x=>!x.length).length,'aislados de',N.length);
