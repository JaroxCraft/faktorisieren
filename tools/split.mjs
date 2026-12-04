// Einmaliger Codemod: zerlegt die alte Ein-Datei-App (tools/app.legacy.js) in ES-Module.
// Nutzt den TypeScript-TypeChecker, damit nur echte Verweise auf Top-Level-Namen umgeschrieben werden
// (keine Property-Namen, keine gleichnamigen lokalen Variablen, Shorthand-Properties korrekt).
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = path.resolve(import.meta.dirname, '..');
let src = fs.readFileSync(path.join(ROOT, 'tools/app.legacy.js'), 'utf8');
// äusseren Block { 'use strict'; ... } entfernen
src = src.replace(/^\{\n'use strict';\n/, '').replace(/\n\}\s*$/, '\n');

const SECTION_MODULE = {
  'Sandbox-sicher': 'core/env',
  Grundlagen: 'core/format',
  Fehlerarten: 'training/errors',
  Rechteck: 'ui/rect',
  Prüfen: 'core/check',
  Merkkästen: 'content/merk',
  Stufen: 'training/levels',
  Speicher: 'data/store',
  Statistik: 'data/stats',
  'Sitzung & Ablauf': 'training/session',
  Navigation: 'app/router',
  Übersicht: 'views/dashboard',
  Training: 'views/training',
  'Arbeitsblatt-Generator': 'views/worksheet',
  Wissen: 'views/knowledge',
  Einstellungen: 'views/settings',
  'Tooltip, Toast, Palette': 'ui/overlays',
  Aktionen: 'app/actions',
  Start: 'main',
};
// Feinere Aufteilung des Abschnitts «Grundlagen»
const NAME_MODULE = {
  $: 'core/dom', $$: 'core/dom',
  N: 'core/constants', COL: 'core/constants', VARS: 'core/constants', DAY: 'core/constants',
  R: 'core/rng', mulberry: 'core/rng', rnd: 'core/rng', pick: 'core/rng', shuffle: 'core/rng', pr: 'core/rng',
  num: 'core/algebra', snum: 'core/algebra', MI: 'core/algebra', Nn: 'core/algebra', sg: 'core/algebra', lin: 'core/algebra',
  tri: 'core/algebra', bin: 'core/algebra', prod: 'core/algebra', pairsOf: 'core/algebra',
  ICON: 'ui/icons', ic: 'ui/icons', CK: 'ui/icons', tri3: 'ui/icons',
  // Generator-Logik ohne DOM in eigenes, testbares Modul
  GT: 'core/worksheet', GINS: 'core/worksheet', GK: 'core/worksheet', GDEF: 'core/worksheet', readG: 'core/worksheet',
  gq: 'core/worksheet', gItems: 'core/worksheet',
};

const sf = ts.createSourceFile('legacy.js', src, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
const host = ts.createCompilerHost({ allowJs: true });
const orig = host.getSourceFile;
host.getSourceFile = (f, ...a) => (f === 'legacy.js' ? sf : orig(f, ...a));
const program = ts.createProgram(['legacy.js'], { allowJs: true, noLib: false, target: ts.ScriptTarget.ES2022 }, host);
const checker = program.getTypeChecker();
const realSf = program.getSourceFile('legacy.js');

// Abschnitte über die Marker-Kommentare finden
const markers = [...src.matchAll(/\/\* ═+ (.+?) ═+/g)].map((m) => ({ pos: m.index, name: m[1].trim() }));
const sectionAt = (pos) => { let s = markers[0].name; for (const m of markers) if (m.pos <= pos) s = m.name; return s; };

const stmts = realSf.statements.map((st) => {
  const decl = [];
  let isLet = false;
  if (ts.isVariableStatement(st)) {
    isLet = !(st.declarationList.flags & ts.NodeFlags.Const);
    for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) decl.push(d.name.text);
  } else if (ts.isFunctionDeclaration(st) && st.name) decl.push(st.name.text);
  const start = st.getStart(realSf);
  const section = sectionAt(start);
  let mod = SECTION_MODULE[section];
  if (!mod) throw new Error('Unbekannter Abschnitt: ' + section);
  if (decl.length && NAME_MODULE[decl[0]]) mod = NAME_MODULE[decl[0]];
  return { st, decl, isLet, mod, isDecl: decl.length > 0, start, end: st.getEnd() };
});

// Symbol -> deklarierendes Statement
const symOwner = new Map();
for (const s of stmts) {
  if (ts.isVariableStatement(s.st)) for (const d of s.st.declarationList.declarations) symOwner.set(checker.getSymbolAtLocation(d.name), { name: d.name.text, s });
  else if (ts.isFunctionDeclaration(s.st) && s.st.name) symOwner.set(checker.getSymbolAtLocation(s.st.name), { name: s.st.name.text, s });
}

