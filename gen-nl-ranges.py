"""Genereert nl-ranges.js: gecomprimeerde NL-adresranges (RIPE).

Gebruik:
  curl -o _ripe.txt https://ftp.ripe.net/pub/stats/ripencc/delegated-ripencc-latest
  py -I gen-nl-ranges.py _ripe.txt nl-ranges.js

De server ververst de lijst ook zelf dagelijks; dit script is voor een
bewuste handmatige update (en om de ingebouwde set te kunnen herzien).
"""
import io, gzip, base64, sys

src = io.open(sys.argv[1], encoding='utf-8', errors='ignore')


def p6(addr):
    if '.' in addr:
        head, _, tail = addr.rpartition(':')
        o = [int(x) for x in tail.split('.')]
        addr = head + ':%x:%x' % ((o[0] << 8) | o[1], (o[2] << 8) | o[3])
    if '::' in addr:
        a, _, b = addr.partition('::')
        ga = [x for x in a.split(':') if x]
        gb = [x for x in b.split(':') if x]
        groups = ga + ['0'] * (8 - len(ga) - len(gb)) + gb
    else:
        groups = [x for x in addr.split(':') if x]
    n = 0
    for g in groups:
        n = (n << 16) | int(g, 16)
    return n


records = []
for line in src:
    if '|NL|' not in line:
        continue
    f = line.strip().split('|')
    if len(f) < 7 or f[6] not in ('allocated', 'assigned'):
        continue
    if f[2] == 'ipv4':
        a, b, c, d = [int(x) for x in f[3].split('.')]
        s = (a << 24) + (b << 16) + (c << 8) + d
        records.append((4, s, s + int(f[4]) - 1))
    elif f[2] == 'ipv6':
        s = p6(f[3])
        records.append((6, s, s + (1 << (128 - int(f[4]))) - 1))

lines = []
for fam in (4, 6):
    span = records_span = [(s, e) for (f, s, e) in records if f == fam]
    span.sort()
    merged = []
    for s, e in span:
        if merged and s <= merged[-1][1] + 1:
            merged[-1][1] = max(merged[-1][1], e)
        else:
            merged.append([s, e])
    for s, e in merged:
        lines.append(('4 %d %d' if fam == 4 else '6 %x %x') % (s, e))

text = '\n'.join(lines)
blob = base64.b64encode(gzip.compress(text.encode(), 9)).decode()

io.open(sys.argv[2], 'w', encoding='utf-8').write('''/**
 * NL-adresruimte uit de RIPE delegated stats (alleen allocated/assigned NL).
 * Gecomprimeerd: na uitpakken per regel "4 <start> <eind>" of "6 <start> <eind>".
 * Bijwerken: py -I gen-nl-ranges.py _ripe.txt nl-ranges.js
 */
'use strict';

module.exports = %s;
''' % repr(blob))

print('regels:', len(lines), '| bestand:', len(blob), 'bytes')
