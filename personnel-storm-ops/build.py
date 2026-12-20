"""Build the offline, single-file game with no external dependencies."""
from pathlib import Path
from validate import check
from base64 import b64encode
import json
root = Path(__file__).resolve().parents[1] / 'personnel-storm'
html = (root/'template.html').read_text()
for key, name in [('STYLE','game.css'), ('DATA','cases.json'), ('RULES','rules.js'),('GAME','game.js')]:
    data = (root/name).read_text()
    if name.endswith('json'):
        check(json.loads(data))
        data = data.replace('</','<\\/')
    html = html.replace('/*'+key+'*/',data)
for p in (root/'art').glob('*.webp'):
    html = html.replace('art/'+p.name,'data:image/webp;base64,'+b64encode(p.read_bytes()).decode())
(root/'index.html').write_text(html)
