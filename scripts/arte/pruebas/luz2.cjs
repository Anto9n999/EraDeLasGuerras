const {abrir}=require('./ini.cjs');(async()=>{const N=process.argv[2]||'a';const {b,p,er}=await abrir({llena:1,era:2,z:30,t:3500,eds:[['torre',11,4],['taberna',-9,-8],['forja',9,-4],['casa',-13,6],['casa',4,-9]]});
await p.addStyleTag({content:'body > *:not(canvas):not(#juego3d):not(#lienzo3d):not(script){visibility:hidden!important}'});
await p.screenshot({path:`luz_${N}_dia.png`});
await p.evaluate(()=>{const e=era,c=e.estado.ciudad;e.ver(c.x,c.y+4,70,'aerea');});await p.waitForTimeout(3000);await p.screenshot({path:`luz_${N}_lej.png`});
await p.evaluate(()=>{const e=era,c=e.estado.ciudad;e.pvp.clima('despejado',0.05);e.ver(c.x,c.y+4,24,'aerea');});await p.waitForTimeout(4500);await p.screenshot({path:`luz_${N}_noc.png`});
console.log('ERR',er.length,er.slice(0,3).join('|'));await b.close();})().catch(e=>console.log('F',e.message.slice(0,400)));
