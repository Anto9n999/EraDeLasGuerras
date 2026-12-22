// hornea una vista del pueblo: color (crudo) y profundidad+marca (crudo)
const C=require('./pb/p.cjs'),fs=require('fs'),v=+process.argv[2],t=Date.now(),{e,p}=C.pueblo(),r=e.pintar(v),D=__dirname+'/pb/';
let lo=1e9;for(const q of r.prof)if(q>-1e8&&q<lo)lo=q;const d=Buffer.alloc(r.w*r.h*3);for(let i=0;i<r.prof.length;i++){const q=r.prof[i]<-1e8?0:Math.round(r.prof[i]-lo)+1;d[i*3]=q>>8;d[i*3+1]=q&255;d[i*3+2]=r.marca[i];}
fs.writeFileSync(D+'c'+v+'.raw',Buffer.from(r.px.buffer));fs.writeFileSync(D+'d'+v+'.raw',d);fs.writeFileSync(D+'v'+v+'.json',JSON.stringify({w:r.w,h:r.h,ox:r.ox,oy:r.oy,lo:lo-1,p,ed:C.EDIFICIOS}));console.log(v,r.w,r.h,Date.now()-t+'ms');
