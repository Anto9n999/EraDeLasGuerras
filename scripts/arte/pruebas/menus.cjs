const {abrir}=require('./ini.cjs');(async()=>{const {b,p,er}=await abrir({t:1200,W:1280,H:800});const q=process.argv.slice(2);
const sac=async(n)=>{await p.waitForTimeout(500);await p.screenshot({path:'m_'+n+'.png'});};
for(const n of q){await p.evaluate((n)=>{for(const d of document.querySelectorAll('.dlg'))d.hidden=true;document.getElementById('carta-esc')?.remove();const d=document.getElementById(n);if(d)d.hidden=false;},n);await sac(n);}
console.log('ERR',er.length,er.slice(0,2));await b.close();})().catch(e=>console.log('F',e.message.slice(0,300)));
