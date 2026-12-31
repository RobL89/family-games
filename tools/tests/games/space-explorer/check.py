"""Space Explorer release check (contract 0.4, GC7), through the wrapper with its adapter.
See ../harness.py for how to run it (set FG_THREE_JS to check the 3D views). Ends "PASS n of n".
It has no rounds: it's a place to explore, so the check visits each of its four views instead."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import BASE, SIZES, SOUND_STATE, Check  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fg-space-explorer'
c = Check('space-explorer', OUT)

with sync_playwright() as pw:
    browser = pw.chromium.launch()

    # 1. The four views at the three sizes.
    for name, w, h, mobile in SIZES:
        ctx, pg = c.page(browser, w, h, mobile)
        fr, f = c.open_game(pg)
        c.check(f'{name}: adapter added once', f.evaluate("document.querySelectorAll('script[data-fg-adapter]').length") == 1)
        c.check(f'{name}: the space map shows', fr.locator('#mapCanvas').is_visible())
        c.fits_under_bar(pg, name, w, h)
        c.check(f'{name}: nothing wider than the screen', f.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
        pg.screenshot(path=f'{OUT}/1-{name}-map.png')
        views = ['life-of-a-star'] + (['earth-moon-sun', 'explore-space'] if c.three else [])
        for view in views:
            f.evaluate(f"location.hash = '{view}'"); pg.wait_for_timeout(1500)
            pg.screenshot(path=f'{OUT}/2-{name}-{view}.png')
        c.check(f'{name}: its views open', f.evaluate('location.hash') == '#' + views[-1], f.evaluate('location.hash'))
        c.check(f'{name}: sound on is left alone', not f.evaluate(SOUND_STATE)['flag'])
        ctx.close()
    if not c.three:
        print('(3D views skipped: FG_THREE_JS not set)')

    # 2. "Find me" sets London, England (P71), without asking for the device's location.
    if c.three:
        ctx, pg = c.page(browser, 1366, 768)
        ctx.grant_permissions([])  # a location request would be refused, not answered
        fr, f = c.open_game(pg)
        f.evaluate("localStorage.setItem('spaceExplorer.place', JSON.stringify({ name: 'Glasgow', lat: 55.86, lon: -4.25 }))")
        f.evaluate("location.hash = 'explore-space'"); pg.wait_for_timeout(1500)
        fr.locator('#xPlace').click(); pg.wait_for_timeout(200)
        fr.locator('#xFind').click(); pg.wait_for_timeout(400)
        place = f.evaluate("JSON.parse(localStorage.getItem('spaceExplorer.place'))")
        c.check('Find me sets London', place and place['name'] == 'London' and abs(place['lat'] - 51.51) < .01, place)
        c.check('Find me closes the place box', not fr.locator('#xPlaceBox').is_visible())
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
        f.evaluate("location.hash = 'life-of-a-star'"); pg.wait_for_timeout(800)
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
