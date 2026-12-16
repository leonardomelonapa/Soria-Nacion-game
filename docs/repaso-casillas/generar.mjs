// Genera la página de repaso (actual frente a propuesta). Uso: node docs/repaso-casillas/generar.mjs salida.html
import { writeFileSync } from 'node:fs';
import { BOARD, PRUEBAS_ESCANO } from '../../public/js/data/board.js';
import { TRAPS } from '../../public/js/data/traps.js';
import { CHARACTERS } from '../../public/js/data/characters.js';
import { BOARD_NEW, PRUEBAS_NEW, PRUEBAS_WHY, TRAPS_NEW } from './propuestas.mjs';
const words = s => s.split(/\s+/).length, bad = [];
const check = (id, x, trap) => { if (words(x) > 62) bad.push(id + ': ' + words(x) + ' palabras'); if (/si (te ríes|se te escapa la risa|te da la risa)/i.test(x)) bad.push(id + ': castiga la risa'); if (trap && !/Provocador/.test(x)) bad.push(id + ': sin Provocador'); };
const kind = q => q.k === 'trap' ? 'trampa' : q.k === 'oca' ? 'oca' : q.k === 'reto' ? 'reto' : 'especial';
const board = BOARD.map(q => { const p = BOARD_NEW[q.n]; if (p) check(q.n, p.x);
  return { n: q.n, k: kind(q), s: q.k === 'trap' ? 'Trampa' : q.s, t: q.t || '', x: q.x || '', b: (q.b || []).map(b => b.l).concat(q.roll ? [q.roll.evenT, q.roll.oddT] : []), p: p || null }; });
