"""Validate case assets, data version, evidence timing and reachability."""
import json
from copy import deepcopy
from itertools import permutations
from pathlib import Path
from jsonschema import Draft202012Validator, ValidationError
root=Path(__file__).resolve().parents[1]/'personnel-storm'
validate=Draft202012Validator(json.loads((root/'cases.schema.json').read_text())).validate

def check(cases):
    validate(cases)
    assert len({story['title'] for story in cases})==len(cases)
    for story in cases:
        sources=story['sources']
        for i,src in enumerate(sources):
            if 'alternate' in src:
                pred=src['alternate']['after']
                assert pred!=i and sources[pred].get('first') and not src.get('first')
            assert all(int(x)!=i for x in src.get('afterCost',{}))
        assert sum(bool(x.get('first')) for x in sources)<=1
        pairs=set()
        for route in story['routes'][:2]:
            pair=frozenset(route['pair'])
            assert pair not in pairs
            pairs.add(pair)
            assert any(not sources[j].get('first') and sources[j].get('alternate',{}).get('after')!=i
                       for i,j in permutations(pair))
    return cases

if __name__=='__main__':
    data=json.loads((root/'cases.json').read_text())
    check(data)
    check(list(reversed(data)))
    for mutate in [lambda c:c.pop('role'),lambda c:c.update(version='0.9'),
                   lambda c:c['routes'][0].update(pair=[0,8]),
                   lambda c:c['sources'][1].update(first=True),
                   lambda c:c['routes'][1].update(pair=c['routes'][0]['pair'])]:
        bad=deepcopy(data)
        mutate(bad[0])
        try:
            check(bad)
        except (ValidationError,AssertionError):
            continue
        raise AssertionError('invalid case accepted')
    print('PASS v1.0 original and reordered cases. Rejected missing field, unsupported version, bad reference, timing conflict and duplicate pair.')

def check_scenes(scenes, cases):
    assert len(scenes)==len(cases)
    for index,scene in enumerate(scenes):
        case=cases[index]
        assert scene['actor']==case['role']
        for key in ('goal','check','play'):
            assert isinstance(scene['guide'][key],str) and scene['guide'][key].strip()
        for key in ('night','alias','setting','actor'):
            assert scene[key]
        for key,size in [('goals',2),('fork',3)]:
            assert len(scene[key])==size
        assert len(scene['options'])==3 and len(scene['lostFirst'])==3
        assert all(scene['options'])
        assert len(scene['tasks'])==2 and all(scene['tasks'])
        for opening in scene['openings'] if index else [scene]:
            assert isinstance(opening['crossing'],str) and opening['crossing'].strip()
        if index:
            assert scene['reminder']
            for opening in scene['openings']:
                assert len({who for who,_ in opening['chat']})==2
                assert len(opening['ancient'])==3
                assert all('S17' not in t and 'R32' not in t for who,t in opening['chat'])
            if index==1:assert len(scene['notes'])==2
            assert len(scene['openings'])==2 and len(scene['endings'])==3
            assert all(set(part)=={'chat','think','ancient','crossing'} for part in scene['openings'])
            for part in scene['endings']:
                assert all(part.get(k) for k in ['ancient','modern','action','risk','decision','place','wake','after'])
                assert len(part['after'])==2
                for rows in part['after']:
                    assert len(rows)==2 and all(who and text for who,text in rows)
            minimum={1:[(2,3),(2,5),(2,3)],2:[(2,2),(2,3),(2,3)]}
            assert len(scene['oldGoals'])==2 and len(scene['records'])==3
            assert set(scene['modernAce'])==set(scene['ace'])
            assert set(scene['questions'])=={'none','0','1','2','01','02','12'}
            assert all(len(row)==6 and row[3] in (0,1) for row in scene['questions'].values())
            assert all(row.get('label') and row.get('detail') and row.get('fact') for row in scene['records'])
            if index==1:assert '17:42' in scene['records'][1]['alternate']['fact']
            for chapter,(a,m) in zip(scene['endings'],minimum[index]):
                assert len(chapter['ancient'])==a and len(chapter['modern'])==m
            for phase in scene['openings']+scene['endings']:
                for key,lines in phase.items():
                    if key not in ('chat','think','ancient','modern'):continue
                    assert all(who and text for who,text in lines)
                assert phase['ancient'] and (phase.get('chat') or phase.get('modern'))
            assert all(scene['goals'][i][0]==case['routes'][i]['goal'] for i in (0,1))
        for key,size in ([] if index else [('thought',2),('arrival',3),('duel',3),('after',3),('modern',3)]):
            assert len(scene[key])==size
        if not index: assert all(len(x)==3 and x[0] in ['manager','me','friend','system'] for x in scene['intro'])
        if not index: assert len(scene['intro'])>=2
        if not index:assert len(scene['test'])==2 and all(len(x)==5 and x[3] in (0,1) for x in scene['test'])
        assert set(scene['ace'])=={'01','02','12'}
        assert scene['fork'][0] in range(3)
        if not index: assert all(len(x)==3 for x in scene['modern'])
        if not index: assert all(2<=len(x)<=3 for x in scene['after'])
        if index==0:
            assert all(who and text for who,text in scene['arrival'])
            t=scene['tomorrow']
            for part in ('court','hall','chat','morning'):
                assert all(len(row)==3 and row[1] and row[2]>0 for row in t[part])
            assert [name for name,line,_ in t['morning'][1:4]]==['志明','阿晴','小真']
            assert [line for _,line,_ in t['morning'][1:4]]==['早啊！','早安！','早安！']
            assert all('明天見' in row[1] for row in t['chat'][-3:])
            assert '早餐' not in str(t) and '手搖' not in str(t)
            assert len(scene['final'])==3 and all(len(x)==4 for x in scene['final'])
        assert not any(t in json.dumps(scene,ensure_ascii=False) for t in ['<','>','木案'])


if __name__=='__main__':
    scenes=json.loads((root/'scenes.json').read_text())
    check_scenes(scenes,data)
    for mutate in [lambda d:d[2]['openings'].pop(),lambda d:d[1]['endings'][1]['modern'].pop(),lambda d:d[2]['goals'][1].pop(0),lambda d:d[1]['endings'][0].pop('ancient')]:
        bad=deepcopy(scenes)
        mutate(bad)
        try:check_scenes(bad,data)
        except AssertionError:continue
        raise AssertionError('invalid chapter accepted')
    print('PASS four openings, six outcomes, HR greetings and four malformed chapter rejections')
