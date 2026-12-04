import { M, T } from '../core/format';
import { CK } from '../ui/icons';
import { fullLab, rect } from '../ui/rect';

export const head = '<div class="mtitle"><h2>Merkkasten</h2><span>aus deinem Hefteintrag</span></div>';
export const MK = {
  merksatz: `<div class="merk"><p style="margin:0"><b>Faktorisieren</b> heisst: Ich schreibe eine Summe als <b>Produkt</b>. Es ist der Rückweg des Ausmultiplizierens.</p><div class="flow"><span class="m">${T('(x + 3)(x + 4)')}</span><span class="ar">Ausmultiplizieren →<br>← Faktorisieren</span><span class="m">${T('x² + 7x + 12')}</span></div></div>`,
  bild: `<h3>Das Bild dazu</h3><p>Die Summe beschreibt vier Teilflächen. Gesucht sind die Seiten des ganzen Rechtecks.</p><div class="pic" style="max-width:240px">${rect('x', 3, 4, { lab: fullLab('x', 3, 4), aria: 'Rechteck x plus 3 mal x plus 4' })}</div><div class="ex">${M('12 = 3 · 4')} &nbsp; ${M('3x + 4x = 7x')}<br>⇒ ${M('x² + 7x + 12 = (x + 3)(x + 4)')}</div>`,
  trick: `<div class="merk"><p style="margin:0"><b>Produkt-Summen-Trick:</b> Suche <b>zwei Zahlen</b>:<br><b>mal</b> gerechnet ergeben sie die <b>letzte Zahl</b>,<br><b>plus</b> gerechnet ergeben sie die <b>mittlere Zahl</b>.</p></div>`,
  tabelle: `<p class="m">${T('x² + ')}<b>7</b>${T('x + ')}<b>12</b></p><table aria-label="Zerlegungen von 12"><tr><th>mal = 12</th><th>plus</th></tr><tr><td>1 · 12</td><td>13</td></tr><tr><td>2 · 6</td><td>8</td></tr><tr class="hit"><td>3 · 4</td><td>7 <span class="ok">${CK}</span></td></tr></table><p class="m">= ${T('(x + 3)(x + 4)')}</p>`,
  system: `<h3>Systematisch suchen</h3><p>Ich zerlege die letzte Zahl der Reihe nach: Ich beginne mit 1 · … und gehe aufwärts. Wenn sich die beiden Faktoren treffen, habe ich alle Möglichkeiten.</p>`,
  teiler: `<h3>Einmaleins und Teiler sicher kennen</h3><p>Grössere Zahlen findest du schneller mit den Teilbarkeitsregeln: 44 ist gerade, also ${M('2 · 22')}, dann ${M('4 · 11')}.</p>`,
  quadrat: `<h3>Quadrat erkennen</h3><p>Ist die letzte Zahl eine <b>Quadratzahl</b> und die mittlere Zahl <b>doppelt so gross</b> wie ihre Wurzel, dann ist das Rechteck ein Quadrat:</p><div class="ex">${M('x² + 12x + 36')}<br>${M('36 = 6 · 6')} &nbsp; ${M('6 + 6 = 12')}<br>= ${M('(x + 6)(x + 6) = (x + 6)²')}</div>`,
  vorgehen: `<h3>So gehe ich vor</h3><div class="steps"><span class="nm">1</span><div><b>Klammern hinschreiben</b><br>${M('(x + …)(x + …)')}</div><span class="nm">2</span><div><b>Systematisch suchen</b><br>Die letzte Zahl der Reihe nach zerlegen.</div><span class="nm">3</span><div><b>Einsetzen</b><br>Die zwei passenden Zahlen in die Klammern setzen.</div><span class="nm">4</span><div><b>Probe: ausmultiplizieren</b></div></div>`,
  probe: `<h3>Probe: ausmultiplizieren</h3><div class="ex">${M('(x + 3)(x + 4)')}<br>= ${M('x² + 4x + 3x + 12')}<br>= ${M('x² + 7x + 12')} <span class="ok">${CK}</span></div><p>Kommt bei der Probe wieder der Term heraus, stimmt die Faktorisierung.</p>`,
  variable: `<h3>Jede Variable geht</h3><p>${M('a² + 10a + 24 = (a + 4)(a + 6)')}</p><h3>Die Reihenfolge ist egal</h3><p>${M('(x + 3)(x + 4) = (x + 4)(x + 3)')}</p>`,
  minus: `<h3>Ausblick: mit Minus</h3><p>Der Trick funktioniert auch mit negativen Zahlen. Achte auf die Vorzeichen:</p><div class="ex">${M('x² − 7x + 12 = (x − 3)(x − 4)')}<br>${M('(−3) · (−4) = 12')} &nbsp; ${M('(−3) + (−4) = −7')}</div>`,
};
