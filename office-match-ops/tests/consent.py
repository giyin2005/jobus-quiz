"""Capture all events locally. This script never writes gameplay to Vercel."""
import json,os,shutil,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
url='http://127.0.0.1:3703/'
proof=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which('chromium'))
    p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
    p.set_default_timeout(4000)
    errors,requests=[],[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def capture(route):
        r=route.request
        assert r.url==url+'api/office-match'
        assert r.method=='POST' and r.headers['origin']==url.rstrip('/')
        assert r.headers.get('referer','') in ('',url)
        assert r.post_data_json=={'event':r.post_data_json['event'],'consent':True}
        requests.append(r.post_data_json['event'])
        if len(requests)>3:route.abort()
        else:route.fulfill(status=204)
    p.route('**/api/**',capture)
    def tap(s):p.locator(s).tap()
    def game():
        for i in range(12):
            p.keyboard.press('ArrowLeft')
            p.wait_for_function("n=>!document.querySelector('#report').hidden || +document.querySelector('.number b').textContent!==n",arg=i+1)
        assert p.locator('#report h2').inner_text()=='勿擾模式'
        p.wait_for_timeout(120)
    def verify(name,expected):
        assert requests==expected,(name,requests)
        proof.append({'check':name,'requestsSoFar':list(requests)})
    p.goto(url+'?unrelated=sample')
    assert not p.locator('#optIn').is_checked()
    p.keyboard.press('ArrowRight')
    assert p.locator('#play').is_hidden()
    tap('#start')
    game()
    verify('default off',[])
    tap('#guide')
    tap('#guideOptIn')
    tap('#close')
    tap('#replay');tap('#go')
    game()
    verify('opt in before replay',['start','finish.cold'])
    tap('#replay');tap('#go')
    tap('#guide')
    tap('#guideOptIn')
    tap('#close')
    game()
    verify('stop during play',['start','finish.cold','start'])
    p.reload()
    assert not p.locator('#optIn').is_checked()
    tap('#optIn')
    verify('checkbox alone does not submit',['start','finish.cold','start'])
    tap('#start')
    game()
    verify('opt in on welcome, simulated delivery failure, gameplay completed',['start','finish.cold','start','start','finish.cold'])
    assert not errors,errors
    b.close()
print(proof)
(Path(__file__).resolve().parents[1]/'evidence'/'v02'/'consent.json').write_text(json.dumps(proof,indent=2)+'\n')
