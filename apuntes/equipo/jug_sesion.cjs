// sesión viva: lee órdenes js de jug_cmd.js, responde en jug_out.txt; se cierra sola a los 150 s sin órdenes
const {nov}=require('./jug_ini.cjs'),fs=require('fs');const C=__dirname+'/jug_cmd.js',O=__dirname+'/jug_out.txt';
(async()=>{for(const f of[C,O])try{fs.unlinkSync(f)}catch{}
const J=await nov({perfil:process.argv[2]});const {p}=J;await p.waitForFunction(()=>!document.getElementById('inicio-menu').hidden,null,{timeout:60000});await p.waitForTimeout(2500);
J.tx=()=>p.evaluate(()=>{const g=e=>document.getElementById(e);const s=era.estado;return (g('tut').hidden?'':'TUT '+g('tut').innerText)+' | '+(g('guia')?.innerText||'')+' | DLG '+[...document.querySelectorAll('.dlg')].filter(d=>!d.hidden).map(d=>d.id+': '+d.innerText.slice(0,300)).join(' ## ')}).then(s=>s.replace(/\s+/g,' '));
let ult=Date.now();const log=[];const run=async()=>{fs.writeFileSync(O+'.t','lista');fs.renameSync(O+'.t',O);
while(Date.now()-ult<260000){if(fs.existsSync(C)){const c=fs.readFileSync(C,'utf8');fs.unlinkSync(C);let out=[];try{await new (Object.getPrototypeOf(async()=>{}).constructor)('J','p','w','foto','ver','clic','est','tx','log','ev',c)(J,p,J.w,J.foto,J.ver,J.clic,J.est,J.tx,(...a)=>out.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ')),(f,a)=>p.evaluate(f,a))}catch(e){out.push('ERR '+e.message.slice(0,500))}
out.push('['+J.t()+' err '+JSON.stringify(J.er.splice(0))+']');fs.writeFileSync(O+'.t',out.join('\n'));fs.renameSync(O+'.t',O);ult=Date.now();}await new Promise(r=>setTimeout(r,150))}};
await run();await J.b.close();fs.writeFileSync(O,'cerrada')})()
