const {abrir}=require('./ini.cjs');(async()=>{const {b,p,er,foto}=await abrir({llena:1,modo:'rey',z:50,era:2,t:1500});
for(let d=2;d<8;d+=.5){await p.evaluate((d)=>{const e=window.era.estado,c=e.ciudad;e.rey.x=c.x;e.rey.y=c.y+d;},d);await p.waitForTimeout(200);if(await p.evaluate(()=>/Entrar en tu cas/.test(document.getElementById('b-accion').textContent)))break;}
await p.keyboard.press('e');await p.waitForTimeout(3000);
const f=()=>p.evaluate(()=>{const e=window.era.estado,v={};for(const s of window.era.vecinos())v[s]=(v[s]||0)+1;return JSON.stringify({pop:e.eco.poblacion.toFixed(1),v,ene:e.mil.unidades.filter(u=>u.horda).length,reyVida:e.mil.rey.vida|0,muerto:e.mil.rey.muerto,rey:[e.rey.x|0,e.rey.y|0],caja:document.getElementById('maz-info')?.textContent,eds:e.eco.edificios.map(b=>b.tipo+(b.pv|0)).join()})});
await p.evaluate(()=>{window.era.estado.eco.tActivo=undefined;window.era.horda();});let vio=0;
for(let i=0;i<60;i++){await p.evaluate(()=>window.era.correr(8));const t=await f();const n=JSON.parse(t).ene;if(n||i%12===0){await p.waitForTimeout(400);console.log(i*8+'s',await f());if(++vio>12)break;}}
await foto('asa');console.log('ERR',er.length,er.slice(0,3));await b.close();})().catch(e=>{console.log('F',e.message.slice(0,300));process.exit(1)});
