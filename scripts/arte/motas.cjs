const {abrir}=require('./ini.cjs');(async()=>{const {b,p,er}=await abrir({fundar:false,t:300,W:1400,H:1000});
const r=await p.evaluate(async()=>{const m=(f)=>import('/src/render/'+f+'.ts');const L=[];const ad=(g,n,c)=>{if(c&&c.getContext)L.push([g,n,c]);};
const url=async(g,n,u)=>{if(!u)return;const mm=/src="([^"]+)"/.exec(u);u=mm?mm[1]:u;if(!/^(data|blob)/.test(u))return;const i=new Image();i.src=u;try{await i.decode();}catch{return;}const c=document.createElement('canvas');c.width=i.width||32;c.height=i.height||32;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(i,0,0,c.width,c.height);ad(g,n,c);};
const T=async(f)=>{try{await f();}catch(e){L.push(['ERR',String(e).slice(0,90),null]);}};
await T(async()=>{const I=await m('iconos');for(const n of I.NOMBRES)ad('icono',n,I.lienzoIcono(n,1));});
await T(async()=>{const I=await m('itemsPixel');for(const n in I._ITEMS)ad('item',n,I.spriteItem(n));});
await T(async()=>{const I=await m('iconosUI');for(const n in I.MAPAS)await url('ui',n,I.iconoUI(n));});
await T(async()=>{const I=await m('iconosRecursos');for(const [n,u] of Object.entries(I.crearIconosRecursos()))await url('rec',n,u);});
const col={M:'#9aa4b4',L:'#dfe6ee',W:'#7a4a2a',base:'#9aa4b4',c:'#9aa4b4',luz:'#dfe6ee',osc:'#5a6474',color:'#9aa4b4'};
await T(async()=>{const I=await m('iconosArmas');for(const n of I.TIPOS_CON_DIBUJO)ad('arma',n,I.iconoArma32(n,col));});
await T(async()=>{const I=await m('iconosArmaduras');for(const n of I.ARMADURAS_CON_DIBUJO)ad('armadura',n,I.iconoArmadura32(n,col));});
await T(async()=>{const I=await m('criaturas');for(const n in I.FICHAS)I.dosFotogramas(I.FICHAS[n]).forEach((c,k)=>ad('fauna',n+k,c));});
await T(async()=>{const I=await m('unidades');if(!Object.keys(I.spriteU).length)I.crearUnidades();for(const n in I.spriteU)(I.spriteU[n]||[]).forEach((c,k)=>ad('unidad',n+k,c));for(const n in I.huevo)ad('huevo',n,I.huevo[n]);});
await T(async()=>{const I=await m('flora');for(const n in I.spriteP)ad('planta',n,I.spriteP[n]);});
await T(async()=>{const I=await m('peces'),J=await import('/src/juego/pesca.ts');for(const k in J){const v=J[k];if(v&&typeof v==='object')for(const n of(Array.isArray(v)?v.map(x=>x&&x.id):Object.keys(v))){if(typeof n==='string'){let c=null;try{c=I.spritePez(n,1);}catch{}ad('pez',n,c);}}}});
await T(async()=>{const I=await m('bestiasHD');for(const n in I.BESTIAS_HD)for(const f of[0,1])ad('bestia',n+f,I.BESTIAS_HD[n](f));});
const out=[],tot={};document.body.innerHTML='';document.body.style.cssText='background:#fff;overflow:auto;font:9px sans-serif';const er=[];
for(const [g,n,c] of L){if(!c){er.push(n);continue;}tot[g]=(tot[g]||0)+1;const w=c.width,h=c.height;if(!w||!h||w>400)continue;const d=c.getContext('2d').getImageData(0,0,w,h).data,A=(x,y)=>x<0||y<0||x>=w||y>=h?0:d[(y*w+x)*4+3];const s=[];let semi=0;
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=A(x,y);if(a>24&&a<250)semi++;if(a>40){let k=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if((i||j)&&A(x+i,y+j)>24)k++;if(!k)s.push([x,y]);}}
if(s.length){out.push(g+':'+n+' '+s.length);const e=document.createElement('canvas');const Z=Math.max(1,Math.floor(96/Math.max(w,h)));e.width=w*Z;e.height=h*Z;const q=e.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(c,0,0,w*Z,h*Z);q.strokeStyle='#f0f';for(const [x,y] of s)q.strokeRect(x*Z-1.5,y*Z-1.5,Z+3,Z+3);const b=document.createElement('span');b.style.cssText='display:inline-block;margin:2px;text-align:center';b.append(e,document.createElement('br'),g+':'+n);document.body.append(b);}}
return {tot,er,n:out.length,out:out.slice(0,150)};});
console.log(JSON.stringify(r).slice(0,3500));await p.waitForTimeout(200);await p.screenshot({path:'pixs.png'});await b.close();})().catch(e=>console.log('F',e.message.slice(0,500)));
