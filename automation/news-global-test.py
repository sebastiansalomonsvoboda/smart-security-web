import datetime as dt
import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('news_global', Path(__file__).with_name('news-global.py'))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class GlobalFeedTest(unittest.TestCase):
    now = dt.datetime(2026, 12, 6, 12, tzinfo=dt.timezone.utc)

    def event(self, url='https://earthquake.usgs.gov/earthquakes/eventpage/test/executive'):
        return {'properties': {'title': 'M 6.2 – test fixture', 'url': url, 'type': 'earthquake',
                               'time': (self.now - dt.timedelta(hours=1)).timestamp() * 1000}}

    def feed(self, *events):
        return {'type': 'FeatureCollection', 'metadata': {'generated': self.now.timestamp() * 1000},
                'features': list(events)}

    def test_preserves_source_not_event_time_for_feed(self):
        data = module.parse_global(self.feed(self.event(), self.event()), self.now)
        self.assertEqual(data['status'], 'ok')
        self.assertEqual(len(data['items']), 1)
        self.assertNotEqual(data['items'][0]['published'], data['fetched_at'])

    def test_empty_is_distinct_from_invalid(self):
        self.assertEqual(module.parse_global(self.feed(), self.now)['status'], 'empty')
        with self.assertRaises(ValueError):
            module.parse_global(self.feed(self.event('https://example.org/fake')), self.now)

    def test_failure_keeps_previous_timestamp(self):
        saved = module.parse_global(self.feed(self.event()), self.now)
        def offline(*args, **kwargs):
            raise OSError('fixture outage')
        updated = module.refresh({'global': saved}, self.now + dt.timedelta(hours=4), offline)
        self.assertEqual(updated['global']['status'], 'cached')
        self.assertEqual(updated['global']['fetched_at'], saved['fetched_at'])
        self.assertEqual(updated['global']['items'], saved['items'])


if __name__ == '__main__':
    unittest.main()
