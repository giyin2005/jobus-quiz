"""Package the tested static files as a self-contained HTML fallback. No network."""
import base64, hashlib, json, os, re, shutil, tempfile, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ops=Path(__file__).resolve().parents[1]
root=ops.parent / 'Jobus_game_center' / 'office-match'
read=lambda name:(root/name).read_text()
def uri(name):
    mime='image/svg+xml' if name.endswith('.svg') else 'image/webp'
    return 'data:'+mime+';base64,'+base64.b64encode((root/name).read_bytes()).decode()

html=read('index.html')
html=re.sub('<link rel="preload".*?>','',html)
html=html.replace('href="case.svg"','href="'+uri('case.svg')+'"').replace('src="case.svg"','src="'+uri('case.svg')+'"')
css=read('style.css')
for name in ('scenes/day.webp','scenes/night.webp','case.svg','art/love.webp','art/star.webp'):
    css=css.replace('url('+name+')','url("'+uri(name)+'")')
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
data=json.loads(read('content.json'))
images={k:uri('art/'+k+'.webp') for k in data['art']}
scenes={k:uri('scenes/'+k+'.webp') for k in [*data['endings'],'v9']}
code='const scenes='+json.dumps(scenes)+'\nconst images='+json.dumps(images)+'\n'+read('engine.mjs')+read('progress.mjs')+read('faces.mjs')+read('audio.mjs')+'\nfunction createCounts(){return {enabled:false,begin(){},finish(){}}}\n'+read('app.mjs')
code=re.sub(r'^import .*?$', '', code, flags=re.M)
code=code.replace('`scenes/${key}.webp`','scenes[key]').replace('art/${c.art}.webp','${images[c.art]}')
code=code[:code.index('    const response=await fetch(')]+'    data=validate('+json.dumps(data,ensure_ascii=False)+')\n'+code[code.index('    welcome()\n    el('):]
assert 'fetch(' not in code and '</script' not in code
html=html.replace('<script type="module" src="app.mjs"></script>','<script type="module">'+code+'</script>')
name='Office-Match-V0.2.html'
archive=ops/'Office-Match-V0.2.zip'
with zipfile.ZipFile(archive,'w') as z:
    z.writestr(zipfile.ZipInfo(name,date_time=(2026,12,20,0,0,0)),html,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
with tempfile.TemporaryDirectory(dir=ops) as tmp, sync_playwright() as pw:
    with zipfile.ZipFile(archive) as z:
        path=Path(z.extract(name,tmp))
    b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"))
    p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,offline=True,reduced_motion="reduce")
    p.set_default_timeout(4000)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('request',lambda req:errors.append(req.url) if req.url.startswith('http') else None)
    p.set_content(path.read_text())
    p.wait_for_selector('#welcome')
    assert p.locator('#optIn').count()==0
    p.locator('#start').tap()
    p.wait_for_selector('#card .toy img')
    count=0
    while p.locator('#play').is_visible():
        p.wait_for_function("document.querySelector('.toy img').naturalWidth>0")
        assert not p.locator('.missing').count()
        p.locator('#controls .accept').tap()
        count+=1
        p.wait_for_function("n=>!document.querySelector('#report').hidden || +document.querySelector('.number b').textContent!==n",arg=count)
        assert count<=15
    assert 14<=count<=15 and p.locator('#report').is_visible()
    p.wait_for_function("document.querySelector('.portrait img').naturalWidth>0")
    p.locator('#replay').tap();p.locator('#go').tap()
    assert p.locator('.number b').first.inner_text()=='01' and not errors
    proof=dict(sha256=hashlib.sha256(archive.read_bytes()).hexdigest(),chromium=b.version,
               offline=True,source='set_content from ZIP',physicalDevice=False,accepted=count,replay=True,errors=errors)
    b.close()
(ops/'evidence'/'v02'/'offline.json').write_text(json.dumps(proof,indent=2)+'\n')
print(proof)
