import json
from pathlib import Path

SECTIONS=('summary','memoryRules','anchors','logic','traps')

def validate(groups,questions):
    by_id={q['id']:q for q in questions}
    assert len(by_id)==430 and set(by_id)==set(range(1,431)), 'Original bank must contain IDs 1–430'
    assert len({g['id'] for g in groups})==len(groups), 'Duplicate group ID'
    members=[]
    for group in groups:
        assert group['id'] and group['title'] and group['guide'] and group['sourceNote']
        ids=group['questionIds']
        assert ids and len(ids)==len(set(ids)), f"Duplicate or empty membership: {group['id']}"
        assert all(n in by_id for n in ids), f"Unknown question in {group['id']}"
        members.extend(ids)
        for section in SECTIONS:
            assert len(group[section])>=2, f"Missing guidance: {group['id']}/{section}"
            for entry in group[section]:
                assert isinstance(entry['text'],str) and entry['text'].strip()
                assert entry['questionIds'], f"Uncited teaching claim: {group['id']}/{section}"
                assert set(entry['questionIds'])<=set(ids), f"Citation outside group: {group['id']}"
        for n in ids:
            q=by_id[n]
            assert isinstance(q['page'],int) and 1<=q['page']<=139, f'Invalid source PDF page: {n}'
            assert q['prompt'] and q['explanation'] and q['reference'] and q['answer'] in 'ABCD'
    assert sorted(members)==list(range(1,431)), 'Every original question must occur exactly once'
    return {'groups':len(groups),'questions':len(members),'citedClaims':sum(len(g[s]) for g in groups for s in SECTIONS)}

if __name__=='__main__':
    root=Path(__file__).resolve().parents[1]
    print(json.dumps(validate(json.loads((root/'knowledge-groups.json').read_text(encoding='utf8')),json.loads((root/'questions.json').read_text(encoding='utf8'))),ensure_ascii=False))
