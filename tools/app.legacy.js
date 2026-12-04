{
'use strict';
/* ═════════════════════ Sandbox-sicher ═════════════════════
   Läuft auch eingebettet (Teams-Tab, Hermes-Vorschau, iframe sandbox="allow-scripts"):
   - Speicher ist OPTIONAL: nur nach Zustimmung in den Einstellungen, sonst nur im Arbeitsspeicher
   - kein Download/Datei-Upload: Fortschritt-Code zum Kopieren/Einfügen
   - Navigation funktioniert auch ohne URL-Hash, Schriften laden nicht-blockierend
   - Drucken/Kopieren mit sichtbarem Ersatzweg, falls blockiert */
const FONTS='https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&family=STIX+Two+Text:ital,wght@1,500&display=swap';
try{const l=document.createElement('link');l.rel='stylesheet';l.href=FONTS;document.head.append(l)}catch(e){}
const LS=(()=>{try{const s=window.localStorage,k='__fakt_test';s.setItem(k,'1');s.removeItem(k);return s}catch(e){return null}})();
/* ═════════════════════ Grundlagen ═════════════════════ */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const N=5;
const COL={g:'var(--green)',l:'var(--lila)',p:'var(--pink)',o:'var(--orange)'};
const T=s=>String(s).replace(/([a-z])/g,'<i class="v">$1</i>');
const M=s=>`<span class="m">${T(s)}</span>`;
const SV=s=>String(s).replace(/([a-z])/g,'<tspan class="vi">$1</tspan>');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const tipA=h=>`data-tip="${esc(h)}"`;
let R=Math.random;
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rnd=(a,b)=>a+Math.floor(R()*(b-a+1));
const pick=a=>a[Math.floor(R()*a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pr=(lo,hi)=>{const a=rnd(lo,hi);let b=rnd(lo,hi);while(b===a)b=rnd(lo,hi);return a<b?[a,b]:[b,a]};
const num=s=>{s=String(s).trim();return /^\d+$/.test(s)?+s:null};
const snum=s=>{s=String(s).replace(/\s+/g,'').replace(/[−–—]/g,'-');return /^[+-]?\d+$/.test(s)?+s:null};
const MI='−';
const Nn=n=>n<0?`(${MI}${-n})`:String(n);
const sg=n=>n<0?` ${MI} ${-n}`:` + ${n}`;
const lin=(v,b)=>b===0?'':(b<0?` ${MI} `:' + ')+(Math.abs(b)===1?'':Math.abs(b))+v;
const tri=(v,b,c)=>`${v}²${lin(v,b)}${c===0?'':sg(c)}`;
const bin=(v,p)=>`(${v}${sg(p)})`;
const prod=(v,p,q)=>p===q?`${bin(v,p)}²`:`${bin(v,p)}${bin(v,q)}`;
const pairsOf=c=>{const o=[];for(let a=1;a*a<=c;a++)if(c%a===0)o.push([a,c/a]);return o};
const VARS=['a','b','y','m','n'];
const DAY=864e5;
const fmtDur=ms=>{const s=Math.max(0,Math.round(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const fmtPct=x=>x==null?'—':new Intl.NumberFormat('de-CH',{style:'percent',maximumFractionDigits:0}).format(x);
const fmtNum=n=>new Intl.NumberFormat('de-CH').format(n);
const fDate=new Intl.DateTimeFormat('de-CH',{weekday:'short',day:'numeric',month:'numeric'});
const fWd=new Intl.DateTimeFormat('de-CH',{weekday:'short'});
const fTime=new Intl.DateTimeFormat('de-CH',{hour:'2-digit',minute:'2-digit'});
const fRel=new Intl.RelativeTimeFormat('de-CH',{numeric:'auto'});
const relT=t2=>{const d=t2-Date.now();if(d<=0)return 'jetzt';const h=d/36e5;return h<1?fRel.format(Math.max(1,Math.round(d/6e4)),'minute'):h<24?fRel.format(Math.round(h),'hour'):fRel.format(Math.round(h/24),'day')};
const dayKey=t=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const isMac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);

/* Icons: eine Strichstärke, ein Raster (24 px) */
const ICON={
home:'<rect x="3" y="3" width="7.5" height="9" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="5" rx="1.6"/><rect x="13.5" y="11" width="7.5" height="10" rx="1.6"/><rect x="3" y="15" width="7.5" height="6" rx="1.6"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
sheet:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
book:'<path d="M4 19.5V5a2 2 0 0 1 2-2h13v14H6a2 2 0 0 0-2 2.5zM6 21h13v-4"/><path d="M8 7h7"/>',
sliders:'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
flame:'<path d="M12 3c.8 2.6 4.5 4.8 4.5 9.2A4.5 4.5 0 0 1 7.5 12c0-1.6.7-2.9 1.8-3.8.2 1.6 1 2.6 2 2.8-.5-2.8-.2-5.6.7-8z"/>',
check:'<path d="m5 12.5 4.5 4.5L19 7"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
repeat:'<path d="M17 2.5 20 5.5l-3 3"/><path d="M4 11.5v-1a5 5 0 0 1 5-5h11M7 21.5l-3-3 3-3"/><path d="M20 12.5v1a5 5 0 0 1-5 5H4"/>',
printer:'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
dice:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" stroke="none"/>',
copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>',
monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
mix:'<path d="M3 7h3.5c2 0 3 1 4.5 3.5S14 17 16.5 17H21M3 17h3.5c1.3 0 2.2-.5 3-1.4M14 8.4c.8-.9 1.7-1.4 2.5-1.4H21"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/>',
download:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
upload:'<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
play:'<path d="M7 4.5v15l12.5-7.5z"/>',
spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 12h18M12 3v18"/>',
calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 16h0"/>',
keyboard:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h1M10 10h1M14 10h1M18 10h0M7 14h10"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',
alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.5"/>',
up:'<path d="M6 15l6-6 6 6"/>',down:'<path d="M6 9l6 6 6-6"/>',
};
const ic=(n,cls='')=>`<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const CK='<svg class="ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="stimmt"><path d="m5 12.5 4.5 4.5L19 7"/></svg>';
const tri3=(d)=>`<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${d>0?'M6 2l4.5 7h-9z':'M6 10 1.5 3h9z'}" fill="currentColor"/></svg>`;

/* ═════════════════════ Fehlerarten ═════════════════════ */
let EC=null;const E=c=>{EC=c};
const ERR={
 direkt:{l:'Zahlen abgeschrieben',lv:2,tip:'Die Zahlen aus dem Term wurden direkt in die Klammern geschrieben.'},
 summe:{l:'Summe passt nicht',lv:1,tip:'Das Produkt stimmte, aber die Summe nicht: falsche Zerlegung gewählt.'},
 produkt:{l:'Produkt passt nicht',lv:2,tip:'Die Summe stimmte, aber das Produkt nicht.'},
 beide:{l:'Beides falsch',lv:2,tip:'Weder Produkt noch Summe stimmten.'},
 plus:{l:'Plus statt Mal',lv:4,tip:'Zwischen den Klammern stand + statt ·. Faktorisieren heisst: ein Produkt schreiben.'},
 quadrat:{l:'Quadrat verkannt',lv:3,tip:'Ein Quadrat wurde nicht erkannt oder falsch aufgelöst.'},
 zerlegung:{l:'Zerlegung falsch',lv:1,tip:'Zwei Faktoren ergaben mal gerechnet nicht die Zahl.'},
 unvollst:{l:'Zerlegungen fehlen',lv:1,tip:'Nicht alle Zerlegungen gefunden. Systematisch bei 1 beginnen.'},
 detektiv:{l:'Fehler übersehen',lv:4,tip:'Eine falsche (oder richtige) Faktorisierung wurde falsch beurteilt.'},
 luecke:{l:'Lücke falsch',lv:6,tip:'Bei Lückentermen Summe und Produkt verwechselt.'},
 ausm:{l:'Ausmultiplizieren',lv:0,tip:'Beim Ausmultiplizieren stimmte die mittlere oder letzte Zahl nicht.'},
 sonst:{l:'Anderes',lv:5,tip:'Sonstige Fehler.'}
};

/* ═════════════════════ Rechteck ═════════════════════ */
function rect(v,w,h,o={}){
  const U=s=>s==='?'||s==null?3:Math.max(s,1.4),VW=440,VH=330,ml=46,mb=40,mt=8,mr=8;
  const TW=7+U(w),TH=7+U(h),u=Math.min((VW-ml-mr)/TW,(VH-mt-mb)/TH);
  const ox=ml+(VW-ml-mr-TW*u)/2,oy=mt+(VH-mt-mb-TH*u)/2,base=oy+TH*u,X=7*u,Y=7*u,W=U(w)*u,H=U(h)*u;
  const C=[{k:'p',x:ox,y:oy,w:X,h:H},{k:'o',x:ox+X,y:oy,w:W,h:H},{k:'g',x:ox,y:oy+H,w:X,h:Y},{k:'l',x:ox+X,y:oy+H,w:W,h:Y}];
  const lab=o.lab||{};
  const r2=n=>Math.round(n*100)/100,tx=(x,y)=>`style="transform:translate(${r2(x)}px,${r2(y)}px)"`;
  let s=`<svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${esc(o.aria||'Rechteck aus vier Teilflächen')}">`;
  C.forEach(c=>{s+=`<rect x="${r2(c.x)}" y="${r2(c.y)}" width="${r2(c.w)}" height="${r2(c.h)}" style="x:${r2(c.x)}px;y:${r2(c.y)}px;width:${r2(c.w)}px;height:${r2(c.h)}px" fill="${COL[c.k]}" stroke="#13233a" stroke-width="1.5"/>`});
  C.forEach(c=>{const L=lab[c.k]??'',fs=L===''?12:Math.max(12,Math.min(24,c.w/(String(L).length*.62+.6),c.h/1.9));s+=`<text class="al" ${tx(c.x+c.w/2,c.y+c.h/2)} font-size="${r2(fs)}">${SV(L)}</text>`});
  s+=`<text class="sl" font-size="19" ${tx(ox+X/2,base+22)}>${SV(v)}</text><text class="sl" font-size="19" ${tx(ox+X+W/2,base+22)}>${w??'?'}</text>`;
  s+=`<text class="sl" font-size="19" ${tx(ox-20,oy+H+Y/2)}>${SV(v)}</text><text class="sl" font-size="19" ${tx(ox-20,oy+H/2)}>${h??'?'}</text>`;
  return s+'</svg>';
}
/* Rechteck an Ort und Stelle umbauen, damit es weich mitwächst */
function paint(el,html){
  const old=el.querySelector('svg'),t=document.createElement('div');t.innerHTML=html;const nw=t.firstElementChild;
  if(!old||old.children.length!==nw.children.length){el.innerHTML=html;return}
  [...nw.children].forEach((n,i)=>{const o=old.children[i];for(const a of n.attributes)o.setAttribute(a.name,a.value);if(n.tagName==='text'&&o.innerHTML!==n.innerHTML)o.innerHTML=n.innerHTML});
  old.setAttribute('aria-label',nw.getAttribute('aria-label'));
}
const fullLab=(v,p,q)=>({g:v+'²',p:q+v,l:p+v,o:String(p*q)});

/* ═════════════════════ Prüfen ═════════════════════ */
function judge(p,q,b,c){
  const P=p*q,S2=p+q;
  if(P===c&&S2===b)return{ok:true};
  if((p===b&&q===c)||(p===c&&q===b)){E('direkt');return{msg:`Du hast die Zahlen ${Nn(b)} und ${Nn(c)} aus dem Term direkt in die Klammern geschrieben. Gesucht sind zwei <b>neue</b> Zahlen: mal gerechnet ${Nn(c)}, plus gerechnet ${Nn(b)}.`}}
  if(P===c){E('summe');return{msg:`Das Produkt stimmt: ${Nn(p)} · ${Nn(q)} = ${Nn(c)}. Aber ${Nn(p)} + ${Nn(q)} = ${Nn(S2)}, gesucht ist ${Nn(b)}. Probiere eine andere Zerlegung von ${Nn(c)}.`}}
  if(S2===b){E('produkt');return{msg:`Die Summe stimmt: ${Nn(p)} + ${Nn(q)} = ${Nn(b)}. Aber ${Nn(p)} · ${Nn(q)} = ${Nn(P)}, gesucht ist ${Nn(c)}.`}}
  E('beide');return{msg:`${Nn(p)} · ${Nn(q)} = ${Nn(P)} und ${Nn(p)} + ${Nn(q)} = ${Nn(S2)}. Gesucht ist: mal ${Nn(c)}, plus ${Nn(b)}. Tipp: Zerlege ${Nn(c)} der Reihe nach.`};
}
function parseProd(str,v){
  let s=str.toLowerCase().replace(/\s+/g,'').replace(/[·*×⋅]/g,'').replace(/[−–—]/g,'-').replace(/\^2/g,'²');
  if(!s)return{empty:1};
  const bi=x=>{let m=x.match(/^([a-z])([+-])(\d+)$/);if(m)return{L:m[1],n:(m[2]==='-'?-1:1)*+m[3]};m=x.match(/^([+-]?)(\d+)\+([a-z])$/);if(m)return{L:m[3],n:(m[1]==='-'?-1:1)*+m[2]};return null};
  let m;
  if(m=s.match(/^\(([^()]+)\)\(([^()]+)\)$/)){const A=bi(m[1]),B=bi(m[2]);if(!A||!B)return{bad:1};if(A.L!==v||B.L!==v)return{badVar:A.L!==v?A.L:B.L};return{p:A.n,q:B.n,twice:A.n===B.n}}
  if(m=s.match(/^\(([^()]+)\)²$/)){const A=bi(m[1]);if(!A)return{bad:1};if(A.L!==v)return{badVar:A.L};return{p:A.n,q:A.n}}
  if(m=s.match(/^\(([^()]+)\)\+\(([^()]+)\)$/)){const A=bi(m[1]),B=bi(m[2]);if(A&&B)return{plus:1,p:A.n,q:B.n};return{bad:1}}
  if(!s.includes('('))return{sum:1};
  return{bad:1};
}
const probeTxt=(v,p,q)=>`${M(prod(v,p,q))} = ${M(`${v}²${lin(v,q)}${lin(v,p)}${sg(p*q)}`)} = ${M(tri(v,p+q,p*q))}`;
function checkProd(str,t){
  const{v,b,c}=t,r=parseProd(str,v);
  if(r.empty)return{soft:1,msg:'Schreibe zuerst ein Produkt hin.'};
  if(r.badVar)return{soft:1,msg:`In dieser Aufgabe heisst die Variable ${T(v)}, nicht ${T(r.badVar)}.`};
  if(r.sum)return{soft:1,msg:`Das ist eine Summe. Gesucht ist ein <b>Produkt</b> aus zwei Klammern, z.&nbsp;B. ${M(`(${v} + 3)(${v} + 4)`)}.`};
  if(r.bad)return{soft:1,msg:`Das kann ich nicht lesen. Schreibe so: ${M(`(${v} + 3)(${v} + 4)`)}. Für ein Quadrat geht auch ${M(`(${v} + 5)²`)} oder (${T(v)} + 5)^2.`};
  if(r.plus){E('plus');return{msg:`Zwischen den Klammern steht ein Plus. Faktorisieren heisst aber: ein <b>Produkt</b> schreiben. Die Klammern werden <b>multipliziert</b>.`}}
  const J=judge(r.p,r.q,b,c);if(!J.ok)return{msg:J.msg};
  let m=`<p><span class="ok">Richtig!</span> ${M(tri(v,b,c))} = ${M(prod(v,r.p,r.q))}</p><p>Probe: ${probeTxt(v,r.p,r.q)} <span class="ok">${CK}</span></p>`;
  if(r.twice)m+=`<p class="note">Kürzer geschrieben: ${M(prod(v,r.p,r.p))}. Das Rechteck ist ein Quadrat.</p>`;
  return{ok:1,msg:m};
}

/* ═════════════════════ Merkkästen ═════════════════════ */
const head='<div class="mtitle"><h2>Merkkasten</h2><span>aus deinem Hefteintrag</span></div>';
const MK={
merksatz:`<div class="merk"><p style="margin:0"><b>Faktorisieren</b> heisst: Ich schreibe eine Summe als <b>Produkt</b>. Es ist der Rückweg des Ausmultiplizierens.</p><div class="flow"><span class="m">${T('(x + 3)(x + 4)')}</span><span class="ar">Ausmultiplizieren →<br>← Faktorisieren</span><span class="m">${T('x² + 7x + 12')}</span></div></div>`,
bild:`<h3>Das Bild dazu</h3><p>Die Summe beschreibt vier Teilflächen. Gesucht sind die Seiten des ganzen Rechtecks.</p><div class="pic" style="max-width:240px">${rect('x',3,4,{lab:fullLab('x',3,4),aria:'Rechteck x plus 3 mal x plus 4'})}</div><div class="ex">${M('12 = 3 · 4')} &nbsp; ${M('3x + 4x = 7x')}<br>⇒ ${M('x² + 7x + 12 = (x + 3)(x + 4)')}</div>`,
trick:`<div class="merk"><p style="margin:0"><b>Produkt-Summen-Trick:</b> Suche <b>zwei Zahlen</b>:<br><b>mal</b> gerechnet ergeben sie die <b>letzte Zahl</b>,<br><b>plus</b> gerechnet ergeben sie die <b>mittlere Zahl</b>.</p></div>`,
tabelle:`<p class="m">${T('x² + ')}<b>7</b>${T('x + ')}<b>12</b></p><table aria-label="Zerlegungen von 12"><tr><th>mal = 12</th><th>plus</th></tr><tr><td>1 · 12</td><td>13</td></tr><tr><td>2 · 6</td><td>8</td></tr><tr class="hit"><td>3 · 4</td><td>7 <span class="ok">${CK}</span></td></tr></table><p class="m">= ${T('(x + 3)(x + 4)')}</p>`,
system:`<h3>Systematisch suchen</h3><p>Ich zerlege die letzte Zahl der Reihe nach: Ich beginne mit 1 · … und gehe aufwärts. Wenn sich die beiden Faktoren treffen, habe ich alle Möglichkeiten.</p>`,
teiler:`<h3>Einmaleins und Teiler sicher kennen</h3><p>Grössere Zahlen findest du schneller mit den Teilbarkeitsregeln: 44 ist gerade, also ${M('2 · 22')}, dann ${M('4 · 11')}.</p>`,
quadrat:`<h3>Quadrat erkennen</h3><p>Ist die letzte Zahl eine <b>Quadratzahl</b> und die mittlere Zahl <b>doppelt so gross</b> wie ihre Wurzel, dann ist das Rechteck ein Quadrat:</p><div class="ex">${M('x² + 12x + 36')}<br>${M('36 = 6 · 6')} &nbsp; ${M('6 + 6 = 12')}<br>= ${M('(x + 6)(x + 6) = (x + 6)²')}</div>`,
vorgehen:`<h3>So gehe ich vor</h3><div class="steps"><span class="nm">1</span><div><b>Klammern hinschreiben</b><br>${M('(x + …)(x + …)')}</div><span class="nm">2</span><div><b>Systematisch suchen</b><br>Die letzte Zahl der Reihe nach zerlegen.</div><span class="nm">3</span><div><b>Einsetzen</b><br>Die zwei passenden Zahlen in die Klammern setzen.</div><span class="nm">4</span><div><b>Probe: ausmultiplizieren</b></div></div>`,
probe:`<h3>Probe: ausmultiplizieren</h3><div class="ex">${M('(x + 3)(x + 4)')}<br>= ${M('x² + 4x + 3x + 12')}<br>= ${M('x² + 7x + 12')} <span class="ok">${CK}</span></div><p>Kommt bei der Probe wieder der Term heraus, stimmt die Faktorisierung.</p>`,
variable:`<h3>Jede Variable geht</h3><p>${M('a² + 10a + 24 = (a + 4)(a + 6)')}</p><h3>Die Reihenfolge ist egal</h3><p>${M('(x + 3)(x + 4) = (x + 4)(x + 3)')}</p>`,
minus:`<h3>Ausblick: mit Minus</h3><p>Der Trick funktioniert auch mit negativen Zahlen. Achte auf die Vorzeichen:</p><div class="ex">${M('x² − 7x + 12 = (x − 3)(x − 4)')}<br>${M('(−3) · (−4) = 12')} &nbsp; ${M('(−3) + (−4) = −7')}</div>`
};

/* ═════════════════════ Stufen ═════════════════════ */
const NAMES=['Mia','Luca','Elif','Noah','Sara','Jonas','Lea','Arian'];
let S=null; /* aktuelle Aufgabe */
const LV=[
{ name:'Das Bild',title:'Rechteck rückwärts',
  help:head+MK.merksatz+MK.bild,
  gen(i){const[p,q]=i<2?pr(1,5):i<4?pr(2,8):pr(3,9);return{v:i<3?'x':pick(VARS),p,q,b:p+q,c:p*q,given:i<2}},
  view(t){const v=t.v;return `<p class="q">Die Fläche ist ${M('A = '+tri(v,t.b,t.c))}. Wie lang sind die Seiten des Rechtecks?</p>${t.given?`<p class="note">Die Breite ist schon gegeben. Finde die Höhe.</p>`:''}<div class="l2c"><div class="pic" id="pic1"></div><div><div class="ans"><label for="w1">Breite: ${T(v)} +</label><input id="w1" class="short" inputmode="numeric" autocomplete="off"${t.given?` value="${t.p}" readonly`:''}></div><div class="ans"><label for="h1">Höhe: ${T(v)} +</label><input id="h1" class="short" inputmode="numeric" autocomplete="off"></div><div class="live" id="live1" aria-live="polite"></div></div></div>`},
  bind(t){const f=()=>this.upd(t);$('#w1').oninput=f;$('#h1').oninput=f;f()},
  upd(t){
    const v=t.v,w=num($('#w1').value),h=num($('#h1').value);
    paint($('#pic1'),rect(v,w,h,{aria:`Rechteck: Breite ${v} + ${w??'?'}, Höhe ${v} + ${h??'?'}`,lab:{g:v+'²',p:h!=null?h+v:'?',l:w!=null?w+v:'?',o:w!=null&&h!=null?String(w*h):'?'}}));
    if(w==null||h==null){$('#live1').innerHTML=`Streifen zusammen: soll ${M(t.b+v)}<br>Kleines Rechteck: soll ${t.c}`;return}
    const Sm=w+h,P=w*h;
    $('#live1').innerHTML=`Streifen: ${M(`${w}${v} + ${h}${v} = ${Sm}${v}`)} ${Sm===t.b?`<span class="y">${CK}</span>`:`<span class="n">soll ${T(t.b+v)}</span>`}<br>Kleines Rechteck: ${M(`${w} · ${h} = ${P}`)} ${P===t.c?`<span class="y">${CK}</span>`:`<span class="n">soll ${t.c}</span>`}`;
  },
  check(t){
    const v=t.v,w=num($('#w1').value),h=num($('#h1').value);
    if(w==null||h==null)return report(false,'Trage beide Seitenlängen als ganze Zahl ein.',true);
    if(w+h===t.b&&w*h===t.c)return report(true,`<p><span class="ok">Genau!</span> Die Seiten sind ${M(`${v} + ${w}`)} und ${M(`${v} + ${h}`)}.</p><p>${M(tri(v,t.b,t.c))} = ${M(prod(v,w,h))}</p>`);
    if(w*h===t.c){E('summe');return report(false,`Das kleine Rechteck passt, aber die Streifen ergeben zusammen ${M((w+h)+v)} statt ${M(t.b+v)}.`)}
    if(w+h===t.b){E('produkt');return report(false,`Die Streifen passen, aber das kleine Rechteck ist ${w} · ${h} = ${w*h} statt ${t.c}.`)}
    E('beide');report(false,`Beide Bedingungen stimmen noch nicht. Das kleine Rechteck muss ${t.c} gross sein, die Streifen zusammen ${M(t.b+v)}.`);
  },
  sol(t){$('#w1').value=t.p;$('#h1').value=t.q;this.upd(t);return `Die Seiten sind ${M(`${t.v} + ${t.p}`)} und ${M(`${t.v} + ${t.q}`)}: ${t.p} · ${t.q} = ${t.c} und ${t.p} + ${t.q} = ${t.b}.`}
},
{ name:'Zerlegen',title:'Alle Zerlegungen finden',
  help:head+MK.system+MK.tabelle+MK.teiler,
  gen(i){const c=pick([[12,18,20],[24,28,30],[36,32,40],[48,42,60],[72,100,64]][i]),all=pairsOf(c),mid=all.length>2?all.slice(1):all,tg=pick(mid);return{v:'x',c,all,b:tg[0]+tg[1],tg,rows:i<2?all.length:6,first:i<2,phase:1}},
  view(t){
    let r='';for(let j=0;j<t.rows;j++)r+=`<tr><td><input id="a${j}" inputmode="numeric" autocomplete="off" aria-label="Faktor 1, Zeile ${j+1}"${j===0&&t.first?' value="1"':''}></td><td>·</td><td><input id="b${j}" inputmode="numeric" autocomplete="off" aria-label="Faktor 2, Zeile ${j+1}"></td><td>= ${t.c}</td><td><input id="s${j}" inputmode="numeric" autocomplete="off" aria-label="Summe, Zeile ${j+1}"></td></tr>`;
    return `<p class="q">Zerlege <b>${t.c}</b> systematisch in zwei Faktoren. Notiere jeweils auch die Summe.</p><p class="note">${t.first?`Es gibt genau ${t.rows} Zerlegungen. Beginne mit 1.`:'Nicht alle Zeilen müssen voll werden.'}</p><div style="overflow-x:auto"><table class="zt"><tr><th>Faktor</th><th></th><th>Faktor</th><th></th><th>Summe</th></tr>${r}</table></div><div id="ph2"></div>`;
  },
  noCheck:t=>t.phase===2,
  check(t){
    const seen=new Set();let err=null;
    for(let j=0;j<t.rows;j++){
      const A=$('#a'+j),B=$('#b'+j),Sx=$('#s'+j),a=num(A.value),b=num(B.value),s=num(Sx.value);
      [A,B,Sx].forEach(e=>e.classList.remove('good','bad'));
      if(!A.value.trim()&&!B.value.trim()&&!Sx.value.trim())continue;
      if(a==null||b==null){err=err||`Zeile ${j+1}: Fülle beide Faktoren aus.`;[A,B].forEach(e=>e.classList.add('bad'));continue}
      if(a*b!==t.c){err=err||`Zeile ${j+1}: ${a} · ${b} = ${a*b}, nicht ${t.c}.`;[A,B].forEach(e=>e.classList.add('bad'));continue}
      const k=Math.min(a,b)+'·'+Math.max(a,b);
      if(seen.has(k)){err=err||`Zeile ${j+1}: Diese Zerlegung hast du schon. Die Reihenfolge ist egal.`;[A,B].forEach(e=>e.classList.add('bad'));continue}
      seen.add(k);[A,B].forEach(e=>e.classList.add('good'));
      if(s!==a+b){err=err||`Zeile ${j+1}: Die Summe von ${a} und ${b} stimmt noch nicht.`;Sx.classList.add('bad');continue}
      Sx.classList.add('good');
    }
    if(err){E('zerlegung');return report(false,err)}
    const miss=t.all.length-seen.size;
    if(miss>0){E('unvollst');return report(false,`Alle Zeilen stimmen. Es fehlt aber noch ${miss===1?'eine Zerlegung':miss+' Zerlegungen'}. Prüfe der Reihe nach, ob ${t.c} durch 1, 2, 3, 4, … teilbar ist. Wenn sich die Faktoren treffen, hast du alle.`)}
    this.phase2(t,`<span class="ok">Super, du hast alle ${t.all.length} Zerlegungen!</span> Jetzt Teil 2.`);
  },
  phase2(t,msg){
    t.phase=2;
    $('#ph2').innerHTML=`<p class="q" style="margin-top:14px">Welche Zerlegung passt zu ${M(tri('x',t.b,t.c))}?</p><div class="row">${t.all.map((p,j)=>`<button class="pick" data-act="pick" data-j="${j}">${p[0]} · ${p[1]}</button>`).join('')}</div>`;
    fb(msg,'hint');acts();
  },
  click(el,t){
    if(el.dataset.act!=='pick'||S.solved)return;
    const[a,b]=t.all[+el.dataset.j];
    if(a+b===t.b){el.classList.add('right');return report(true,`<p><span class="ok">Richtig!</span> ${a} · ${b} = ${t.c} und ${a} + ${b} = ${t.b}.</p><p>${M(tri('x',t.b,t.c))} = ${M(prod('x',a,b))}</p>`)}
    el.classList.add('wrong');E('summe');report(false,`${a} + ${b} = ${a+b}. Gesucht ist die Zerlegung mit der Summe ${t.b}, der mittleren Zahl.`);
  },
  sol(t){
    if(t.phase===1){for(let j=0;j<t.rows;j++){const p=t.all[j];$('#a'+j).value=p?p[0]:'';$('#b'+j).value=p?p[1]:'';$('#s'+j).value=p?p[0]+p[1]:''}this.phase2(t,'')}
    const j=t.all.findIndex(p=>p[0]+p[1]===t.b);$$('.pick')[j].classList.add('right');
    return `Alle Zerlegungen von ${t.c}: ${t.all.map(p=>p[0]+' · '+p[1]).join(', ')}. Passend ist ${t.all[j][0]} · ${t.all[j][1]}, denn die Summe ist ${t.b}: ${M(tri('x',t.b,t.c))} = ${M(prod('x',...t.all[j]))}`;
  }
},
{ name:'Der Trick',title:'Produkt-Summen-Trick',
  help:head+MK.trick+MK.tabelle,
  gen(i){const P=[()=>pr(1,5),()=>pr(2,7),()=>pr(2,9),()=>pr(4,9),()=>[rnd(2,5),rnd(11,15)]][i]();return{v:i<2?'x':pick(['x',...VARS]),p:P[0],q:P[1],b:P[0]+P[1],c:P[0]*P[1]}},
  view(t){return `<p class="q">Finde die zwei Zahlen und schreibe den Term als Produkt.</p><div class="term">${M(tri(t.v,t.b,t.c))}</div><div class="ans"><label for="p3">Zahl 1:</label><input id="p3" class="short" inputmode="numeric" autocomplete="off"><label for="q3" style="margin-left:8px">Zahl 2:</label><input id="q3" class="short" inputmode="numeric" autocomplete="off"></div><div class="live" id="live3" aria-live="polite"></div>`},
  bind(t){const f=()=>this.upd(t);$('#p3').oninput=f;$('#q3').oninput=f;f()},
  upd(t){
    const v=t.v,p=num($('#p3').value),q=num($('#q3').value);
    if(p==null||q==null){$('#live3').innerHTML=`<b>mal</b> gerechnet: soll ${t.c}<br><b>plus</b> gerechnet: soll ${t.b}`;return}
    $('#live3').innerHTML=`<b>mal:</b> ${p} · ${q} = ${p*q} ${p*q===t.c?`<span class="y">${CK}</span>`:`<span class="n">soll ${t.c}</span>`}<br><b>plus:</b> ${p} + ${q} = ${p+q} ${p+q===t.b?`<span class="y">${CK}</span>`:`<span class="n">soll ${t.b}</span>`}<br>Produkt: ${M(tri(v,t.b,t.c))} = ${M(prod(v,p,q))}`;
  },
  check(t){
    const p=num($('#p3').value),q=num($('#q3').value);
    if(p==null||q==null)return report(false,'Trage beide Zahlen ein.',true);
    const J=judge(p,q,t.b,t.c);
    if(J.ok)return report(true,`<p><span class="ok">Richtig!</span> ${M(tri(t.v,t.b,t.c))} = ${M(prod(t.v,p,q))}</p>`);
    report(false,J.msg);
  },
  sol(t){$('#p3').value=t.p;$('#q3').value=t.q;this.upd(t);return `${t.p} · ${t.q} = ${t.c} und ${t.p} + ${t.q} = ${t.b}. Also ${M(tri(t.v,t.b,t.c))} = ${M(prod(t.v,t.p,t.q))}`}
},
{ name:'Quadrat',title:'Quadrat erkennen',
  help:head+MK.quadrat+MK.trick,
  gen(i){
    const type=['sq','no1','sq','no2','sq'][i],v=i<2?'x':pick(['x',...VARS]);
    if(type==='sq'){const a=i<2?rnd(2,5):i<4?rnd(4,9):rnd(7,12);return{v,type,sq:true,a,b:2*a,c:a*a}}
    if(type==='no1'){const[p,q]=pick([[2,8],[1,9],[4,9],[3,12],[1,16],[2,18],[4,16],[1,25]]);return{v,type,sq:false,p,q,b:p+q,c:p*q,a:Math.round(Math.sqrt(p*q))}}
    const a=rnd(4,9);return{v,type,sq:false,p:a-1,q:a+1,b:2*a,c:a*a-1,a};
  },
  view(t){return `<p class="q">Ist das Rechteck ein Quadrat? Entscheide zuerst, dann faktorisiere.</p><div class="term">${M(tri(t.v,t.b,t.c))}</div><div class="row" id="s1"><button class="btn ghost" data-act="sq" data-v="1">Ja, ein Quadrat</button><button class="btn ghost" data-act="sq" data-v="0">Nein, kein Quadrat</button></div><div id="s2"></div>`},
  why(t){
    if(t.type==='sq')return `${t.c} = ${t.a} · ${t.a} ist eine Quadratzahl, und die mittlere Zahl ist doppelt so gross: 2 · ${t.a} = ${t.b}.`;
    if(t.type==='no1')return `${t.c} = ${t.a} · ${t.a} ist zwar eine Quadratzahl, aber 2 · ${t.a} = ${2*t.a} und nicht ${t.b}.`;
    return `Die Hälfte von ${t.b} ist ${t.a}, aber ${t.a} · ${t.a} = ${t.a*t.a} und nicht ${t.c}. ${t.c} ist keine Quadratzahl.`;
  },
  noCheck:t=>!t.step2,
  click(el,t){
    if(el.dataset.act!=='sq'||t.step2||S.solved)return;
    const says=el.dataset.v==='1';
    if(says!==t.sq){E('quadrat');return report(false,`Schau genau hin: ${this.why(t)}`)}
    t.step2=true;
    $('#s1').innerHTML=`<span class="ok">${t.sq?'Ja, ein Quadrat.':'Kein Quadrat.'}</span>`;
    const v=t.v;
    $('#s2').innerHTML=t.sq?`<div class="ans"><span class="m">${T(tri(v,t.b,t.c))} = (${T(v)} +</span><input id="a4" class="short" inputmode="numeric" autocomplete="off" aria-label="Zahl in der Klammer"><span>)²</span></div>`:`<div class="ans"><span class="m">${T(tri(v,t.b,t.c))} = (${T(v)} +</span><input id="p4" class="short" inputmode="numeric" autocomplete="off" aria-label="Zahl 1"><span>)(${T(v)} +</span><input id="q4" class="short" inputmode="numeric" autocomplete="off" aria-label="Zahl 2"><span>)</span></div>`;
    fb(`<span class="ok">Richtig erkannt!</span> ${this.why(t)} Jetzt faktorisiere.`,'hint');acts();
    $('#s2 input').focus({preventScroll:true});
  },
  check(t){
    if(t.sq){
      const a=num($('#a4').value);if(a==null)return report(false,'Trage die Zahl ein.',true);
      if(a===t.a)return report(true,`<p><span class="ok">Richtig!</span> ${M(tri(t.v,t.b,t.c))} = ${M(prod(t.v,t.a,t.a))}</p><p>Probe: ${probeTxt(t.v,t.a,t.a)} <span class="ok">${CK}</span></p>`);
      E('quadrat');
      if(a===t.c)return report(false,`In die Klammer kommt nicht ${t.c}, sondern die Zahl, die mit sich selbst ${t.c} ergibt.`);
      if(a===t.b)return report(false,`In die Klammer kommt die Hälfte der mittleren Zahl, also die Wurzel aus ${t.c}.`);
      return report(false,`${a} · ${a} = ${a*a}. Gesucht ist die Zahl, die mal sich selbst ${t.c} ergibt.`);
    }
    const p=num($('#p4').value),q=num($('#q4').value);if(p==null||q==null)return report(false,'Trage beide Zahlen ein.',true);
    const J=judge(p,q,t.b,t.c);
    if(J.ok)return report(true,`<p><span class="ok">Richtig!</span> ${M(tri(t.v,t.b,t.c))} = ${M(prod(t.v,p,q))}</p>`);
    report(false,J.msg);
  },
  sol(t){if(!t.step2)return `${t.sq?'Es ist ein Quadrat.':'Es ist kein Quadrat.'} ${this.why(t)} ${M(tri(t.v,t.b,t.c))} = ${M(t.sq?prod(t.v,t.a,t.a):prod(t.v,t.p,t.q))}`;
    if(t.sq)$('#a4').value=t.a;else{$('#p4').value=t.p;$('#q4').value=t.q}return `${M(tri(t.v,t.b,t.c))} = ${M(t.sq?prod(t.v,t.a,t.a):prod(t.v,t.p,t.q))}`}
},
{ name:'Fehlerdetektiv',title:'Fehlerdetektiv',
  help:head+MK.probe+`<h3>So arbeitet ein Fehlerdetektiv</h3><p>Ich prüfe beide Bedingungen des Tricks:</p><ul style="padding-left:1.2em;margin:4px 0"><li>Ergeben die Zahlen <b>mal</b> gerechnet die letzte Zahl?</li><li>Ergeben sie <b>plus</b> gerechnet die mittlere Zahl?</li><li>Steht zwischen den Klammern ein <b>Malpunkt</b>?</li></ul>`,
  ord:[],
  ERRT:{direkt:'Die Zahlen aus dem Term wurden direkt in die Klammern geschrieben.',summe:'Das Produkt stimmt, aber die Summe nicht.',produkt:'Die Summe stimmt, aber das Produkt nicht.',plus:'Zwischen den Klammern steht + statt ·.'},
  gen(i){
    if(i===0||this.ord.length<5)this.ord=shuffle(['direkt','summe','produkt','plus','ok']);
    const type=this.ord[i],v=i<2?'x':pick(['x',...VARS]);
    let p,q;do{[p,q]=pr(2,9)}while(pairsOf(p*q).length<2);
    const b=p+q,c=p*q;let r=p,s=q;
    if(type==='direkt'){r=b;s=c}
    if(type==='summe'){const o=pairsOf(c).filter(x=>x[0]+x[1]!==b);[r,s]=pick(o)}
    if(type==='produkt'){const o=[];for(let k=1;k<b;k++)if(k*(b-k)!==c&&k<=b-k)o.push([k,b-k]);[r,s]=pick(o)}
    return{v,type,p,q,b,c,r,s,name:pick(NAMES),step:1};
  },
  claim(t){return t.type==='plus'?`(${t.v} + ${t.p}) + (${t.v} + ${t.q})`:prod(t.v,t.r,t.s)},
  view(t){return `<p class="q">${t.name} hat faktorisiert:</p><div class="term">${M(tri(t.v,t.b,t.c))} = ${M(this.claim(t))}</div><div class="row" id="step"><button class="btn ghost" data-act="say" data-v="1">Stimmt</button><button class="btn ghost" data-act="say" data-v="0">Stimmt nicht</button><button class="btn quiet s" data-act="probe">Probe zeigen</button></div><div id="pr5"></div>`},
  probe(t){
    const v=t.v;
    if(t.type==='plus')return `Probe: ${M(this.claim(t))} = ${M(`2${v} + ${t.p+t.q}`)}. Das ist <b>nicht</b> ${M(tri(v,t.b,t.c))}.`;
    const eq=t.r+t.s===t.b&&t.r*t.s===t.c;
    return `Probe: ${probeTxt(v,t.r,t.s)}${eq?` <span class="ok">${CK}</span>`:`. Das ist <b>nicht</b> ${M(tri(v,t.b,t.c))}.`}`;
  },
  explain(t){
    const v=t.v,n=t.name;
    const w={direkt:`${n} hat ${t.b} und ${t.c} einfach abgeschrieben. Gesucht sind zwei neue Zahlen: mal ${t.c}, plus ${t.b}.`,summe:`${t.r} · ${t.s} = ${t.c} stimmt, aber ${t.r} + ${t.s} = ${t.r+t.s} und nicht ${t.b}. ${n} hat die falsche Zerlegung von ${t.c} gewählt.`,produkt:`${t.r} + ${t.s} = ${t.b} stimmt, aber ${t.r} · ${t.s} = ${t.r*t.s} und nicht ${t.c}.`,plus:`Faktorisieren heisst: ein Produkt schreiben. Die Zahlen ${t.p} und ${t.q} stimmen, aber zwischen die Klammern gehört ein Malpunkt.`}[t.type];
    return `<p>${w}</p><p>Richtig ist: ${M(tri(v,t.b,t.c))} = ${M(prod(v,t.p,t.q))}</p>`;
  },
  click(el,t){
    if(S.solved)return;
    const a=el.dataset.act;
    if(a==='probe'){S.tries=Math.max(S.tries,1);$('#pr5').innerHTML=`<div class="live">${this.probe(t)}</div>`;el.remove();acts();return}
    if(a==='say'){
      const says=el.dataset.v==='1';
      if(t.type==='ok'){if(says)return report(true,`<p><span class="ok">Genau, das stimmt!</span></p><p>${this.probe(t)}</p>`);E('detektiv');return report(false,`Prüfe nochmals: Rechne die beiden Zahlen mal und plus. Oder mach die Probe.`)}
      if(says){E('detektiv');return report(false,`Leider nein. Mach die Probe: Multipliziere ${M(this.claim(t))} aus und vergleiche.`)}
      t.step=2;
      $('#step').innerHTML=Object.entries(this.ERRT).map(([k,s])=>`<button class="btn ghost s" data-act="err" data-e="${k}">${s}</button>`).join('');
      fb(`<span class="ok">Richtig erkannt!</span> Welcher Fehler ist passiert?`,'hint');
    }else if(a==='err'){
      if(el.dataset.e===t.type)return report(true,`<p><span class="ok">Richtig!</span></p>${this.explain(t)}`);
      el.disabled=true;E('detektiv');report(false,`Das ist es nicht. Prüfe: Was ergeben die Zahlen in ${t.name}s Klammern mal gerechnet, und was plus gerechnet?`);
    }
  },
  sol(t){return t.type==='ok'?`Die Faktorisierung stimmt. ${this.probe(t)}`:`<p>Fehler: ${this.ERRT[t.type]}</p>${this.explain(t)}`}
},
{ name:'Faktorisieren',title:'Faktorisieren',
  help:head+MK.vorgehen+MK.variable,
  gen(i){
    const v=i<2?'x':pick(VARS);
    if(i===3){const a=rnd(3,9);return{v,p:a,q:a,b:2*a,c:a*a}}
    const P=[()=>pr(1,4),()=>pr(2,7),()=>pr(2,9),null,()=>pick([[4,11],[3,9],[2,15],[5,12],[4,12],[3,14],[2,13]])][i]();
    return{v,p:P[0],q:P[1],b:P[0]+P[1],c:P[0]*P[1]};
  },
  view(t){return `<p class="q">Faktorisiere den Term. Mach danach die Probe im Kopf.</p><div class="ans"><label for="in6" class="m" style="font-size:clamp(22px,3.4vw,30px)">${T(tri(t.v,t.b,t.c))} =</label><input id="in6" class="wide" autocomplete="off" spellcheck="false" placeholder="(${t.v} + …)(${t.v} + …)"></div><div class="row"><button class="btn quiet s" data-act="tip" id="tip6b">${ic('bulb')}Tipp: Zerlegungen zeigen</button></div><div id="tip6" style="margin-top:8px"></div>`},
  click(el,t){
    if(el.dataset.act!=='tip')return;
    t.tip=(t.tip||0)+1;S.tries=Math.max(S.tries,1);
    if(t.tip===1){$('#tip6').innerHTML=`<table aria-label="Zerlegungen von ${t.c}"><tr><th>mal = ${t.c}</th><th>plus</th></tr>${pairsOf(t.c).map(p=>`<tr><td>${p[0]} · ${p[1]}</td><td>${p[0]+p[1]}</td></tr>`).join('')}</table><p class="note">Welche Zeile hat die Summe ${t.b}?</p>`;el.innerHTML=`${ic('bulb')}Noch ein Tipp: Rechteck zeigen`}
    else{$('#tip6').innerHTML+=`<div class="pic" style="max-width:300px">${rect(t.v,t.p,t.q,{lab:fullLab(t.v,t.p,t.q)})}</div>`;el.remove()}
    acts();
  },
  check(t){const Rr=checkProd($('#in6').value,t);report(!!Rr.ok,Rr.msg,Rr.soft)},
  sol(t){$('#in6').value=prod(t.v,t.p,t.q);return `${M(tri(t.v,t.b,t.c))} = ${M(prod(t.v,t.p,t.q))}, denn ${t.p} · ${t.q} = ${t.c} und ${t.p} + ${t.q} = ${t.b}.`}
},
{ name:'Profi',title:'Profi-Stufe',pro:true,
  help:head+MK.teiler+`<ul style="padding-left:1.2em;margin:4px 0"><li>durch 2: die Zahl ist gerade</li><li>durch 3: die Quersumme ist durch 3 teilbar</li><li>durch 4: die letzten zwei Ziffern sind durch 4 teilbar</li><li>durch 5: die Zahl endet auf 0 oder 5</li></ul>`+MK.trick+MK.system+MK.minus,
  gen(i){
    const type=['gross','luecke','offen','gross2','luecke2'][i],v=i<2?'x':pick(['x',...VARS]);
    let p,q;
    if(type==='gross')[p,q]=pick([[8,12],[9,16],[6,15],[7,13],[11,12],[12,14],[8,14]]);
    else if(type==='gross2')[p,q]=pick([[11,13],[12,15],[10,14],[13,14],[15,16],[12,18]]);
    else if(type==='offen'){const c=pick([24,36,30,40,48,60]);return{v,type,c,all:pairsOf(c)}}
    else [p,q]=pr(3,12);
    return{v,type,p,q,b:p+q,c:p*q};
  },
  view(t){
    const v=t.v;
    if(t.type==='gross'||t.type==='gross2')return `<p class="q">Faktorisiere. Hier sind die Zahlen grösser.</p><div class="ans"><label for="in7" class="m" style="font-size:clamp(22px,3.4vw,30px)">${T(tri(v,t.b,t.c))} =</label><input id="in7" class="wide" autocomplete="off" spellcheck="false" placeholder="(${v} + …)(${v} + …)"></div>`;
    if(t.type==='luecke')return `<p class="q">Ergänze die Lücken.</p><div class="ans" style="font-size:clamp(20px,3vw,26px)"><span class="m">(${T(v)} + ${t.p})(${T(v)} +</span><input id="q7" class="short" inputmode="numeric" autocomplete="off" aria-label="Zahl in der zweiten Klammer"><span class="m">) = ${T(`${v}² + ${t.b}${v} +`)}</span><input id="c7" class="short" inputmode="numeric" autocomplete="off" aria-label="letzte Zahl"></div>`;
    if(t.type==='luecke2')return `<p class="q">Ergänze die Lücken.</p><div class="ans" style="font-size:clamp(20px,3vw,26px)"><span class="m">${T(v)}² +</span><input id="b7" class="short" inputmode="numeric" autocomplete="off" aria-label="mittlere Zahl"><span class="m">${T(v)} + ${t.c} = (${T(v)} + ${t.p})(${T(v)} +</span><input id="q7" class="short" inputmode="numeric" autocomplete="off" aria-label="Zahl in der zweiten Klammer"><span>)</span></div>`;
    return `<p class="q">Setze eine Zahl ein, sodass sich der Term faktorisieren lässt.</p><div class="ans" style="font-size:clamp(20px,3vw,26px)"><span class="m">${T(v)}² +</span><input id="b7" class="short" inputmode="numeric" autocomplete="off" aria-label="mittlere Zahl"><span class="m">${T(v)} + ${t.c} =</span><input id="in7" class="wide" autocomplete="off" spellcheck="false" placeholder="(${v} + …)(${v} + …)" aria-label="Produkt"></div><div class="ans"><label for="n7">Wie viele Zahlen passen in die Lücke?</label><input id="n7" class="short" inputmode="numeric" autocomplete="off"></div>`;
  },
  check(t){
    const v=t.v;
    if(t.type==='gross'||t.type==='gross2'){const Rr=checkProd($('#in7').value,t);return report(!!Rr.ok,Rr.msg,Rr.soft)}
    if(t.type==='luecke'){
      const q=num($('#q7').value),c=num($('#c7').value);if(q==null||c==null)return report(false,'Fülle beide Lücken aus.',true);
      if(q===t.q&&c===t.c)return report(true,`<p><span class="ok">Richtig!</span> ${M(prod(v,t.p,t.q))} = ${M(tri(v,t.b,t.c))}</p>`);
      E('luecke');
      if(q!==t.q)return report(false,`Die mittlere Zahl ist die <b>Summe</b> der Zahlen in den Klammern: ${t.p} + ? = ${t.b}.`);
      return report(false,`Die letzte Zahl ist das <b>Produkt</b> der Zahlen in den Klammern: ${t.p} · ${q}.`);
    }
    if(t.type==='luecke2'){
      const b=num($('#b7').value),q=num($('#q7').value);if(q==null||b==null)return report(false,'Fülle beide Lücken aus.',true);
      if(q===t.q&&b===t.b)return report(true,`<p><span class="ok">Richtig!</span> ${M(tri(v,t.b,t.c))} = ${M(prod(v,t.p,t.q))}</p>`);
      E('luecke');
      if(q!==t.q)return report(false,`Die letzte Zahl ist das Produkt: ${t.p} · ? = ${t.c}.`);
      return report(false,`Die mittlere Zahl ist die Summe der Zahlen in den Klammern: ${t.p} + ${q}.`);
    }
    const b=num($('#b7').value),n=num($('#n7').value);
    if(b==null)return report(false,'Setze zuerst eine Zahl in die Lücke ein.',true);
    const ok=t.all.find(p=>p[0]+p[1]===b);
    if(!ok){E('summe');return report(false,`Mit ${b} geht es nicht: Keine Zerlegung von ${t.c} hat die Summe ${b}. Zerlege ${t.c} der Reihe nach und bilde die Summen.`)}
    const Rr=checkProd($('#in7').value,{v,b,c:t.c});if(!Rr.ok)return report(false,Rr.msg,Rr.soft);
    if(n==null)return report(false,`Dein Produkt stimmt! Jetzt noch: Wie viele Zahlen passen insgesamt in die Lücke?`,true);
    if(n!==t.all.length){E('unvollst');return report(false,`Dein Produkt stimmt, aber es passen nicht ${n} Zahlen. Jede Zerlegung von ${t.c} liefert eine passende Zahl. Wie viele Zerlegungen hat ${t.c}?`)}
    report(true,`<p><span class="ok">Stark!</span> Alle Möglichkeiten:</p><p>${t.all.map(p=>M(`${v}² + ${p[0]+p[1]}${v} + ${t.c} = ${prod(v,p[0],p[1])}`)).join('<br>')}</p>`);
  },
  sol(t){
    const v=t.v;
    if(t.type==='gross'||t.type==='gross2'){$('#in7').value=prod(v,t.p,t.q);return `${M(tri(v,t.b,t.c))} = ${M(prod(v,t.p,t.q))}, denn ${t.p} · ${t.q} = ${t.c} und ${t.p} + ${t.q} = ${t.b}.`}
    if(t.type==='luecke'){$('#q7').value=t.q;$('#c7').value=t.c;return `${t.p} + ${t.q} = ${t.b} und ${t.p} · ${t.q} = ${t.c}.`}
    if(t.type==='luecke2'){$('#q7').value=t.q;$('#b7').value=t.b;return `${t.p} · ${t.q} = ${t.c} und ${t.p} + ${t.q} = ${t.b}.`}
    const p=t.all[t.all.length-1];$('#b7').value=p[0]+p[1];$('#in7').value=prod(v,p[0],p[1]);$('#n7').value=t.all.length;
    return `Es passen ${t.all.length} Zahlen:<br>${t.all.map(p=>M(`${v}² + ${p[0]+p[1]}${v} + ${t.c} = ${prod(v,p[0],p[1])}`)).join('<br>')}`;
  }
}];
const termOf=(lv,t)=>t.b!=null&&t.c!=null?tri(t.v||'x',t.b,t.c):t.c!=null?`Zerlegungen von ${t.c}`:'';

/* ═════════════════════ Speicher ═════════════════════ */
const KEY='faktorisieren.v3';
const blank=()=>({v:3,log:[],lv:LV.map(()=>({i:0,dots:[]})),rev:[],set:{theme:'system',goal:10,goalDay:'',lastLv:0}});
function fix(s){const b=blank();s.log=Array.isArray(s.log)?s.log.filter(x=>x&&typeof x.t==='number'):[];s.rev=Array.isArray(s.rev)?s.rev:[];s.set={...b.set,...(s.set||{})};s.lv=LV.map((_,j)=>s.lv&&s.lv[j]&&Array.isArray(s.lv[j].dots)?s.lv[j]:{i:0,dots:[]});s.v=3;return s}
let persist=false;try{persist=!!(LS&&LS.getItem(KEY))}catch(e){}
function load(){if(!persist)return blank();try{const s=JSON.parse(LS.getItem(KEY));if(s&&s.v===3)return fix(s)}catch(e){}return blank()}
let store=load(),saveOk=true;
function save(){if(!persist||!LS)return;try{LS.setItem(KEY,JSON.stringify(store));saveOk=true}catch(e){saveOk=false}}
function setPersist(on){
  if(on&&!LS){toast('Speichern ist hier nicht möglich. Nutze den Fortschritt-Code.',{icon:'alert',ms:6000});return false}
  persist=on;
  if(on){save();toast(saveOk?'Fortschritt wird jetzt in diesem Browser gespeichert':'Speichern fehlgeschlagen',{icon:saveOk?'check':'alert'})}
  else{try{LS&&LS.removeItem(KEY)}catch(e){}toast('Gespeicherte Daten entfernt. Fortschritt gilt nur noch bis zum Schliessen.',{icon:'trash',ms:5000})}
  return true;
}
const CODE_PRE='FAKT3:';
const toCode=()=>CODE_PRE+btoa(unescape(encodeURIComponent(JSON.stringify(store))));
function fromCode(c){c=String(c).trim().replace(/\s+/g,'');if(c.startsWith(CODE_PRE))c=c.slice(CODE_PRE.length);const s=JSON.parse(decodeURIComponent(escape(atob(c))));if(!s||s.v!==3||!Array.isArray(s.log))throw new Error('format');return fix(s)}

/* ═════════════════════ Statistik ═════════════════════ */
const SC={a:1,b:.5,c:0};
function stats(){
  const L=store.log,now=Date.now(),goal=store.set.goal;
  const d0=new Date();d0.setHours(0,0,0,0);
  const days=[];for(let j=13;j>=0;j--){const d=new Date(d0);d.setDate(d.getDate()-j);days.push({d,k:dayKey(d),n:0,a:0,b:0,c:0})}
  const idx=Object.fromEntries(days.map((d,j)=>[d.k,j]));
  for(const x of L){const j=idx[dayKey(x.t)];if(j!=null){days[j].n++;days[j][x.r]++;if(x.r!=='c'&&x.ms>0)(days[j].ms||(days[j].ms=[])).push(x.ms)}}
  for(const d of days){const v=(d.ms||[]).sort((a,b)=>a-b);d.med=v.length?v[Math.floor(v.length/2)]/1000:0}
  const today=days[13];
  const w1=L.filter(x=>x.t>now-7*DAY),w0=L.filter(x=>x.t<=now-7*DAY&&x.t>now-14*DAY);
  const first=a=>a.length?a.filter(x=>x.r==='a').length/a.length:null;
  const med=a=>{const v=a.filter(x=>x.r!=='c'&&x.ms>0).map(x=>x.ms).sort((p,q)=>p-q);return v.length?v[Math.floor(v.length/2)]:null};
  const set=new Set(L.map(x=>dayKey(x.t)));let streak=0;const d=new Date(d0);if(!set.has(dayKey(d)))d.setDate(d.getDate()-1);while(set.has(dayKey(d))){streak++;d.setDate(d.getDate()-1)}
  const lv=LV.map((_,j)=>{const e=L.filter(x=>x.lv===j).slice(-10);return{e,m:e.length?e.reduce((s,x)=>s+SC[x.r],0)/e.length:null,n:L.filter(x=>x.lv===j).length}});
  let rec=lv.findIndex((x,j)=>j<6&&(x.m==null||x.m<.8||x.e.length<3));if(rec<0)rec=6;
  const ec={};for(const x of L.filter(x=>x.t>now-30*DAY))for(const c of x.e||[])ec[c]=(ec[c]||0)+1;
  const errs=Object.entries(ec).sort((a,b)=>b[1]-a[1]);
  const due=store.rev.filter(r=>r.due<=now).sort((a,b)=>a.due-b.due),later=store.rev.filter(r=>r.due>now).sort((a,b)=>a.due-b.due);
  return{days,today,goal,f1:first(w1),f0:first(w0),n1:w1.length,n0:w0.length,m1:med(w1),m0:med(w0),streak,lv,rec,errs,due,later,total:L.length,sample:L.some(x=>x.s)};
}

/* ═════════════════════ Sitzung & Ablauf ═════════════════════ */
let sess=null;
function newSess(mode,lv){
  if(mode==='stufe'){const st=store.lv[lv];store.set.lastLv=lv;save();sess={mode,lv,items:[0,1,2,3,4].map(i=>({lv,i})),k:st.i,dots:st.dots}}
  else if(mode==='mix')sess={mode,items:buildMix(),k:0,dots:[]};
  else{const st=stats();sess={mode:'wdh',items:st.due.slice(0,10).map(r=>({lv:r.lv,i:r.i,rid:r.id})),k:0,dots:[]}}
}
function buildMix(){
  const st=stats(),items=[];
  for(let n=0;n<5;n++){
    const w=st.lv.map((x,j)=>x.m==null?(j<=st.rec?.9:j===st.rec+1?.3:.02):Math.max(.12,1.15-x.m));
    let r=Math.random()*w.reduce((a,b)=>a+b,0),j=0;while(j<w.length-1&&(r-=w[j])>0)j++;
    const m=st.lv[j].m??0;items.push({lv:j,i:Math.min(4,Math.max(0,Math.round(m*3)+(n>2?1:0)))});
  }
  return items;
}
function startTask(focus){
  if(sess.k>=sess.items.length){done();return}
  const it=sess.items[sess.k],L=LV[it.lv];
  S={lv:it.lv,i:it.i,it,t:L.gen(it.i),tries:0,solved:false,t0:performance.now(),errs:[]};
  $('#help').innerHTML=L.help;
  $('#lvTitle').innerHTML=`${L.title}${sess.mode!=='stufe'?` <span class="chip">Stufe ${it.lv+1}</span>`:''}`;
  $('#stage').innerHTML=`<p class="meta">Aufgabe ${sess.k+1} von ${sess.items.length}</p>${L.view(S.t)}<div class="acts" id="acts"></div><div class="fb" id="fb" role="status" aria-live="polite"></div>`;
  if(L.bind)L.bind(S.t);
  acts();dots();
  if(focus&&matchMedia('(pointer:fine)').matches)$('#stage input:not([readonly])')?.focus({preventScroll:true});
}
function fb(html,cls){const f=$('#fb');if(!f)return;f.className='fb f-'+cls;f.innerHTML=html;if(html){void f.offsetWidth;f.classList.add('in')}}
function acts(){
  const el=$('#acts');if(!el||!S)return;const L=LV[S.lv];let h='';
  const canCheck=L.check&&!(L.noCheck&&L.noCheck(S.t));
  if(S.solved)h=`<button class="btn" data-act="next">${sess.k<sess.items.length-1?'Nächste Aufgabe':'Zur Auswertung'}${ic('arrow')}</button>`;
  else{if(canCheck)h+=`<button class="btn" data-act="check">Prüfen</button>`;if(S.tries>=2)h+=`<button class="btn ghost s" data-act="sol">Lösung zeigen</button>`;}
  el.innerHTML=h;
}
function dots(pop){
  const el=$('#dots');if(!el)return;
  const DL={a:'im ersten Versuch richtig',b:'mit zweitem Versuch oder Tipp',c:'mit Lösung'};
  el.innerHTML=sess.items.map((_,j)=>`<span class="dot ${sess.dots[j]||''}${j===sess.k&&!sess.dots[j]?' now':''}${pop&&j===sess.k?' pop':''}" title="Aufgabe ${j+1}${sess.dots[j]?': '+DL[sess.dots[j]]:''}"></span>`).join('');
  el.setAttribute('aria-label',`Fortschritt: ${sess.dots.filter(Boolean).length} von ${sess.items.length} erledigt`);
  if(sess.mode==='stufe')renderLvNav();
}
function report(ok,msg,soft){
  if(ok){finishTask(S.tries===0?'a':'b');fb(msg,'ok')}
  else{if(!soft){S.tries++;S.errs.push(EC||'sonst')}EC=null;fb(msg+(S.tries>=2&&!soft?'<p class="note">Du kannst dir jetzt auch die Lösung anzeigen lassen.</p>':''),soft?'hint':'no')}
  acts();dots(ok);
  if(ok)$('#acts button')?.focus({preventScroll:true});
}
function finishTask(r){
  S.solved=true;sess.dots[sess.k]=r;
  revUpdate(S.it,r);
  logTask({lv:S.lv,i:S.i,r,term:termOf(S.lv,S.t),ms:performance.now()-S.t0,e:S.errs});
}
function logTask(x){
  store.log.push({t:Date.now(),lv:x.lv,i:x.i,r:x.r,term:x.term,ms:Math.round(x.ms),e:[...new Set(x.e||[])]});
  if(store.log.length>5000)store.log=store.log.slice(-5000);
  save();checkGoal();renderSide();
}
function revUpdate(it,r){
  const now=Date.now();
  if(it.rid){const x=store.rev.find(z=>z.id===it.rid);if(!x)return;if(r==='a'){x.box++;if(x.box>3)store.rev=store.rev.filter(z=>z!==x);else x.due=now+[0,1,3,7][x.box]*DAY}else{x.box=1;x.due=now+6e5}return}
  if(r==='a')return;
  const ex=store.rev.find(z=>z.lv===it.lv&&z.i===it.i);
  if(ex){ex.box=1;ex.due=now+6e5}else store.rev.push({id:now.toString(36)+Math.random().toString(36).slice(2,6),lv:it.lv,i:it.i,box:1,due:now+6e5});
}
function checkGoal(){
  const st=stats(),k=dayKey(Date.now());
  if(st.today.n>=st.goal&&store.set.goalDay!==k){store.set.goalDay=k;save();toast(`Tagesziel erreicht: ${st.goal} Aufgaben`,{icon:'flame'})}
}
function advance(){sess.k++;if(sess.mode==='stufe'){store.lv[sess.lv].i=sess.k;save()}}
function done(){
  const c=k=>sess.dots.filter(d=>d===k).length,n=sess.items.length,good=c('a')>=Math.ceil(n*.8);
  S=null;
  const next=sess.mode==='stufe'&&sess.lv<LV.length-1?`<a class="btn${good?'':' ghost'}" href="#/training/stufe/${sess.lv+2}">Nächste Stufe${ic('arrow')}</a>`:'';
  const again=sess.mode==='stufe'?`<button class="btn${good?' ghost':''}" data-act="again">Nochmals üben</button>`:sess.mode==='mix'?`<button class="btn" data-act="again">Neuer Mix</button>`:`<a class="btn ghost" href="#/uebersicht">Zur Übersicht</a>`;
  $('#lvTitle').textContent=sess.mode==='stufe'?LV[sess.lv].title:sess.mode==='mix'?'Smart-Mix':'Wiederholen';
  $('#stage').innerHTML=`<p class="q">${sess.mode==='stufe'?'Stufe geschafft!':'Runde geschafft!'}</p><div class="done-sum"><span class="dot a"></span><span><b>${c('a')}</b> von ${n} im ersten Versuch richtig</span><span class="dot b"></span><span><b>${c('b')}</b> mit zweitem Versuch oder Tipp</span><span class="dot c"></span><span><b>${c('c')}</b> mit Lösung</span></div><p>${good?'Sehr sicher! Weiter so.':'Übe am besten noch einmal. Die Aufgaben sind jedes Mal neu.'}</p><div class="acts">${again}${next}</div>`;
  dots();
}

/* ═════════════════════ Navigation ═════════════════════ */
const VIEWS=[
 {id:'uebersicht',l:'Übersicht',i:'home'},
 {id:'training',l:'Training',i:'target'},
 {id:'generator',l:'Arbeitsblatt',i:'sheet'},
 {id:'wissen',l:'Wissen',i:'book'},
 {id:'einstellungen',l:'Einstellungen',i:'sliders'}];
let curView='';
function renderSide(){
  const st=stats();
  $('#nav').innerHTML=VIEWS.map(v=>`<a class="nv" href="#/${v.id}"${v.id===curView?' aria-current="page"':''}>${ic(v.i)}<span>${v.l}</span>${v.id==='training'&&st.due.length?`<span class="bd" ${tipA(`${st.due.length} Aufgaben zum Wiederholen fällig`)}>${st.due.length}</span>`:''}</a>`).join('');
}
let ROUTE=location.hash||'#/uebersicht',navLock=false;
function go(h){ROUTE=h;navLock=true;try{if(location.hash!==h)location.hash=h}catch(e){}setTimeout(()=>{navLock=false},0);route()}
function parseHash(){const h=ROUTE.replace(/^#\/?/,'');const[path,qs]=h.split('?');return{seg:path.split('/').filter(Boolean),q:new URLSearchParams(qs||'')}}
function route(){
  const{seg,q}=parseHash();let v=seg[0]||'uebersicht';if(!VIEWS.some(x=>x.id===v))v='uebersicht';
  const changed=v!==curView;curView=v;renderSide();hideTip();
  if(v==='uebersicht')viewDash();
  else if(v==='training')viewTraining(seg);
  else if(v==='generator')viewGen(q);
  else if(v==='wissen')viewWissen();
  else viewSettings();
  document.title=`Faktorisieren · ${VIEWS.find(x=>x.id===v).l}`;
  if(changed)window.scrollTo({top:0});
}
const topbar=(title,extra='')=>`<div class="topbar"><h1>${title}</h1>${extra}<button class="search" data-cmd="palette" aria-label="Befehle suchen" ${tipA(`Suchen <kbd>${isMac?'⌘':'Ctrl'} K</kbd>`)}>${ic('search')}</button></div>`;

/* ═════════════════════ Übersicht ═════════════════════ */
function delta(cur,prev,{pp,lowerBetter,unit=''}={}){
  if(cur==null||prev==null)return `<span class="dl flat">—</span>`;
  const d=pp?Math.round((cur-prev)*100):Math.round(cur-prev);
  if(d===0)return `<span class="dl flat">± 0${unit}</span>`;
  const good=lowerBetter?d<0:d>0;
  return `<span class="dl ${good?'up':'down'}">${tri3(d)}${Math.abs(d)}${unit}</span>`;
}
function spark(days,key='n'){
  const W=140,H=30,bw=W/14,max=Math.max(1,...days.map(d=>d[key]));
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${days.map((d,j)=>{const h=Math.max(d[key]?3:1.5,(H-2)*d[key]/max);return `<rect x="${j*bw+1.5}" y="${H-h}" width="${bw-3}" height="${h}" rx="1.5" class="${j===13?'now':''}"/>`}).join('')}</svg>`;
}
function actChart(days,goal){
  const W=600,H=170,pl=26,pb=24,pt=8,ch=H-pt-pb,bw=(W-pl)/14,max=Math.max(goal,...days.map(d=>d.n),1)*1.08;
  const y=v=>pt+ch*(1-v/max);
  let s=`<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Gelöste Aufgaben der letzten 14 Tage, Tagesziel ${goal}">`;
  s+=`<line x1="${pl}" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/><line x1="${pl}" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" class="goal"/><text x="0" y="${y(goal)+4}">${goal}</text><text x="0" y="${y(0)+4}">0</text>`;
  days.forEach((d,j)=>{
    const x=pl+j*bw+bw*.2,w=bw*.6;let yy=y(0);
    for(const k of ['a','b','c']){if(!d[k])continue;const h=ch*d[k]/max;yy-=h;s+=`<rect x="${x}" y="${yy}" width="${w}" height="${h}" class="r${k}"/>`}
    if(j===13&&d.n<goal)s+=`<rect x="${x+.6}" y="${y(goal)}" width="${w-1.2}" height="${y(d.n)-y(goal)}" rx="3" class="todo"/>`;
    s+=`<text x="${x+w/2}" y="${H-6}" text-anchor="middle" class="${j===13?'td':''}">${j===13?'heute':fWd.format(d.d).replace('.','')}</text>`;
    s+=`<rect class="hit" x="${pl+j*bw}" y="${pt}" width="${bw}" height="${ch}" tabindex="0" ${tipA(`${fDate.format(d.d)}<br><b>${d.n}</b> gelöst${d.n?`<br>${d.a} im 1. Versuch · ${d.b} mit Hilfe · ${d.c} mit Lösung`:''}`)}/>`;
  });
  return s+'</svg>';
}
let moreOpen=false;
function viewDash(){
  const st=stats(),t=st.today,empty=!st.total,L=LV[st.rec],prog=store.lv[st.rec].dots.filter(Boolean).length;
  const hit=t.n>=st.goal;
  /* 1 · Als Nächstes: die eine Hauptaktion */
  const next=`<section class="next" aria-labelledby="hNext">
    <div class="next-t"><span class="note">${empty?'Start':'Als Nächstes'}</span><h2 id="hNext">Stufe ${st.rec+1} · ${L.title}</h2>
      <div class="next-p"><span class="track" style="width:120px"><i style="width:${prog/N*100}%"></i></span><span class="note tn">${prog} von ${N}</span></div></div>
    <div class="row"><a class="btn" href="#/training/stufe/${st.rec+1}">${ic('play')}${prog?'Weiter üben':'Starten'}</a>
      ${st.due.length?`<a class="btn quiet" href="#/training/wiederholen">${ic('repeat')}${st.due.length} wiederholen</a>`:`<a class="btn quiet" href="#/training/mix" ${tipA('5 Aufgaben aus den Stufen, die noch unsicher sind')}>${ic('mix')}Smart-Mix</a>`}</div></section>`;
  /* 2 · drei ruhige Kennzahlen */
  const k=(l,v,sub,tip,extra='')=>`<div class="kp" tabindex="0" ${tipA(tip)}><span class="kp-l">${l}</span><span class="kp-v">${v}</span><span class="kp-s">${sub}</span>${extra}</div>`;
  const kpis=`<div class="kps">
    ${k('Heute',`${t.n}<small> / ${st.goal}</small>`,hit?`<span class="dl up">${ic('check')}Ziel erreicht</span>`:`noch ${st.goal-t.n}`,`Gelöste Aufgaben heute. Tagesziel in den Einstellungen änderbar.`,`<span class="track"><i style="width:${Math.min(100,t.n/st.goal*100)}%"></i></span>`)}
    ${k('1. Versuch',fmtPct(st.f1),st.n1<5?'letzte 7 Tage':`${delta(st.f1,st.n0>=5?st.f0:null,{pp:1,unit:' Pp.'})} vs. Vorwoche`,`Anteil der letzten 7 Tage, der im ersten Versuch richtig war (${st.n1} Aufgaben). Ziel: 80 %.`)}
    ${k('Serie',`${st.streak}<small> ${st.streak===1?'Tag':'Tage'}</small>`,st.today.n?'heute dabei':st.streak?'heute noch offen':'—','Tage in Folge mit mindestens einer gelösten Aufgabe.')}
  </div>`;
  /* 3 · Stufen: Name, letzte Ergebnisse, Sicherheit */
  const rows=st.lv.map((x,j)=>{
    const cells=Array.from({length:10},(_,q)=>{const e=x.e[q-(10-x.e.length)];return e?`<span class="cell r-${e.r}" ${tipA(`${e.term?M(e.term)+'<br>':''}${{a:'1. Versuch',b:'mit Hilfe',c:'mit Lösung'}[e.r]} · ${Math.round(e.ms/1000)} s`)}></span>`:'<span class="cell"></span>'}).join('');
    return `<a class="lvrow${j===st.rec?' rec':''}" href="#/training/stufe/${j+1}"><span class="lvn"><span class="tn">${j+1}</span>${LV[j].name}</span><span class="cells">${cells}</span><span class="mx-p ${x.m==null?'na':x.m<.6?'lo':''}">${fmtPct(x.m)}</span></a>`}).join('');
  const lvl=`<section aria-labelledby="hLv"><div class="ph"><h2 id="hLv">Stufen</h2><span class="legend" style="margin:0"><span><i class="cell r-a"></i>1. Versuch</span><span><i class="cell r-b"></i>mit Hilfe</span><span><i class="cell r-c"></i>Lösung</span></span></div><div class="lvlist">${rows}</div></section>`;
  /* 4 · alles Weitere aufklappbar */
  const maxE=st.errs.length?st.errs[0][1]:1;
  const errs=st.errs.length?st.errs.slice(0,4).map(([kk,n])=>{const e=ERR[kk]||ERR.sonst;return `<a class="erow" href="#/training/stufe/${e.lv+1}" ${tipA(e.tip+`<br>Üben: Stufe ${e.lv+1}`)}><span class="t"><span>${e.l}</span><b class="tn">${n}</b></span><span class="err-bar"><i style="width:${n/maxE*100}%"></i></span></a>`}).join(''):`<div class="empty">${ic('check')}<span>Keine Fehler in den letzten 30 Tagen.</span></div>`;
  const hist=store.log.slice(-6).reverse();
  const histT=hist.length?`<table class="tbl"><tbody>${hist.map(x=>`<tr><td class="note">${dayKey(x.t)===dayKey(Date.now())?fTime.format(x.t):fDate.format(x.t)}</td><td style="white-space:normal">${x.term?M(x.term):'—'}</td><td class="r"><span class="res ${x.r}"><i></i>${{a:'1. Versuch',b:'mit Hilfe',c:'Lösung'}[x.r]}</span></td></tr>`).join('')}</tbody></table>`:`<div class="empty">${ic('clock')}<span>Noch keine Aufgaben gelöst.</span></div>`;
  const more=`<details class="more" id="moreStats"${moreOpen?' open':''}><summary>${ic('down')}Mehr Statistik</summary><div class="more-b">
    <section><div class="ph"><h2>Aktivität</h2><span class="note">14 Tage · Median ${st.m1==null?'—':Math.round(st.m1/1000)+' s'} pro Aufgabe</span></div>${actChart(st.days,st.goal)}</section>
    <section><div class="ph"><h2>Häufigste Fehler</h2><span class="note">30 Tage</span></div>${errs}</section>
    <section class="span2"><div class="ph"><h2>Zuletzt</h2><span class="note tn">${fmtNum(st.total)} insgesamt</span></div><div style="overflow-x:auto">${histT}</div></section>
  </div></details>`;
  const pills=st.sample?`<span class="pill"><span class="dotg" style="background:var(--warn)"></span>Beispieldaten<button data-cmd="unsample">entfernen</button></span>`:'';
  $('#main').innerHTML=topbar('Übersicht',pills)+`<div class="dash2">${next}${kpis}${lvl}${empty?`<p class="note" style="margin:0">Noch leer. <button class="linkbtn" data-cmd="sample">Beispieldaten ansehen</button></p>`:more}${!persist&&!empty?`<p class="note" style="margin:0">Dein Fortschritt gilt nur, bis du die Seite schliesst. <a class="linkbtn" href="#/einstellungen">Speichern oder Code sichern</a></p>`:''}</div>`;
  $('#moreStats')?.addEventListener('toggle',e=>{moreOpen=e.target.open});
}

/* ═════════════════════ Training ═════════════════════ */
function renderLvNav(){
  const el=$('#lvnav');if(!el)return;
  el.innerHTML=LV.map((l,j)=>{const d=store.lv[j].dots.filter(Boolean).length;return `<a class="lv${d>=N?' fin':''}${l.pro?' pro':''}" href="#/training/stufe/${j+1}"${sess&&sess.mode==='stufe'&&sess.lv===j?' aria-current="page"':''} ${tipA(`${l.title}${l.pro?' (Zusatz)':''}<br>${d} von ${N} gelöst`)}><span class="tn">${j+1}</span><span class="lvt">${l.name}</span>${d>=N?CK:''}<span class="bar" aria-hidden="true"><i style="width:${d/N*100}%"></i></span></a>`}).join('');
}
function viewTraining(seg){
  const sub=seg[1]||'stufe';let mode=sub==='mix'?'mix':sub==='wiederholen'?'wdh':'stufe';
  let lv=Math.min(LV.length,Math.max(1,parseInt(seg[2])||store.set.lastLv+1))-1;
  const keep=sess&&sess.mode===mode&&(mode!=='stufe'||sess.lv===lv)&&sess.k<sess.items.length;
  if(!keep)newSess(mode,lv);
  else if(S&&S.solved)advance();
  const st=stats();
  const segH=`<nav class="seg" aria-label="Trainingsart"><a href="#/training/stufe/${(mode==='stufe'?lv:store.set.lastLv)+1}"${mode==='stufe'?' aria-current="page"':''}>${ic('target')}Stufen</a><a href="#/training/mix"${mode==='mix'?' aria-current="page"':''} ${tipA('5 Aufgaben, gewichtet nach deinen unsicheren Stufen')}>${ic('mix')}Smart-Mix</a><a href="#/training/wiederholen"${mode==='wdh'?' aria-current="page"':''}>${ic('repeat')}Wiederholen${st.due.length?` <span class="bd">${st.due.length}</span>`:''}</a></nav>`;
  $('#main').innerHTML=topbar('Training',segH)+`${mode==='stufe'?'<nav class="lvnav" id="lvnav" aria-label="Stufen"></nav>':''}<div class="g2"><section class="panel task" aria-labelledby="lvTitle"><div class="top"><h2 id="lvTitle"></h2><div class="dots" id="dots" role="img"></div></div><div id="stage"></div></section><aside class="panel help" id="help" aria-label="Merkkasten"></aside></div>`;
  renderLvNav();
  if(mode==='wdh'&&!sess.items.length){
    const nx=st.later[0];
    $('#lvTitle').textContent='Wiederholen';$('#help').innerHTML=head+MK.trick;
    $('#stage').innerHTML=`<div class="empty" style="padding:12px 0">${ic('repeat')}<p style="margin:0;color:var(--ink)">Gerade ist nichts fällig.</p><p class="note" style="margin:0">${nx?`Nächste Wiederholung ${relT(nx.due)}.`:'Aufgaben, die nicht im ersten Versuch klappen, landen hier.'}</p><div class="row" style="margin-top:6px"><a class="btn" href="#/training/mix">${ic('mix')}Smart-Mix starten</a></div></div>`;
    $('#dots').innerHTML='';return;
  }
  startTask(false);
}
setInterval(()=>{const el=$('#tmr');if(el&&S&&!S.solved)el.textContent=fmtDur(performance.now()-S.t0)},1000);

/* ═════════════════════ Arbeitsblatt-Generator ═════════════════════ */
const GT={mix:'Gemischt',fakt:'Faktorisieren',ausm:'Ausmultiplizieren',quad:'Quadrate',luecke:'Lückenterme',zerl:'Zerlegen',det:'Fehlerdetektiv'};
const GINS={fakt:'Faktorisiere.',ausm:'Multipliziere aus.',quad:'Faktorisiere. Achtung: Quadrate!',luecke:'Ergänze die Lücken.',zerl:'Finde alle Zerlegungen in zwei Faktoren.',det:'Stimmt die Faktorisierung? Wenn nicht: korrigiere.'};
const GK={fakt:'Faktorisiere',ausm:'Multipliziere aus',quad:'Faktorisiere',luecke:'Ergänze',zerl:'Zerlege',det:'Stimmt das?'};
const GDEF={typ:'mix',n:12,max:9,neg:0,vars:0,sq:1,cols:2,sol:'anhang',title:'Faktorisieren üben',seed:0};
let G=null;
function readG(q){
  const o={...GDEF};
  if(q.get('typ')&&GT[q.get('typ')])o.typ=q.get('typ');
  const n=parseInt(q.get('n'));if(n>=4&&n<=40)o.n=n;
  const mx=parseInt(q.get('max'));if([5,9,12,20].includes(mx))o.max=mx;
  for(const k of['neg','vars','sq'])if(q.has(k))o[k]=q.get(k)==='1'?1:0;
  const c=parseInt(q.get('cols'));if([1,2,3].includes(c))o.cols=c;
  if(['anhang','direkt','keine'].includes(q.get('sol')))o.sol=q.get('sol');
  if(q.get('title'))o.title=q.get('title').slice(0,80);
  const sd=parseInt(q.get('seed'));o.seed=sd>0?sd:1000+Math.floor(Math.random()*9000);
  return o;
}
const gq=o=>new URLSearchParams(Object.entries(o).map(([k,v])=>[k,String(v)])).toString();
function gItems(o){
  R=mulberry(o.seed*7919+o.n*31+o.max);
  const kinds=o.typ==='mix'?['fakt','ausm','luecke','quad','fakt','det','zerl']:[o.typ];
  const out=[],seen=new Set();
  const gv=()=>o.vars?pick(['x','a','b','y','m','n','t','z']):'x';
  const gp=allowSq=>{let p,q,k=0;do{p=rnd(1,o.max);q=rnd(1,o.max);if(o.neg){if(R()<.45)p=-p;if(R()<.45)q=-q}k++}while(k<40&&(!allowSq&&p===q));return[p,q]};
  const MK2={
    fakt(){const v=gv();let[p,q]=gp(false);if(o.sq&&R()<.15)q=p;const b=p+q,c=p*q;return{k:'fakt',key:`f${b},${c}`,v,p,q,b,c,QT:`${tri(v,b,c)} =`,AT:prod(v,p,q)}},
    ausm(){const v=gv();const[p,q]=gp(true);const b=p+q,c=p*q;return{k:'ausm',key:`a${p},${q}`,v,p,q,b,c,QT:`${prod(v,p,q)} =`,AT:tri(v,b,c)}},
    quad(){const v=gv();const a=rnd(2,Math.max(3,o.max));const sgn=o.neg&&R()<.4?-1:1;const r=R();
      if(r<.55){const p=sgn*a;return{k:'quad',key:`q${p}`,v,p,q:p,b:2*p,c:p*p,QT:`${tri(v,2*p,p*p)} =`,AT:prod(v,p,p)}}
      const p=sgn*(a-1),q=sgn*(a+1);return{k:'quad',key:`q${p},${q}`,v,p,q,b:p+q,c:p*q,QT:`${tri(v,p+q,p*q)} =`,AT:prod(v,p,q)}},
    luecke(){const v=gv();const[p,q]=pr(2,Math.max(4,o.max));const b=p+q,c=p*q;const t=R()<.5?1:2;
      return t===1?{k:'luecke',lt:1,key:`l1${p},${q}`,v,p,q,b,c,QT:`(${v} + ${p})(${v} + ☐) = ${v}² + ${b}${v} + ☐`,AT:`☐ = ${q}, ☐ = ${c}`}:{k:'luecke',lt:2,key:`l2${p},${q}`,v,p,q,b,c,QT:`${v}² + ☐${v} + ${c} = (${v} + ${p})(${v} + ☐)`,AT:`☐ = ${b}, ☐ = ${q}`}},
    zerl(){const pool=[12,16,18,20,24,28,30,32,36,40,42,45,48,50,54,56,60,64,72,80,84,90,96,100].filter(c=>c<=Math.max(30,o.max*o.max));const c=pick(pool);const all=pairsOf(c);return{k:'zerl',key:`z${c}`,c,all,QT:`Alle Zerlegungen von ${c}`,AT:all.map(p=>`${p[0]} · ${p[1]}`).join(', ')}},
    det(){const v=gv();let p,q,k=0;do{[p,q]=pr(2,Math.max(5,o.max));k++}while(pairsOf(p*q).length<2&&k<30);const b=p+q,c=p*q;const ty=pick(['ok','ok','summe','direkt','plus']);let cl,ok=ty==='ok';
      if(ty==='ok')cl=prod(v,p,q);else if(ty==='direkt')cl=prod(v,b,c);else if(ty==='plus')cl=`(${v} + ${p}) + (${v} + ${q})`;else{const al=pairsOf(c).filter(x=>x[0]+x[1]!==b);const z=pick(al);cl=prod(v,z[0],z[1])}
      return{k:'det',key:`d${b},${c},${ty}`,v,p,q,b,c,ok,QT:`${tri(v,b,c)} = ${cl}`,AT:ok?'Stimmt.':`Stimmt nicht: ${prod(v,p,q)}`}}
  };
  for(let n=0;n<o.n;n++){let it,k=0;do{it=MK2[o.typ==='mix'?kinds[(n+Math.floor(R()*2))%kinds.length]:kinds[0]]();k++}while(seen.has(it.key)&&k<25);seen.add(it.key);it.n=n;out.push(it)}
  R=Math.random;
  return out;
}
const gHtml=s=>T(s).replace(/☐/g,'<span class="box" aria-label="Lücke">☐</span>');
function gStatic(it,o){
  const kl=o.typ==='mix'?`<span class="gi-k">${GK[it.k]}</span>`:'';
  const ans=o.sol==='direkt'?`<span class="gi-a">${it.k==='zerl'||it.k==='det'||it.k==='luecke'?gHtml(it.AT):T(it.AT)}</span>`:'<span class="line"></span>';
  return `<li>${'<div>'+kl}<div class="gi-q"><span class="m">${gHtml(it.QT)}</span>${ans}</div>${it.k==='zerl'&&o.sol!=='direkt'?'<div class="gi-q"><span class="line"></span></div>':''}</div></li>`;
}
function gInter(it,o){
  const id='g'+it.n,v=it.v,kl=o.typ==='mix'?`<span class="gi-k">${GK[it.k]}</span>`:'',r=G.res[it.n]||{};
  let inp='';
  if(it.k==='fakt'||it.k==='quad')inp=`<input type="text" class="wide" id="${id}" autocomplete="off" spellcheck="false" placeholder="(${v} + …)(${v} + …)" aria-label="Produkt für Aufgabe ${it.n+1}">`;
  else if(it.k==='ausm')inp=`<span class="m">${T(v)}² +</span><input type="text" class="short" id="${id}b" inputmode="text" autocomplete="off" aria-label="Zahl vor ${v}"><span class="m">${T(v)} +</span><input type="text" class="short" id="${id}c" inputmode="text" autocomplete="off" aria-label="letzte Zahl">`;
  else if(it.k==='luecke')inp=`<span class="note">Lücken:</span><input type="text" class="short" id="${id}1" inputmode="numeric" autocomplete="off" aria-label="erste Lücke"><input type="text" class="short" id="${id}2" inputmode="numeric" autocomplete="off" aria-label="zweite Lücke">`;
  else if(it.k==='zerl')inp=`<input type="text" class="wide" id="${id}" autocomplete="off" spellcheck="false" placeholder="1·${it.c}, 2·…" aria-label="Zerlegungen für Aufgabe ${it.n+1}">`;
  else inp=`<span class="tf" role="radiogroup" aria-label="Stimmt die Faktorisierung?"><label><input type="radio" name="${id}" value="1">Stimmt</label><label><input type="radio" name="${id}" value="0">Stimmt nicht</label></span>`;
  return `<li class="gi ${r.st?'g-'+r.st:''}" data-n="${it.n}"><div>${kl}<div class="gi-q"><span class="m">${gHtml(it.QT)}</span></div><div class="gi-in">${inp}<button class="btn xs" data-cmd="gcheck" data-n="${it.n}">Prüfen</button>${r.tries>=2&&r.st!=='ok'?`<button class="btn xs quiet" data-cmd="gsol" data-n="${it.n}">Lösung</button>`:''}</div><div class="gi-fb" aria-live="polite">${r.msg||''}</div></div></li>`;
}
function gCheck(n){
  const it=G.items[n],id='g'+n,r=G.res[n]||(G.res[n]={tries:0,t0:G.t0,errs:[]});if(r.st==='ok')return;
  const li=$(`li.gi[data-n="${n}"]`);let res;
  EC=null;
  if(it.k==='fakt'||it.k==='quad'){const x=checkProd($('#'+id).value,it);res=x.ok?{ok:1}:x.soft?{soft:1,msg:x.msg}:{msg:x.msg}}
  else if(it.k==='ausm'){const b=snum($('#'+id+'b').value),c=snum($('#'+id+'c').value);if(b==null||c==null)res={soft:1,msg:'Trage beide Zahlen ein (mit Vorzeichen, z.&nbsp;B. −7).'};else if(b===it.b&&c===it.c)res={ok:1};else{E('ausm');res={msg:b!==it.b?`Die Zahl vor ${T(it.v)} ist die Summe: ${Nn(it.p)} + ${Nn(it.q)}.`:`Die letzte Zahl ist das Produkt: ${Nn(it.p)} · ${Nn(it.q)}.`}}}
  else if(it.k==='luecke'){const a=snum($('#'+id+'1').value),b=snum($('#'+id+'2').value);const want=it.lt===1?[it.q,it.c]:[it.b,it.q];if(a==null||b==null)res={soft:1,msg:'Fülle beide Lücken aus.'};else if(a===want[0]&&b===want[1])res={ok:1};else{E('luecke');res={msg:'Mittlere Zahl = Summe, letzte Zahl = Produkt der Zahlen in den Klammern.'}}}
  else if(it.k==='zerl'){const s=$('#'+id).value.replace(/[−–]/g,'-');const got=new Set([...s.matchAll(/(\d+)\s*[·*x×⋅.]\s*(\d+)/g)].map(m=>{const a=+m[1],b=+m[2];return a*b===it.c?Math.min(a,b)+'·'+Math.max(a,b):'bad'}));if(!got.size)res={soft:1,msg:'Schreibe die Zerlegungen so: 1·12, 2·6, …'};else if(got.has('bad')){E('zerlegung');res={msg:`Mindestens eine Zerlegung ergibt nicht ${it.c}.`}}else if(got.size<it.all.length){E('unvollst');res={msg:`Es fehlen noch ${it.all.length-got.size}. Systematisch bei 1 beginnen.`}}else res={ok:1}}
  else{const sel=li.querySelector('input:checked');if(!sel)res={soft:1,msg:'Wähle «Stimmt» oder «Stimmt nicht».'};else if((sel.value==='1')===it.ok)res={ok:1};else{E('detektiv');res={msg:'Mach die Probe: ausmultiplizieren und vergleichen.'}}}
  if(res.ok){r.st='ok';r.msg=`${CK} Richtig: ${it.k==='zerl'||it.k==='det'||it.k==='luecke'?gHtml(it.AT):M(it.AT)}`;logTask({lv:'g',i:0,r:r.tries?'b':'a',term:it.QT.replace(/ =$/,''),ms:performance.now()-r.t0,e:r.errs})}
  else if(res.soft){r.msg=res.msg}
  else{r.tries++;r.st='no';r.errs.push(EC||'sonst');r.msg=res.msg}
  EC=null;
  const vals=$$('input',li).map(i=>i.type==='radio'?i.checked:i.value);
  li.outerHTML=gInter(it,G.o);
  const li2=$(`li.gi[data-n="${n}"]`);$$('input',li2).forEach((i,j)=>{if(i.type==='radio')i.checked=vals[j];else i.value=vals[j]});
  if(r.st==='ok')$$('input',li2).forEach(i=>i.disabled=true);
  else li2.querySelector('input')?.focus({preventScroll:true});
  gScore();
}
function gSol(n){const it=G.items[n],r=G.res[n];r.st='ok';r.msg=`Lösung: ${it.k==='zerl'||it.k==='det'||it.k==='luecke'?gHtml(it.AT):M(it.AT)}`;logTask({lv:'g',i:0,r:'c',term:it.QT.replace(/ =$/,''),ms:performance.now()-r.t0,e:r.errs});const li=$(`li.gi[data-n="${n}"]`);li.outerHTML=gInter(it,G.o);$$(`li.gi[data-n="${n}"] input`).forEach(i=>i.disabled=true);gScore()}
function gScore(){const el=$('#gscore');if(!el)return;const ok=Object.values(G.res).filter(r=>r.st==='ok').length;el.innerHTML=`<span class="dotg"></span><b>${ok}</b> / ${G.items.length} gelöst`}
function gSheet(o,items,inter){
  const ins=o.typ!=='mix'?`<p class="instr">${GINS[o.typ]}</p>`:'';
  const body=`<ol class="items c${o.cols}">${items.map(it=>inter?gInter(it,o):gStatic(it,o)).join('')}</ol>`;
  const sols=o.sol==='anhang'&&!inter?`<section class="sols"><h3>Lösungen · Blatt ${o.seed}</h3><ol class="items c3">${items.map(it=>`<li><span class="gi-a">${it.k==='zerl'||it.k==='det'||it.k==='luecke'?gHtml(it.AT):T(it.AT)}</span></li>`).join('')}</ol></section>`:'';
  return `<header><h2>${esc(o.title)}</h2><div class="sheet-meta"><span>Name<span class="ln"></span></span><span>Datum<span class="ln" style="width:100px"></span></span><span class="code">Blatt ${o.seed} · ${items.length} Aufgaben</span></div></header>${ins}${body}${sols}`;
}
function renderSheet(){
  G.items=gItems(G.o);
  $('#sheetScreen').innerHTML=gSheet(G.o,G.items,G.inter);
  $('#sheetPrint').innerHTML=gSheet(G.o,G.items,false);
  $('#ginter').setAttribute('aria-pressed',G.inter);
  $('#gscore').hidden=!G.inter;gScore();
  ROUTE='#/generator?'+gq(G.o);try{history.replaceState(null,'',ROUTE)}catch(e){}
}
function viewGen(q){
  const o=readG(q);G={o,items:[],inter:false,res:{},t0:performance.now()};
  const radios=(name,vals,lab=x=>x)=>`<div class="seg" role="radiogroup">${vals.map(v=>`<label><input class="sr" type="radio" name="${name}" value="${v}"${String(o[name])===String(v)?' checked':''}>${lab(v)}</label>`).join('')}</div>`;
  $('#main').innerHTML=topbar('Arbeitsblatt')+`<div class="gen">
   <form class="panel gen-ctl" id="gform" aria-label="Einstellungen für das Arbeitsblatt" onsubmit="return false">
    <label class="fld"><span>Aufgabentyp</span><select name="typ">${Object.entries(GT).map(([k,l])=>`<option value="${k}"${o.typ===k?' selected':''}>${l}</option>`).join('')}</select></label>
    <label class="fld"><span class="rangev">Anzahl <output id="nOut">${o.n}</output></span><input type="range" name="n" min="4" max="40" step="1" value="${o.n}"></label>
    <fieldset class="fld"><legend>Zahlen bis</legend>${radios('max',[5,9,12,20])}</fieldset>
    <label class="fld"><span>Lösungen</span><select name="sol"><option value="anhang"${o.sol==='anhang'?' selected':''}>Auf eigener Seite</option><option value="direkt"${o.sol==='direkt'?' selected':''}>Direkt eingetragen</option><option value="keine"${o.sol==='keine'?' selected':''}>Keine</option></select></label>
    <details class="more adv"><summary>${ic('down')}Weitere Optionen</summary><div class="adv-b">
    <fieldset class="fld"><legend>Spalten</legend>${radios('cols',[1,2,3])}</fieldset>
    <div class="fld"><label class="chk"><input type="checkbox" name="neg"${o.neg?' checked':''}>Mit Minus (Ausblick)</label><label class="chk"><input type="checkbox" name="vars"${o.vars?' checked':''}>Verschiedene Variablen</label><label class="chk"><input type="checkbox" name="sq"${o.sq?' checked':''}>Quadrate einstreuen</label></div>
    <label class="fld"><span>Titel</span><input type="text" name="title" value="${esc(o.title)}" maxlength="80" autocomplete="off"></label>
    <div class="fld"><span>Blatt-Nummer</span><div class="seedrow"><input type="number" name="seed" value="${o.seed}" min="1" max="999999" aria-label="Blatt-Nummer" ${tipA('Gleiche Nummer + gleiche Einstellungen = gleiches Blatt. So lässt sich ein Blatt jederzeit wieder erzeugen.')}><button type="button" class="btn s quiet" data-cmd="gdice" aria-label="Neues Blatt würfeln">${ic('dice')}</button></div></div>
    </div></details>
   </form>
   <div>
    <div class="sheet-tools"><button class="btn s" data-cmd="gprint">${ic('printer')}Drucken</button><button class="btn s quiet" id="ginter" data-cmd="ginter" aria-pressed="false">${ic('play')}Online lösen</button>${realURL?`<button class="btn s quiet icon" data-cmd="glink" aria-label="Link kopieren" ${tipA('Link kopieren')}>${ic('link')}</button>`:''}<button class="btn s quiet icon" data-cmd="gtext" aria-label="Als Text kopieren" ${tipA('Als Text kopieren')}>${ic('copy')}</button><span class="pill" id="gscore" hidden></span></div>
    <article class="sheet screen-sheet" id="sheetScreen"></article>
    <article class="sheet print-only" id="sheetPrint" aria-hidden="true"></article>
   </div></div>`;
  $('#gform').addEventListener('input',e=>{
    const f=e.currentTarget,fd=new FormData(f);
    const n={typ:fd.get('typ'),n:+fd.get('n'),max:+fd.get('max'),cols:+fd.get('cols'),sol:fd.get('sol'),neg:fd.get('neg')?1:0,vars:fd.get('vars')?1:0,sq:fd.get('sq')?1:0,title:fd.get('title')||GDEF.title,seed:Math.max(1,parseInt(fd.get('seed'))||1)};
    $('#nOut').textContent=n.n;
    const regen=['typ','n','max','neg','vars','sq','seed'].some(k=>n[k]!==G.o[k]);
    G.o=n;if(regen){G.res={};G.t0=performance.now()}renderSheet();
  });
  renderSheet();
}
function copyText(s,ok){
  const manual=()=>{$('#copyT').value=s;$('#copyD').showModal();$('#copyT').focus();$('#copyT').select()};
  const legacy=()=>{const ta=document.createElement('textarea');ta.value=s;ta.style.cssText='position:fixed;opacity:0';document.body.append(ta);ta.select();let done=false;try{done=document.execCommand('copy')}catch(e){}ta.remove();done?toast(ok,{icon:'check'}):manual()};
  try{if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(s).then(()=>toast(ok,{icon:'check'}),legacy);else legacy()}catch(e){legacy()}
}
const realURL=/^(https?|file):/.test(location.href);

/* ═════════════════════ Wissen ═════════════════════ */
function viewWissen(){
  const sq=Array.from({length:20},(_,j)=>`<span><span>${j+1}²</span><b>${(j+1)**2}</b></span>`).join('');
  $('#main').innerHTML=topbar('Wissen')+`<div class="kn">
   <section class="panel c12" aria-labelledby="hLab"><div class="ph"><h2 id="hLab">Rechteck-Labor</h2><span class="note">Schiebe die Regler und sieh, wie Summe und Produkt zusammenhängen.</span></div>
    <div class="lab"><div class="pic" id="labPic"></div><div class="sliders">
     <label class="fld"><span class="rangev"><span>Breite <span class="m" id="lpL" style="color:var(--ink);font-size:16px"></span></span><output id="lpO" hidden></output></span><input type="range" id="lp" min="1" max="12" value="3"></label>
     <label class="fld"><span class="rangev"><span>Höhe <span class="m" id="lqL" style="color:var(--ink);font-size:16px"></span></span><output id="lqO" hidden></output></span><input type="range" id="lq" min="1" max="12" value="4"></label>
     <fieldset class="fld"><legend>Variable</legend><div class="seg" role="radiogroup">${['x','a','y','n'].map((v,j)=>`<label><input class="sr" type="radio" name="lv" value="${v}"${j===0?' checked':''}><i class="v">${v}</i></label>`).join('')}</div></fieldset>
     <div class="out" id="labOut" aria-live="polite"></div></div></div></section>
   <section class="panel c5" aria-labelledby="hCalc"><div class="ph"><h2 id="hCalc">Zerlegungs-Rechner</h2></div>
    <div class="calc"><label for="cN">Zahl</label><input id="cN" class="inp short" type="text" inputmode="numeric" value="36" autocomplete="off"><label for="cS" style="margin-left:6px">gesuchte Summe</label><input id="cS" class="inp short" type="text" inputmode="numeric" autocomplete="off" placeholder="—"></div><div id="cOut" style="margin-top:10px;overflow-x:auto"></div></section>
   <section class="panel c7" aria-labelledby="hSq"><div class="ph"><h2 id="hSq">Quadratzahlen</h2><span class="note">für «Quadrat erkennen»</span></div><div class="sq">${sq}</div></section>
   <section class="panel c4">${head}${MK.merksatz}${MK.trick}</section>
   <section class="panel c4">${MK.bild}${MK.quadrat}</section>
   <section class="panel c4">${MK.vorgehen}${MK.probe}${MK.variable}${MK.minus}</section>
  </div>`;
  const upd=()=>{const p=+$('#lp').value,q=+$('#lq').value,v=$('input[name=lv]:checked').value;
    $('#lpO').textContent=p;$('#lqO').textContent=q;$('#lpL').innerHTML=T(`${v} + ${p}`);$('#lqL').innerHTML=T(`${v} + ${q}`);
    paint($('#labPic'),rect(v,p,q,{lab:fullLab(v,p,q),aria:`Rechteck ${v} + ${p} mal ${v} + ${q}`}));
    $('#labOut').innerHTML=`Fläche als Summe:<br>${M(`${v}² + ${q}${v} + ${p}${v} + ${p*q}`)}<br>= ${M(tri(v,p+q,p*q))}<br>als Produkt: ${M(prod(v,p,q))}<br><span class="note">${p} · ${q} = ${p*q} &nbsp; ${p} + ${q} = ${p+q}</span>`};
  $$('#lp,#lq').forEach(i=>i.addEventListener('input',upd));$$('input[name=lv]').forEach(i=>i.addEventListener('change',upd));upd();
  const cu=()=>{const n=num($('#cN').value),s=num($('#cS').value);if(n==null||n<1||n>9999){$('#cOut').innerHTML='<span class="note">Ganze Zahl von 1 bis 9999 eingeben.</span>';return}
    const all=pairsOf(n);$('#cOut').innerHTML=`<table><tr><th>mal = ${n}</th><th>plus</th></tr>${all.map(p=>`<tr${s!=null&&p[0]+p[1]===s?' class="hit"':''}><td>${p[0]} · ${p[1]}${p[0]===p[1]?' <span class="chip">Quadrat</span>':''}</td><td>${p[0]+p[1]}${s!=null&&p[0]+p[1]===s?` <span class="ok">${CK}</span>`:''}</td></tr>`).join('')}</table><p class="note">${all.length} Zerlegung${all.length===1?'':'en'}${s!=null?(all.some(p=>p[0]+p[1]===s)?` · ${M(tri('x',s,n))} = ${M(prod('x',...all.find(p=>p[0]+p[1]===s)))}`:` · keine hat die Summe ${s}`):''}</p>`};
  $$('#cN,#cS').forEach(i=>i.addEventListener('input',cu));cu();
}

/* ═════════════════════ Einstellungen ═════════════════════ */
const KEYS=[[`${isMac?'⌘':'Ctrl'} K`,'Befehle suchen'],['/','Befehle suchen'],['?','Tastenkürzel zeigen'],['Enter','Prüfen / nächste Aufgabe'],['g dann ü / t / a / w / e','Zu Übersicht, Training, Arbeitsblatt, Wissen, Einstellungen'],['1 – 7','Stufe öffnen (im Training)'],['Esc','Dialog schliessen']];
function viewSettings(){
  const t=store.set.theme;
  $('#main').innerHTML=topbar('Einstellungen')+`<div class="set">
   <section class="panel"><h2>Darstellung</h2><div class="seg" role="radiogroup" aria-label="Farbschema">${[['system','monitor','System'],['light','sun','Hell'],['dark','moon','Dunkel']].map(([v,i,l])=>`<button data-cmd="theme" data-v="${v}" aria-pressed="${t===v}">${ic(i)}${l}</button>`).join('')}</div></section>
   <section class="panel"><h2>Tagesziel</h2><div class="row"><div class="stepper"><button data-cmd="goal" data-d="-1" aria-label="Ziel verringern">−</button><output id="goalO">${store.set.goal}</output><button data-cmd="goal" data-d="1" aria-label="Ziel erhöhen">+</button></div><span class="note">Aufgaben pro Tag</span></div></section>
   <section class="panel"><h2>Speichern</h2>
     <label class="chk"><input type="checkbox" id="persistC"${persist?' checked':''}${LS?'':' disabled'}>Fortschritt in diesem Browser speichern</label>
     <p class="note" style="margin:0">${LS?'Aus: Alles gilt nur, bis du die Seite schliesst. Nichts verlässt dein Gerät.':'In dieser Umgebung (z.&nbsp;B. Teams oder eine Vorschau) ist Speichern nicht möglich. Sichere deinen Stand mit dem Fortschritt-Code.'}</p>
     <div class="row"><button class="btn s quiet" data-cmd="${stats().sample?'unsample':'sample'}">${ic('spark')}${stats().sample?'Beispieldaten entfernen':'Beispieldaten laden'}</button><button class="btn s danger" data-cmd="reset">${ic('trash')}Fortschritt löschen</button></div></section>
   <section class="panel" id="codeP"><h2>Fortschritt-Code</h2><p class="note" style="margin:0">Funktioniert überall: Code kopieren, irgendwo ablegen und später hier wieder einfügen.</p>
     <div class="row"><button class="btn s quiet" data-cmd="showCode">${ic('copy')}Code erzeugen</button><button class="btn s quiet" data-cmd="loadCode">${ic('upload')}Code laden</button></div>
     <textarea id="codeT" class="codebox" rows="4" placeholder="FAKT3:…" aria-label="Fortschritt-Code" spellcheck="false"></textarea></section>
   <section class="panel"><h2>Tastenkürzel</h2><div class="keys">${KEYS.map(([k,l])=>`<span>${k.split(' dann ').map(x=>`<kbd>${x}</kbd>`).join(' dann ')}</span><span class="note">${l}</span>`).join('')}</div></section>
  </div>`;
}
function applyTheme(){const t=store.set.theme;if(t==='system')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;
  const dark=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);$('#themeColor').content=dark?'#0e131a':'#ffffff'}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
function sampleData(){
  const now=Date.now(),rr=Math.random;R=mulberry(42);
  for(let d=13;d>=0;d--){if(d%5===3)continue;const n=d===0?4:rnd(3,13);
    for(let k=0;k<n;k++){const prog=(13-d)/13,lv=Math.max(0,Math.min(6,Math.floor(prog*6.4)-rnd(0,1)));const t=LV[lv].gen(rnd(0,4));const u=R(),pa=.45+.4*prog;const r=u<pa?'a':u<pa+.3?'b':'c';
      const pool=['summe','produkt','direkt','beide','plus','quadrat','unvollst'];const e=r==='a'?[]:[pick(pool.slice(0,r==='c'?7:4))];
      const ts=now-d*DAY-rnd(0,6)*36e5-rnd(0,59)*6e4;store.log.push({t:Math.min(ts,now-6e4),lv,i:rnd(0,4),r,term:termOf(lv,t),ms:rnd(9,70)*1000,e,s:1})}}
  store.log.sort((a,b)=>a.t-b.t);
  store.rev.push({id:'s1',lv:1,i:2,box:1,due:now-6e4,s:1},{id:'s2',lv:3,i:3,box:1,due:now-3e5,s:1},{id:'s3',lv:4,i:1,box:2,due:now+DAY,s:1});
  R=rr;save();
}

/* ═════════════════════ Tooltip, Toast, Palette ═════════════════════ */
const tipEl=$('#tip');let tipFor=null;
function showTip(el){const h=el.getAttribute('data-tip');if(!h)return;tipFor=el;tipEl.innerHTML=h;tipEl.classList.add('on');
  const r=el.getBoundingClientRect(),w=tipEl.offsetWidth,hh=tipEl.offsetHeight;let x=r.left+r.width/2-w/2;x=Math.max(8,Math.min(innerWidth-w-8,x));let y=r.top-hh-8;if(y<8)y=r.bottom+8;tipEl.style.left=x+'px';tipEl.style.top=y+'px'}
function hideTip(){tipFor=null;tipEl.classList.remove('on')}
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const el=e.target.closest('[data-tip]');if(el&&el!==tipFor)showTip(el);else if(!el&&tipFor)hideTip()});
document.addEventListener('focusin',e=>{const el=e.target.closest?.('[data-tip]');if(el&&e.target.matches(':focus-visible'))showTip(el);else hideTip()});
document.addEventListener('focusout',hideTip);
addEventListener('scroll',hideTip,{passive:true});
function toast(msg,{icon='check',action,ms=4000}={}){
  const t=document.createElement('div');t.className='toast';t.innerHTML=`${ic(icon)}<span>${msg}</span>`;
  if(action){const b=document.createElement('button');b.textContent=action.label;b.onclick=()=>{action.fn();close()};t.append(b)}
  $('#toasts').append(t);let tm=setTimeout(close,ms);
  function close(){clearTimeout(tm);t.classList.add('out');setTimeout(()=>t.remove(),200)}
}
const pal=$('#pal'),palIn=$('#palIn'),palList=$('#palList');let palSel=0,palItems=[];
function cmds(){
  const st=stats(),go2=h=>()=>go(h);
  return[
   ...VIEWS.map(v=>({l:v.l,i:v.i,h:'Ansicht',run:go2('#/'+v.id)})),
   ...LV.map((l,j)=>({l:`Stufe ${j+1}: ${l.name}`,i:'target',h:'Training',run:go2(`#/training/stufe/${j+1}`)})),
   {l:'Smart-Mix starten',i:'mix',h:'Training',run:go2('#/training/mix')},
   {l:`Wiederholen (${st.due.length} fällig)`,i:'repeat',h:'Training',run:go2('#/training/wiederholen')},
   {l:'Neues Arbeitsblatt',i:'dice',h:'Arbeitsblatt',run:()=>go('#/generator?'+gq({...GDEF,seed:1000+Math.floor(Math.random()*9000)}))},
   ...Object.entries(GT).filter(([k])=>k!=='mix').map(([k,l])=>({l:`Arbeitsblatt: ${l}`,i:'sheet',h:'Arbeitsblatt',run:()=>go('#/generator?'+gq({...GDEF,typ:k,seed:1000+Math.floor(Math.random()*9000)}))})),
   {l:'Rechteck-Labor',i:'grid',h:'Wissen',run:go2('#/wissen')},
   {l:'Zerlegungs-Rechner',i:'calc',h:'Wissen',run:()=>{go('#/wissen');setTimeout(()=>$('#cN')?.focus(),50)}},
   {l:'Hell',i:'sun',h:'Darstellung',run:()=>setTheme('light')},{l:'Dunkel',i:'moon',h:'Darstellung',run:()=>setTheme('dark')},{l:'System-Farbschema',i:'monitor',h:'Darstellung',run:()=>setTheme('system')},
   {l:'Fortschritt-Code',i:'copy',h:'Daten',run:()=>{go('#/einstellungen');setTimeout(()=>$('#codeP')?.scrollIntoView({block:'center'}),50)}},
   ...(LS?[{l:persist?'Speichern ausschalten':'Fortschritt speichern',i:persist?'trash':'download',h:'Daten',run:()=>{setPersist(!persist);if(curView==='einstellungen')viewSettings()}}]:[]),
   st.sample?{l:'Beispieldaten entfernen',i:'trash',h:'Daten',run:unsample}:{l:'Beispieldaten laden',i:'spark',h:'Daten',run:doSample},
   {l:'Tastenkürzel',i:'keyboard',h:'Hilfe',run:openKeys}];
}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function palRender(){
  const q=norm(palIn.value.trim()),words=q.split(/\s+/).filter(Boolean);
  palItems=cmds().filter(c=>words.every(w=>norm(c.l+' '+c.h).includes(w)));palSel=Math.min(palSel,Math.max(0,palItems.length-1));
  palList.innerHTML=palItems.length?palItems.map((c,j)=>`<li role="option" id="po${j}" aria-selected="${j===palSel}" data-j="${j}">${ic(c.i)}<span>${c.l}</span><small>${c.h}</small></li>`).join(''):'<div class="nores">Nichts gefunden.</div>';
  palIn.setAttribute('aria-activedescendant',palItems.length?'po'+palSel:'');
  $('#po'+palSel)?.scrollIntoView({block:'nearest'});
}
function openPal(){if(pal.open)return;palIn.value='';palSel=0;palRender();pal.showModal();palIn.focus()}
function runPal(j){const c=palItems[j];if(!c)return;pal.close();c.run()}
palIn.addEventListener('input',()=>{palSel=0;palRender()});
palIn.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();palSel=Math.min(palItems.length-1,palSel+1);palRender()}else if(e.key==='ArrowUp'){e.preventDefault();palSel=Math.max(0,palSel-1);palRender()}else if(e.key==='Enter'){e.preventDefault();runPal(palSel)}});
palList.addEventListener('click',e=>{const li=e.target.closest('li');if(li)runPal(+li.dataset.j)});
pal.addEventListener('click',e=>{if(e.target===pal)pal.close()});
function openKeys(){$('#keysBody').innerHTML=KEYS.map(([k,l])=>`<span>${k.split(' dann ').map(x=>`<kbd>${x}</kbd>`).join(' dann ')}</span><span class="note">${l}</span>`).join('');$('#keys').showModal()}
$('#keys').addEventListener('click',e=>{if(e.target===$('#keys'))$('#keys').close()});

/* ═════════════════════ Aktionen ═════════════════════ */
function setTheme(v){store.set.theme=v;save();applyTheme();if(curView==='einstellungen')viewSettings()}

function doSample(){sampleData();toast('Beispieldaten geladen',{icon:'spark',action:{label:'Rückgängig',fn:unsample}});sess=null;route()}
function unsample(){store.log=store.log.filter(x=>!x.s);store.rev=store.rev.filter(x=>!x.s);save();sess=null;route();toast('Beispieldaten entfernt',{icon:'trash'})}
document.addEventListener('change',e=>{if(e.target.id==='persistC'){if(!setPersist(e.target.checked))e.target.checked=false;viewSettings()}});
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-act]');
  if(a&&a.closest('#stage')){
    if(!sess)return;const L=S?LV[S.lv]:null,k=a.dataset.act;
    if(k==='check'){if(S&&!S.solved)L.check(S.t)}
    else if(k==='next'){advance();startTask(true)}
    else if(k==='sol'){const m=L.sol(S.t);finishTask('c');fb(m,'hint');acts();dots(true)}
    else if(k==='again'){if(sess.mode==='stufe'){store.lv[sess.lv]={i:0,dots:[]};save()}newSess(sess.mode,sess.lv);startTask(true)}
    else if(L&&L.click)L.click(a,S.t);
    return;
  }
  const c=e.target.closest('[data-cmd]');if(!c)return;const k=c.dataset.cmd;
  if(k==='palette')openPal();
  else if(k==='closeKeys')$('#keys').close();
  else if(k==='sample')doSample();
  else if(k==='unsample')unsample();
  else if(k==='theme')setTheme(c.dataset.v);
  else if(k==='goal'){store.set.goal=Math.max(1,Math.min(50,store.set.goal+ +c.dataset.d));save();$('#goalO').textContent=store.set.goal;renderSide()}
  else if(k==='showCode'){const c=toCode();$('#codeT').value=c;$('#codeT').focus();$('#codeT').select();copyText(c,'Fortschritt-Code kopiert')}
  else if(k==='loadCode'){const v=$('#codeT').value;if(!v.trim()){$('#codeT').focus();toast('Füge zuerst einen Code ein.',{icon:'alert'});return}try{const old=JSON.stringify(store),th=store.set.theme;store=fromCode(v);if(!store.set.theme)store.set.theme=th;save();applyTheme();sess=null;S=null;renderSide();viewSettings();toast(`${fmtNum(store.log.length)} Einträge geladen`,{icon:'upload',action:{label:'Rückgängig',fn:()=>{store=fix(JSON.parse(old));save();sess=null;renderSide();if(curView==='einstellungen')viewSettings()}}})}catch(err){toast('Dieser Code ist ungültig oder unvollständig.',{icon:'alert',ms:5000})}}
  else if(k==='reset'){const old=JSON.stringify(store);const th=store.set.theme;store=blank();store.set.theme=th;save();sess=null;S=null;renderSide();toast('Fortschritt gelöscht',{icon:'trash',ms:8000,action:{label:'Rückgängig',fn:()=>{store=fix(JSON.parse(old));save();renderSide();toast('Wiederhergestellt',{icon:'check'})}}})}
  else if(k==='gdice'){const i=$('#gform [name=seed]');i.value=1000+Math.floor(Math.random()*9000);i.dispatchEvent(new Event('input',{bubbles:true}))}
  else if(k==='gprint'){let ok=false;const f=()=>{ok=true};addEventListener('beforeprint',f,{once:true});try{print()}catch(e){}setTimeout(()=>{removeEventListener('beforeprint',f);if(!ok)toast('Drucken ist hier blockiert (z.&nbsp;B. in Teams). Öffne die Datei direkt im Browser oder nutze «Als Text».',{icon:'alert',ms:7000})},600)}
  else if(k==='ginter'){G.inter=!G.inter;G.t0=performance.now();renderSheet();if(G.inter)$('#sheetScreen input')?.focus({preventScroll:true})}
  else if(k==='glink')copyText(location.href.split('#')[0]+ROUTE,'Link kopiert');
  else if(k==='closeCopy')$('#copyD').close();
  else if(k==='gtext')copyText(`${G.o.title}\n\n${G.items.map((it,j)=>`${j+1}) ${it.QT}`).join('\n')}\n\nLösungen\n${G.items.map((it,j)=>`${j+1}) ${it.AT}`).join('\n')}`,'Aufgaben als Text kopiert');
  else if(k==='gcheck')gCheck(+c.dataset.n);
  else if(k==='gsol')gSol(+c.dataset.n);
});
let gPending=0;
document.addEventListener('keydown',e=>{
  const typing=e.target.matches('input,textarea,select');
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPal();return}
  if(e.key==='Enter'&&typing&&e.target.closest('#stage')){
    e.preventDefault();if(!S)return;const L=LV[S.lv];
    if(S.solved){advance();startTask(true)}else if(L.check&&!(L.noCheck&&L.noCheck(S.t)))L.check(S.t);return}
  if(e.key==='Enter'&&typing&&e.target.closest('li.gi')){e.preventDefault();gCheck(+e.target.closest('li.gi').dataset.n);return}
  if(typing||e.metaKey||e.ctrlKey||e.altKey||pal.open||$('#keys').open)return;
  if(e.key==='/'){e.preventDefault();openPal();return}
  if(e.key==='?'){e.preventDefault();openKeys();return}
  if(e.key==='g'){gPending=Date.now();return}
  if(Date.now()-gPending<900){const m={'ü':'uebersicht',u:'uebersicht',t:'training',a:'generator',w:'wissen',e:'einstellungen'}[e.key];gPending=0;if(m){go('#/'+m);return}}
  if(curView==='training'&&/^[1-7]$/.test(e.key))go('#/training/stufe/'+e.key);
});

/* ═════════════════════ Start ═════════════════════ */
$('#palIc').innerHTML=ic('search');$('#sideHint').innerHTML=`<kbd>${isMac?'⌘':'Ctrl'} K</kbd> Suchen · <kbd>?</kbd> Kürzel`;
applyTheme();
addEventListener('hashchange',()=>{if(navLock||location.hash===ROUTE)return;ROUTE=location.hash||'#/uebersicht';route()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#/"]');if(!a||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();go(a.getAttribute('href'))},true);
addEventListener('storage',e=>{if(persist&&e.key===KEY){store=load();renderSide()}});
route();
}