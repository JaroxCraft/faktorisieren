import { topbar } from '../app/router';
import { MK, head } from '../content/merk';
import { num, pairsOf, prod, tri } from '../core/algebra';
import { $, $$, $in } from '../core/dom';
import { M, T } from '../core/format';
import { CK } from '../ui/icons';
import { fullLab, paint, rect } from '../ui/rect';

export function viewWissen() {
  const sq = Array.from({ length: 20 }, (_, j) => `<span><span>${j + 1}²</span><b>${(j + 1) ** 2}</b></span>`).join('');
  $('#main').innerHTML =
    topbar('Wissen') +
    `<div class="kn">
   <section class="panel c12" aria-labelledby="hLab"><div class="ph"><h2 id="hLab">Rechteck-Labor</h2><span class="note">Schiebe die Regler und sieh, wie Summe und Produkt zusammenhängen.</span></div>
    <div class="lab"><div class="pic" id="labPic"></div><div class="sliders">
     <label class="fld"><span class="rangev"><span>Breite <span class="m" id="lpL" style="color:var(--ink);font-size:16px"></span></span><output id="lpO" hidden></output></span><input type="range" id="lp" min="1" max="12" value="3"></label>
     <label class="fld"><span class="rangev"><span>Höhe <span class="m" id="lqL" style="color:var(--ink);font-size:16px"></span></span><output id="lqO" hidden></output></span><input type="range" id="lq" min="1" max="12" value="4"></label>
     <fieldset class="fld"><legend>Variable</legend><div class="seg" role="radiogroup">${['x', 'a', 'y', 'n'].map((v, j) => `<label><input class="sr" type="radio" name="lv" value="${v}"${j === 0 ? ' checked' : ''}><i class="v">${v}</i></label>`).join('')}</div></fieldset>
     <div class="out" id="labOut" aria-live="polite"></div></div></div></section>
   <section class="panel c5" aria-labelledby="hCalc"><div class="ph"><h2 id="hCalc">Zerlegungs-Rechner</h2></div>
    <div class="calc"><label for="cN">Zahl</label><input id="cN" class="inp short" type="text" inputmode="numeric" value="36" autocomplete="off"><label for="cS" style="margin-left:6px">gesuchte Summe</label><input id="cS" class="inp short" type="text" inputmode="numeric" autocomplete="off" placeholder="—"></div><div id="cOut" style="margin-top:10px;overflow-x:auto"></div></section>
   <section class="panel c7" aria-labelledby="hSq"><div class="ph"><h2 id="hSq">Quadratzahlen</h2><span class="note">für «Quadrat erkennen»</span></div><div class="sq">${sq}</div></section>
   <section class="panel c4">${head}${MK.merksatz}${MK.trick}</section>
   <section class="panel c4">${MK.bild}${MK.quadrat}</section>
   <section class="panel c4">${MK.vorgehen}${MK.probe}${MK.variable}${MK.minus}</section>
  </div>`;
  const upd = () => {
    const p = +$in('#lp').value,
      q = +$in('#lq').value,
      v = $in('input[name=lv]:checked').value;
    $('#lpO').textContent = String(p);
    $('#lqO').textContent = String(q);
    $('#lpL').innerHTML = T(`${v} + ${p}`);
    $('#lqL').innerHTML = T(`${v} + ${q}`);
    paint($('#labPic'), rect(v, p, q, { lab: fullLab(v, p, q), aria: `Rechteck ${v} + ${p} mal ${v} + ${q}` }));
    $('#labOut').innerHTML =
      `Fläche als Summe:<br>${M(`${v}² + ${q}${v} + ${p}${v} + ${p * q}`)}<br>= ${M(tri(v, p + q, p * q))}<br>als Produkt: ${M(prod(v, p, q))}<br><span class="note">${p} · ${q} = ${p * q} &nbsp; ${p} + ${q} = ${p + q}</span>`;
  };
  $$('#lp,#lq').forEach((i) => i.addEventListener('input', upd));
  $$('input[name=lv]').forEach((i) => i.addEventListener('change', upd));
  upd();
  const cu = () => {
    const n = num($in('#cN').value),
      s = num($in('#cS').value);
    if (n == null || n < 1 || n > 9999) {
      $('#cOut').innerHTML = '<span class="note">Ganze Zahl von 1 bis 9999 eingeben.</span>';
      return;
    }
    const all = pairsOf(n);
    $('#cOut').innerHTML =
      `<table><tr><th>mal = ${n}</th><th>plus</th></tr>${all.map((p) => `<tr${s != null && p[0] + p[1] === s ? ' class="hit"' : ''}><td>${p[0]} · ${p[1]}${p[0] === p[1] ? ' <span class="chip">Quadrat</span>' : ''}</td><td>${p[0] + p[1]}${s != null && p[0] + p[1] === s ? ` <span class="ok">${CK}</span>` : ''}</td></tr>`).join('')}</table><p class="note">${all.length} Zerlegung${all.length === 1 ? '' : 'en'}${s != null ? (all.some((p) => p[0] + p[1] === s) ? ` · ${M(tri('x', s, n))} = ${M(prod('x', ...all.find((p) => p[0] + p[1] === s)!))}` : ` · keine hat die Summe ${s}`) : ''}</p>`;
  };
  $$('#cN,#cS').forEach((i) => i.addEventListener('input', cu));
  cu();
}
