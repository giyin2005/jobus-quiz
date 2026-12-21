"""Check consent, a completed round, an unfinished round, downloads and import."""
import functools
import json
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import quote

from playwright.sync_api import sync_playwright


def verify(directory, browser):
    player = '人事風暴-R8-好友內測.html'
    summary = '匿名統計彙整.html'
    files = functools.partial(SimpleHTTPRequestHandler, directory=directory)
    with ThreadingHTTPServer(('127.0.0.1', 0), files) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/'
        try:
            run(browser, base + quote(player), base + quote(summary))
        finally:
            server.shutdown()


def run(browser, url, summary):
    page = browser.new_page(viewport={'width': 320, 'height': 568}, is_mobile=True,
                            has_touch=True, reduced_motion='reduce')
    errors = []
    requests = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda req: requests.append(req.url))
    page.goto(url)
    root = page.locator('#storm-r1')
    panel = page.get_by_role('dialog')
    storage = "() => JSON.parse(localStorage.getItem('personnel-storm-friends-r8-v1'))"

    def click(actions):
        root.evaluate("""(root, actions) => {
          for (const a of actions.split(' ')) {
            const button = [...root.querySelectorAll('[data-act="'+a+'"]')]
              .filter(n => n.getClientRects().length).at(-1);
            if (!button && ['skip','arrive'].includes(a)) continue;
            if (!button || button.disabled) throw Error(a+' '+root.innerText.slice(-120));
            button.click();
          }
        }""", actions)

    def export():
        with page.expect_download() as result:
            panel.get_by_text('匯出匿名紀錄').tap()
        return json.loads(result.value.path().read_text())

    click('open:1 skip')
    assert page.evaluate(storage) is None
    page.reload()
    page.locator('#storm-test-settings').tap()
    panel.get_by_text('同意並開始記錄').tap()
    assert page.evaluate(storage)['rounds'] == []
    click('open:1 skip thought skip goals goal:0 enter arrive skip desk source:2 take:2 desk '
          'source:0 take:0 desk preview meeting claim:0 pick:2 pick:0 submit answer:0 resolve skip '
          'epilogue skip return dispatch recipient:1 send reply skip end')
    assert '業績悄悄改回' in root.inner_text()
    page.locator('#storm-test-settings').tap()
    first = export()
    assert first['rounds'] == [
        {'case':1, 'opening':0, 'stage':'end', 'goal':0, 'evidence':[2,0], 'ending':0}]
    panel.get_by_text('關閉').tap()
    click('swap skip thought skip goals goal:1 enter arrive skip desk')
    page.locator('#storm-test-settings').tap()
    second = export()
    assert first['sample'] == second['sample'] and first['revision'] < second['revision']
    assert second['rounds'][1] == {
        'case':1, 'opening':1, 'stage':'office', 'goal':1, 'evidence':[], 'ending':None}
    assert not errors, errors
    assert all(req == url for req in requests), requests
    page.reload()
    page.locator('#storm-test-settings').tap()
    assert '2 局' in panel.inner_text()
    panel.get_by_text('停止並清除本機紀錄').tap()
    assert page.evaluate(storage) is None
    assert panel.get_by_text('匯出匿名紀錄').is_hidden()

    page.goto(summary)
    other = {**first,'sample':'d'*32,'rounds': [
        {'case':2,'opening':0,'stage':'arrive','goal':0,'evidence':[],'ending':None}]}
    def add(*values):
        page.locator('#reports').set_input_files([
            {'name':f'rounds{i}.json','mimeType':'application/json','buffer':json.dumps(v).encode()}
            for i,v in enumerate(values)
        ])
        page.wait_for_function("() => !document.querySelector('#reports').disabled")
    add(first, second, first, other, {'invalid':True})
    assert '1 份，格式不符 1 份' in page.locator('#feedback').inner_text()
    metrics = page.locator('#metrics').inner_text()
    assert '1／2（50%）' in metrics and '1／1（100%）' in metrics
    assert '古代交接' in page.locator('#stops').inner_text()
    assert '業績悄悄改回' in page.locator('#endings').inner_text()
    assert not errors, errors
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.close()
    print('PASS default off, short-screen game, consent, ending, unfinished replay, '
          'local-only export, reload, erase, duplicate snapshots, incomplete-stage summary')


if __name__ == '__main__':
    with sync_playwright() as automation:
        browser = automation.chromium.launch(executable_path='/usr/bin/chromium')
        verify(Path(sys.argv[1]).resolve(), browser)
        browser.close()
