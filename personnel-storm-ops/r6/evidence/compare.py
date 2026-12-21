"""Compare the original visible actions to the candidate, including original goal and route."""
from pathlib import Path
import json,hashlib
here=Path(__file__).resolve().parent
digest=hashlib.sha256((here.parents[2]/'personnel-storm/index.html').read_bytes()).hexdigest()
for i,key in enumerate(['hr','sales','eng']):
    prev=json.loads((here/'before'/(key+'.json')).read_text())
    after=json.loads((here/(key+'.json')).read_text())
    assert after['sha256']==digest and len(after['runs'])==[7,9,9][i]
    assert prev['sha256']=='8b836ecd4dc4eb2c1192d2258a234ff62b5707d3731ad78a4d5d5b21de671cef'
    for x,y in zip(after['runs'],prev['runs'],strict=True):
        assert all(x[k]==y[k] for k in ['opening','goal','evidence','result','met','route','key'])
        if x['key'].startswith('wrong'):
            assert '還能做什麼' not in y['stages']['round-1']
            assert '還能做什麼' in x['stages']['round-1']
            assert x['met']==False and x['route']==1-x['goal']
        print('PASS',key,x['key'],x['result'],'達成' if x['met'] else '未達成')
    lines=(here/('matrix'+str(i)+'.txt')).read_text().splitlines()
    assert digest in lines[0] and lines[-1].startswith('PASS offline')
    routes={tuple(line.split()[1:7]) for line in lines if line.startswith('PASS '+str(i)+' ')}
    assert len(routes)==[36,72,96][i]
    print('PASS',key,len(routes),'unique routes')
