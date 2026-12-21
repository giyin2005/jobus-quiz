from pathlib import Path
from os import environ
from playwright.sync_api import sync_playwright
import hashlib,sys
here=Path(__file__).resolve().parent
inline='inline' in sys.argv
sample='matrix' not in sys.argv
file=Path(environ.get('STORM_PREVIEW',here/'preview.html')) if inline else here.parents[1]/'personnel-storm/index.html'
content=file.read_bytes()
print(file.name,hashlib.sha256(content).hexdigest(),sys.argv[1:])
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page(viewport=dict(width=int(sys.argv[1]),height=720),has_touch=True,is_mobile=True,reduced_motion='reduce')
    p.context.set_offline(True)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_content(content.decode())
    root=(p.frame_locator('iframe') if inline else p).locator('#storm-r1')
    root.locator('.cover').first.wait_for()
    js=(here/'matrix.cjs').read_text()
    for i in [int(sys.argv[2])]:
        results=root.evaluate(js,dict(sample=sample,only=i))
        print('\n'.join(results))
        assert sum(x.startswith('PASS') for x in results)==[36,72,96][i]
    assert not errors,errors
    print('PASS offline browser, no JS errors')
    browser.close()
