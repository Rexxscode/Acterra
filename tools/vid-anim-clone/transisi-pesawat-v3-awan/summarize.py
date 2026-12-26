import json, sys

W = sys.argv[1]
b = json.load(open(W + r'\analysis\blueprint.json', encoding='utf-8'))
l = json.load(open(W + r'\analysis\form.lock.json', encoding='utf-8'))
print('lock keys', list(l.keys()))
print('blue keys', list(b.keys()))
print('shots:', len(l.get('shots', [])))
for i, sh in enumerate(l.get('shots', [])):
    print('shot', i, {k: sh.get(k) for k in ('start_frame', 'end_frame', 'frames', 'duration', 'transition_in', 'palette_top3')}, 'ntracks', len(sh.get('tracks', [])))
for i, s in enumerate(b.get('shots', [])):
    print('B', i, {k: s.get(k) for k in ('start_frame', 'end_frame', 'frames', 't0', 't1', 'transition_in')})
    for t in s.get('tracks', [])[:6]:
        print('   trk', t.get('kind'), t.get('in_frame'), t.get('out_frame'), 'from', t.get('from'), 'to', t.get('to'), 'size', t.get('size_from'), '->', t.get('size_to'))
    if 'text' in s:
        print('   text', s['text'])
