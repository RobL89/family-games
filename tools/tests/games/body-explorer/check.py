"""Body Explorer release check (contract 0.4, GC7), through the wrapper with its adapter.
See ../harness.py for how to run it. It has no rounds: it's a place to explore, so the check opens
every layer of both bodies and plays every animation instead. Ends "PASS n of n".

It always needs its libraries, as local copies (npm pack three@0.128.0 fflate@0.8.2, unpacked):
  FG_THREE_JS=<three>/package/build/three.min.js   (its examples/js folder is found from there)
  FG_FFLATE_JS=<fflate>/package/umd/index.js
The 3D is drawn without a graphics card here, so it takes several minutes."""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import BASE, SIZES, THREE_JS, Check  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fg-body-explorer'
FFLATE = os.environ.get('FG_FFLATE_JS', '')
if not THREE_JS or not FFLATE:
    sys.exit('Set FG_THREE_JS and FG_FFLATE_JS (see the top of this file).')
EXAMPLES = os.path.join(os.path.dirname(os.path.dirname(THREE_JS)), 'examples', 'js')
c = Check('body-explorer', OUT)

# Counts what really reaches the browser's voice, and how loud the audio that is played can be.
COUNT = """if (window.SpeechSynthesis) { window.__said = 0; SpeechSynthesis.prototype.speak = function () { window.__said++; }; }
  window.__notes = 0; for (const N of [window.OscillatorNode, window.AudioBufferSourceNode]) { const real = N.prototype.start;
    N.prototype.start = function (...a) { window.__notes++; return real.apply(this, a); }; }"""


def device(browser, w, h, mobile=False, muted=False):
    ctx, pg = c.page(browser, w, h, mobile, muted=muted)
    ctx.route(re.compile(r'https://cdn\.jsdelivr\.net/npm/three@0\.128\.0/examples/js/.*'),
              lambda r: r.fulfill(status=200, content_type='text/javascript',
                                  body=open(os.path.join(EXAMPLES, r.request.url.split('/examples/js/')[1]), encoding='utf-8').read()))
    ctx.route(re.compile(r'https://cdn\.jsdelivr\.net/npm/fflate@0\.8\.2/.*'),
              lambda r: r.fulfill(status=200, content_type='text/javascript', body=open(FFLATE, encoding='utf-8').read()))
    ctx.add_init_script(COUNT)
    return ctx, pg


def shown(f, what, wait=120000):
    """Waits until this body and layer are on show, for example 'f-skin'."""
    try:
        f.wait_for_function('w => document.body.dataset.ready === w', arg=what, timeout=wait)
        return True
    except Exception:
        return False