// Verweise sammeln
for (const s of stmts) {
  s.refs = [];
  const visit = (n) => {
    if (ts.isShorthandPropertyAssignment(n)) {
      const sym = checker.getShorthandAssignmentValueSymbol(n);
      const o = sym && symOwner.get(sym);
      if (o) s.refs.push({ node: n.name, owner: o, shorthand: true });
    } else if (ts.isIdentifier(n)) {
      const p = n.parent;
      const isDeclName = (ts.isVariableDeclaration(p) || ts.isFunctionDeclaration(p)) && p.name === n && p.parent && (p.parent.parent === s.st || p === s.st);
      if (!isDeclName && !(ts.isPropertyAccessExpression(p) && p.name === n) && !(ts.isPropertyAssignment(p) && p.name === n) && !ts.isShorthandPropertyAssignment(p)) {
        const sym = checker.getSymbolAtLocation(n);
        const o = sym && symOwner.get(sym);
        if (o) s.refs.push({ node: n, owner: o, shorthand: false });
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(s.st);
}

// Veränderliche Top-Level-Variablen, die modulübergreifend benutzt werden -> gemeinsamer Zustand `app`
const shared = new Map();
for (const s of stmts) for (const r of s.refs) if (r.owner.s.isLet && r.owner.s.mod !== s.mod) shared.set(r.owner.name, r.owner.s);
console.log('gemeinsamer Zustand:', [...shared.keys()].join(', '));

const modules = new Map();
const M = (m) => { if (!modules.has(m)) modules.set(m, { decls: [], inits: [], imports: new Map() }); return modules.get(m); };

const rel = (from, to) => { let r = path.relative(path.dirname(from), to); if (!r.startsWith('.')) r = './' + r; return r; };

for (const s of stmts) {
  const mod = M(s.mod);
  // Text mit umgeschriebenen Verweisen
  const edits = [];
  for (const r of s.refs) {
    const n = r.owner.name;
    if (shared.has(n)) {
      edits.push({ a: r.node.getStart(realSf), b: r.node.getEnd(), t: r.shorthand ? `${n}:app.${n}` : `app.${n}` });
      mod.imports.set('app', 'app/state');
    } else if (r.owner.s.mod !== s.mod) {
      mod.imports.set(n, r.owner.s.mod);
    }
  }
  let text = src.slice(s.start, s.end);
  edits.sort((x, y) => y.a - x.a);
  for (const e of edits) text = text.slice(0, e.a - s.start) + e.t + text.slice(e.b - s.start);
  // Kommentare direkt vor dem Statement mitnehmen (ausser Abschnittsmarker)
  const lead = ts.getLeadingCommentRanges(src, s.st.pos) || [];
  const comments = lead.map((c) => src.slice(c.pos, c.end)).filter((c) => !/═{5}/.test(c)).join('\n');
  if (s.isDecl && s.decl.some((n) => shared.has(n))) {
    // let x = init;  ->  app.x = init;  (Initialisierung im init()-Block des Moduls)
    const st = s.st;
    for (const d of st.declarationList.declarations) {
      const n = d.name.text;
      if (shared.has(n)) { if (d.initializer) mod.inits.push(`app.${n}=${src.slice(d.initializer.getStart(realSf), d.initializer.getEnd())};`); mod.imports.set('app', 'app/state'); }
      else mod.decls.push(`export let ${n}${d.initializer ? '=' + src.slice(d.initializer.getStart(realSf), d.initializer.getEnd()) : ''};`);
    }
    // Verweise im Initialisierer wurden oben nicht umgeschrieben (Text neu zusammengesetzt) -> grob prüfen
  } else if (s.isDecl) {
    mod.decls.push((comments ? comments + '\n' : '') + 'export ' + text);
  } else {
    mod.inits.push((comments ? comments + '\n' : '') + text);
  }
}

// Dateien schreiben
const order = [...new Set(stmts.map((s) => s.mod))];
for (const [m, info] of modules) {
  const file = `src/${m}.ts`;
  const groups = new Map();
  for (const [name, from] of info.imports) { if (from === m) continue; if (!groups.has(from)) groups.set(from, []); groups.get(from).push(name); }
  const imp = [...groups].sort().map(([from, names]) => `import { ${names.sort().join(', ')} } from '${rel('src/' + m, 'src/' + from)}';`).join('\n');
  let out = imp + (imp ? '\n\n' : '') + info.decls.join('\n');
  if (info.inits.length) out += `\n\nexport function init(): void {\n${info.inits.join('\n')}\n}\n`;
  fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, file), out + '\n');
}
// gemeinsamer Zustand
const st = [...shared.keys()].map((n) => `  ${n}: undefined as any,`).join('\n');
fs.writeFileSync(path.join(ROOT, 'src/app/state.ts'), `/** Gemeinsamer, veränderlicher Zustand der App. */\nexport const app = {\n${st}\n};\n`);
fs.writeFileSync(path.join(ROOT, 'tools/init-order.json'), JSON.stringify(order.filter((m) => modules.get(m).inits.length)));
console.log('Module:', [...modules.keys()].join(', '));
console.log('init-Reihenfolge:', order.filter((m) => modules.get(m).inits.length).join(' → '));
