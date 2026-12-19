"""Save a dated backup of the readings (JSON and CSV) and prove it can be restored.

Usage: python3 tools/backup.py <path to data.json> <backups folder> [YYYY-MM-DD]

Writes data-<date>.json and readings-<date>.csv into the folder, then reads both
files back and compares every reading value for value with the source. It also
writes backup.json at the repository root, which the site shows in its footer.
Exits with an error and writes nothing if the source file has no readings.
"""
import csv, json, sys, datetime, os

COLS = [('t', 'temp_f'), ('h', 'humidity_pct'), ('p', 'pressure_inhg'), ('w', 'wind_mph'), ('g', 'gust_mph'), ('r', 'rain_in')]


def iso(ms):
    return datetime.datetime.fromtimestamp(ms / 1000, datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')


def rows(data):
    out = []
    for r in sorted(data['readings'], key=lambda x: x['ts']):
        src = ' '.join('%s:%s' % kv for kv in (r.get('sources') or {}).items())
        if 'src' in r and not src:
            src = 'src:' + str(r['src'])
        out.append([iso(r['ts'])] + [r.get(k, '') for k, _ in COLS] + [r.get('sky', ''), src, iso(r['corrected']) if 'corrected' in r else ''])
    return out


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    src, folder = sys.argv[1], sys.argv[2]
    date = sys.argv[3] if len(sys.argv) > 3 else datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d')
    data = json.load(open(src))
    if not isinstance(data.get('readings'), list) or not data['readings']:
        sys.exit('BACKUP STOPPED: the source file has no readings.')
    os.makedirs(folder, exist_ok=True)
    jp, cp = os.path.join(folder, 'data-%s.json' % date), os.path.join(folder, 'readings-%s.csv' % date)
    with open(jp, 'w') as f:
        json.dump(data, f, indent=1)
        f.write('\n')
    with open(cp, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['time_utc'] + [n for _, n in COLS] + ['forecast', 'sources', 'corrected_utc'])
        w.writerows(rows(data))
    # restore rehearsal: read both files back and compare with the source
    back = json.load(open(jp))
    if back != data:
        sys.exit('BACKUP FAILED: the JSON copy differs from the source.')
    got = list(csv.reader(open(cp, newline='')))[1:]
    want = [[str(c) for c in r] for r in rows(data)]
    if got != want:
        sys.exit('BACKUP FAILED: the CSV copy differs from the source.')
    for r, line in zip(sorted(data['readings'], key=lambda x: x['ts']), got):
        for (k, _), cell in zip(COLS, line[1:7]):
            if (k in r) != (cell != '') or (k in r and float(cell) != float(r[k])):
                sys.exit('BACKUP FAILED: value mismatch in the CSV at %s' % line[0])
    meta = {'at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'readings': len(data['readings']), 'file': 'backups/data-%s.json' % date}
    with open('backup.json', 'w') as f:
        json.dump(meta, f)
        f.write('\n')
    print('Backed up %d readings to %s and %s; restore check passed.' % (len(data['readings']), jp, cp))


main()
