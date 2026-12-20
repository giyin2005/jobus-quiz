"""One clean browser context. Paste the private Preview link into the hidden prompt."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
from pathlib import Path
from getpass import getpass
import shutil,json,re
url=getpass('Preview URL: ')
host=urlsplit(url).netloc
assert host.endswith('.vercel.app') and urlsplit(url).path.startswith('/office-match/proposal')
check={'host':host,'responses':[],'errors':[],'writesBlocked':0,'completed':False}
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
    def block(route):
        if route.request.method in ['GET','HEAD']:route.continue_()
        else:
            check['writesBlocked']+=1
            route.abort()
    def observe(response):
        u=urlsplit(response.url)
        if u.netloc==host and u.path.startswith('/office-match/'):check['responses'].append([u.path,response.status])
    p.route('**/*',block)
    p.on('response',observe)
    p.set_default_timeout(12000)
    try:
        p.goto(url,wait_until='domcontentloaded')
        p.tap('#start')
        p.tap('#go')
        for i in range(13):
            p.tap('#controls .reject')
            p.wait_for_function("i=>!document.querySelector('#report').hidden || +document.querySelector('.number b').textContent!==i",arg=i+1)
        assert p.inner_text('#report h2')=='勿擾模式' and p.is_visible('.lose')
        p.tap('#same')
        p.tap('#go')
        assert p.inner_text('.number b')=='01'
        check['completed']=True
    except Exception as error:
        check['errors'].append((re.findall(r'net::ERR_[A-Z_]+',str(error)) or [type(error).__name__])[0])
    finally:
        b.close()
print(json.dumps(check,ensure_ascii=False))
