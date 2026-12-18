// Interfaz de Soria Nación: pantallas, cámara del tablero y acciones.
// Las reglas viven en engine.js y el contenido en js/data/.
import { CHARACTERS as CH } from './data/characters.js';
import { BOARD, SIZE, REF } from './data/board.js';
import { TRAPS, TRAP_POOL_SIZES } from './data/traps.js';
import { INTRO } from './data/intro.js';
import { QUESTIONS, PROFILES } from './data/quiz.js';
import { SITE } from './site-config.js';
import * as E from './engine.js';

const ROOT=document.getElementById('sn');
const APP=document.getElementById('sn-app');
function measure(){
  const w=ROOT.clientWidth||window.innerWidth, h=ROOT.clientHeight||window.innerHeight; const port=h>w*1.1;
  ROOT.style.setProperty('--w',(w/100).toFixed(3)+'px'); ROOT.style.setProperty('--h',(h/100).toFixed(3)+'px');
  ROOT.style.setProperty('--u',Math.min(h/100, w*(port?0.007:0.0046)).toFixed(3)+'px');
  ROOT.classList.toggle('is-portrait',port); ROOT.classList.toggle('is-short',h<=420);
}
measure();
const byId = Object.fromEntries(CH.map(c=>[c.id,c]));
const RM = (function(){ try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } })();

