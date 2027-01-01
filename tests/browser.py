"""Exercise dist using Playwright. Run after npm run build."""
import argparse
import gzip
import os
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

DIST = Path(__file__).resolve().parents[1] / 'dist'


class Static(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def log_message(self, *args):
        pass


def check_page(browser, url, width, height, output):
    errors, files = [], []
    page = browser.new_page(viewport=dict(width=width, height=height),
                            reduced_motion='reduce' if width == 320 else 'no-preference',
                            device_scale_factor=2 if width == 390 else 1)
    page.on('pageerror', lambda error: errors.append(str(error)))

    def received(response):
        if response.status >= 400:
            errors.append(response.url)
        path = urlsplit(response.url).path.lstrip('/') or 'index.html'
        files.append(DIST / path)

    page.on('response', received)
    page.set_default_timeout(15000)
    get = page.locator

    def capture(name):
        if output:
            output.mkdir(exist_ok=True, parents=True)
            page.screenshot(path=output / f'{width}-{name}.png', animations='disabled')

    try:
        page.goto(url)
        expect(get('#home h1')).to_be_visible()
        page.wait_for_function("document.querySelector('#home img').naturalWidth > 0")
        page.evaluate('document.fonts.ready')
        # Budget the first screen before the optional desktop 3D timer.
        initial = list(files)
        size = sum(f.stat().st_size for f in initial)
        print(width, 'initial bytes', size, flush=True)
        assert size <= (480000 if width <= 600 else 550000), initial
        assert not any(f.name.startswith(('Depths-', 'components-', 'Terminal-', 'city', 'reef', 'turtle'))
                       for f in initial), initial
        assert page.evaluate("document.activeElement === document.body")
        # A real mouse movement should leave a gold pellet on the visible canvas.
        if width == 1440:
            expect(get(".fish-school")).to_be_visible()
            page.mouse.move(670, 390)
            page.wait_for_function("""() => {
                const c = document.querySelector('.fish-school')
                const pixels = c.getContext('2d').getImageData(656,376,30,78).data
                for (let i=0; i<pixels.length; i+=4) {
                  if (pixels[i]===255 && pixels[i+1]===202 && pixels[i+2]===89 && pixels[i+3]>200) return true
                }
                return false
            }""")
            assert get('.fish-school').evaluate("""c =>
                Number(getComputedStyle(c).zIndex) > Number(getComputedStyle(document.querySelector('main')).zIndex)
                && getComputedStyle(c).pointerEvents === 'none'""")
        capture('home')
        expect(get('.ocean-story h1')).to_have_text('The ocean holds endless mysteries.')
        expect(get('.ocean-story p').last).to_contain_text('growing as a developer.')
        get('.subo').click()
        expect(get('.subo')).to_have_attribute('aria-expanded', 'true')
        expect(get('.subo-close')).to_be_visible()
        expect(get('.subo-panel .ping')).to_be_visible()
        get('.subo').click()
        expect(get('.subo-panel')).to_have_count(0)
        get('.subo').click()
        get('.subo-close').click()
        expect(get('.subo')).to_be_focused()
        expect(get('.subo')).to_have_attribute('aria-expanded', 'false')
        get('.subo').click()
        get('.subo-panel .ping').click()
        get('.subo-panel .log-open').first.click()
        expect(get('.dive-book')).to_be_visible()
        expect(get('.paint-shop button')).to_have_count(7)
        expect(get('.dive-counts')).to_contain_text('1/7')
        get('.dive-book summary').filter(has_text='Underwater camera').click()
        get('.dive-camera input').fill('Alex')
        get('.dive-camera button').click()
        expect(get('.dive-camera a')).to_have_attribute('download','SUBO-dive.png')
        get('[aria-label="Close logbook"]').click()
        expect(get('.signature, .surface-actions')).to_have_count(0)
        get('.sunlight-links button').scroll_into_view_if_needed()
        get('.sunlight-links button').focus()
        page.keyboard.press('Enter')
        expect(get('.console-body input')).to_be_focused()
        page.keyboard.type('resume')
        page.keyboard.press('Enter')
        expect(get('.console-log a')).to_have_count(2)
        page.keyboard.press('Escape')
        expect(get('.sunlight-links button')).to_be_focused()
        if width <= 900:
            get('[aria-controls=dive-links]').click()
        expect(get('nav a')).to_have_count(6)
        expect(get('nav a svg')).to_have_count(6)
        get('nav a[href="#projects"]').click()
        expect(get('.bathymeter span')).to_have_text('1000 m', timeout=12000)
        expect(get('.city-index button')).to_have_count(8)
        get('.archive img').scroll_into_view_if_needed()
        page.wait_for_function("document.querySelector('.archive img').naturalWidth > 0")
        capture('projects')
        for title in ['EligibleIQ', 'ZUSTUDY']:
            get('.city-index button').filter(has_text=title).click()
            expect(get('.archive img')).to_have_attribute('alt', title+' homepage')
            get('.archive img').scroll_into_view_if_needed()
            page.wait_for_function("document.querySelector('.archive img').naturalWidth === 1152")
        get('.city-index button').last.click()
        expect(get('.archive h3')).to_have_text('CodeMentor AI')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        expect(get('.swimmer')).to_have_count(0)
        expect(get('.medals .specimen img')).to_have_count(3)
        get('.medals button').nth(1).click()
        expect(get('#glow-record')).to_contain_text('DevTrack')
        get('[aria-label="Next achievement category"]').click()
        expect(get('#glow-record li')).to_have_count(5)
        get('[aria-label="Next achievement category"]').click()
        expect(get('#glow-record')).to_contain_text('Bennett University')
        expect(get('.memory-whale')).to_have_count(1)
        get('[aria-label="Next achievement category"]').click()
        expect(get('#glow-record')).to_contain_text('First30.ai')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.wait_for_function("Array.from(document.querySelectorAll('.specimen img')).every(img=>img.naturalWidth>0 && img.clientHeight>50)")
        capture('achievements')
        # A fresh document exercises the lazy section on a direct visit.
        page.goto(url+'?direct=1#contact')
        expect(get('.bathymeter span')).to_have_text('4000 m', timeout=12000)
        assert get('.transmitter form').evaluate('e => !e.checkValidity()')
        if width <= 900:
            expect(get(".docked .subo")).to_be_visible()
            dock = get('.docked .subo').bounding_box()
            menu = get('.expedition button').bounding_box()
            assert dock['y'] >= 0 and dock['y'] + dock['height'] <= 64, dock
            assert dock['x'] + dock['width'] <= menu['x'], (menu,dock)
        expect(get('.social-strip a')).to_have_count(4)
        get('a[href="#contact-name"]').click()
        expect(get('#contact-name')).to_be_focused()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        get('.seabed').scroll_into_view_if_needed()
        page.wait_for_function("document.querySelector('img.seabed').naturalWidth > 0")

        capture('contact')
        get('.ascent-button').click()
        page.wait_for_function('window.scrollY < 1 && !document.documentElement.classList.contains("emergency-rise")')
        expect(get('#home')).to_be_focused()
        assert not errors, errors
    except Exception:
        capture('failure')
        raise
    finally:
        page.close()


def fallback(browser, url):
    page = browser.new_page(java_script_enabled=False)
    page.goto(url)
    page.locator('a[href="./recruiter.html"]').click()
    expect(page.locator('h1')).to_have_text('Harshit Singh')
    link = page.locator('a[download]').get_attribute('href')
    pdf = page.request.get(url + link.removeprefix('./'))
    assert pdf.ok and pdf.body().startswith(b'%PDF-')
    assert pdf.body() == (DIST / 'Harshit-Singh-Resume.pdf').read_bytes()
    page.close()


def run():
    parser = argparse.ArgumentParser()
    parser.add_argument('--browser', choices=['chromium','firefox','webkit'], required=True)
    parser.add_argument('--screens', type=Path)
    args = parser.parse_args()
    html = (DIST / 'index.html').read_text(encoding='utf-8')
    entry = DIST / re.search(r'<script [^>]*src="/?(assets/index-[^"]+\.js)"', html)[1]
    size = len(gzip.compress(entry.read_bytes()))
    print('entry gzip bytes', size, flush=True)
    assert size < 85000
    with ThreadingHTTPServer(('127.0.0.1', 0), Static) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/'
        options = {}
        if args.browser == 'chromium' and os.getenv('CHROMIUM_PATH'):
            options = dict(executable_path=os.environ['CHROMIUM_PATH'], args=['--disable-webgl'])
        browser = getattr(pw, args.browser).launch(**options)
        print(args.browser, browser.version, flush=True)
        for width, height in [(390,844),(1440,900),(320,640),(844,390)]:
            check_page(browser, url, width, height, args.screens)
        fallback(browser, url)
        browser.close()
        server.shutdown()
        print('PASS', args.browser)


if __name__ == '__main__':
    run()
