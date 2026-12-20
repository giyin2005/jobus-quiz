"""Package a self-contained game. A static reader uses the same case data when JS is disabled."""
from pathlib import Path
from validate import check, check_scenes
from base64 import b64encode
import argparse, json, subprocess
parser=argparse.ArgumentParser()
parser.add_argument('--preview', type=Path)
args=parser.parse_args()
here=Path(__file__).resolve().parent
root=here.parent/'personnel-storm'
html=(root/'template.html').read_text()
data=check(json.loads((root/'cases.json').read_text()))
check_scenes(json.loads((root/'scenes.json').read_text()),data)
if args.preview:
    html=html.split('<!-- BEGIN PLAY -->')[1].split('<!-- END PLAY -->')[0].strip()
else:
    html=html.replace('/*BOOK*/',(root/'book.css').read_text())
for key,name in [('STYLE','game.css'),('DATA','cases.json'),('SCENES','scenes.json'),('RULES','rules.js'),('SCORE','score.js'),('TOMORROW','tomorrow.js'),('GAME','game.js')]:
    value=(root/name).read_text()
    if key=='SCORE':
        voices=[b64encode((root/'audio'/f'hello{i}.mp3').read_bytes()).decode() for i in range(3)]
        value=value.replace('/*GREETINGS*/',json.dumps(voices))
    if key=='STYLE':
        value=value.replace('@media(prefers-reduced-motion:reduce){',(root/'tomorrow.css').read_text()+'\n@media(prefers-reduced-motion:reduce){')
        scoped=[]
        for line in value.splitlines():
            if line and line[0] not in '@}':
                selectors,rest=line.split('{',1)
                heads=[h.replace('&','#storm-r1') if h.startswith('&') else '#storm-r1 '+h for h in selectors.split(',')]
                line=','.join(heads)+'{'+rest
            scoped.append(line)
        value='\n'.join(scoped)
    if name.endswith('json'):
        value=json.dumps(json.loads(value),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
    if key=='RULES':
        value=value.split('if(typeof module')[0]
    html=html.replace('/*'+key+'*/',value)
portable='' if args.preview else subprocess.check_output(['node',str(here/'portable.cjs')],encoding='utf8')
html=html.replace('<!--PORTABLE-->',portable)
art=here/'r1/compact' if args.preview else root/'art'
for p in art.glob('*.webp'):
    html=html.replace('art/'+p.name,'data:image/webp;base64,'+b64encode(p.read_bytes()).decode())
assert 'art/' not in html
out=args.preview or root/'index.html'
if args.preview:
    html=html.replace('</style>', (here/'r1/frame.css').read_text()+'</style>', 1)
    assert len(html.encode())<1000000
out.write_text(html)
print(out,len(html.encode()))
