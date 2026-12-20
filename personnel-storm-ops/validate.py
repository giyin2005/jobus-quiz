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

