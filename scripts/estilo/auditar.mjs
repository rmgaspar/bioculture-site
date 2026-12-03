/* Auditoria de estilo: conta, por página (a 1440 px), cápsulas/botões redondos, cartões, blocos grandes a cheio, cores fortes e sombras.
   Uso (com o servidor local a correr em :8973):
     LISTA=lista.json OUT=resultado.json node scripts/estilo/auditar.mjs
   «lista.json» é uma lista de rotas sem «.html» (ex.: ["", "recursos/agua", "calendario/horticola-detalhe?id=tomate"]).
   Ver docs/estilo-sobrio.md para o que cada contagem quer dizer e as metas. */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
const perfil = mkdtempSync(tmpdir() + '/cdp-'); const porta = 9500 + Math.floor(Math.random() * 90);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const fim = (c) => { chrome.kill(); setTimeout(() => { try { rmSync(perfil, { recursive: true, force: true }); } catch {} process.exit(c); }, 300); };
setTimeout(() => { console.log('limite'); fim(2); }, 900000);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let alvo; for (let i = 0; i < 50 && !alvo; i++) { await espera(200); try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const cmd = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, (d) => res(d.result)); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await cmd('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: e })).result.value;
import { readFileSync, writeFileSync } from 'node:fs';
const lista = JSON.parse(readFileSync(process.env.LISTA, 'utf8'));
const medir = `(()=>{
 const sig=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+([...e.classList].filter(c=>!/^bio-|^is-|^active|^theme-|^reveal/.test(c)).slice(0,2).map(c=>'.'+c).join(''));
 const rgb=s=>{const m=s.match(/rgba?\\(([^)]+)\\)/); if(!m) return null; const p=m[1].split(/[ ,\\/]+/).map(Number); return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1};};
 const hsl=({r,g,b})=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;const d=mx-mn;const s=d===0?0:d/(1-Math.abs(2*l-1));return {s,l};};
 const o={alt:document.documentElement.scrollHeight,pilulas:0,cartoes:0,blocos:0,fortes:0,sombras:0,area_forte:0,ex:{pilulas:{},cartoes:{},blocos:{},fortes:{}}};
 const add=(k,e)=>{o[k]++; const s=sig(e); o.ex[k][s]=(o.ex[k][s]||0)+1;};
 for(const e of document.querySelectorAll('#main *')){
  if(e.closest('nav, svg, .bio-nav-veil, .bio-banner-hero, footer')) continue; const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden') continue;
  const b=e.getBoundingClientRect(); if(b.width<20||b.height<12) continue;
  const bg=rgb(cs.backgroundColor); const fill=bg&&bg.a>0.05&&!(bg.r>250&&bg.g>250&&bg.b>250);
  const rad=parseFloat(cs.borderTopLeftRadius); const area=b.width*b.height;
  const bd=cs.borderTopStyle!=='none'&&parseFloat(cs.borderTopWidth)>0;
  const tag=e.tagName;
  if((tag==='A'||tag==='BUTTON'||e.matches('[class*=pill],[class*=chip],[class*=tag],[class*=btn],[class*=cta]'))&&rad>=10&&(fill||bd)&&b.width<460&&b.height<80) add('pilulas',e);
  else if(fill&&rad>=10&&area>=30000&&area<150000&&tag!=='IMG') add('cartoes',e);
  else if(fill&&area>=150000&&tag!=='IMG'&&!e.querySelector(':scope > img:only-child')) add('blocos',e);
  if(fill&&area>=3000){const h=hsl(bg); if(h.s>=0.40&&h.l<=0.52){add('fortes',e); o.area_forte+=Math.round(area);} }
  if(cs.boxShadow!=='none'&&area>=8000) o.sombras++;
 }
 const top=k=>Object.entries(o.ex[k]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([s,n])=>n+'× '+s);
 return JSON.stringify({alt:o.alt,pilulas:o.pilulas,cartoes:o.cartoes,blocos:o.blocos,fortes:o.fortes,area_forte:o.area_forte,sombras:o.sombras,top:{pilulas:top('pilulas'),cartoes:top('cartoes'),blocos:top('blocos'),fortes:top('fortes')}});
})()`;
await cmd('Page.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
const res = {};
for (const u of lista) {
  try {
    await cmd('Page.navigate', { url: (process.env.BASE || 'http://localhost:8973/') + u }); await espera(3500);
    const alt = await ev('document.documentElement.scrollHeight'); for (let y = 0; y < Math.min(alt, 12000); y += 900) { await ev(`scrollTo(0,${y})`); await espera(90); } await ev('scrollTo(0,0)'); await espera(300);
    res[u] = JSON.parse(await ev(medir));
  } catch (e) { res[u] = { erro: String(e) }; }
  writeFileSync(process.env.OUT, JSON.stringify(res, null, 1));
}
fim(0);