/* ====================================================== garabatos deterministas */
function hash(s){ let h=2166136261>>>0; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h; }
function rng(seed){ let s=seed>>>0; return function(){ s=(s+0x6D2B79F5)>>>0; let t=s; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
const f1 = n => String(Math.round(n*10)/10);
function scribble(cx,cy,rx,ry,seed,step,rect){
  const r=rng(seed); const rows=Math.max(2,Math.round(2*ry/step)); let d='';
  for(let i=0;i<=rows;i++){
    const y=cy-ry+i*(2*ry/rows);
    const t=(y-cy)/ry;
    const half=rect ? rx*(0.9+r()*0.12) : rx*Math.sqrt(Math.max(0.05,1-t*t))*(0.8+r()*0.32);
    const L=cx-half+(r()-.5)*rx*.08, R=cx+half+(r()-.5)*rx*.08;
    const from=i%2?R:L, to=i%2?L:R;
    d+=(i?' L':'M')+f1(from)+' '+f1(y);
    d+=' Q'+f1((from+to)/2+(r()-.5)*rx*.25)+' '+f1(y+(r()-.5)*step)+' '+f1(to)+' '+f1(y+step*.9);
  }
  return d;
}
function loopPath(cx,cy,rx,ry,seed,turns){
  const r=rng(seed); const N=Math.round(36*turns); let d='';
  for(let i=0;i<=N;i++){ const a=-2.3+i/36*Math.PI*2; const k=1+(r()-.5)*.05+(i/N-.5)*.12; d+=(i?' L':'M')+f1(cx+Math.cos(a)*rx*k)+' '+f1(cy+Math.sin(a)*ry*k); }
  return d;
}
const star = (x,y,s,col,sw) => { const q=s*.18; return '<path d="M'+f1(x)+' '+f1(y-s)+' Q'+f1(x+q)+' '+f1(y-q)+' '+f1(x+s)+' '+f1(y)+' Q'+f1(x+q)+' '+f1(y+q)+' '+f1(x)+' '+f1(y+s)+' Q'+f1(x-q)+' '+f1(y+q)+' '+f1(x-s)+' '+f1(y)+' Q'+f1(x-q)+' '+f1(y-q)+' '+f1(x)+' '+f1(y-s)+'Z" fill="'+col+'" stroke="#161616" stroke-width="'+(sw||2)+'" stroke-linejoin="round"/>'; };
const crown = (x,y) => '<g transform="translate('+x+' '+y+')" filter="url(#sn-wob)"><path d="M-36 16 L-32 -18 L-15 2 L0 -28 L15 2 L32 -18 L36 16 Z" fill="#D9A93E" stroke="#161616" stroke-width="3.5" stroke-linejoin="round"/>'+star(-17,6,5.5,'#F8F7F2',1.5)+star(0,4,6.5,'#F8F7F2',1.5)+star(17,6,5.5,'#F8F7F2',1.5)+'</g>';
const svgUrl = s => 'url("data:image/svg+xml,'+encodeURIComponent(s)+'")';
(function(){
  const X='xmlns="http://www.w3.org/2000/svg"'; const st=ROOT.style;
  st.setProperty('--m-scrib', svgUrl('<svg '+X+' viewBox="0 0 200 100" preserveAspectRatio="none"><path d="'+scribble(100,50,94,40,7,9,1)+'" fill="none" stroke="#000" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>'));
  st.setProperty('--m-squig', svgUrl('<svg '+X+' viewBox="0 0 40 10" preserveAspectRatio="none"><path d="M-2 6 Q5 0 10 5 T20 5 T30 5 T42 4" fill="none" stroke="#000" stroke-width="2.8" stroke-linecap="round"/></svg>'));
  st.setProperty('--m-wave', svgUrl('<svg '+X+' viewBox="0 0 60 12" preserveAspectRatio="none"><path d="M-1 7 C10 2 20 2 30 7 S50 12 61 7" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"/></svg>'));
  st.setProperty('--m-wavefill', svgUrl('<svg '+X+' viewBox="0 0 60 12" preserveAspectRatio="none"><path d="M-1 7 C10 2 20 2 30 7 S50 12 61 7 V13 H-1 Z" fill="#000"/></svg>'));
  st.setProperty('--m-star', svgUrl('<svg '+X+' viewBox="0 0 24 24">'+star(12,12,11,'#000',0).replace(' stroke="#161616" stroke-width="0"','')+'</svg>'));
  st.setProperty('--i-check', svgUrl('<svg '+X+' viewBox="0 0 24 24"><path d="M3.5 13 C6 15 7.5 16.5 9 19 C12 12 15.5 7.5 20.5 3.5" fill="none" stroke="#161616" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'));
  st.setProperty('--grain', svgUrl('<svg '+X+' width="220" height="220" viewBox="0 0 220 220"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .09  0 0 0 0 .09  0 0 0 0 .08  0 0 0 .55 -.12"/></filter><rect width="220" height="220" filter="url(#n)" opacity=".5"/></svg>'));
})();
const FILTERS =
 '<filter id="sn-wob" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="turbulence" baseFrequency=".03" numOctaves="2" seed="4" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>'+
 '<filter id="sn-boil" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="turbulence" baseFrequency=".03" numOctaves="2" seed="4" result="t">'+(RM?'':'<animate attributeName="seed" values="4;9;15" dur=".45s" calcMode="discrete" repeatCount="indefinite"/>')+'</feTurbulence><feDisplacementMap in="SourceGraphic" in2="t" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>'+
 '<filter id="sn-crayon" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="8" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.55" result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/></filter>';
document.getElementById('sn-defs').innerHTML = FILTERS + CH.map(c=>'<g id="sn-ch-'+c.id+'">'+c.svg+'</g>').join('');

/* ====================================================== utilidades */
const $ = s => ROOT.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const d6 = () => 1 + Math.floor(Math.random()*6);
const shuffle = a => E.shuffle(a);
const plural = E.plural;
const head = (id,cls) => '<svg class="hd '+(cls||'')+'" style="--bg-c:'+byId[id].bg+'" viewBox="118 0 232 206" aria-hidden="true"><use href="#sn-ch-'+id+'"/></svg>';
/** Careta de campaña: la cabeza del partido recortada, con su palito y su goma. */
const careta = id => '<svg class="careta" viewBox="92 -8 280 336" aria-hidden="true">'+
  '<defs><clipPath id="cl-'+id+'"><ellipse cx="232" cy="106" rx="126" ry="106"/></clipPath></defs>'+
  '<path d="M134 104 Q112 92 100 70 M330 104 Q352 92 364 70" fill="none" stroke="#777" stroke-width="4" stroke-linecap="round"/>'+
  '<rect x="224" y="186" width="16" height="136" rx="6" fill="#C9935F" stroke="#161616" stroke-width="5"/>'+
  '<g clip-path="url(#cl-'+id+')"><use href="#sn-ch-'+id+'"/></g></svg>';
const tokSvg = id => '<svg viewBox="118 0 232 206" aria-hidden="true"><use href="#sn-ch-'+id+'"/></svg>';
function poster(id,o){
  o=o||{}; const c=byId[id]; const sd=hash('P'+id+(o.k||'')); const r=rng(sd);
  const lines=o.lines||c.slogan;
  let h='<svg class="pst" viewBox="0 0 300 400" role="img" aria-label="'+esc(o.alt||(c.name+', '+c.role))+'">';
  h+='<g filter="url(#sn-crayon)"><path d="'+scribble(150,264,134,110,sd,12)+'" fill="none" stroke="'+c.mid+'" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>'+
     '<path d="'+scribble(150,264,122,100,sd+9,16)+'" transform="rotate(-16 150 264)" fill="none" stroke="'+c.acc+'" stroke-width="5" stroke-linecap="round" opacity=".5"/></g>';
  h+='<g transform="translate(14 152) scale(.59)"><use href="#sn-ch-'+id+'" filter="url(#'+(o.boil?'sn-boil':'sn-wob')+')"/></g>';
  if(o.crown) h+=crown(151,154);
  // y0 baja el lema cuando algo va encima de la esquina del cartel (el número de la candidatura).
  lines.forEach((t,i)=>{ const fs=Math.min(50,268/(Math.max(4,t.length)*0.6)); const y=(o.y0||60)+i*(o.y0?48:54); const rot=(i%2?3:-4)+(r()-.5)*2;
    h+='<text class="let" x="150" y="'+y+'" text-anchor="middle" font-size="'+f1(fs)+'" transform="rotate('+f1(rot)+' 150 '+y+')" filter="url(#sn-wob)">'+esc(t)+'</text>'; });
  const sy=o.y0?o.y0-40:0; // si el lema baja, las estrellas también, para no pisarlo
  h+=star(28+r()*20,138+sy+r()*14,9,'#D9A93E')+star(256+r()*16,132+sy+r()*16,7,'#D9A93E');
  if(o.mini) h+='<g transform="translate(228 318) scale(.15)"><use href="#sn-ch-'+o.mini+'"/></g>';
  h+='<text class="sig" x="14" y="389">SORIA NACIÓN.</text>';
  return h+'</svg>';
}
function artL(id){
  const c=byId[id]; const sd=hash('L'+id); const r=rng(sd);
  return '<svg viewBox="0 0 460 330" role="img" aria-label="'+esc(c.name+', '+c.role)+'"><g filter="url(#sn-crayon)"><path d="'+scribble(232,188,198,126,sd,14)+'" fill="none" stroke="'+c.mid+'" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<path d="'+scribble(232,188,182,116,sd+5,18)+'" transform="rotate(-14 232 188)" fill="none" stroke="'+c.acc+'" stroke-width="6" stroke-linecap="round" opacity=".45"/></g>'+
    '<use href="#sn-ch-'+id+'" filter="url(#sn-wob)"/>'+star(40+r()*30,40+r()*20,11,'#D9A93E')+star(410+r()*20,46+r()*20,9,'#D9A93E')+'</svg>';
}
const RMARK='<svg class="rmark" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 3 L34.5 23 L55 14 L39 29.5 L57 42 L35 36.5 L31 57 L25.5 37 L5 45 L21 30 L4 16 L25 23.5 Z" fill="#EF4B45" stroke="#161616" stroke-width="2.6" stroke-linejoin="round" filter="url(#sn-wob)"/></svg>';
const IC_NEXT = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 13 C8.5 11.8 13.5 12.6 19.5 12 M13.5 6 C15.8 8.2 17.6 10 19.8 12.1 C17.8 14 16 15.6 13.2 18"/></svg>';
const IC_DIE = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5 C4 3.8 5 3.2 7 3.3 L17.5 3 C19.8 3.1 21 4 20.8 6 L21 17.8 C21 20 20 20.9 17.6 20.8 L6.3 21 C4.2 20.9 3.2 20 3.3 17.9 Z"/><circle cx="8" cy="8" r="1.5" fill="currentColor"/><circle cx="12.3" cy="12" r="1.5" fill="currentColor"/><circle cx="16.2" cy="16" r="1.5" fill="currentColor"/></svg>';
const pips = v => { const pat={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[v]||[]; let h=''; for(let i=0;i<9;i++) h+='<i class="'+(pat.indexOf(i)>=0?'on':'')+'"></i>'; return h; };
const dieSm = v => '<div class="die sm" role="img" aria-label="Dado: '+v+'">'+pips(v)+'</div>';
function toast(msg){
  const t=document.createElement('div'); t.className='toast'; t.setAttribute('role','status'); t.textContent=msg;
  ROOT.appendChild(t); setTimeout(()=>t.remove(),2800);
}

/* ====================================================== estado */
const SAVE='soria-nacion-v3';
let S = {screen:'title',scene:'overview',slide:0,players:[],cur:0,notes:[],traps:{},log:[],modal:null,over:null,lock:false,
         card:null,result:null,flow:null,dice:null,moveMsg:'',turnKey:0,introReturn:false,
         setup:{names:['','','',''],order:true,assign:null},hasSave:false};
function save(){ try{ localStorage.setItem(SAVE, JSON.stringify({players:S.players,cur:S.cur,notes:S.notes,traps:S.traps,log:S.log.slice(0,12),over:S.over,libre:S.libre,startedAt:S.startedAt})); }catch(e){} }
function load(){ try{ const j=JSON.parse(localStorage.getItem(SAVE)||'null'); if(j&&j.players&&j.players.length>1&&!j.over){ S.hasSave=true; return j; } }catch(e){} S.hasSave=false; return null; }
function wipe(){ try{ localStorage.removeItem(SAVE); }catch(e){} S.hasSave=false; }
const cur = () => S.players[S.cur];
const pById = id => S.players.find(p=>p.id===id);
const portrait = () => (ROOT.clientHeight||window.innerHeight) > (ROOT.clientWidth||window.innerWidth)*1.1;
const OCA_ACC='#B07A12';
/** Datos visibles de una casilla, resolviendo las trampas asignadas en esta partida. */
function sqInfo(n){
  const sq=BOARD[n-1];
  if(sq.k==='trap'){
    const tr=S.traps[n]; if(!tr) return {n:n,k:'trap',s:'Trampa',t:'Casilla trampa',x:'',acc:'#D63A34'};
    const d=TRAPS[tr.char][tr.idx]; return {n:n,k:'trap',s:d.s,t:d.t,x:d.x,x2:d.x2,pen:d.pen,b:d.b,char:tr.char,acc:byId[tr.char].acc};
  }
  return Object.assign({},sq,{acc: sq.k==='oca' ? OCA_ACC : ({start:'#2F7A45',end:'#8A6D00',ref:'#B3201F'}[sq.k]||'#D63A34')});
}

/* ====================================================== motor de efectos (ver engine.js) */
const applyEffects = (effs, picked) => E.applyEffects(S, effs, picked);
function showResult(ctx, extra){
  extra=extra||{};
  ctx.lines.forEach(l=>S.log.unshift(l)); S.log=S.log.slice(0,12);
  S.result={lines:ctx.lines.length?ctx.lines:['Sin consecuencias. De momento.'],ctx:ctx,dice:extra.dice||null,pre:extra.pre||null,sq:extra.sq||null};
  S.scene='result'; S.lock=false; save(); render();
}
/** Lanza un botón de la carta: pregunta lo que haga falta (contar, elegir, repartir) y aplica todo junto al final. */
function runButton(b){ S.flow={b:b,effs:(b.e||[]).slice(),picked:null,deal:b.deal||null,todo:['count','pick','deal'].filter(k=>b[k]),got:{}}; flowNext(); }
function flowNext(){
  const f=S.flow; const step=f.todo.shift();
  if(step==='deal'&&!f.deal.n){ flowNext(); return; }
  if(step){ S.scene=step; render(); return; }
  const ctx=applyEffects(f.effs,f.picked);
  showResult(ctx,{pre:f.b.t2||null,sq:S.card?S.card.sq:null});
}
function flowCount(k){
  const f=S.flow; const r=E.countEffects(f.b.count,k);
  r.e.forEach(x=>f.effs.push(Object.assign({who:f.b.who||'self'},x)));
  if(r.deal){ f.deal={n:r.deal,min:1}; f.todo.push('deal'); }
  flowNext();
}
function flowPick(p){ const f=S.flow; f.picked=p; f.b.pick.forEach(x=>f.effs.push(Object.assign({},x,{who:'picked'}))); flowNext(); }
const dealLeft = () => S.flow.deal.n-Object.values(S.flow.got).reduce((a,b)=>a+b,0);
const dealReady = () => dealLeft()===0 && Object.values(S.flow.got).filter(Boolean).length>=S.flow.deal.min;
function dealAdd(id,d){
  const g=S.flow.got; const v=(g[id]||0)+d;
  if(v<0||(d>0&&dealLeft()<=0)) return; g[id]=v; render();
}
function dealDone(){ const f=S.flow; if(!dealReady()) return; S.players.forEach(p=>{ if(f.got[p.id]) f.effs.push({drink:f.got[p.id],who:'p:'+p.id}); }); flowNext(); }
function afterResult(){
  const ctx=S.result.ctx; const self=cur();
  if(ctx.win){ S.over=ctx.win.id; track('end',{players:S.players.length,mins:Math.round((Date.now()-(S.startedAt||Date.now()))/60000),winner:ctx.win.char}); save(); render(); return; }
  if(ctx.resolve){ const p=ctx.resolve; panTo(p.name+' salta a la casilla '+p.pos, ()=>openSquare(p), 1700); return; }
  const then = ctx.again ? ()=>{ S.scene='zoom'; S.lock=false; save(); render(); } : nextTurn;
  if(self.pos!==ctx.from){ panTo(self.name+' queda en la casilla '+self.pos, then, 1700); return; }
  then();
}
function panTo(msg, then, wait){
  S.scene='move'; S.moveMsg=msg; S.lock=true; render();
  setTimeout(then, wait||1500);
}

/* ====================================================== turnos */
function nextTurn(){
  const msgs=E.nextTurn(S);
  msgs.forEach(m=>{ S.log.unshift(m); toast(m); });
  S.scene='overview'; S.lock=false; S.turnKey++; S.card=null; S.result=null; save(); render();
}
/** `final` elige el resultado (el dado del turno lo pide al director del motor); sin él, dado normal. */
function startDice(n, title, then, final){
  S.lock=true; S.scene='dice'; S.dice={n:n,vals:Array.from({length:n},d6),done:false,title:title,res:''}; render();
  const delays=[70,70,75,80,85,95,105,115,130,150,170,195,225,260,300,350,410];
  let i=0;
  (function tick(){
    if(i<delays.length){
      S.dice.vals=S.dice.vals.map(v=>{ let x; do{ x=d6(); }while(x===v); return x; });
      ROOT.querySelectorAll('.bigdie').forEach((el,k)=>{ el.innerHTML=pips(S.dice.vals[k]); el.style.transform='rotate('+(Math.random()*60-30).toFixed(1)+'deg) scale('+(0.86+Math.random()*0.22).toFixed(2)+')'; });
      setTimeout(tick, delays[i++]); return;
    }
    const vals=final?final():Array.from({length:n},d6); S.dice.vals=vals; S.dice.done=true;
    S.dice.res = n===1 ? '¡Sale un '+vals[0]+'!' : (vals[0]===vals[1] ? vals[0]+' y '+vals[1]+': ¡dobles!' : vals[0]+' y '+vals[1]+': no son dobles');
    render();
    setTimeout(()=>then(vals), 1700);
  })();
}
function rollTurn(){
  if(S.lock||S.modal||S.over||S.scene!=='zoom') return;
  const p=cur();
  if(p.pos>=REF){ // sin dado: primero se forma gobierno y al turno siguiente, Referéndum final
    if(p.gov||p.pos===SIZE){ p.pos=SIZE; panTo(p.name+' se juega el Referéndum final', ()=>openSquare(p), 1900); } else openSquare(p);
    return;
  }
  startDice(1, 'Tira '+p.name, vals=>{
    S.log.unshift(p.name+' saca un '+vals[0]);
    moveTo(p, vals[0], ()=>{ E.markLanded(p,p.pos); save(); openSquare(p); });
  }, ()=>[E.rollDie(S,p)]);
}
function moveTo(p,steps,done){
  const real=E.stepsAllowed(p.pos,steps);
  S.scene='move'; S.lock=true;
  S.moveMsg = p.name+' avanza '+plural(real,'casilla','casillas')+(real<steps?' (hay que formar gobierno)':'');
  render();
  let left=real;
  setTimeout(function tick(){
    if(left<=0){ setTimeout(done, 1000); return; }
    p.pos++; left--; updateBoard(); camApply(true); setTimeout(tick, 600);
  }, 750);
}

/* ====================================================== cartas */
function openSquare(p){
  const sq=BOARD[p.pos-1];
  if(sq.auto){ // casillas de la Oca: se resuelven solas, sin decisiones
    const ctx=applyEffects(sq.auto,null);
    showResult(ctx,{pre:sq.x,sq:sq.n}); return;
  }
  const view=viewFor(sqInfo(sq.n));
  if(sq.prueba){ view.banner='Prueba de escaño'; view.prueba=sq.prueba[Math.floor(Math.random()*sq.prueba.length)]; }
  S.card={sq:sq.n,view:view,btns:view.btns}; S.scene='card'; S.lock=false;
  save(); render();
}
/** Tipo de casilla tal como se nombra encima del título, en las cartas y en la ficha del tablero. */
const KIND={start:'Salida',trap:'Trampa',end:'Referéndum final',ref:'Victoria electoral',reto:'Reto de mesa',oca:'Casilla de Oca'};
function viewFor(sq){
  let kindLabel=KIND[sq.k]||'Casilla';
  let text=sq.x||'', banner=null, other=false, btns=sq.b||[];
  if(sq.k==='trap'){
    const r=E.trapRoles(S,sq.n); const owner=byId[r.char].name;
    const pid='p:'+r.actor.id;
    // Quién es quién va explícito y con los nombres en negrita: es lo que la mesa busca al leer la carta.
    kindLabel=r.own?'Tu trampa':'Trampa de '+owner;
    banner='Actúa <b>'+esc(r.actor.name)+'</b>'+(r.provoker?' · provoca <b>'+esc(r.provoker.name)+'</b>':'');
    other=!r.own;
    const prov=r.provoker?'p:'+r.provoker.id:null;
    const mine=effs=>(effs||[]).map(x=>Object.assign({},x,{who:x.who==='prov'?(prov||pid):pid}));
    const fail=effs=>[{fraud:1,who:pid}].concat(mine(effs),prov?[{mv:1,who:prov}]:[]);
    btns = sq.b ? sq.b.map(b=>Object.assign({},b,{who:pid,e:b.out?fail(b.e):mine(b.e)}))
      : [ok('Aguantó el papel: '+r.actor.name+' avanza 1',[{mv:1,who:pid}]), {l:'Se salió del papel',e:fail(sq.pen)}];
  }
  if(sq.roll){ btns=[{l:'Tirar el dado',roll:true,c:'gold'}]; }
  if(sq.x2) btns=[{l:'Reto terminado: leer la letra pequeña',c:'gold',reveal:btns}];
  return {kindLabel:kindLabel,banner:banner,other:other,text:text,small:sq.x2,btns:btns};
}
const ok = (l,e) => ({l:l||'Hecho', e:e||[]});
function pressBtn(i){
  if(S.lock||!S.card) return; const b=S.card.btns[i]; if(!b) return;
  if(b.roll){
    const sq=BOARD[S.card.sq-1]; const p=cur();
    startDice(1, p.name+' tira en la '+sq.n, vals=>{
      const v=vals[0], even=v%2===0;
      const ctx=applyEffects(even?sq.roll.even:sq.roll.odd,null);
      showResult(ctx,{dice:[v],pre:'Sale un '+v+'. '+(even?sq.roll.evenT:sq.roll.oddT)+'.',sq:sq.n});
    });
    return;
  }
  if(b.reveal){ lastFocusKey=''; S.card.view.shown=true; S.card.btns=S.card.view.btns=b.reveal; render(); return; }
  runButton(b);
}
/* ====================================================== fuera del papel */
function applyFraud(pid){
  const p=pById(pid); if(!p) return; p.fraudes++; p.tragos+=3;
  S.log.unshift('FUERA DEL PAPEL: '+p.name+' bebe un hidalgo'); S.log=S.log.slice(0,12);
  toast('¡Fuera del papel! '+p.name+' bebe un hidalgo');
  S.modal=null; save(); render();
}


/* ====================================================== cámara */
let built=false, builtCols=0, barPx=72, lastCam='', lastHud=null, lastLayer=null, lastTop=null;
const CAM_SCENES={overview:1,zoom:1,move:1};
function colsNow(){ return portrait()?5:10; }
function setBar(){
  // En vertical, la barra es una fila con quién juega y otra con los dos botones; fitBar la estira si no cabe.
  const H=ROOT.clientHeight||window.innerHeight; let b=portrait()?Math.round(Math.max(140,H*0.17)):(H>=800?Math.round(H*0.125):Math.round(Math.max(60,Math.min(100,H*0.2))));
  if(S.notes.length && CAM_SCENES[S.scene]) b+=Math.round(Math.max(28,H*0.05));
  barPx=b; APP.style.setProperty('--bar',b+'px');
}
/** La barra de abajo crece si su contenido no cabe (móviles pequeños con efectos activos): nunca se corta un botón. */
function fitBar(){
  const bar=$('#sn-hud .bar'); if(!bar) return;
  bar.style.height='auto'; const h=Math.ceil(bar.getBoundingClientRect().height); bar.style.height='';
  if(h>barPx){ barPx=h; APP.style.setProperty('--bar',h+'px'); lastCam=''; }
}
function camTarget(){
  const cam=$('#sn-cam'); const fit={z:1,x:0,y:0};
  if(!cam||S.scene==='overview'||S.scene==='intro'||S.scene==='present'||!cur()) return fit;
  const W=cam.clientWidth, H=cam.clientHeight;
  const cell=ROOT.querySelector('.cell[data-n="'+cur().pos+'"]'); if(!cell) return fit;
  // Se encuadran columnas enteras (3 en vertical, 4 en horizontal) alrededor de la casilla actual:
  // nunca queda una casilla partida a media palabra en el borde.
  const bl=cell.offsetParent?cell.offsetParent.clientLeft:0;
  const cols=builtCols, vis=cols===10?4:3, col=(+cell.style.gridColumn.split('/')[0]||1)-1;
  // 6 = hueco entre casillas. Sin margen propio: el marco de la cámara ya deja 4 px, y cualquier margen
  // mayor que el hueco deja asomar la columna vecina.
  const pitch=cell.offsetWidth+6, margin=0;
  const first=Math.max(0,Math.min(cols-vis,col-Math.floor((vis-1)/2)));
  const left=bl+cell.offsetLeft-(col-first)*pitch-margin;
  const z=W/(vis*pitch-6+2*margin);
  const cy=bl+cell.offsetTop+cell.offsetHeight/2;
  let x=-left*z, y=H/2-cy*z;
  x=Math.min(0,Math.max(W-W*z,x)); y=Math.min(0,Math.max(H-H*z,y));
  return {z:z,x:x,y:y};
}
function camApply(smooth, force){
  const cam=$('#sn-cam'); if(!cam) return;
  if(!force && !CAM_SCENES[S.scene]) return;
  const t=camTarget(); const tr='translate('+t.x.toFixed(1)+'px,'+t.y.toFixed(1)+'px) scale('+t.z.toFixed(4)+')';
  if(tr===lastCam) return;
  cam.style.transitionDuration = smooth ? (S.scene==='move' ? '.5s' : '1.2s') : '0s';
  cam.style.transform=tr; lastCam=tr;
}

/* ====================================================== tablero */
/** Guiones suaves en las palabras largas, por sílabas (reglas simples del español), para que el corte
 *  caiga donde toca y con guion aunque el navegador no traiga diccionario: «Expro·pia·ción». */
const VOW='aeiouáéíóúü', JOIN=['bl','br','cl','cr','dr','fl','fr','gl','gr','kl','kr','pl','pr','tr','ch','ll','rr'];
function shyWord(w){
  if(w.length<8) return w;
  const lw=w.toLowerCase(), cuts=[];
  const isV=i=>VOW.indexOf(lw[i])>=0 || (lw[i]==='y' && i>0 && i<lw.length-1 && VOW.indexOf(lw[i+1])<0); // «Party·gate»
  let i=0; while(i<lw.length&&!isV(i)) i++;
  while(i<lw.length){
    while(i<lw.length&&isV(i)) i++;            // fin del grupo vocálico
    const s=i; while(i<lw.length&&!isV(i)) i++;  // consonantes hasta la siguiente vocal
    if(i>=lw.length) break;
    const run=lw.slice(s,i), n=run.length;
    let cut = n===1 ? s : n===2 ? (JOIN.includes(run)?s:s+1) : n===3 ? (JOIN.includes(run.slice(1))?s+1:s+2) : s+2;
    cuts.push(cut);
  }
  let out='', last=0;
  cuts.filter(c=>c>=3&&lw.length-c>=3).forEach(c=>{ out+=w.slice(last,c)+'­'; last=c; });
  return out+w.slice(last);
}
const shy = s => String(s).split(' ').map(shyWord).join(' ');
const ROT=[-1.1,.7,-.4,1,-.8,.3,.9,-.6,.2,-1];
function boardH(cols){
  const rows=SIZE/cols;
  let h='<div class="board" style="--cols:'+cols+';--rows:'+rows+'">';
  BOARD.map(b=>sqInfo(b.n)).forEach(sq=>{
    const i=sq.n-1, r=Math.floor(i/cols); let c=i%cols; if(r%2===1) c=cols-1-c;
    const k=sq.k==='reto'?'norm':sq.k; let st='grid-column:'+(c+1)+';grid-row:'+(rows-r)+';--rot:'+ROT[(sq.n*7)%10]+'deg;';
    let avs='';
    if(k==='trap'&&sq.char){ st+='--sc:'+byId[sq.char].acc+';'; avs='<span class="avs">'+head(sq.char)+'</span>'; }
    h+='<button class="cell k-'+k+(sq.cls?' k-'+sq.cls:'')+'" style="'+st+'" data-act="cell" data-n="'+sq.n+'" aria-label="Casilla '+sq.n+': '+esc(sq.t)+'">'+
       '<span class="st"><span class="num">'+sq.n+'</span>'+avs+'</span>'+
       '<span class="lab"><span>'+esc(shy(sq.s))+'</span></span><span class="toks"></span></button>';
  });
  h+='<svg id="sn-ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+loopPath(50,50,47,46,3,1.18)+'"/></svg>';
  return h+'</div>';
}
function updateBoard(){
  const act=cur();
  ROOT.querySelectorAll('.cell').forEach(cell=>{
    const n=+cell.dataset.n; const here=S.players.filter(p=>p.pos===n);
    if(act) here.sort((a,b)=>(a.id===act.id)-(b.id===act.id));
    const cls='toks'+(here.length>6?' lots':here.length>3?' many':'');
    const h=here.map(p=>'<span class="tok'+(act&&p.id===act.id?' me':'')+'" style="--bg-c:'+byId[p.char].bg+';--c:'+byId[p.char].acc+'" title="'+esc(p.name)+'">'+tokSvg(p.char)+'</span>').join('');
    const box=cell.querySelector('.toks');
    if(box.dataset.h!==cls+h){ box.innerHTML=h; box.className=cls; box.dataset.h=cls+h; }
    cell.classList.toggle('cur', !!act && act.pos===n);
    // Con alguien parado en la casilla (no el que va andando), sus fichas ocupan el sitio del nombre.
    cell.classList.toggle('occ', here.some(p=>!(S.scene==='move'&&act&&p.id===act.id)));
  });
  const ring=$('#sn-ring'); const cc=act&&ROOT.querySelector('.cell[data-n="'+act.pos+'"]');
  if(ring&&cc){ const px=cc.offsetWidth*.1, py=cc.offsetHeight*.1;
    ring.style.left=(cc.offsetLeft-px)+'px'; ring.style.top=(cc.offsetTop-py)+'px'; ring.style.width=(cc.offsetWidth+2*px)+'px'; ring.style.height=(cc.offsetHeight+2*py)+'px'; ring.style.display=''; }
  else if(ring) ring.style.display='none';
}

/* ====================================================== vistas */
function titleH(){
  return '<div class="title"><div class="meta"><span>Un juego de mesa para la tele</span><span>Soria Nación</span><span>2035</span></div>'+
  '<div class="tgrid"><div class="tl"><div class="top">'+RMARK+'<h1 class="logo">Soria<br><span>Nación</span></h1></div>'+
  '<p class="lema">Ahora sí que empieza <span class="hl">la fiesta de la democracia</span></p>'+
  '<div class="concept"><p><b>Concepto:</b> tus amigos te ponen al frente del partido que es justo lo contrario de ti. Y tú no puedes salirte del papel.</p><p><b>Perfecto para:</b> de 2 a 10 jugadores, un móvil o una tele y un vaso de penalti.</p></div>'+
  '<div class="menu">'+(S.hasSave?'<button class="btn gold big" data-primary data-act="resume">Continuar partida</button>':'')+
  '<button class="btn '+(S.hasSave?'':'gold ')+'big"'+(S.hasSave?'':' data-primary')+' data-act="setup">Nueva partida'+IC_NEXT+'</button>'+
  '<button class="btn sm" data-act="rules">Reglas</button><button class="btn sm" data-act="fs">Pantalla completa</button></div>'+
  '<p class="hint">Ábrelo en el navegador de la tele, en un portátil conectado o en el móvil. Con mando o teclado: flechas para moverte, OK o Intro para elegir, F para pantalla completa.</p></div>'+
  '<div class="tr"><div class="pcard">'+poster('patch',{lines:['¡SORIA','LIBRE!'],mini:'edu',boil:true,k:'title',alt:'Cartel de campaña: Don Patch grita ¡Soria libre!'})+'</div></div></div></div>';
}
const validNames = () => S.setup.names.map(s=>s.trim()).filter(Boolean);
/** Por qué no se puede seguir desde «¿Quién juega?» ('' si se puede). */
function namesWhy(){
  const names=validNames();
  if(names.length<2) return 'Escribid al menos 2 nombres';
  return new Set(names.map(s=>s.toLowerCase())).size!==names.length ? 'Hay nombres repetidos' : '';
}
const listaY = a => a.length<2 ? (a[0]||'') : a.slice(0,-1).join(', ')+' y '+a[a.length-1];
function setupH(){
  const st=S.setup;
  if(st.assign) return assignH();
  const why=namesWhy(); const okN=!why;
  return '<div class="setup paper"><header><div><div class="eyebrow">Paso 1 de 2</div><h2>¿Quién juega?</h2></div><p>Escribid vuestros nombres. De 2 a 10 jugadores.</p></header>'+
  '<div class="scroll"><div class="tiles">'+st.names.map((v,i)=>
    '<div class="tile pname"><div class="nmw"><input type="text" id="pn-'+i+'" data-name="'+i+'" maxlength="16" autocomplete="off" placeholder="Jugador '+(i+1)+'" value="'+esc(v)+'"></div>'+
    (st.names.length>2?'<button class="btn sm ink" data-act="delname" data-i="'+i+'" aria-label="Quitar jugador '+(i+1)+'">✕</button>':'')+'</div>').join('')+
    (st.names.length<10?'<button class="btn sm" data-act="addname">+ Añadir jugador</button>':'')+'</div>'+
    '</div>'+
  '<footer class="wave"><p class="why" id="why-names"'+(why?'':' hidden')+'>'+esc(why)+'</p><button class="btn ink sm" data-act="title">Volver</button><label class="sw"><input type="checkbox" id="order" data-order '+(st.order?'checked':'')+'> Turnos al azar</label><span class="sp"></span>'+
  '<button class="btn gold big" data-primary data-act="toassign" '+(okN?'':'disabled')+'>La mesa decide'+IC_NEXT+'</button></footer></div>';
}
function assignH(){
  const a=S.setup.assign;
  if(a.stage==='quiz') return quizH();
  if(a.stage==='reveal') return revealH();
  // stage 'pick': corregir a mano el personaje de un jugador (si ya lo tiene otro, se intercambian)
  const name=a.names[a.i];
  return '<div class="setup paper"><header><div><div class="eyebrow">Corrección manual</div><h2>¿Qué partido es lo contrario de '+esc(name)+'?</h2></div><p>Si ese partido ya lo encabeza otro jugador, os lo intercambiáis.</p></header>'+
  '<div class="scroll"><div class="picks">'+CH.map(c=>{ const j=a.chars.indexOf(c.id); const other=j>=0&&j!==a.i?a.names[j]:'';
    return '<button class="pick'+(a.chars[a.i]===c.id?' sel':'')+'" data-act="assignchar" data-c="'+c.id+'" style="--c:'+c.acc+'">'+head(c.id)+'<div><b>'+esc(c.name)+'</b><span>'+esc(c.role)+(other?' · ahora es de '+esc(other):'')+'</span></div></button>'; }).join('')+'</div></div>'+
  '<footer class="wave"><button class="btn ink sm" data-act="toreveal">Volver</button></footer></div>';
}
function quizH(){
  const a=S.setup.assign; const Qn=QUESTIONS[a.q]; const ans=a.ans[a.q];
  const missing=a.names.filter((_,p)=>ans[p]===undefined); const done=!missing.length;
  return '<div class="setup paper"><header><div><div class="eyebrow">Pregunta '+(a.q+1)+' de '+QUESTIONS.length+'</div><h2>'+esc(Qn.q)+'</h2></div><p>Responded entre todos por cada jugador. Con esto la app le pondrá al frente del partido que es justo lo contrario.</p></header>'+
  '<div class="scroll"><div class="qrows">'+a.names.map((n,p)=>'<div class="qrow"><b>'+esc(n)+'</b><div class="opts o'+Qn.opts.length+'">'+
    Qn.opts.map((o,k)=>'<button class="btn sm'+(ans[p]===k?' sel':'')+'" aria-pressed="'+(ans[p]===k)+'" data-act="qans" data-p="'+p+'" data-o="'+k+'">'+esc(o.l)+'</button>').join('')+'</div></div>').join('')+'</div></div>'+
  '<footer class="wave">'+(done?'':'<p class="why">Falta responder por '+esc(listaY(missing))+'</p>')+'<button class="btn ink sm" data-act="qback">Atrás</button><span class="sp"></span>'+
  '<button class="btn gold big" data-primary data-act="qnext" '+(done?'':'disabled')+'>'+(a.q<QUESTIONS.length-1?'Siguiente':'Ver resultado')+IC_NEXT+'</button></footer></div>';
}
function revealH(){
  const a=S.setup.assign;
  return '<div class="setup paper"><header><div><div class="eyebrow">La mesa ha hablado</div><h2>Vuestras candidaturas</h2></div><p>Cada partido es justo lo contrario de quien lo encabeza. Si alguno no os convence, cambiadlo.</p></header>'+
  '<div class="scroll"><div class="tiles rv">'+a.names.map((n,i)=>{ const c=byId[a.chars[i]];
    return '<div class="tile rv" style="--c:'+c.acc+'">'+careta(c.id)+'<div class="nmw"><div class="rl">'+esc(n)+' encabeza</div><div class="nm">'+esc(c.name)+'</div><div class="rl">'+esc(c.role)+'</div></div>'+
      '<button class="btn sm" data-act="rchange" data-i="'+i+'">Cambiar</button></div>'; }).join('')+'</div></div>'+
  '<footer class="wave"><button class="btn ink sm" data-act="qback">Atrás</button><span class="sp"></span>'+
  '<button class="btn gold big" data-primary data-act="start">¡A votar!'+IC_NEXT+'</button></footer></div>';
}
function hudH(){
  if(!CAM_SCENES[S.scene]||!cur()) return '';
  const p=cur(); const c=byId[p.char]; const sq=sqInfo(p.pos);
  // Barra del turno: quién juega, el efecto activo (solo como recordatorio: lo que se bebe se da por hecho),
  // «¡Fuera del papel!» y el paso siguiente. Nada de marcador ni menú durante la partida.
  const notes = S.notes.length ? '<div class="nts">'+S.notes.map(n=>'<span class="nt">'+esc(n.txt)+'</span>').join('')+'</div>' : '';
  const who = (b,s) => '<div class="who">'+head(p.char)+'<div class="pi"><b>'+b+'</b><span>'+s+'</span></div></div>';
  if(S.scene==='overview'){
    return '<div class="splash" style="--c:'+c.acc+'" data-k="'+S.turnKey+'">'+head(p.char)+'<div><small>Turno de</small><b class="scr" style="--sc:'+c.mid+';--so:.5">'+esc(p.name)+'</b><small>'+esc(c.name)+', '+esc(c.role.toLowerCase())+'</small></div></div>'+
     '<div class="bar wave">'+notes+'<div class="r1">'+who('Turno de '+esc(p.name),esc(c.name)+' · casilla '+p.pos)+
     '<div class="go"><button class="btn sm fraud" data-act="fraud">¡Fuera del papel!</button>'+
     '<button class="btn gold cta" data-primary data-act="tozoom">Siguiente'+IC_NEXT+'</button></div></div></div>';
  }
  if(S.scene==='zoom'){
    return '<div class="bar wave">'+notes+'<div class="r1">'+who(esc(p.name)+' · casilla '+p.pos,esc(sq.t))+
     '<div class="go"><button class="btn sm fraud" data-act="fraud">¡Fuera del papel!</button>'+
     '<button class="btn gold cta" data-primary data-act="roll">'+(p.pos===REF?(p.gov?'Ir al Referéndum final':'Formar gobierno')+IC_NEXT:'Tirar el dado'+IC_DIE)+'</button></div></div></div>';
  }
  return '<div class="bar wave">'+notes+'<div class="r1">'+who(esc(S.moveMsg),esc(c.name))+'</div></div>';
}
function dots(n,i){ let h='<div class="dots" aria-hidden="true">'; for(let k=0;k<n;k++) h+='<i class="'+(k===i?'on':'')+'"></i>'; return h+'</div>'; }
function layerH(){
  const sc=S.scene;
  if(sc==='intro'){
    const s=INTRO[S.slide]; const last=S.slide===INTRO.length-1;
    return '<div class="scene sc-intro" data-k="'+S.slide+'"><div class="meta"><span>Contexto histórico</span><span>Para leer en voz alta</span><span>'+(S.slide+1)+' / '+INTRO.length+'</span></div>'+
     '<div class="ibody"><div class="icol"><h1 class="k">'+esc(s.k)+'</h1><div class="tx">'+
     s.p.map(x=>'<p>'+x+'</p>').join('')+(s.chips?'<div class="chips3"><span>Extremadura</span><span>Valladolid</span><span class="so scr">Soria</span></div>':'')+(s.p2||[]).map(x=>'<p>'+x+'</p>').join('')+'</div>'+
     '<div class="snav">'+(S.slide>0?'<button class="btn ink sm" data-act="iprev">Atrás</button>':'')+'<button class="btn ink sm" data-act="iskip">Saltar</button>'+
     '<button class="btn gold big" data-primary data-act="inext">'+(last?(S.introReturn?'Volver a la partida':'Las candidaturas'):'Siguiente')+IC_NEXT+'</button></div></div>'+
     '<div class="pcol"><div class="pcard">'+poster(s.art[0],{lines:s.art[1],k:'i'+S.slide,boil:true,alt:'Ilustración: '+byId[s.art[0]].name+' dice '+s.art[1].join(' ')})+'</div></div></div></div>';
  }
  if(sc==='present'){
    const p=S.players[S.slide]; const c=byId[p.char]; const last=S.slide===S.players.length-1;
    return '<div class="scene sc-present" style="--c:'+c.acc+'" data-k="'+S.slide+'"><div class="pa"><div class="pcard">'+poster(p.char,{boil:true,y0:86})+'</div><span class="numb" aria-hidden="true">'+(S.slide+1)+'</span></div><div class="pb">'+
     '<div class="pbody"><div class="eyebrow">Candidatura '+(S.slide+1)+' de '+S.players.length+' · juega en el turno '+(S.slide+1)+'</div><h2 class="sq">'+esc(c.name)+'</h2><div class="role">'+esc(c.role)+'</div>'+
     '<div class="by">Cabeza de lista: <b>'+esc(p.name)+'</b></div><p class="ag">'+esc(c.ag.replace(/^Programa:\s*(.)/,(_,l)=>l.toUpperCase()))+'</p><p class="q">'+esc(c.quote)+'</p></div>'+
     '<div class="snav">'+(S.slide>0?'<button class="btn ink sm" data-act="pprev">Atrás</button>':'')+'<button class="btn ink sm" data-act="pskip">Saltar</button>'+
     '<button class="btn gold big" data-primary data-act="pnext">'+(last?'¡A votar!':'Siguiente')+IC_NEXT+'</button></div></div></div>';
  }
  if(sc==='dice'){
    const p=cur(); const d=S.dice; const c=byId[p.char]; const sd=hash('D'+p.char);
    const mot=(flip)=>'<svg class="mot" viewBox="0 0 60 80" aria-hidden="true" style="'+(flip?'transform:scaleX(-1)':'')+'"><path d="M50 12 C30 20 22 32 20 40"/><path d="M52 34 C40 38 34 44 32 52"/><path d="M48 58 C40 60 36 64 34 70"/></svg>';
    return '<div class="scene sc-dice'+(d.done?'':' rolling')+'"><svg class="blob" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><g filter="url(#sn-crayon)"><path d="'+scribble(200,150,186,128,sd,13)+'" fill="none" stroke="'+c.mid+'" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/></g></svg>'+
     '<div class="who">'+head(p.char)+'<span>'+esc(d.title)+'</span></div>'+
     '<div class="row '+(d.n===2?'two':'')+'">'+mot(1)+d.vals.map(v=>'<div class="die bigdie'+(d.done?' land':'')+'">'+pips(v)+'</div>').join('')+mot(0)+'</div>'+
     '<div class="res'+(d.done?' on scr':'')+'" aria-live="assertive">'+(d.done?esc(d.res):'&nbsp;')+'</div></div>';
  }
  if(sc==='card'){
    const sq=sqInfo(S.card.sq); const p=cur(); const v=S.card.view;
    const artChar=sq.k==='trap'&&sq.char?sq.char:p.char; const ac=byId[artChar];
    // El pie del dibujo nombra a quien encabeza el partido de la trampa (si juega), no a quien actúa.
    const head1=sq.k==='trap'&&sq.char?S.players.find(x=>x.char===sq.char):p;
    // Varios desenlaces pesan lo mismo (ninguno se pinta de color); una sola acción es el botón principal.
    const one=v.btns.length===1;
    return shell({acc:sq.acc,no:sq.n,kd:esc(v.kindLabel)+' · turno de '+esc(p.name),title:esc(sq.t),art:artChar,cap:(head1?esc(head1.name)+', cabeza de lista de ':'')+esc(ac.name),
      body:(v.banner?'<div class="banner'+(v.other?' other':'')+'">'+v.banner+'</div>':'')+(v.prueba?'<p><span class="hl">'+esc(v.prueba)+'</span></p>':'')+'<p>'+esc(v.text)+'</p>'+(v.shown?'<p><span class="hl">'+esc(v.small)+'</span></p>':''),
      acts:v.btns.map((b,i)=>'<button class="btn '+(one?'gold big':'out')+'"'+(i===0?' data-primary':'')+' data-act="btn" data-i="'+i+'">'+(one?esc(b.l):btnLabel(b.l))+'</button>').join('')});
  }
  if(sc==='result'){
    const r=S.result; const p=cur(); const c=byId[p.char]; const sq=r.sq?sqInfo(r.sq):null;
    return shell({cls:'is-result',acc:c.acc,no:r.sq||'!',kd:'Resultado · turno de '+esc(p.name),title:esc(sq?sq.t:'Resultado'),art:p.char,cap:esc(p.name),
      body:(r.dice?'<div class="drow">'+r.dice.map(dieSm).join('')+'</div>':'')+(r.pre?'<p>'+esc(r.pre)+'</p>':'')+'<div class="lines">'+r.lines.map(l=>'<div>'+esc(l)+'</div>').join('')+'</div>',
      acts:'<button class="btn gold big" data-primary data-act="after">Continuar'+IC_NEXT+'</button>'});
  }
  if(sc==='pick'){
    const b=S.flow.b; const self=b.who?pById(b.who.slice(2)):cur(); const opts=S.players.filter(p=>!(b.px&&p===self));
    return shell({acc:'#6E3A93',no:S.card?S.card.sq:'?',kd:'Elige jugador',title:esc(b.pickT||'¿Quién?'),
      raw:'<div class="picks">'+opts.map(p=>'<button class="pick" data-act="picked" data-id="'+p.id+'">'+head(p.char)+'<div><b>'+esc(p.name)+'</b><span>'+esc(byId[p.char].name)+'</span></div></button>').join('')+'</div>',
      acts:BACK});
  }
  if(sc==='count'){
    const c=S.flow.b.count; const ks=[]; for(let k=c.min;k<=c.max;k++) ks.push(k);
    return shell({acc:'#6E3A93',no:S.card.sq,kd:'A contar',title:esc(c.q),
      raw:'<div class="picks nums">'+ks.map(k=>'<button class="btn big" data-act="counted" data-k="'+k+'">'+k+(c.more&&k===c.max?' o más':'')+'</button>').join('')+'</div>',
      acts:BACK});
  }
  if(sc==='deal'){
    const f=S.flow, left=dealLeft(), ready=dealReady();
    return shell({acc:'#6E3A93',no:S.card.sq,kd:'A repartir'+(f.deal.min>1?' entre '+f.deal.min+' personas como mínimo':''),title:left?'Quedan '+left+' de '+plural(f.deal.n,'trago','tragos'):'Todo repartido',
      raw:'<div class="picks deal">'+S.players.map(p=>{ const v=f.got[p.id]||0; return '<div class="pick">'+head(p.char)+'<div class="gr"><b>'+esc(p.name)+'</b><span class="ctl">'+
        '<button class="btn" id="dm-'+p.id+'" data-act="deal" data-id="'+p.id+'" data-d="-1" aria-label="Quitar un trago a '+esc(p.name)+'">−</button><output'+(v?'':' class="z"')+'>'+v+'</output>'+
        '<button class="btn" id="dp-'+p.id+'" data-act="deal" data-id="'+p.id+'" data-d="1"'+(p===S.players[0]?' data-primary':'')+' aria-label="Dar un trago a '+esc(p.name)+'"'+(left?'':' disabled')+'>+</button></span></div></div>'; }).join('')+'</div>',
      why:ready?'':(left?'Quedan '+plural(left,'trago','tragos')+' por repartir':'Falta repartir a otra persona'),
      acts:BACK+'<button class="btn gold big" data-act="dealt"'+(ready?'':' disabled')+'>Repartidos</button>'});
  }
  return '';
}
/** «Se rio: bebe 5» → desenlace arriba y consecuencia debajo, en pequeño. */
/** Volver atrás: siempre botón transparente a la izquierda; la acción principal va a la derecha. */
const BACK='<button class="btn ink sm" data-act="pickback">Volver a la carta</button>';
function btnLabel(l){
  const k=l.indexOf(': '); if(k<0) return '<span>'+esc(l)+'</span>';
  const rest=l.slice(k+2); return '<span>'+esc(l.slice(0,k))+'</span><small>'+esc(rest.charAt(0).toUpperCase()+rest.slice(1))+'</small>';
}
function shell(o){
  // Todas las cartas comparten este molde: cabecera (número, tipo y título), cuerpo y fila de acciones.
  return '<div class="scene sc-card'+(o.cls?' '+o.cls:'')+'" style="--c:'+o.acc+'"><div class="hdr wb"><span class="no">'+o.no+'</span><div class="ht"><div class="eyebrow">'+o.kd+'</div><h2 class="sq">'+o.title+'</h2></div></div>'+
   (o.raw ? '<div class="main noart">'+o.raw+'</div>' :
   '<div class="main'+(o.art?'':' noart')+'">'+(o.art?'<div class="art">'+artL(o.art)+'<div class="cap">'+o.cap+'</div></div>':'')+'<div class="txt">'+o.body+'</div></div>')+
   '<div class="acts wave">'+(o.why?'<p class="why">'+esc(o.why)+'</p>':'')+o.acts+'</div></div>';
}
function modalH(){
  const m=S.modal; if(!m) return '';
  if(m.t==='fraud'){
    const sel=m.sel; const dis=sel?'':'disabled';
    return '<div class="ov"><div class="card" role="dialog" aria-label="Fuera del papel" style="--c:#EF4B45"><div class="hdr"><h2>¡Fuera del papel!</h2></div>'+
     '<div class="sheet"><p>Reírse vale. Hablar como tu Yo Real, defender lo contrario a tu personaje o abandonar un reto, no. ¿Quién se ha salido?</p></div>'+
     '<div class="picks">'+S.players.map(p=>'<button class="pick'+(sel===p.id?' sel':'')+'" aria-pressed="'+(sel===p.id)+'" data-act="fsel" data-id="'+p.id+'">'+head(p.char)+'<div><b>'+esc(p.name)+'</b><span>'+esc(byId[p.char].name)+'</span></div></button>').join('')+'</div>'+
     '<div class="acts wave">'+(sel?'':'<p class="why">Elige quién se ha salido</p>')+'<button class="btn ink sm" data-act="closem">Cancelar</button><button class="btn fraud" data-act="fpen" '+dis+'>Bebe un hidalgo</button></div></div></div>';
  }
  if(m.t==='info'){
    const sq=sqInfo(m.n); let body;
    const trapOf = sq.k==='trap'&&sq.char ? byId[sq.char].name : '';
    if(trapOf) body='<p>Si cae quien encabeza '+esc(trapOf)+', actúa y provoca el siguiente. Si cae otro, actúa la cabeza de lista de '+esc(trapOf)+' y provoca quien cayó.</p><p>'+esc(sq.x)+'</p>';
    else body='<p>'+esc(sq.x)+'</p>';
    // Misma cabecera que las cartas: número, tipo de casilla y título.
    return '<div class="ov"><div class="card" role="dialog" aria-label="Casilla '+sq.n+'" style="--c:'+sq.acc+'"><div class="hdr"><span class="no">'+sq.n+'</span><div class="ht"><div class="eyebrow">'+esc(trapOf?'Trampa de '+trapOf:KIND[sq.k]||'Casilla')+'</div><h2>'+esc(sq.t)+'</h2></div></div><div class="sheet">'+body+'</div><div class="acts wave"><button class="btn gold big" data-primary data-act="closem">Cerrar</button></div></div></div>';
  }
  if(m.t==='rules') return sheetH('Reglas',rulesH());
  return '';
}
function sheetH(title,body){
  return '<div class="ov"><div class="card" role="dialog" aria-label="'+title+'" style="--c:#6E3A93"><div class="hdr"><h2>'+title+'</h2></div><div class="sheet">'+body+'</div><div class="acts wave"><button class="btn gold" data-act="closem">Cerrar</button></div></div></div>';
}
function rulesH(){
  return '<h3>La regla de oro</h3><p>La mesa te pone al frente del partido que es justo lo contrario de ti y juegas toda la partida como su cabeza de lista. <span class="hl">Reírse está permitido. Salirse del papel, no.</span> (Salvo en las pocas trampas que dicen lo contrario.) Si alguien habla como su Yo Real, cualquiera pulsa «¡Fuera del papel!» y bebe un hidalgo.</p>'+
  '<h3>Es una Oca</h3><ul><li>Tiras, avanzas y haces lo que dice la casilla. La app mueve las fichas y apunta los tragos.</li>'+
  '<li><b>Letra pequeña:</b> algunas cartas esconden una condición. No la leáis hasta terminar el reto.</li>'+
  '<li><b>Efectos activos:</b> si una casilla dura varias rondas, sale abajo con un botón para cuando alguien falle. Solo hay uno a la vez.</li>'+
  '<li><b>Casillas doradas (Oca):</b> «de escaño a escaño y tiro porque me toca». Pero toda casilla que te lleva a otra exige una prueba rápida: si la mesa no te la da por buena, te quedas donde estás. En las que te mandan atrás, la prueba sirve para librarte.</li>'+
  '<li><b>Casillas de color (trampas):</b> llevan la careta de un partido. Actúa siempre quien cae, con el papel de ese partido. Quien lo encabeza hace de Provocador para sacarle del papel (si la trampa es tuya, provoca el siguiente). Si lo consigue, el Provocador avanza 1.</li>'+
  '<li><b>Casillas blancas (retos):</b> juega toda la mesa.</li>'+
  '<li><b>El final:</b> en la '+REF+' paras sí o sí y formas gobierno. En tu siguiente turno te juegas el Referéndum final: la mesa vota si tu campaña merece la independencia. Si dice que sí, ganas con honores. Si dice que no, has ganado las elecciones, pero debes una ronda de chupitos.</li></ul>'+
  '<h3>Mando y teclado</h3><p>El botón principal de cada paso ya viene seleccionado: pulsa OK en el mando o Intro en el teclado. Las flechas mueven la selección, Escape cierra ventanas y F pone pantalla completa.</p><h3>En el marcador</h3><p>Un hidalgo cuenta como 3 tragos y un vaso de penalti como 4. Bebed con cabeza y sin presión.</p>';
}
function winH(){
  const p=pById(S.over); const c=byId[p.char]; let conf='';
  const cols=['#EF4B45','#B98AD6','#D9A93E','#3E9B57','#161616'];
  for(let i=0;i<34;i++){ const k=i%4, col=cols[i%5];
    const shape = k===0 ? star(12,12,10,col,1.6) : k===1 ? '<path d="M2 15 Q7 2 12 12 T22 9" fill="none" stroke="'+col+'" stroke-width="3.5" stroke-linecap="round"/>' : k===2 ? '<path d="'+loopPath(12,12,7,7,i,1.1)+'" fill="none" stroke="'+col+'" stroke-width="3"/>' : '<path d="M5 6 L19 18 M18 5 L6 19" stroke="'+col+'" stroke-width="3.5" stroke-linecap="round"/>';
    conf+='<svg class="conf" viewBox="0 0 24 24" aria-hidden="true" style="left:'+((i*29)%100)+'%;animation-duration:'+(4+(i%6)*0.7).toFixed(1)+'s;animation-delay:-'+((i*0.53)%7).toFixed(2)+'s">'+shape+'</svg>'; }
  return '<div class="win" role="alertdialog" aria-label="Victoria de '+esc(p.name)+'">'+(RM?'':conf)+'<div class="in"><div class="eyebrow">Escrutinio al 100 % · República Soriana</div>'+(S.libre===false
  ? '<h1>Gana,<br><span>pero poco</span></h1><p>'+esc(p.name)+' y '+esc(c.name)+' ganan las elecciones, pero la mesa tumba la independencia. Valladolid brinda.</p><p>Esta noche debe <span class="hl">una ronda de chupitos</span> a toda la mesa.</p>'
  : '<h1>¡Soria<br><span>es suya!</span></h1><p>'+esc(p.name)+' y '+esc(c.name)+' toman el poder absoluto de Soria. Valladolid capitula.</p><p>Todos los demás: terminaos los vasos de penalti y <span class="hl">reverencia formal</span>.</p>')+
  (surveyDone()
    ? '<div class="row"><button class="btn gold big" data-primary data-act="rematch">Revancha'+IC_NEXT+'</button><button class="btn ink" data-act="title">Portada</button></div></div>'
    : '<div class="row"><button class="btn gold big" data-primary data-act="survey">¿Qué tal? Contádnoslo'+IC_NEXT+'</button><button class="btn" data-act="rematch">Revancha</button><button class="btn ink" data-act="title">Portada</button></div></div>')+
  '<div class="pw"><div class="pcard">'+poster(p.char,{boil:true,crown:true,lines:S.libre===false?['¡OTRA VEZ','SERÁ!']:['¡VIVA','SORIA LIBRE!'],k:S.libre===false?'winno':'win',alt:esc(c.name)+' coronado'})+'</div></div></div>';
}

/* ====================================================== render */
function render(){
  const root=APP; const fa=document.activeElement; const fid=fa&&ROOT.contains(fa)&&fa.id?fa.id:null;
  if(S.screen!=='game'){
    built=false; lastHud=lastLayer=lastTop=null; lastCam='';
    root.style.removeProperty('--bar');
    root.innerHTML=(S.screen==='gate'?gateH():S.screen==='title'?titleH():setupH())+(S.modal?'<div id="sn-top">'+modalH()+'</div>':'');
    afterRender(fid); return;
  }
  const cols=colsNow();
  if(!built||builtCols!==cols){
    root.innerHTML='<div id="sn-stage"><div id="sn-cam">'+boardH(cols)+'</div></div><div id="sn-hud"></div><div id="sn-layer"></div><div id="sn-top"></div>';
    built=true; builtCols=cols; lastHud=lastLayer=lastTop=null; lastCam='';
    setBar(); updateBoard(); camApply(false,true);
  }
  setBar(); updateBoard();
  const hh=hudH(); if(hh!==lastHud){ $('#sn-hud').innerHTML=hh; lastHud=hh; }
  fitBar();
  const lh=layerH(); if(lh!==lastLayer){ $('#sn-layer').innerHTML=lh; lastLayer=lh; }
  const th=modalH()+(S.over?winH():''); if(th!==lastTop){ $('#sn-top').innerHTML=th; lastTop=th; }
  camApply(true); afterRender(fid);
}

/* ====================================================== foco, mando de la tele y teclado */
let lastFocusKey='';
function activeScope(){
  if(S.over||S.modal) return $('#sn-top')||APP;
  if(S.screen==='game') return $('#sn-layer .scene')||$('#sn-hud');
  return APP;
}
function afterRender(fid){
  const key=[S.screen,S.scene,S.slide,S.modal&&S.modal.t,!!S.over,S.turnKey,S.dice&&S.dice.done,S.card&&S.card.sq,S.result&&S.result.lines.join()].join('|');
  if(key===lastFocusKey){ if(fid){ const el=document.getElementById(fid); if(el&&ROOT.contains(el)&&document.activeElement!==el){ try{ el.focus({preventScroll:true}); }catch(e){} } } return; }
  lastFocusKey=key;
  const sc=activeScope(); if(!sc) return;
  const el=sc.querySelector('[data-primary]:not([disabled])')||sc.querySelector('button:not([disabled])');
  if(el){ try{ el.focus({preventScroll:true}); }catch(e){ el.focus(); } }
}
ROOT.addEventListener('keydown',function(e){
  const ae=document.activeElement; const typing=ae&&ae.tagName==='INPUT'&&ae.type==='text';
  if(e.key==='Escape'&&S.modal){ S.modal=null; render(); e.preventDefault(); return; }
  if(typing) return;
  if(e.key==='f'||e.key==='F'){ goFullscreen(false); return; }
  const dirs={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}; const d=dirs[e.key]; if(!d) return;
  const sc=activeScope(); if(!sc) return;
  const items=Array.prototype.filter.call(sc.querySelectorAll('button:not([disabled]),input'),el=>el.offsetParent!==null&&!el.closest('.board'));
  if(!items.length) return; e.preventDefault();
  const cur0=items.indexOf(ae)>=0?ae:null;
  if(!cur0){ items[0].focus(); return; }
  const r0=cur0.getBoundingClientRect(), x0=r0.left+r0.width/2, y0=r0.top+r0.height/2; let best=null, bs=Infinity;
  items.forEach(el=>{ if(el===cur0) return; const r=el.getBoundingClientRect(); const dx=r.left+r.width/2-x0, dy=r.top+r.height/2-y0;
    const along=dx*d[0]+dy*d[1]; if(along<=4) return; const sc2=along+(Math.abs(dx*d[1])+Math.abs(dy*d[0]))*2.5; if(sc2<bs){ bs=sc2; best=el; } });
  if(best) best.focus();
});

/* ====================================================== acciones */
function startGame(){
  const a=S.setup.assign; if(!a) return;
  let list=a.names.map((name,i)=>({name:name,char:a.chars[i]}));
  if(list.length<2||list.some(x=>!x.char)) return;
  if(S.setup.order) list=shuffle(list);
  S.players=E.createPlayers(list);
  S.traps=E.assignTraps(list.map(x=>x.char),TRAP_POOL_SIZES);
  S.setup.assign=null;
  S.cur=0; S.notes=[]; S.log=[]; S.modal=null; S.over=null; S.lock=false; S.card=null; S.result=null;
  built=false; S.screen='game'; S.scene='intro'; S.slide=0; S.introReturn=false; S.turnKey++;
  S.startedAt=Date.now(); track('start',{players:list.length});
  save(); render();
}
/** Corrección manual: da el personaje al jugador a.i; si lo tenía otro, se intercambian. */
function assignChar(cid){
  const a=S.setup.assign; const j=a.chars.indexOf(cid);
  if(j>=0&&j!==a.i) a.chars[j]=a.chars[a.i];
  a.chars[a.i]=cid; a.stage='reveal'; render();
}
function rematch(){
  S.players.forEach(p=>{p.pos=1;p.gov=false;p.skip=0;p.tragos=0;p.fraudes=0;});
  if(S.setup.order) S.players=shuffle(S.players);
  S.traps=E.assignTraps(S.players.map(p=>p.char),TRAP_POOL_SIZES); built=false;
  S.cur=0; S.notes=[]; S.log=[]; S.modal=null; S.over=null; S.lock=false; S.card=null; S.result=null;
  S.screen='game'; S.scene='present'; S.slide=0; S.turnKey++;
  S.startedAt=Date.now(); track('start',{players:S.players.length,rematch:true});
  save(); render();
}
/** Encuesta del final (public/encuesta/): una vez por móvil. Al terminar vuelve aquí con ?revancha=1. */
const surveyDone = () => { try{ return !!localStorage.getItem('sn-encuesta'); }catch(e){ return false; } };
function savedForRematch(){ try{ const j=JSON.parse(localStorage.getItem(SAVE)||'null'); return j&&j.over&&j.players&&j.players.length>1 ? j : null; }catch(e){ return null; } }
/* ====================================================== beta privada: invitación y eventos de partida */
const ACCESS_KEY='sn-acceso';
const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
function accessCode(){ try{ return localStorage.getItem(ACCESS_KEY); }catch(e){ return null; } }
/** En local, ?dev=1 se salta la invitación (lo usa el arnés de pruebas). */
const hasAccess = () => !!accessCode() || (isLocal && new URLSearchParams(location.search).has('dev'));
/** Evento para medir la beta, ligado al código de la mesa. Nunca envía nombres de jugadores. */
function track(t,data){
  if(isLocal && new URLSearchParams(location.search).has('dev')) return;
  try{ fetch('/api/event',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({t:t,code:accessCode(),data:data}),keepalive:true}).catch(()=>{}); }catch(e){}
}
function gateH(){
  const g=S.gate;
  return '<div class="setup paper gate"><header><div><div class="eyebrow">Beta privada · '+SITE.plazasBeta+' plazas</div><h2>¿Tienes invitación?</h2></div>'+
  '<p>Soria Nación está en pruebas. Si te han invitado, escribe tu código. Si no, pídela en la web: te la mandamos por correo.</p></header>'+
  '<div class="scroll"><form class="gform" data-gate>'+
    '<label class="glbl" for="gcode">Código de invitación</label>'+
    '<input type="text" id="gcode" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" placeholder="SORIA-XXXXXXXX" value="'+esc(g.code)+'">'+
    '<label class="sw"><input type="checkbox" id="gadult" '+(g.adult?'checked':'')+'> Tengo 18 años o más</label>'+
    (g.err?'<p class="warn" role="alert">'+esc(g.err)+'</p>':'')+
    '<button class="btn gold big" data-primary type="submit" '+(g.busy?'disabled':'')+'>'+(g.busy?'Comprobando…':'Entrar'+IC_NEXT)+'</button>'+
  '</form><p class="gnote"><a href="/#invitacion">¿No tienes invitación? Pídela aquí</a> · <a href="'+esc(SITE.tiktokUrl)+'" target="_blank" rel="noopener">TikTok '+esc(SITE.tiktok)+'</a></p></div></div>';
}
async function submitGate(){
  const g=S.gate; const code=(document.getElementById('gcode')||{}).value||g.code; g.code=code.trim().toUpperCase();
  g.adult=!!(document.getElementById('gadult')||{}).checked;
  if(!g.adult){ g.err='Para jugar tienes que confirmar que tienes 18 años o más.'; render(); return; }
  if(!g.code){ g.err='Escribe tu código de invitación.'; render(); return; }
  g.busy=true; g.err=''; render();
  try{
    const r=await fetch('/api/invite',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:g.code})});
    const j=await r.json().catch(()=>({}));
    if(r.ok&&j.ok){ try{ localStorage.setItem(ACCESS_KEY,j.code); }catch(e){} history.replaceState(null,'',location.pathname); S.screen='title'; load(); render(); return; }
    g.err=j.error||'No hemos podido comprobar el código.';
  }catch(e){ g.err='Sin conexión. Inténtalo de nuevo cuando tengas cobertura.'; }
  g.busy=false; render();
}
function goFullscreen(quiet){
  try{
    const d=ROOT;
    if(document.fullscreenElement){ if(!quiet) document.exitFullscreen(); return; }
    const pr=(d.requestFullscreen||d.webkitRequestFullscreen).call(d);
    if(pr&&pr.catch) pr.catch(()=>{ if(!quiet) toast('Este navegador no deja poner pantalla completa aquí'); });
  }catch(err){ if(!quiet) toast('Este navegador no deja poner pantalla completa aquí'); }
}
APP.addEventListener('click',function(e){
  const t=e.target.closest('[data-act]'); if(!t) return; const a=t.dataset.act; const m=S.modal;
  switch(a){
    case 'setup': S.screen='setup'; render(); break;
    case 'title': S.screen='title'; S.over=null; S.modal=null; load(); render(); break;
    case 'addname': if(S.setup.names.length<10){ S.setup.names.push(''); render(); const el=document.getElementById('pn-'+(S.setup.names.length-1)); if(el) el.focus(); } break;
    case 'delname': S.setup.names.splice(+t.dataset.i,1); render(); break;
    case 'toassign': { const names=validNames(); if(names.length>=2){ S.setup.assign={names:names,stage:'quiz',q:0,ans:QUESTIONS.map(()=>({})),chars:[],i:0}; render(); } break; }
    case 'start': goFullscreen(true); startGame(); break;
    case 'qans': { const a=S.setup.assign; a.ans[a.q][+t.dataset.p]=+t.dataset.o; render(); break; }
    case 'qnext': { const a=S.setup.assign;
      if(a.q<QUESTIONS.length-1){ a.q++; }
      else { const profiles=a.names.map((_,p)=>E.profileFromAnswers(QUESTIONS,QUESTIONS.map((_,qi)=>a.ans[qi][p]))); a.chars=E.assignOpposites(profiles,PROFILES); a.stage='reveal'; }
      render(); break; }
    case 'qback': { const a=S.setup.assign; if(a.stage==='reveal'){ a.stage='quiz'; } else if(a.q>0){ a.q--; } else { S.setup.assign=null; } render(); break; }
    case 'rchange': { const a=S.setup.assign; a.i=+t.dataset.i; a.stage='pick'; render(); break; }
    case 'toreveal': S.setup.assign.stage='reveal'; render(); break;
    case 'assignchar': assignChar(t.dataset.c); break;
    case 'resume': { const j=load(); if(j){ S.players=j.players; S.cur=j.cur; S.notes=j.notes||[]; S.traps=j.traps||{}; S.log=j.log||[]; S.startedAt=j.startedAt; S.modal=null; S.over=null; S.lock=false; built=false; S.screen='game'; S.scene='overview'; S.turnKey++; goFullscreen(true); render(); } break; }
    case 'rules': S.modal={t:'rules'}; render(); break;
    case 'inext': if(S.slide<INTRO.length-1){ S.slide++; } else if(S.introReturn){ S.introReturn=false; S.scene='overview'; S.turnKey++; } else { S.scene='present'; S.slide=0; } render(); break;
    case 'iprev': S.slide=Math.max(0,S.slide-1); render(); break;
    case 'iskip': if(S.introReturn){ S.introReturn=false; S.scene='overview'; S.turnKey++; } else { S.scene='present'; S.slide=0; } render(); break;
    case 'pnext': if(S.slide<S.players.length-1){ S.slide++; } else { S.scene='overview'; S.turnKey++; } render(); break;
    case 'pprev': S.slide=Math.max(0,S.slide-1); render(); break;
    case 'pskip': S.scene='overview'; S.turnKey++; render(); break;
    case 'tozoom': if(!S.lock){ S.scene='zoom'; render(); } break;
    case 'roll': rollTurn(); break;
    case 'cell': if(!S.lock&&(S.scene==='overview'||S.scene==='zoom')&&!S.modal){ S.modal={t:'info',n:+t.dataset.n}; render(); } break;
    case 'btn': pressBtn(+t.dataset.i); break;
    case 'after': if(!S.lock) afterResult(); break;
    case 'picked': flowPick(pById(t.dataset.id)); break;
    case 'counted': flowCount(+t.dataset.k); break;
    case 'deal': dealAdd(t.dataset.id,+t.dataset.d); break;
    case 'dealt': dealDone(); break;
    case 'pickback': S.scene='card'; render(); break;
    case 'fraud': S.modal={t:'fraud',sel:null}; render(); break;
    case 'fsel': m.sel=t.dataset.id; render(); break;
    case 'fpen': if(m&&m.sel) applyFraud(m.sel); break;
    case 'closem': S.modal=null; render(); break;
    case 'rematch': rematch(); break;
    case 'survey': location.href='/encuesta/'+(isLocal&&new URLSearchParams(location.search).has('dev')?'?dev=1':''); break;
    case 'fs': goFullscreen(false); break;
  }
});
APP.addEventListener('input',function(e){
  const t=e.target; if(t.dataset.name===undefined) return;
  S.setup.names[+t.dataset.name]=t.value;
  // Actualiza solo el botón de seguir para no perder el foco del input.
  const why=namesWhy();
  const b=ROOT.querySelector('[data-act="toassign"]'); if(b) b.disabled=!!why;
  const w=document.getElementById('why-names'); if(w){ w.textContent=why; w.hidden=!why; }
});
APP.addEventListener('change',function(e){
  const t=e.target;
  if(t.dataset.order!==undefined){ S.setup.order=t.checked; }
});
let rz=null, lastSize='';
function onResize(){
  const key=ROOT.clientWidth+'x'+ROOT.clientHeight; if(key===lastSize) return; lastSize=key;
  clearTimeout(rz); rz=setTimeout(function(){
    measure();
    if(S.screen==='game'){
      if(colsNow()!==builtCols){ built=false; render(); }
      else { setBar(); lastCam=''; camApply(false,true); render(); }
    }
    else if(S.screen==='title') render();
  },120);
}
window.addEventListener('resize',onResize);
try{ if(window.ResizeObserver) new ResizeObserver(onResize).observe(ROOT); }catch(e){}
try{ if(navigator.wakeLock&&navigator.wakeLock.request){ navigator.wakeLock.request('screen').catch(()=>{}); } }catch(e){}
APP.addEventListener('submit',function(e){ if(e.target.dataset.gate!==undefined){ e.preventDefault(); submitGate(); } });
load();
if(!hasAccess()){ S.screen='gate'; S.gate={code:(new URLSearchParams(location.search).get('code')||'').toUpperCase(),adult:false,err:'',busy:false}; }
const back = S.screen!=='gate' && new URLSearchParams(location.search).has('revancha') && savedForRematch();
if(back){ history.replaceState(null,'',location.pathname+(isLocal&&new URLSearchParams(location.search).has('dev')?'?dev=1':'')); S.players=back.players; rematch(); }
else render();
