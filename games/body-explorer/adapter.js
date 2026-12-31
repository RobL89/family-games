// Body Explorer adapter: connects the maker's page (original.html, never edited) to the wrapper.
// The wrapper adds this file to the page once its HTML has been read (P67). Opened on its own,
// original.html runs without it, as it was made (GC5).
//
// What it does: sound off (P67, GC7). "Read to me" says nothing and the animations' sounds are
// silent. The game's own sound button also starts switched off, so what it shows is true.
// It saves nothing: it's a place to explore, with no levels, players or progress.

import { connect } from '../../shared/bridge.js';
import { soundOff } from '../_common/sound-off/sound-off.js';

connect().onStart((start) => {
  if (start.standalone || start.sound !== false) return;
  soundOff();
  if (window.BX && window.BX.sound) window.BX.sound.on = false; // the game's own switch (v2/story.js)
});
