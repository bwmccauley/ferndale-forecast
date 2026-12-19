"""Checks the live site and the readings. Run by .github/workflows/monitor.yml.

  python3 tools/monitor.py staleness   newest reading must be under 3 days old
  python3 tools/monitor.py site        the live site, its files and its data must load

Prints PROBLEM lines and exits 1 when something is wrong. Set FF_SITE and FF_DATA
to test against other addresses.
"""
import json, os, sys, time, urllib.request

SITE = os.environ.get('FF_SITE', 'https://ferndaleforecast.com/')
DATA = os.environ.get('FF_DATA', 'https://bwmccauley.github.io/ferndale-forecast-data/data.json')
MAX_DAYS = 3


def get(url):
    req = urllib.request.Request(url + ('&' if '?' in url else '?') + 't=%d' % time.time(), headers={'User-Agent': 'ferndale-forecast-monitor'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.status, r.read().decode('utf-8', 'replace')


def readings():
    st, body = get(DATA)
    d = json.loads(body)
    rs = d.get('readings')
    if not isinstance(rs, list) or not rs:
        raise ValueError('the data file has no readings')
    return rs


def staleness():
    try:
        rs = readings()
    except Exception as e:
        print('PROBLEM: could not read the readings (%s)' % e)
        return 1
    newest = max(r['ts'] for r in rs)
    age = (time.time() * 1000 - newest) / 864e5
    print('Newest reading is %.1f days old.' % age)
    if age > MAX_DAYS:
        print('PROBLEM: no new reading for %.1f days (limit %d).' % (age, MAX_DAYS))
        return 1
    return 0


def site():
    bad = 0
    try:
        st, html = get(SITE)
        if st != 200 or 'Ferndale Forecast' not in html:
            raise ValueError('status %s or title missing' % st)
        for name in ('app.js', 'style.css'):
            ref = [p for p in html.replace('"', ' ').replace("'", ' ').split() if p.startswith(name)]
            st2, body = get(SITE.rstrip('/') + '/' + (ref[0] if ref else name))
            if st2 != 200 or len(body) < 1000:
                raise ValueError('%s did not load' % name)
        print('Site page, app.js and style.css load.')
    except Exception as e:
        print('PROBLEM: the live site did not load properly (%s).' % e)
        bad = 1
    try:
        readings()
        print('Readings load from the data repository.')
    except Exception as e:
        print('PROBLEM: the readings did not load (%s).' % e)
        bad = 1
    try:
        st, body = get(SITE.rstrip('/') + '/forecasts.json')
        if st != 200:
            raise ValueError('status %s' % st)
        json.loads(body)
        print('forecasts.json loads.')
    except Exception as e:
        print('PROBLEM: forecasts.json did not load (%s).' % e)
        bad = 1
    return bad


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd not in ('staleness', 'site'):
        sys.exit(__doc__)
    sys.exit(staleness() if cmd == 'staleness' else site())
