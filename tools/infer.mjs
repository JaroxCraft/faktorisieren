// Einmaliges Hilfsskript: wendet den TypeScript-Codefix «inferFromUsage» wiederholt auf
// alle impliziten any-Parameter an. Danach werden die restlichen Fehler von Hand behoben.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = path.resolve(import.meta.dirname, '..');
const cfg = ts.getParsedCommandLineOfConfigFile(path.join(ROOT, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
const files = cfg.fileNames.filter((f) => f.includes('/src/'));
const versions = new Map(files.map((f) => [f, 0]));
const texts = new Map(files.map((f) => [f, fs.readFileSync(f, 'utf8')]));
const host = {
  getScriptFileNames: () => files,
  getScriptVersion: (f) => String(versions.get(f) ?? 0),
  getScriptSnapshot: (f) => { const t = texts.get(f) ?? (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : undefined); return t === undefined ? undefined : ts.ScriptSnapshot.fromString(t); },
  getCurrentDirectory: () => ROOT,
  getCompilationSettings: () => cfg.options,
  getDefaultLibFileName: (o) => ts.getDefaultLibFilePath(o),
  fileExists: ts.sys.fileExists, readFile: ts.sys.readFile, readDirectory: ts.sys.readDirectory,
  directoryExists: ts.sys.directoryExists, getDirectories: ts.sys.getDirectories,
};
const ls = ts.createLanguageService(host, ts.createDocumentRegistry());
const CODES = new Set([7006, 7031, 7005, 7034, 7019, 7044, 7008, 7043, 7045, 7046, 7047, 7048, 7049, 7050]);
let applied = 0;
for (let round = 0; round < 40; round++) {
  let changed = false;
  for (const f of files) {
    const diags = ls.getSemanticDiagnostics(f).filter((d) => CODES.has(d.code));
    for (const d of diags) {
      let fixes;
      try { fixes = ls.getCodeFixesAtPosition(f, d.start, d.start + d.length, [d.code], {}, {}); } catch { continue; }
      const fix = fixes.find((x) => x.fixName === 'inferFromUsage');
      if (!fix) continue;
      for (const ch of fix.changes) {
        let t = texts.get(ch.fileName);
        for (const tc of [...ch.textChanges].sort((a, b) => b.span.start - a.span.start)) t = t.slice(0, tc.span.start) + tc.newText + t.slice(tc.span.start + tc.span.length);
        texts.set(ch.fileName, t); versions.set(ch.fileName, versions.get(ch.fileName) + 1);
      }
      applied++; changed = true; break; // Datei neu analysieren
    }
  }
  if (!changed) break;
}
for (const [f, t] of texts) fs.writeFileSync(f, t);
const left = files.flatMap((f) => ls.getSemanticDiagnostics(f));
console.log('angewendete Fixes:', applied, '| verbleibende Fehler:', left.length);
const byCode = {}; for (const d of left) byCode[d.code] = (byCode[d.code] ?? 0) + 1; console.log(byCode);
