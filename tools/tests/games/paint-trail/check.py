"""Paint Trail release check (contract 0.4, GC7), through the wrapper with its adapter.
See ../harness.py for how to run it. Ends "PASS n of n". At the three sizes it picks a starting
place, opens an island and paints a whole picture; then it checks each child's own journey (P94):
kept apart on one device, also when the Sheet is slow (P82); following the child to another device
(P77, P78); and, with the Sheet answering late on a device without the child's journey, the journey
from the Sheet put back instead of a new one replacing it (P92)."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import BASE, SIZES, SOUND_STATE, Check  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fg-paint-trail'
c = Check('paint-trail', OUT)
KEY = 'paintTrail.save.v1'


def journey(pg):
    return json.loads(pg.evaluate(f"localStorage.getItem('{KEY}')") or 'null')


def owner(pg):
    return json.loads(pg.evaluate("localStorage.getItem('fg.paintTrail.owner')") or 'null')


def done(j):
    """Pictures painted in each land: the mark of a child's progress here."""
    return [land['done'] for land in (j or {}).get('lands', [])]


def pick_start(pg, fr, land):
    """Answers "Where shall we start?" (the game saves the new journey then)."""
    fr.locator(f'#startPick button[data-k="{land}"]').click()
    pg.wait_for_timeout(1200)


def open_picture(pg, fr, land):
    """From the map: taps the island, then its next stop, as a child would."""
    fr.locator(f'#map g.land[data-k="{land}"]').dispatch_event('click')
    pg.wait_for_timeout(1500)
    stop = fr.locator('#landPic .stop[aria-label$=", paint it"]')
    stop.dispatch_event('click')
    pg.wait_for_timeout(1200)


def paint(pg, fr, f, blocks=None):
    """Paints blocks with the right colours (all of them, or the first few), by tapping."""
    todo = f.evaluate("P.ps.map((q, n) => [n, P.pots.findIndex((p) => right(q, p.k)), !!q.got])")
    painted = 0
    for n, pot, got in todo:
        if got or (blocks is not None and painted >= blocks):
            continue
        if f.evaluate('pot') != pot:
            fr.locator(f'#pots .pot[data-n="{pot}"]').click()
        fr.locator(f'#board .pc[data-n="{n}"]').click()
        painted += 1
    pg.wait_for_timeout(1200)


def sheet_progress(pid):
    s = c.states.get((pid, 'paint-trail'))
    return ((s or {}).get('state') or {}).get('progress') or {}


