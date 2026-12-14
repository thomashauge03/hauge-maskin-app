/* Flere vinduer samtidig, for eksempel ett på hver skjerm. Kjøres med `npm test`. */

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const les = (f) => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const MAIN = les('main.js');
const PRELOAD = les('preload.js');
const RENDERER = les('renderer.js');
const HTML = les('index.html');

test('appen har fortsatt bare én prosess, men kan ha flere vinduer', () => {
  assert.match(MAIN, /if \(!app\.requestSingleInstanceLock\(\)\) \{\s+app\.quit\(\);/);
  assert.match(MAIN, /const vinduer = new Set\(\);/);
  assert.match(MAIN, /vinduer\.add\(win\);/);
  assert.match(MAIN, /vinduer\.delete\(win\);/);
});

test('bare hovedvinduet skjules i systemstatusfeltet; et ekstra vindu lukkes helt', () => {
  assert.match(MAIN, /win\.on\('close', \(e\) => \{\s+(\/\/.*\s+)*if \(win !== mainWindow\) return;/);
});

test('lukkes hovedvinduet helt, tar et annet åpent vindu over', () => {
  assert.match(MAIN, /if \(mainWindow === win\) mainWindow = vinduer\.values\(\)\.next\(\)\.value \|\| null;/);
});

test('minimer, maksimer og lukk virker på vinduet knappen står i', () => {
  for (const kanal of ['window:minimize', 'window:maximize', 'window:close']) {
    assert.match(MAIN, new RegExp("ipcMain\\.handle\\('" + kanal + "', \\(e\\) => [\\s\\S]{0,40}vinduFor\\(e\\)"), kanal);
  }
  assert.doesNotMatch(MAIN, /dialog\.show(Open|Save)Dialog\(mainWindow/);
});

test('det som gjelder alle vinduer, sendes til alle', () => {
  assert.match(MAIN, /tilAlle\('attach:changed', vedlegg\)/);
  assert.match(MAIN, /tilAlle\('innboks:tilstand'/);
  assert.match(MAIN, /const send = \(channel, payload\) => \{[\s\S]{0,200}tilAlle\(channel, payload\);/);
});

test('en lagring deles med de andre vinduene, men ikke hvilken side vinduet viser', () => {
  assert.match(MAIN, /ipcMain\.handle\('data:save', \(e, data\) => \{\s+const ok = writeData\(data\);\s+delData\(data, vinduFor\(e\)\);/);
  assert.match(MAIN, /tilAlle\('data:endret', data, fra\);/);
  assert.match(MAIN, /settings: \{ \.\.\.data\.settings, activeId: null \}/);
  assert.match(PRELOAD, /onDataEndret: \(cb\) => ipcRenderer\.on\('data:endret'/);
  // Vinduet som tar imot, lagrer ikke selv (det ville sendt lista i ring) og beholder sin egen side.
  const m = /window\.hm\.onDataEndret\(\(ny\) => \{([\s\S]*?)\n\}\);/.exec(RENDERER);
  assert.ok(m, 'fant ikke onDataEndret i renderer.js');
  assert.doesNotMatch(m[1], /persist\(/);
  assert.doesNotMatch(m[1], /activeId = (ny|data)\./);
});

test('kanalene for hovedvinduet godtar alle appvinduene, men ingen faner', () => {
  assert.match(MAIN, /const fraHovedvinduet = \(e\) => !!vinduFor\(e\);/);
  assert.match(MAIN, /return win && vinduer\.has\(win\) && !win\.isDestroyed\(\) \? win : null;/);
});

test('«Åpne i …» fra Innboks åpner siden i vinduet Innboks står i', () => {
  assert.match(MAIN, /const host = e\.sender\.hostWebContents;/);
});

test('nytt vindu: knapp, Ctrl+Shift+N, shift- eller midtklikk i menyen, statusfeltet og oppgavelinja', () => {
  assert.match(HTML, /id="btnNyttVindu"/);
  assert.match(RENDERER, /\$\('btnNyttVindu'\)\.addEventListener\('click', \(\) => window\.hm\.nyttVindu\(\)\);/);
  // Ctrl+Shift+N må sjekkes før Ctrl+N, som lager en ny side.
  assert.match(RENDERER, /if \(e\.ctrlKey && e\.shiftKey && e\.key\.toLowerCase\(\) === 'n'\) \{[^}]*nyttVindu\(\); \}\s+else if \(e\.ctrlKey && e\.key\.toLowerCase\(\) === 'n'\)/);
  assert.match(RENDERER, /if \(e\.shiftKey\) window\.hm\.nyttVindu\(p\.id\);/);
  assert.match(RENDERER, /if \(e\.button === 1\) window\.hm\.nyttVindu\(p\.id\);/);
  assert.match(MAIN, /\{ label: 'Nytt vindu', click: \(\) => nyttVindu\(\) \}/);
  assert.match(MAIN, /if \(argv\.includes\(NYTT_VINDU_FLAGG\)\) return nyttVindu\(\);/);
  assert.match(MAIN, /arguments: NYTT_VINDU_FLAGG/);
});
