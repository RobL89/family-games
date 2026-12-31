# Body Explorer

An artifact game: a 3D human body to turn, zoom and tap, for about 6 to 7. It has a female and a male body and nine layers (skin, muscles, bones, organs, heart and blood, lungs, digestion, brain and nerves, senses). Tapping a part gives its name, a short text and a "Did you know?" fact. Play runs a layer's animations, with captions and sounds, from the heartbeat to why you get dizzy. Where it came from (link, version, date taken) is its `source` in `games.json`: Rob's wife's artifact.

**Files:**
- The maker's game, exactly as it was made, never edited: `original.html` (its `index.html`), `v2/` (code, words, animations and 3D models) and `data/m-bones.wasm` (the male body's scanned bones). Her artifact also holds 15 other files in `data/` from its first version; its own notes say they aren't used any more, so they were left out. The files were read from Rob's copy of the same version (P98), because claude.ai gives Claude no checksums for an artifact in another person's account. Its own notes for editors are at the top of `original.html`.
- `adapter.js`: connects it to the wrapper (P67).
- `game.json`, `icon.svg`, this README.

**What it needs from the launcher:** only **sound on or off**. With sound off, the adapter silences "Read to me" and the animations' sounds (`games/_common/sound-off/`, P67), and the game's own sound button starts switched off.

**Its own rules:**
- Both bodies wear underwear on the skin layer. Private parts are named simply and factually on the inner layers.
- **"About the 3D models"** credits the scans the bodies are based on (BodyParts3D and the Human Reference Atlas, both CC BY 4.0). The licence needs these credits, so they must stay. Its links open other websites in a new tab.
- That panel also says the models and texts were made and checked by AI, and that no doctor has looked at them.
- **Needs the internet** for its 3D libraries (three.js r128 from cdnjs; two of its helpers and fflate 0.8.2 from jsDelivr) and its fonts (Google Fonts).
- **A big download the first time:** about 13.9 MB for the female body and 14.8 MB for the male. The layer on show comes first and the body's other layers follow in the background; the second body loads only when it's chosen.

**Levels and rounds:** none. It's a place to explore, and it saves nothing.

**Running on its own:** `original.html` opened directly is the game as it was made, with no adapter.

**Release check:** `tools/tests/games/body-explorer/check.py`. It opens every layer of both bodies, plays every animation, taps a part, and counts speech and sounds with sound on and off. It needs `FG_THREE_JS` and `FG_FFLATE_JS` (top of the file) and takes 5 to 6 minutes.
