"""Space Explorer release check (contract 0.4, GC7), through the wrapper with its adapter.
See ../harness.py for how to run it (set FG_THREE_JS to check the 3D views). Ends "PASS n of n".
It has no rounds: it's a place to explore, so the check visits each of its four views instead."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import BASE, SIZES, SOUND_STATE, Check  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

# The new 3D views (from 2026-12-31) get ready behind a loading screen, slowly on a computer with no
# graphics card, so wait for it to go: xLoad in Explore space, e3Load in Earth and Moon.
# At all three sizes they take many minutes here, so that part runs only with FG_ALL_3D=1; part 2 always
# opens both once.
ALL_3D = os.environ.get('FG_ALL_3D') == '1'
READY = "id => { const e = document.getElementById(id); return !!e && (e.hidden || getComputedStyle(e).display === 'none'); }"
LOADERS = {'explore-space': 'xLoad', 'earth-moon-sun': 'e3Load'}


def show(pg, f, view):
    f.evaluate(f"location.hash = '{view}'"); pg.wait_for_timeout(1500)
    if view in LOADERS:
        f.wait_for_function(READY, arg=LOADERS[view], timeout=240000)
        pg.wait_for_timeout(1500)


OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fg-space-explorer'
c = Check('space-explorer', OUT)

with sync_playwright() as pw:
    browser = pw.chromium.launch()

    # 1. The four views at the three sizes.
    for name, w, h, mobile in SIZES:
        ctx, pg = c.page(browser, w, h, mobile)
        pg.set_default_timeout(180000)
        missing, pics = [], set()
        pg.on('response', lambda r: (pics.add(r.url) if '/textures/' in r.url else None,
                                     missing.append(f'{r.status} {r.url}') if r.status >= 400 and '127.0.0.1' in r.url else None))
        fr, f = c.open_game(pg)
        c.check(f'{name}: adapter added once', f.evaluate("document.querySelectorAll('script[data-fg-adapter]').length") == 1)
        c.check(f'{name}: the space map shows', fr.locator('#mapCanvas').is_visible())
        c.fits_under_bar(pg, name, w, h)
        c.check(f'{name}: nothing wider than the screen', f.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
        pg.screenshot(path=f'{OUT}/1-{name}-map.png')
        views = ['life-of-a-star'] + (['earth-moon-sun', 'explore-space'] if c.three and ALL_3D else [])
        for view in views:
            show(pg, f, view)
            pg.screenshot(path=f'{OUT}/2-{name}-{view}.png')
        c.check(f'{name}: its views open', f.evaluate('location.hash') == '#' + views[-1], f.evaluate('location.hash'))
        c.check(f'{name}: its pictures load, none missing', len(pics) > 5 and not missing, (len(pics), missing[:4]))
        c.check(f'{name}: sound on is left alone', not f.evaluate(SOUND_STATE)['flag'])
        ctx.close()
    if not c.three:
        print('(3D views skipped: FG_THREE_JS not set)')

    # 2. "Find me" sets London, England (P71), without asking for the device's location.
    if c.three:
        ctx, pg = c.page(browser, 640, 600)
        pg.set_default_timeout(180000)
        gone = []
        pg.on('response', lambda r: gone.append(f'{r.status} {r.url}') if r.status >= 400 and '127.0.0.1' in r.url else None)
        ctx.grant_permissions([])  # a location request would be refused, not answered
        fr, f = c.open_game(pg)
        f.evaluate("localStorage.setItem('spaceExplorer.place', JSON.stringify({ name: 'Glasgow', lat: 55.86, lon: -4.25 }))")
        show(pg, f, 'earth-moon-sun')
        c.check('Earth and Moon opens', f.evaluate("document.querySelectorAll('#stage3d canvas').length") > 0 and not fr.locator('#viewEarth .gl-fail').is_visible())
        show(pg, f, 'explore-space')
        c.check('Explore space opens', not fr.locator('#xFail').is_visible())
        c.check('the 3D views\' pictures load, none missing', not gone, gone[:4])
        if fr.locator('#xSkip').is_visible():
            fr.locator('#xSkip').click()  # the opening shot
        f.wait_for_function("!document.querySelector('.intro')", timeout=180000)
        fr.locator('#xPlace').click(); pg.wait_for_timeout(200)
        fr.locator('#xFind').click(); pg.wait_for_timeout(400)
        place = f.evaluate("JSON.parse(localStorage.getItem('spaceExplorer.place'))")
        c.check('Find me sets London', place and place['name'] == 'London' and abs(place['lat'] - 51.51) < .01, place)
        c.check('Find me closes the place box', not fr.locator('#xPlaceBox').is_visible())
        # A town chosen by the child is still there after ⌂ Home and opening the game again.
        fr.locator('#xPlace').click(); pg.wait_for_timeout(300)
        towns = fr.locator('#xPlaces button')
        c.check('London is the first town', towns.first.inner_text().strip() == 'London')
        town = towns.nth(1).inner_text().strip(); towns.nth(1).click(); pg.wait_for_timeout(500)
        pg.locator('.wbar a, .wbar button').first.click(); pg.wait_for_selector('.home', timeout=30000)
        c.check('Home goes back to the launcher', pg.locator('[data-g="kriss-kross"]').count() == 1)
        fr, f = c.open_game(pg)
        kept = f.evaluate("JSON.parse(localStorage.getItem('spaceExplorer.place'))")
        c.check('the chosen town is kept', kept and kept['name'] == town, (town, kept))
        ctx.close()

    # 3. Her page speaks by itself as things are tapped (since 2026-12-31), so count what really reaches
    # the browser's voice: some with sound on, none with sound off (P67). The star story must still
    # carry on in silence, because it waits for each part's speech to end.
    COUNT = """if (window.SpeechSynthesis) { window.__said = 0; const real = SpeechSynthesis.prototype.speak;
      SpeechSynthesis.prototype.speak = function (u) { window.__said++; return real.call(this, u); }; }"""
    for muted in (False, True):
        label = 'sound off' if muted else 'sound on'
        ctx, pg = c.page(browser, 1366, 768, muted=muted)
        ctx.add_init_script(COUNT)
        fr, f = c.open_game(pg)
        if muted:
            quiet = f.evaluate("""() => { const ctx = new AudioContext(); const q = ctx.destination instanceof GainNode && ctx.destination.gain.value === 0;
              ctx.close(); return { flag: !!window.__fgSoundOff, quietAudio: q }; }""")
            c.check('sound off: sound is silenced', quiet['flag'] and quiet['quietAudio'], quiet)
        fr.locator('#things button', has_text='Saturn').first.click(); pg.wait_for_timeout(1500)
        said = f.evaluate('window.__said')
        c.check(f'{label}: tapping a planet shows its card', 'Saturn' in fr.locator('#cardTitle').inner_text())
        c.check(f'{label}: tapping a planet ' + ('says nothing' if muted else 'speaks'), said == 0 if muted else said > 0, said)
        f.evaluate("location.hash = 'life-of-a-star'"); pg.wait_for_timeout(800)
        f.evaluate('window.__said = 0')
        fr.locator('#sNext').click(); pg.wait_for_timeout(300)
        if fr.locator('#sRead').get_attribute('aria-pressed') != 'true':
            fr.locator('#sRead').click()
        fr.locator('#sPrev').click(); pg.wait_for_timeout(600)
        said = f.evaluate('window.__said')
        c.check(f'{label}: the star story ' + ('says nothing' if muted else 'speaks by itself'), said == 0 if muted else said > 0, said)
        if muted:
            pos = "document.querySelector('#sScrub').getAttribute('aria-valuetext')"
            before = f.evaluate(pos)
            if fr.locator('#sPlay').get_attribute('aria-label') != 'Pause':
                fr.locator('#sPlay').click()
            pg.wait_for_timeout(12000)
            c.check('sound off: the star story still moves on', f.evaluate(pos) != before, (before, f.evaluate(pos)))
            c.check('sound off: still nothing said', f.evaluate('window.__said') == 0)
        ctx.close()

    # 4. Running on its own (GC5): the maker's page, no adapter.
    ctx, pg = c.page(browser, 1366, 768)
    pg.goto(BASE + 'games/space-explorer/original.html'); pg.wait_for_timeout(2000)
    c.check('runs on its own, as its maker made it', pg.locator('#mapCanvas').is_visible() and pg.locator('script[data-fg-adapter]').count() == 0)
    ctx.close()
    browser.close()

sys.exit(0 if c.finish() else 1)
