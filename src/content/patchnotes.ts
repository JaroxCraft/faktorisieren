/** Changelog (newest first). Shown as a popup in chaos mode and as "Neuigkeiten" in the settings. User-facing, therefore German. HTML allowed. */
export type PatchNote = [version: string, title: string, items: string[]];

export const VERSION = '5.0.0';

export const PATCHNOTES: PatchNote[] = [
  [
    '5.0.0',
    'Richtiges Projekt',
    [
      'Die Seite läuft jetzt auf <b>GitHub Pages</b> und wird bei jeder Änderung automatisch geprüft und veröffentlicht.',
      '<b>Chaos-Modus ein- und ausschaltbar</b>: in der Seitenleiste, in den Einstellungen, über die Befehlssuche oder mit <kbd>?chaos=1</kbd> in der Adresse.',
      'Neu: <b>Einzeldatei zum Herunterladen</b> für Teams, E-Mail und offline.',
      'Unter der Haube: TypeScript, aufgeteilte Module, automatische Tests (Rechenlogik, Arbeitsblätter, Bedienung, Sandbox).',
      'Fix: Arbeitsblätter mit gleicher Blatt-Nummer stören den übrigen Zufall nicht mehr.',
      'Chaos: Popups warten kurz, wenn du gerade klickst oder tippst. Das TV verdeckt den Chaos-Schalter nicht mehr.',
    ],
  ],
  [
    '4.3.0',
    'Rechti wird frei',
    [
      'Chaos-Regler entfernt: <b>immer Stufe 11</b>. Unten links bleiben nur 🔊 Ton, 🎵 Musik und 📜 Patchnotes.',
      'Rechti lässt sich <b>überall hinziehen</b>: Maus, Finger oder Pfeiltasten (mit Shift in grossen Schritten).',
      'Rechti ist <b>skalierbar</b>: gelbe Ecke ziehen, Mausrad, zwei Finger oder <kbd>+</kbd>/<kbd>−</kbd>. Von 48 px bis 90 % des Bildschirms.',
      'Nach dem Ziehen gibt es keinen Witz, beim Klicken schon. Die Sprechblase folgt Rechti.',
      'Gross gezogen ist Rechti absichtlich pixelig (Retro!).',
    ],
  ],
  [
    '4.2.0',
    'Brainrot-Update',
    [
      '<b>Brainrot-TV</b>: Runner im Subway-Surfers-Stil (eigene Grafik), Seife schneiden und eine <b>Hydraulikpresse</b>, die Terme faktorisiert.',
      'Wo erlaubt: <b>echte YouTube-Videos</b> (offizieller Subway-Surfers-Kanal, Seifen-ASMR). Ein Wächter schaltet automatisch auf die eigene Version, falls sie blockiert sind.',
      '<b>Aura-Zähler</b>: +100 × Serie bei richtig, −50 bei falsch.',
      'Neue Geräusche: Bass-Boom, Airhorn, Münzen, Ente, Pfeife, Kassen-Klingeln, Boing, Modem, Seifen-Knirschen, Trommelwirbel, Tipp- und Hover-Klicks, Rechti brabbelt.',
      'Sprachausgabe: «Sheesh!», «Bruh.», «Skibidi! Stufe geschafft!»',
      '<b>Chiptune-Hintergrundmusik</b> (🎵 zum Abschalten).',
      'Fix: Die Reaktion auf falsche Antworten kam doppelt.',
      'Fix: Ein Namenskonflikt konnte das ganze Chaos lahmlegen.',
      'Fix: Das TV verdeckt keine Knöpfe mehr, Sprechblasen blockieren keine Klicks.',
    ],
  ],
  [
    '4.1.0',
    'Läuft auch in Teams',
    [
      'Funktioniert in Sandboxen (Teams, Vorschau-Fenster). Vorher blieb dort die Startseite leer.',
      'Speichern im Browser ist jetzt <b>optional</b> (Einstellungen), standardmässig aus.',
      'Neu: <b>Fortschritt-Code</b> zum Kopieren und Einfügen statt Datei-Export und -Import.',
      'Drucken und Kopieren zeigen einen Ersatzweg, wenn sie blockiert sind.',
      'Navigation geht ohne Adresszeile, Schriften laden ohne die Seite aufzuhalten.',
    ],
  ],
  [
    '4.0.0',
    'CHAOS',
    [
      'Regenbogen-Hintergrund, Comic-Schrift, Regenbogen-Ränder, wackelnde Knöpfe.',
      'Bleistift-Mauszeiger mit Spur, «POW!» bei jedem Klick, Nachrichtenband, Besucherzähler.',
      '6 selbst gebaute GIFs: «Im Bau seit 1999», drehendes x², «NEU!», «WOW!», Brief und <b>Rechti</b>.',
      'Rechti, das Maskottchen, erzählt Mathe-Witze.',
      'Richtig: Konfetti, riesige Wörter, Glockenspiel. Falsch: Wackeln, Posaune, Emoji-Regen.',
      'Popups: Keks-Banner, 1&nbsp;000&nbsp;000. Besucher, Newsletter, «Bist du noch da?», «WAAARTE!», Windows-98-Fehler.',
      'Tab-Titel bettelt, Tab-Symbol wechselt, Konami-Code startet ULTRA-DISCO.',
      'Gedruckte Arbeitsblätter bleiben sauber.',
    ],
  ],
  [
    '3.1.0',
    'Ruhiger',
    [
      'Übersicht mit <b>einer</b> Hauptaktion: «Als Nächstes».',
      'Nur noch 3 Kennzahlen, Statistik unter «Mehr Statistik» eingeklappt.',
      'Schmale Stufenleiste im Training, Arbeitsblatt-Optionen unter «Weitere Optionen».',
    ],
  ],
  [
    '3.0.0',
    'Dashboard',
    [
      '<b>Übersicht</b>: Kennzahlen, Stufen mit den letzten 10 Ergebnissen, häufigste Fehler, Aktivität, Verlauf.',
      '<b>Training</b>: 7 Stufen, Smart-Mix nach deinen Schwächen, Wiederholen nach 10 Min, 1, 3 und 7 Tagen.',
      '<b>Arbeitsblatt-Generator</b>: 7 Aufgabentypen, auch mit Minus, Blatt-Nummer, A4-Druck mit Lösungen, Online lösen.',
      '<b>Wissen</b>: Rechteck-Labor, Zerlegungs-Rechner, Quadratzahlen, alle Merkkästen.',
      'Befehlssuche (<kbd>Ctrl</kbd>&nbsp;<kbd>K</kbd>), Tastenkürzel, Tooltips, Beispieldaten, Rückgängig.',
    ],
  ],
  [
    '2.0.0',
    'Feinschliff',
    [
      'Das Rechteck wächst beim Eintippen sichtbar mit.',
      'Rückmeldungen mit Rahmen und Icon, gezeichnete Icons statt Zeichen.',
      'Knöpfe reagieren auf Druck, Merkkasten bleibt stehen, Cursor springt ins nächste Feld.',
      'Dunkelmodus, eigene Markierfarbe, «Bewegung reduzieren» wird beachtet.',
    ],
  ],
  [
    '1.0.0',
    'Original',
    [
      '«Faktorisieren üben»: 7 Stufen mit Rechteck, Zerlegen, Produkt-Summen-Trick, Quadrat, Fehlerdetektiv, Faktorisieren und Profi-Stufe.',
    ],
  ],
];

/** What has not been verified (yet). */
export const KNOWN_ISSUES: string[] = [
  'In echtem Teams nicht getestet, nur in einer nachgestellten Sandbox.',
  'Zwei-Finger-Zoom von Rechti nur simuliert, nicht auf einem echten Gerät ausprobiert.',
];
