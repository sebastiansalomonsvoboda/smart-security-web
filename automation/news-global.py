"""Add recent significant worldwide earthquake reports to the public news snapshot."""
import datetime as dt
import json
import math
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

SOURCE = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.geojson'
UTC = dt.timezone.utc
MAX_AGE = dt.timedelta(days=7)


def parse_global(data, now):
    generated = _stamp(data.get('metadata', {}).get('generated'))
    if (data.get('type') != 'FeatureCollection' or not isinstance(data.get('features'), list)
            or not generated or not now - dt.timedelta(hours=8) <= generated <= now + dt.timedelta(minutes=5)):
        raise ValueError('Invalid or stale USGS feed')
    items = []
    for feature in data['features']:
        fields = feature.get('properties', {})
        if not isinstance(fields, dict):
            continue
        stamp = _stamp(fields.get('time'))
        href = fields.get('url')
        title = fields.get('title')
        if (fields.get('type') != 'earthquake' or not stamp or not now - MAX_AGE <= stamp <= now
                or not isinstance(title, str) or not title.strip() or not _event_link(href)):
            continue
        items.append({'title': title[:240], 'source': 'USGS', 'url': href, 'lang': 'en',
                      'published': stamp.isoformat(), 'source_updated_at': (_stamp(fields.get('updated')) or stamp).isoformat()})
    unique = {item['url']: item for item in items}
    if not unique and data['features']:
        raise ValueError('No valid records in nonempty USGS feed')
    return {'status': 'ok' if unique else 'empty', 'fetched_at': now.isoformat(),
            'source_at': generated.isoformat(), 'items': sorted(unique.values(), key=lambda x: x['published'], reverse=True)[:8]}


def _stamp(value):
    if not isinstance(value, (int, float)) or not math.isfinite(value):
        return None
    try:
        return dt.datetime.fromtimestamp(value / 1000, UTC)
    except (OverflowError, OSError, ValueError):
        return None


def _event_link(value):
    if not isinstance(value, str):
        return False
    match = urllib.parse.urlsplit(value)
    return match.netloc == 'earthquake.usgs.gov' and match.scheme == 'https' and bool(
        re.fullmatch(r'/earthquakes/eventpage/[A-Za-z0-9_-]+(?:/executive)?', match.path)
    ) and not match.query and not match.fragment


def refresh(snapshot, now, opener=urllib.request.urlopen):
    try:
        req = urllib.request.Request(SOURCE, headers={'Accept': 'application/geo+json, application/json'})
        with opener(req, timeout=12) as response:
            if response.geturl() != SOURCE:
                raise ValueError('Unexpected feed redirect')
            raw = response.read(512 * 1024 + 1)
            if len(raw) > 512 * 1024:
                raise ValueError('USGS feed too large')
        snapshot['global'] = parse_global(json.loads(raw), now)
    except (OSError, ValueError, TypeError, AttributeError):
        previous = snapshot.get('global')
        if isinstance(previous, dict) and isinstance(previous.get('items'), list) and previous.get('fetched_at'):
            snapshot['global'] = dict(previous, status='cached')
        else:
            snapshot['global'] = {'status': 'error', 'fetched_at': None, 'items': []}
    return snapshot


if __name__ == '__main__':
    path = Path(sys.argv[1])
    snapshot = refresh(json.loads(path.read_text(encoding='utf-8')), dt.datetime.now(UTC))
    print('USGS worldwide:', snapshot['global']['status'], len(snapshot['global']['items']))
    path.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