const pena = l => l.map(e => e.lbl || (e.drink ? 'bebe ' + e.drink : e.mv ? 'retrocede ' + -e.mv : '')).join(' y ');
const used = new Set();
const traps = CHARACTERS.map(c => ({ id: c.id, name: c.name, bg: c.bg, svg: c.svg, l: TRAPS[c.id].map(t => { const p = (TRAPS_NEW[c.id] || {})[t.s] || null; if (p) { used.add(c.id + t.s); check(c.id + ' ' + p.s, p.x, true); } return { s: t.s, t: t.t, x: t.x, pen: pena(t.pen), p }; }) }));
Object.entries(TRAPS_NEW).forEach(([c, o]) => Object.keys(o).forEach(s => { if (!used.has(c + s)) bad.push('no existe ' + c + ' ' + s); }));
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const D = JSON.stringify({ board, traps, pru: PRUEBAS_ESCANO, pruN: PRUEBAS_NEW, pruW: PRUEBAS_WHY }).replace(/</g, '\\u003c');
const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Repaso de casillas</title>
<meta name="claude:search" content="Repaso de las casillas del juego Soria Nación: cada casilla y trampa con su texto actual junto a una versión nueva. Se elige cuál se queda, se añaden notas y se copian las decisiones. Tablero de 40 casillas tipo Oca con caretas dibujadas.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;900&family=Permanent+Marker&display=swap"><style>
:root{color-scheme:light dark;--bg:light-dark(#E3E3DC,#1d1b1f);--sheet:light-dark(#F8F7F2,#2a272d);--ink:light-dark(#161616,#f3f0ea);--ink2:light-dark(#4A4A44,#bdb7b0);--pur:light-dark(#B98AD6,#7d4fa0);--purl:light-dark(#EADDF4,#43304f);--gold:light-dark(#E6BE5C,#80601a);--red:light-dark(#F08A84,#8e3430);--mark:"Permanent Marker",cursive}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:76px}
body{margin:0;background:var(--bg);color:var(--ink);font:500 16px/1.5 Archivo,system-ui,sans-serif;overflow-x:clip;padding-bottom:90px}
main,header>div{max-width:1180px;margin:0 auto;padding-inline:16px}
header{background:var(--pur);border-bottom:4px solid var(--ink);padding-block:28px}
h1{font-weight:900;font-size:clamp(34px,6vw,52px);line-height:1;margin:0 0 10px;letter-spacing:-.02em}h2{font-weight:900;font-size:30px;line-height:1.1;margin:44px 0 6px}
header p{max-width:66ch;margin:0 0 18px;font-size:17px}h2+p{margin:0 0 16px;color:var(--ink2);max-width:68ch}
#mini{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:5px}
#mini a{display:flex;flex-direction:column;justify-content:space-between;min-height:62px;padding:5px 7px;border:2.5px solid var(--ink);border-radius:9px 6px 10px 5px;background:var(--sheet);color:var(--ink);text-decoration:none;font-size:13px;line-height:1.1;font-weight:700;overflow:hidden}
#mini i{font-style:normal}#mini .new{padding-bottom:11px}#mini b{font:400 18px/1 var(--mark)}#mini .oca,.oca .num{background:var(--gold)}#mini .trampa{background:var(--red)}#mini .new{box-shadow:inset 0 -7px 0 var(--ink)}
.key{margin:10px 0 0!important;font-size:14px!important}
nav{position:sticky;top:0;z-index:3;background:var(--bg);border-bottom:3px solid var(--ink)}nav div{max-width:1180px;margin:auto;padding:8px 16px;display:flex;gap:8px;overflow-x:auto}
button{font:700 15px Archivo,sans-serif;min-height:44px;padding:6px 14px;border:2.5px solid var(--ink);border-radius:10px 7px 11px 6px;background:var(--sheet);color:var(--ink);cursor:pointer;flex:none}
button[aria-pressed=true]{background:var(--ink);color:var(--bg)}:focus-visible{outline:3px dashed var(--ink);outline-offset:3px}
article{background:var(--sheet);border:3px solid var(--ink);border-radius:16px 11px 18px 10px;margin:0 0 16px;padding:18px}
article h3{display:flex;align-items:center;gap:12px;margin:0 0 12px;font:400 24px/1.1 var(--mark)}
.num{flex:none;min-width:46px;height:46px;display:grid;place-items:center;border:2.5px solid var(--ink);border-radius:50%;font-size:21px;background:var(--bg)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.v{padding:12px 14px;border-radius:10px;border:2px solid transparent}.v.n{background:var(--purl);border-color:var(--ink)}.v h4{margin:0 0 4px;font-size:17px}.v p{margin:0}.v small,.tag{font-size:14px;color:var(--ink2);font-weight:700}.v ol{margin:6px 0 0;padding-left:20px}
.off{opacity:.68}.why{margin:12px 0 0}.act{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
textarea{display:block;width:100%;margin-top:10px;min-height:64px;padding:10px;font:500 16px/1.4 Archivo,sans-serif;color:var(--ink);background:var(--bg);border:2.5px solid var(--ink);border-radius:8px}
.who{display:flex;align-items:center;gap:14px;margin:30px 0 12px;font:400 26px/1.1 var(--mark)}.who svg{width:70px;height:70px;flex:none;border:3px solid #161616;border-radius:50%}
#bar{position:fixed;inset:auto 0 0;background:var(--ink);color:var(--bg);z-index:4}#bar div{max-width:1180px;margin:auto;padding:10px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px}#bar button{background:var(--pur);color:var(--ink)}
#out{position:fixed;inset:auto 0 64px;max-width:900px;margin:auto;height:45vh;z-index:5}[hidden]{display:none!important}
@media(max-width:700px){.two{grid-template-columns:1fr}#mini a{min-height:44px;padding:5px 2px;align-items:center}#mini i{display:none}}
</style></head><body>
<header><div><h1>Repaso de casillas</h1><p id="sum"></p><div id="mini"></div><p class="key">Dorado: casilla de la Oca. Rojo: trampa de partido. Sin color: reto de mesa. La franja de abajo marca las que propongo cambiar. Las trampas y las pruebas de escaño se revisan aparte, más abajo.</p></div></header>
<nav><div id="f"><button data-f="all" aria-pressed="true">Todas</button><button data-f="new" aria-pressed="false">Solo las que cambian</button><button data-f="old" aria-pressed="false">Solo las que se quedan</button></div></nav>
<main><h2>El tablero</h2><p>Las 40 casillas en orden. Saltos y castigos siguen igual salvo donde lo indico, para no alterar la duración de la partida.</p><section id="b"></section>
<h2>Pruebas de los escaños</h2><p>Salen al azar en las casillas 5, 10, 15, 20, 25, 30 y 35.</p><section id="p"></section>
<h2>Trampas de partido</h2><p>En cada partida salen 12, repartidas entre los partidos que jueguen. Los castigos no cambian.</p><section id="t"></section></main>
<textarea id="out" readonly hidden aria-label="Tus decisiones"></textarea><div id="bar"><div><span id="cnt" role="status"></span><button id="copy">Copiar mis decisiones</button></div></div>
<script>{
const D=${D};
const $=i=>document.getElementById(i),K='repaso-casillas-1';let S={};try{S=JSON.parse(localStorage.getItem(K))||{}}catch{}
const items=[];
const card=(id,num,cls,name,now,p)=>{items.push({id,name,ch:!!p});const s=S[id]||{},c=s.c||(p?'nueva':'actual');
return '<article id="'+id+'" data-ch="'+(p?1:0)+'" class="'+cls+'"><h3>'+(num?'<span class="num">'+num+'</span>':'')+name+'</h3><div class="'+(p?'two':'')+'"><div class="v o'+(c=='actual'?'':' off')+'"><small>Ahora</small>'+now+'</div>'+(p?'<div class="v n'+(c=='nueva'?'':' off')+'"><small>Propuesta</small>'+p.h+'</div>':'')+'</div>'+(p?'<p class="why"><b>Por qué:</b> '+p.why+'</p>':'')+
'<div class="act">'+(p?[['nueva','Me quedo la nueva'],['actual','Dejar la actual'],['otra','Ninguna, otra idea']]:[['actual','Se queda'],['otra','También hay que cambiarla']]).map(a=>'<button data-id="'+id+'" data-c="'+a[0]+'" aria-pressed="'+(c==a[0])+'">'+a[1]+'</button>').join('')+'</div><textarea data-id="'+id+'" aria-label="Nota sobre '+name+'" placeholder="¿Qué le falta? Escribe tu idea"'+(c=='otra'?'':' hidden')+'></textarea></article>'};
const txt=(t,x,e)=>'<h4>'+t+'</h4><p>'+x+'</p>'+(e?'<small>'+e+'</small>':'');
$('mini').innerHTML=D.board.map(q=>'<a class="'+q.k+(q.p?' new':'')+'" href="#'+(q.k=='trampa'?'t':q.s=='Escaño'?'p':'c'+q.n)+'"><b>'+q.n+'</b><i>'+q.s+'</i></a>').join('');
$('b').innerHTML=D.board.filter(q=>q.k!='trampa'&&q.s!='Escaño').map(q=>card('c'+q.n,q.n,q.k,q.s,txt(q.t,q.x,q.b.length?'Botones: '+q.b.join(' / '):''),q.p&&{h:txt(q.p.t,q.p.x,q.p.fx),why:q.p.why})).join('');
const ol=a=>'<ol>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
$('p').innerHTML=card('pruebas','','oca','Las pruebas',ol(D.pru),{h:ol(D.pruN),why:D.pruW});
$('t').innerHTML=D.traps.map(c=>'<div class="grp"><div class="who"><svg viewBox="118 0 232 206" style="background:'+c.bg+'" aria-hidden="true">'+c.svg+'</svg>'+c.name+'</div>'+c.l.map((t,i)=>card('t-'+c.id+i,'','',t.s,txt(t.t,t.x,'Castigo: '+t.pen),t.p&&{h:txt(t.p.t,t.p.x,''),why:t.p.why})).join('')+'</div>').join('');
document.querySelectorAll('article textarea').forEach(a=>{a.value=(S[a.dataset.id]||{}).n||''});
const ch=items.filter(i=>i.ch).length;
$('sum').textContent='Te propongo cambiar '+ch+' de '+items.length+' fichas (cada casilla, cada trampa y la lista de pruebas). El problema principal: 7 de los 17 retos del tablero eran hablar unos segundos y que la mesa votara si colaba. Con los cambios quedan 3: los perros, la moción y el Referéndum. Cada propuesta busca algo que se vea, se oiga o se falle de golpe.';
const eff=i=>(S[i.id]||{}).c||(i.ch?'nueva':'actual');
const upd=()=>{const n=k=>items.filter(i=>eff(i)==k).length;$('cnt').textContent=n('nueva')+' nuevas, '+n('actual')+' como están, '+n('otra')+' por repensar';try{localStorage.setItem(K,JSON.stringify(S))}catch{}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.dataset.c){const id=b.dataset.id,a=$(id),c=b.dataset.c;S[id]={...S[id],c};a.querySelectorAll('[data-c]').forEach(x=>x.setAttribute('aria-pressed',x==b));a.querySelector('.o').classList.toggle('off',c!='actual');const n=a.querySelector('.n');n&&n.classList.toggle('off',c!='nueva');const t=a.querySelector('textarea');t.hidden=c!='otra';if(c=='otra')t.focus();upd()}
if(b.dataset.f){document.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x==b));document.querySelectorAll('article').forEach(a=>{a.hidden=b.dataset.f=='new'?a.dataset.ch=='0':b.dataset.f=='old'?a.dataset.ch=='1':false});document.querySelectorAll('.grp').forEach(g=>{g.hidden=!g.querySelector('article:not([hidden])')})}});
document.addEventListener('input',e=>{const id=e.target.dataset.id;if(id){S[id]={...S[id],n:e.target.value};upd()}});
$('copy').addEventListener('click',async()=>{const L=k=>items.filter(i=>eff(i)==k);const s='Decisiones del repaso de casillas\\n\\nAplicar la nueva: '+(L('nueva').map(i=>i.id+' '+i.name).join(', ')||'ninguna')+'\\n\\nDejar la actual (había propuesta): '+(L('actual').filter(i=>i.ch).map(i=>i.id+' '+i.name).join(', ')||'ninguna')+'\\n\\nRepensar:\\n'+(L('otra').map(i=>'- '+i.id+' '+i.name+': '+((S[i.id]||{}).n||'sin nota')).join('\\n')||'ninguna');
try{await navigator.clipboard.writeText(s);$('copy').textContent='Copiado';setTimeout(()=>{$('copy').textContent='Copiar mis decisiones'},2000)}catch{const o=$('out');o.value=s;o.hidden=!o.hidden;o.select()}});
upd();if(location.hash){const el=$(location.hash.slice(1));el&&el.scrollIntoView()}
}</script></body></html>`;
writeFileSync(process.argv[2], html);
console.log('cambian', Object.keys(BOARD_NEW).length, 'casillas,', used.size, 'de', traps.flatMap(c => c.l).length, 'trampas y', PRUEBAS_NEW.length, 'pruebas');