with sync_playwright() as pw:
    browser = pw.chromium.launch()

    # 1. A new child at the three sizes: a starting place, an island, and a whole picture.
    for name, w, h, mobile in SIZES:
        ctx, pg = c.page(browser, w, h, mobile)
        fr, f = c.open_game(pg, wait=4000)
        c.check(f'{name}: adapter added once', f.evaluate("document.querySelectorAll('script[data-fg-adapter]').length") == 1)
        c.check(f'{name}: a new child is asked where to start', fr.locator('#startPick').is_visible())
        c.fits_under_bar(pg, name, w, h)
        pg.screenshot(path=f'{OUT}/1-{name}-start.png')
        pick_start(pg, fr, 1)
        c.check(f'{name}: the map shows, with its pictures loaded',
                fr.locator('#mapScreen').is_visible() and f.evaluate('!!(M.pic && M.mask)'))
        pg.screenshot(path=f'{OUT}/2-{name}-map.png')
        open_picture(pg, fr, 1)
        c.check(f'{name}: a stop opens its picture, with the scene behind it',
                fr.locator('#playScreen').is_visible() and 'land-' in f.evaluate("document.getElementById('playScreen').style.backgroundImage"))
        pots = f.evaluate("[...document.querySelectorAll('#pots .pot')].map(p => p.getBoundingClientRect()).every(r => r.top >= 0 && r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1)")
        c.check(f'{name}: every paint pot is on the screen', pots)
        c.check(f'{name}: nothing wider than the screen', f.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
        with pg.expect_download(timeout=15000) as got:  # Print saves the puzzle as an A4 PDF (P95)
            fr.locator('#printBtn').click()
        pdf = f'{OUT}/puzzle-{name}.pdf'
        got.value.save_as(pdf)
        c.check(f'{name}: Print saves the puzzle as a PDF', got.value.suggested_filename == 'Paint Trail - Coral Bay 1.pdf'
                and open(pdf, 'rb').read(5) == b'%PDF-', got.value.suggested_filename)
        c.check(f'{name}: ...and the puzzle is still there to paint', fr.locator('#board').is_visible() and not fr.locator('#dlg').is_visible())
        paint(pg, fr, f, 4)
        pg.screenshot(path=f'{OUT}/3-{name}-painting.png')
        paint(pg, fr, f)
        c.check(f'{name}: a whole picture painted to its own end', fr.locator('#end').is_visible() and done(journey(pg))[1] == 1, done(journey(pg)))
        pg.wait_for_timeout(2500)
        pg.screenshot(path=f'{OUT}/4-{name}-end.png')
        fr.locator('#nextBtn').click(); pg.wait_for_timeout(3000)
        c.check(f'{name}: Island goes back to the island', fr.locator('#landScreen').is_visible())
        pg.screenshot(path=f'{OUT}/5-{name}-island.png')
        c.check(f'{name}: sound on is left alone', not f.evaluate(SOUND_STATE)['flag'])
        ctx.close()

    # 2. Each child's own journey on one device (P94). The Sheet is slow to answer, so the swap must
    #    already have happened before it answers.
    c.script = '0.4.0'
    ctx, pg = c.page(browser, 1366, 768)
    fr, f = c.open_game(pg, wait=4000)
    pick_start(pg, fr, 1)
    open_picture(pg, fr, 1)
    paint(pg, fr, f)
    fr.locator('#nextBtn').click(); pg.wait_for_timeout(2500)
    sam = journey(pg)
    c.check("Sam's journey is the game's (one picture painted in land 2)", owner(pg) == 'p_sam' and done(sam)[1] == 1, done(sam))

    def switch_to(pid):
        pg.click('#home'); pg.wait_for_selector('.home')
        pg.click('[data-back]'); pg.wait_for_selector('.player'); pg.click(f'[data-p="{pid}"]'); pg.wait_for_selector('.home'); pg.wait_for_timeout(800)
        c.hold = True  # the Sheet hasn't answered yet
        pg.click('[data-g="paint-trail"]'); pg.wait_for_selector('.wframe iframe'); pg.wait_for_timeout(1500)
        early = (owner(pg), journey(pg))
        c.release()
        pg.wait_for_timeout(4000)
        return pg.frame_locator('.wframe iframe'), pg.frames[1], early

    fr, f, early = switch_to('p_alex')
    c.check("a child new to the device starts a new journey, not the other child's",
            early == ('p_alex', None) and fr.locator('#startPick').is_visible(), early)
    pick_start(pg, fr, 4)
    open_picture(pg, fr, 4)
    paint(pg, fr, f, 3)  # stops part way through a picture
    pg.wait_for_timeout(2500)
    alex = journey(pg)
    c.check("Alex's journey is the game's (Outer Space, three blocks painted)",
            alex['start'] == 4 and len(alex['lands'][4]['run']['got']) == 3, alex and alex['lands'][4])
    for i, (pid, theirs) in enumerate([('p_sam', sam), ('p_alex', alex), ('p_sam', sam)], 1):
        fr, f, early = switch_to(pid)
        c.check(f'switch {i}, to {pid}: their journey is swapped in before the Sheet answers', early == (pid, theirs), early[0])
        c.check(f'switch {i}, to {pid}: straight onto their map',
                fr.locator('#mapScreen').is_visible() and not fr.locator('#dlg').is_visible() and f.evaluate('G.start') == theirs['start'])
    fr, f, early = switch_to('p_alex')
    open_picture(pg, fr, 4)
    c.check("Alex's half-painted picture is as it was left", f.evaluate('P.ps.filter((q) => q.got).length') == 3)
    pg.click('#home'); pg.wait_for_selector('.home'); pg.wait_for_timeout(2500)
    in_sheet = [sheet_progress(p).get('start') for p in ('p_sam', 'p_alex')]
    c.check("the Sheet holds each child's own journey", in_sheet == [1, 4], in_sheet)
    ctx.close()

    # 3. The journey follows the child to another device (P77, P78).
    two, pg2 = c.page(browser, 1366, 768)
    fr2, f2 = c.open_game(pg2, wait=7000)
    c.check("device 2: Sam's journey from device 1 is there, on the map",
            done(journey(pg2)) == done(sam) and fr2.locator('#mapScreen').is_visible() and not fr2.locator('#dlg').is_visible(), done(journey(pg2)))
    open_picture(pg2, fr2, 1)
    paint(pg2, fr2, f2)
    pg2.click('#home'); pg2.wait_for_selector('.home'); pg2.wait_for_timeout(2000)
    c.check('device 2: a picture painted there goes to the Sheet on ⌂ Home', done(sheet_progress('p_sam'))[1] == 2, done(sheet_progress('p_sam')))
    # The biggest a journey gets: every land on its last picture, all its blocks but one painted.
    fr2, f2 = c.open_game(pg2, wait=4000)
    full = f2.evaluate("""() => {
      const g = fresh(); g.start = 0; g.at = 9;
      g.lands = g.lands.map(() => ({ done: 10, runs: 99, run: { i: 9,
        pics: Array.from({ length: 10 }, () => ({ s: 11, seed: 2147483646, miss: 99 })), got: Array.from({ length: 143 }, (_, n) => n) } }));
      return g;
    }""")
    size = len(json.dumps({'progress': full, 'at': '2026-12-23T21:00:00.000Z'}, separators=(',', ':')))
    c.check(f'the biggest journey is small ({size} characters, sent as it is under 20,000)', 0 < size < 20000)
    two.close()

    # 4. A late Sheet on a device that doesn't know Sam's journey (P92): the game starts as new and
    #    Sam picks a starting place before the Sheet answers; when it does, the Sheet's journey comes
    #    back and the new one never reaches the Sheet.
    three, pg3 = c.page(browser, 1366, 768)
    pg3.goto(BASE); pg3.wait_for_timeout(1500)  # the device knows the children, not their progress
    c.hold = True
    pg3.goto(BASE + 'play.html?game=paint-trail&player=p_sam'); pg3.wait_for_timeout(5000)
    fr3, f3 = pg3.frame_locator('.wframe iframe'), pg3.frames[1]
    c.check('late Sheet: the game starts as new before the Sheet answers', fr3.locator('#startPick').is_visible())
    pick_start(pg3, fr3, 0)
    pg3.wait_for_timeout(3000)  # its progress is taken and kept, but must not go to the Sheet yet
    c.release()
    pg3.wait_for_timeout(9000)  # the answer, the restart and the journey put back
    c.check("late Sheet: Sam's journey from the Sheet is put back",
            done(journey(pg3))[1] == 2 and pg3.frame_locator('.wframe iframe').locator('#mapScreen').is_visible(), done(journey(pg3)))
    pg3.click('#home'); pg3.wait_for_selector('.home'); pg3.wait_for_timeout(2500)
    c.check("late Sheet: the Sheet still holds Sam's journey, not the new one", done(sheet_progress('p_sam'))[1] == 2, done(sheet_progress('p_sam')))
    three.close()
    c.states.clear()
    c.script = '0.3.0'

    # 5. Sound off: its sounds are silenced (P67), and it plays as normal.
    ctx, pg = c.page(browser, 1366, 768, muted=True)
    fr, f = c.open_game(pg, wait=4000)
    quiet = f.evaluate(SOUND_STATE)
    c.check('sound off: sound is silenced', quiet['flag'] and quiet['quietAudio'], quiet)
    pick_start(pg, fr, 0)
    open_picture(pg, fr, 0)
    paint(pg, fr, f, 2)
    c.check('sound off: plays as normal (land 1, painting by pressing)', f.evaluate('P.ps.filter((q) => q.got).length') >= 2)
    ctx.close()

    # 6. Running on its own (GC5): the maker's page, no adapter.
    ctx, pg = c.page(browser, 1366, 768)
    pg.goto(BASE + 'games/paint-trail/original.html'); pg.wait_for_timeout(3000)
    c.check('runs on its own, as its maker made it',
            pg.locator('#startPick').is_visible() and pg.locator('script[data-fg-adapter]').count() == 0
            and pg.evaluate("document.getElementById('printBtn').hidden"))
    ctx.close()
    browser.close()

sys.exit(0 if c.finish() else 1)