with sync_playwright() as pw:
    browser = pw.chromium.launch()

    # 1. It opens at the three sizes, clear of the bar, and nothing is wider than the screen.
    for name, w, h, mobile in SIZES:
        ctx, pg = device(browser, w, h, mobile)
        fr, f = c.open_game(pg)
        c.check(f'{name}: adapter added once', f.evaluate("document.querySelectorAll('script[data-fg-adapter]').length") == 1)
        c.check(f'{name}: the body shows', shown(f, 'f-skin'))
        c.fits_under_bar(pg, name, w, h)
        c.check(f'{name}: nothing wider than the screen', f.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
        off = f.evaluate("""[...document.querySelectorAll('#sexF, #sexM, #btnLabels, #btnPlay, #btnReset, #btnSpeak')].filter(b => !b.hidden && b.offsetParent)
          .filter(b => { const r = b.getBoundingClientRect(); return r.top < -1 || r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map(b => b.id)""")
        c.check(f'{name}: its buttons are all on the screen', not off, off)
        c.check(f'{name}: sound on is left alone', not f.evaluate('!!window.__fgSoundOff') and f.evaluate('BX.sound.on'))
        pg.wait_for_timeout(1500)
        pg.screenshot(path=f'{OUT}/1-{name}.png')
        ctx.close()

    # 2. Every layer of both bodies, and every animation, on a PC.
    ctx, pg = device(browser, 1366, 768)
    fr, f = c.open_game(pg)
    shown(f, 'f-skin')
    layers = f.evaluate("[...document.querySelectorAll('#rail .layer')].map(b => b.id.slice(2))")
    c.check('nine layers', len(layers) == 9, layers)
    played = 0
    for sex in ('f', 'm'):
        fr.locator('#sexF' if sex == 'f' else '#sexM').click()
        for layer in layers:
            fr.locator('#L_' + layer).click()
            ok = shown(f, f'{sex}-{layer}')
            c.check(f'{sex} {layer}: opens', ok and f.evaluate('__be.seen().length') > 0)
            pg.wait_for_timeout(300)
            pg.screenshot(path=f'{OUT}/2-{sex}-{layer}.png')
            for p in f.evaluate('__be.plays().map(p => [p.id, p.name])'):
                f.evaluate('id => __be.setPlay(true, false, id)', p[0])
                try:  # its first caption shows, so it's running
                    f.wait_for_function("!document.querySelector('#caption').hidden && document.querySelector('#caption').textContent.trim()", timeout=60000)
                    ran = True
                except Exception:
                    ran = False
                pg.wait_for_timeout(700)
                c.check(f'{sex} {layer}: plays "{p[1]}"', ran)
                played += 1
                if sex == 'f':
                    pg.screenshot(path=f'{OUT}/3-{layer}-{p[0] or "own"}.png')
                f.evaluate('__be.setPlay(false)')
    print(f'({played} animations played, both bodies together)')

    # 3. Tapping a part names it and tells about it.
    fr.locator('#L_skin').click(); shown(f, 'm-skin'); pg.wait_for_timeout(1500)
    before = fr.locator('#cardTitle').inner_text()
    spot = f.evaluate("(() => { const r = document.querySelector('#stage').getBoundingClientRect(); for (let y = .2; y < .9; y += .05) for (let x = .2; x < .8; x += .02) { const X = r.left + r.width * x, Y = r.top + r.height * y; if (document.elementFromPoint(X, Y) && document.elementFromPoint(X, Y).id === 'stage' && __be.under(X, Y).length) return [X, Y]; } return null; })()")
    c.check('the body can be tapped', spot)
    if spot:
        fr.locator('#stage').click(position={'x': spot[0], 'y': spot[1]}); pg.wait_for_timeout(600)
        after = fr.locator('#cardTitle').inner_text()
        c.check('tapping a part shows its card', after and after != before and fr.locator('#cardFact').is_visible(), (before, after))
        pg.screenshot(path=f'{OUT}/4-part.png')
    ctx.close()

    # 4. Sound: "Read to me" and an animation with sounds, with sound on and off (P67). Every sound
    # the page makes goes to its audio context's destination, which sound-off makes silent.
    for muted in (False, True):
        label = 'sound off' if muted else 'sound on'
        ctx, pg = device(browser, 1366, 768, muted=muted)
        fr, f = c.open_game(pg)
        shown(f, 'f-skin')
        fr.locator('#btnSpeak').click(); pg.wait_for_timeout(300)
        fr.locator('#L_blood').click(); shown(f, 'f-blood')
        fr.locator('#btnPlay').click(); pg.wait_for_timeout(500)
        item = fr.locator('#playMenu button', has_text='Heartbeat')
        if item.count() and item.first.is_visible():
            item.first.click()
        pg.wait_for_timeout(9000)
        got = f.evaluate("({ said: window.__fgSoundOff ? 0 : window.__said, notes: window.__notes, own: BX.sound.on, quiet: !BX.sound.ac || (BX.sound.ac.destination instanceof GainNode && BX.sound.ac.destination.gain.value === 0) })")
        if muted:
            c.check('sound off: nothing is said', f.evaluate('window.__said') == 0)
            c.check('sound off: no animation sounds', got['notes'] == 0 and got['quiet'], got)
            fr.locator('#btnSound').click(); pg.wait_for_timeout(3000)  # its own sound button can't bring sound back
            c.check('sound off: its own sound button stays silent too', f.evaluate("BX.sound.ac && BX.sound.ac.destination instanceof GainNode && BX.sound.ac.destination.gain.value === 0"))
        else:
            c.check('sound on: "Read to me" speaks', got['said'] == 1, got)
            c.check('sound on: the heartbeat is heard', got['notes'] > 0 and not got['quiet'], got)
        ctx.close()

    # 5. Running on its own (GC5): the page as it was made, no adapter.
    ctx, pg = device(browser, 1366, 768)
    pg.goto(BASE + 'games/body-explorer/original.html')
    c.check('runs on its own, as it was made', shown(pg.main_frame, 'f-skin') and pg.locator('script[data-fg-adapter]').count() == 0)
    ctx.close()
    browser.close()

sys.exit(0 if c.finish() else 1)
