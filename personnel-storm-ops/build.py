"""Package a self-contained game. A static reader uses the same case data when JS is disabled."""
from pathlib import Path
from validate import check, check_scenes
from base64 import b64encode
import argparse, json, subprocess
parser=argparse.ArgumentParser()
edition=parser.add_mutually_exclusive_group()
edition.add_argument('--preview', type=Path)
edition.add_argument('--friends', type=Path, help='build the offline friend playtest edition')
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
for key,name in [('STYLE','game.css'),('DATA','cases.json'),('SCENES','scenes.json'),('RULES','rules.js'),('SCORE','score.js'),('TOMORROW','tomorrow.js'),('CHAPTERS','chapters.js'),('GAME','game.js')]:
    value=(root/name).read_text()
    if key=='STYLE':
        value=value.replace('@media(prefers-reduced-motion:reduce){',(root/'tomorrow.css').read_text()+'\n'+(root/'chapters.css').read_text()+'\n@media(prefers-reduced-motion:reduce){')
        scoped=[]
        for line in value.splitlines():
            if line and line[0] not in '@}':
                selectors,rest=line.split('{',1)
                heads=[h.replace('&','#storm-r1') if h.startswith('&') else '#storm-r1 '+h for h in selectors.split(',')]
                line=','.join(heads)+'{'+rest
            scoped.append(line)
        value='\n'.join(scoped)
    if name.endswith('json'):
        values=json.loads(value)
        if args.preview and key=='DATA':
            # The inline edition uses scenes.json for introductions and chapter dialogue.
            for index,story in enumerate(values):
                for field in ('from','message','story','art','version'):
                    story.pop(field,None)
                if index:
                    for field in ('trap','contact','challenge','confront','rebuke'):
                        story.pop(field,None)
                    for route in story['routes']:
                        for field in ('answer','chat','contact','location','audience'):
                            route.pop(field,None)
        value=json.dumps(values,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
    if key=='RULES':
        value=value.split('if(typeof module')[0]
    if key=='GAME':
        hooks={
            '/*PLAYTEST_START*/': 'trial.begin(r);',
            '/*PLAYTEST_SCENE*/': 'trial.scene(view,r);'
        }
        for marker,hook in hooks.items():
            value=value.replace('  '+marker+'\n', '  '+hook+'\n' if args.friends else '')
    html=html.replace('/*'+key+'*/',value)
if args.friends:
    stats='\n'.join((here/'friends'/name).read_text() for name in ['report.js','trial.js'])
    html=html.replace("const stories=",stats+"\nconst stories=",1)
    summary=(here/'friends/summary.html').read_text()
    summary=summary.replace('/*REPORT_SCHEMA*/',(here/'friends/report.js').read_text())
    args.friends.with_name('匿名統計彙整.html').write_text(summary)
portable='' if args.preview else subprocess.check_output(['node',str(here/'portable.cjs')],encoding='utf8')
html=html.replace('<!--PORTABLE-->',portable)
art=here/'r1/compact' if args.preview else root/'art'
for p in art.glob('*.webp'):
    html=html.replace('art/'+p.name,'data:image/webp;base64,'+b64encode(p.read_bytes()).decode())
assert 'art/' not in html
out=args.preview or args.friends or root/'index.html'
if args.preview:
    html=html.replace('</style>', (here/'r1/frame.css').read_text()+'</style>', 1)
    html="\n".join(line.strip() for line in html.splitlines() if line.strip() and not line.strip().startswith("//"))
    assert len(html.encode())<1000000
out.write_text(html)
print(out,len(html.encode()))
