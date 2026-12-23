// Paint Trail adapter: connects the maker's page (original.html and its files, never edited) to the
// wrapper. The wrapper adds this file to the page once its HTML has been read (P67). Opened on its
// own, original.html runs without it, as the maker made it (GC5).
//
// What it does:
//   1. Each child has their own journey (P94, like P84). The game keeps one journey on the device
//      (its own key paintTrail.save.v1: starting place, finished lands and pictures, the picture
//      being painted) and leaves players to the launcher. So as the page opens, the adapter puts
//      this child's journey in the game's key (or none, so a child new to this device is asked
//      "Where shall we start?") and reloads the page once if it had to change it, because the game
//      reads its save as it opens. It notes on the device whose journey is in the game's key
//      (fg.paintTrail.owner) and keeps each child's copy (fg.paintTrail.save.<child>), so switching
//      children needs nothing from the Sheet.
//   2. The journey follows the child (P77): it's the game's progress for this child, kept by
//      games/_common/keep-progress/, so it goes to the Sheet and is put back on any device where
//      it's newer (P78). The game saves after every block painted; changes are passed on within
//      2 seconds.
//   3. Sound off (P67): its sounds are silent.
//   4. Print works here too (P95). The game makes an A4 PDF of the puzzle and saves it with
//      claude.ai's own downloads (its variable DL); without those it hides its Print button. The
//      adapter gives it an ordinary browser download instead and shows the button. The PDF maker
//      is her own copy beside the page (jspdf.umd.min.js), so no other site is needed.
// Its full-screen button is left as it is: the wrapper's frame allows it.

import { connect } from '../../shared/bridge.js';
import { soundOff } from '../_common/sound-off/sound-off.js';
import { keepProgress, freezeStorage } from '../_common/keep-progress/keep-progress.js';

const KEY = 'paintTrail.save.v1';                 // the game's own save
const OWNER = 'fg.paintTrail.owner';              // whose journey is in KEY on this device
const COPY = (id) => `fg.paintTrail.save.${id}`;  // each child's journey on this device
const RELOADED = 'fg.paintTrail.reloaded';        // sessionStorage: when this adapter last reloaded
const child = new URLSearchParams(location.search).get('player') || '';

const read = (key) => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };
const isJourney = (s) => !!(s && typeof s === 'object' && s.v === 1 && Array.isArray(s.lands));

const fg = connect();

// Puts this child's journey in the game's key, if it isn't there already. Returns false if the page
// is reloading so the game reads it.
function useMine() {
  if (read(OWNER) === child) return true;
  const mine = read(COPY(child));
  try {
    const last = JSON.parse(sessionStorage.getItem(RELOADED) || 'null');
    if (last && last.child === child && Date.now() - last.at < 10000) return true; // just reloaded for this: never loop
    if (isJourney(mine)) localStorage.setItem(KEY, JSON.stringify(mine));
    else localStorage.removeItem(KEY); // new to this device: a new journey
    localStorage.setItem(OWNER, JSON.stringify(child));
    sessionStorage.setItem(RELOADED, JSON.stringify({ child, at: Date.now() }));
  } catch {
    return true; // storage blocked: the game can't save either, so play on as it is
  }
  // The game still has the previous child's journey in memory: ignore its saves until the reload (P82).
  freezeStorage();
  location.reload();
  return false;
}

// The child's progress for keep-progress (P77): their journey, once it's the one in the game's key.
const progress = keepProgress(fg, {
  game: 'paint-trail',
  read() {
    if (read(OWNER) !== child) return null;
    const s = read(KEY);
    if (!isJourney(s)) return null;
    try { localStorage.setItem(COPY(child), JSON.stringify(s)); } catch { /* storage blocked */ }
    return s;
  },
  write(s) {
    if (!isJourney(s)) throw new Error('not a journey');
    localStorage.setItem(KEY, JSON.stringify(s));
    localStorage.setItem(COPY(child), JSON.stringify(s));
    localStorage.setItem(OWNER, JSON.stringify(child));
  },
});

// Swap to this child's journey as soon as the page opens, not after fg:start (which can wait up to
// 3 seconds for the Sheet), so the game never shows the other child's journey (P82).
const inWrapper = child && window.parent !== window;
const ready = inWrapper ? useMine() : true;

// Print (P95): saves a file as an ordinary browser download, in the shape the game expects.
const downloads = {
  async save({ filename, data }) {
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000); // give the browser time to save it
  },
};
function allowPrint() {
  try {
    /* global DL */
    DL = downloads; // the game's own variable; if a later version has no DL this throws and the button stays hidden
    document.getElementById('printBtn').hidden = false;
  } catch { /* no Print in this version */ }
}

fg.onStart((start) => {
  if (start.standalone || !ready) return; // on its own, or reloading
  if (start.sound === false) soundOff();
  allowPrint();
  progress.begin(start.state); // false: a newer journey put back, and the page reloads once
});
