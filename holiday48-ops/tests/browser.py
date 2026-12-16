"""Run offline by default. Online runs require the matching guest URL and test marker.
Never print an access-bearing URL, credentials, headers, or event payloads.
"""
import argparse
import os
import shutil
import time
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

HOST = 'jobus-quiz-git-dev-holiday48-acceptance-giyin2005s-projects.vercel.app'
HTML = Path(__file__).resolve().parents[2] / 'Jobus_game_center/holiday48/index.html'
parser = argparse.ArgumentParser()
parser.add_argument('--preview', action='store_true')
parser.add_argument('--friends-test', action='store_true', help='Tagged test on the friends preview only')
args = parser.parse_args()
live = args.preview or args.friends_test
if args.friends_test:
    if args.preview:
        parser.error('Choose one preview')
    HOST = HOST.replace('holiday48-acceptance', 'holiday48-friends')
base = 'https://' + HOST if live else 'http://127.0.0.1:38261'
url = os.environ.get('H48_GUEST_URL', base+'/holiday48/') if live else base+'/holiday48/'
if live and (urlsplit(url).scheme!='https' or urlsplit(url).netloc!=HOST
             or urlsplit(url).path!='/holiday48/'):
    raise SystemExit('Expected the selected branch guest URL.')
endpoint = base + '/api/holiday48'


def exercise(browser, device, opt_in):
    mobile = device == 'mobile'
    context = browser.new_context(viewport={'width': 390 if mobile else 1280,
                                            'height': 844 if mobile else 900},
                                  is_mobile=mobile, has_touch=mobile, service_workers='block',
                                  reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(15000 if live else 4000)
    requests, replies, errors = [], [], []
    page.on('pageerror', lambda error: errors.append(type(error).__name__))

    def observe(req):
        if req.url == endpoint:
            requests.append(req.post_data_json)

    def response(r):
        if r.url == endpoint:
            replies.append((r.status, r.headers.get('x-holiday48-scope')))

    page.on('request', observe)
    page.on('response', response)
    if not live:
        def offline(route):
            if route.request.url == endpoint:
                # Simulate a lost confirmation on the first two vote attempts.
                votes = [r for r in requests if r['basis']=='vote']
                if route.request.post_data_json['basis']=='vote' and len(votes)<=2:
                    return route.fulfill(status=503)
                return route.fulfill(status=204, headers={'X-Holiday48':'accepted','X-Holiday48-Scope':'test'})
            if urlsplit(route.request.url).path == '/holiday48/':
                return route.fulfill(status=200,content_type='text/html',body=HTML.read_bytes())
            route.abort()
        page.route('**/*',offline)
    page.goto(url.split('#')[0]+'#h48-test',wait_until='domcontentloaded')
    assert urlsplit(page.url).netloc == urlsplit(base).netloc and 'V0.2.2' in page.title(), 'Guest access or version mismatch'
    if live:
        if urlsplit(page.url).fragment != 'h48-test' or page.evaluate('testMode') is not True:
            raise RuntimeError('QA marker lost on redirect')
    assert page.locator('#cards button').count()==12
    assert not page.locator('#shareStats').is_checked() and not requests
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    if opt_in:
        page.locator('#shareStats').check()

    def click(selector):
        element = page.locator(selector).first
        element.tap() if mobile else element.click()

    click('#start')
    click('#cards button')
    click('#undo')
    click('#cards button:nth-child(2)')
    click('#finish')
    click('#modal .action')
    page.locator('#rating').wait_for()
    assert page.locator('#title').inner_text() == '行程失蹤人口'
    if not opt_in:
        assert not requests
    click('#rating label')
    if not live:
        page.get_by_text('未確認送達',exact=False).wait_for()
        assert page.locator('#rating label').count()==1
        click('#rating label')
    page.get_by_text('收到！謝謝你陪我放假',exact=False).wait_for()
    click('#modal .action')
    click('#reset')
    click('#modal .action')
    # Spend all 48 hours after reset. Every event's second choice costs zero.
    for step in range(6):
        click('#cards button')
        if step == 2:
            click('#modal .action.alt')
    page.locator('#rating').wait_for()
    assert page.locator('#title').inner_text() == '棉被常駐居民'
    assert page.locator('#left').inner_text() == '0'
    # networkidle may have already fired earlier in this document. Wait for
    # the final event and all responses after the last asynchronous click.
    deadline = time.monotonic() + 14
    while time.monotonic() < deadline:
        page.wait_for_timeout(100)
        if len(replies)==len(requests) and (not opt_in or any(
                r['code']=='finish.bed' for r in requests)):
            break
    assert not errors and requests
    assert all(set(r)=={'id','basis','code','test'} and r['test'] is True for r in requests)
    assert all(r['basis']==('vote' if r['code'].startswith('vote.') else 'opt-in') for r in requests)
    unique={r['id']:r['code'] for r in requests}
    expected=['start','first.bed','finish.chill','vote.fun','replay','reset','first.bed','finish.bed'] if opt_in else ['vote.fun']
    assert list(unique.values())==expected
    assert len(set(r['id'] for r in requests if r['basis']=='vote')) == 1
    if live:
        assert len(replies)==len(requests) and all(r==(204,'test') for r in replies)
        # Replay exactly one test request through the same browser context.
        # Use the page's TLS, cookie and origin context, just like the actual game.
        dupe = page.evaluate('''async event => {
            const r = await fetch('/api/holiday48', {
                method: 'POST', headers: {'Content-Type': 'application/json'},
                mode: 'same-origin', redirect: 'error', referrerPolicy: 'origin',
                body: JSON.stringify(event)
            });
            return [r.status, r.headers.get('x-holiday48-scope'), r.headers.get('x-holiday48')];
        }''', requests[-1])
        assert dupe==[204,'test','accepted']
    else:
        assert len(requests)==len(expected)+2
        assert replies.count((503,None))==2
    print('PASS', 'online QA' if live else 'offline stub',device,'opt-in',opt_in,expected,flush=True)
    context.close()
    return list(unique)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'))
    ids=[]
    for mode in ['desktop','mobile']:
        for consent in [False,True]:
            try:
                ids.extend(exercise(browser, mode, consent))
            except Exception as error:
                if live:
                    import traceback
                    line = traceback.extract_tb(error.__traceback__)[-1].lineno
                    raise SystemExit('Preview failed: '+mode+' '+type(error).__name__+' line '+str(line)) from None
                raise
    browser.close()
    assert len(ids)==len(set(ids))==18
    # Store only synthetic IDs on the operator's machine for DB reconciliation.
    if live and os.environ.get('H48_QA_IDS'):
        with open(os.environ['H48_QA_IDS'],'x') as out:
            out.write('\n'.join(ids)+'\n')
