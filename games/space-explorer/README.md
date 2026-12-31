# Space Explorer

An artifact game: an interactive guide to space, like a science museum. It has a zoomable space map with fact cards, the life of a star, the Earth, Moon and Sun in 3D, and the Solar System in 3D at today's real positions. Where it came from (link, version, date taken) is its `source` in `games.json`.

It has the new look of 31 December 2026 (P97): realistic planets, stars and galaxies, built on Rob's wife's version of that day, with everything hers says and does still in it.

**Files:**
- `original.html`: the page exactly as its maker made it. Never edited. Its own notes for editors are at the top of the file.
- `textures/`: its 61 pictures (16 MB), exactly as made. The page looks for them beside itself, so the folder stays here. The planet maps are by Solar System Scope (CC BY 4.0) and NASA; the credit line in the page has to stay.
- `adapter.js`: connects it to the wrapper (P67).
- `game.json`, `icon.svg`, this README.

**What it needs from the launcher:** only **sound on or off**. Since her version of 2026-12-31 the page speaks by itself when things are tapped; with sound off, the adapter silences all of it (`games/_common/sound-off/`, P67), and the star story still moves on.

**What else the adapter does:** "Find me" sets the place to London, England, by pressing the game's own London button, and never asks the device for its location (P71).

**Its own rules:**
- Four views, each with its own link: `#space`, `#life-of-a-star`, `#earth-moon-sun` and `#explore-space`.
- **"My place"** is kept on the device (its own key `spaceExplorer.place`). The default is London; the child can pick another town or type numbers.
- **Needs the internet** for:
  - its 3D library (three.js r128, from cdnjs)
  - its fonts (Google Fonts)

  The file can't be changed to use local copies.
- The ISS position uses orbit data from 8 November 2026, which drifts after a few weeks; once it is 25 days old the card says its spot is a guess (the maker's note).

**On different devices** (its maker's notes): phones and tablets get a lighter version by themselves, and a device without WebGL 2 gets the earlier 3D views. Explore space shows a loading screen, then an opening shot with a Skip button.

**Levels and rounds:** none. It's a place to explore, and it saves nothing through the wrapper.

**Running on its own:** `original.html` opened directly is the maker's page, with no adapter.

**Release check:** `tools/tests/games/space-explorer/check.py`. It visits the map and star story at the three sizes, opens both 3D views once (at all three sizes with `FG_ALL_3D=1`, which takes many minutes without a graphics card), looks for missing pictures, checks the chosen town is kept, and counts what the page says aloud with sound on and off; its 3D views need `FG_THREE_JS` (see `tools/tests/games/harness.py`).
