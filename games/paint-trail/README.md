# Paint Trail

An artifact game for about 4 to 8: colour by number, on a journey across ten floating islands. Each block of a hidden picture holds a number or a sum; the child picks the paint with the answer and taps the block. Ten lands (farm, bay, dinosaurs, Egypt, space, snow, pirates, castle, safari, robots), ten pictures in each, from numbers to 10 up to times tables and sharing. Each finished picture brings colour back to that part of the island. Where it came from (link, version, date taken) is its `source` in `games.json`.

**Files:**
- The maker's game, exactly as she made it, never edited: `original.html` (her `index.html`), the map (`map-tall.webp`, `map-wide.webp` and their `-land.png` outlines), the scenes behind the painting (`land-tall-0` to `9.webp`, `land-wide-0` to `9.webp`), `jspdf.umd.min.js` (for her Print button) and `map-maker.txt` (the code that made the pictures). Taken as a ZIP (P87); the page title ends "(Copy)", from how it was taken (P69). Her own notes for editing it are at the top of `original.html`.
- `adapter.js`: connects it to the wrapper (P67).
- `game.json`, `icon.svg`, this README.

**What it needs from the launcher:** **who's playing** and **sound on or off**. With sound off, the adapter silences its sounds (`games/_common/sound-off/`, P67).

**What else the adapter does (P94):** each child has their own journey, and it follows them between devices. The game keeps one journey on the device (its own key `paintTrail.save.v1`) and leaves players to the launcher; the adapter swaps in this child's as the page opens (reloading once if it had to change) and passes it on with `games/_common/keep-progress/` (P77). A child new to the game is asked "Where shall we start?".

**Its own rules:**
- No timer, no lives. A wrong colour makes a splat that fades, and the chameleon shows a picture to help, never the answer. One splat or fewer earns a gold star.
- Pictures before words: nothing is read aloud.
- A land opens when the one before is finished; the starting place opens the earlier ones too.
- **Grown-ups** (on the map, code 1234): open every land, colour all the islands, change the starting place, or start again. These are saved in that child's journey only.
- **Print** (on the painting screen) saves an A4 PDF of the puzzle, with its colour key and no answer picture. In claude.ai it uses claude.ai's downloads; here the adapter saves it as an ordinary download (P95).
- **Full screen** hides the wrapper's bar until it's pressed again.
- Needs the internet only for its fonts (Google Fonts); without them it uses other fonts.

**Levels and rounds:** its own: ten lands of ten pictures, new pictures and sums each time round, all in the child's journey.

**Running on its own:** `original.html` opened directly is the maker's game, with no adapter.

**Release check:** `tools/tests/games/paint-trail/check.py`.
