import importlib.util
import tempfile
import threading
import unittest
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen

spec = importlib.util.spec_from_file_location('server', Path(__file__).with_name('selfhost_server.py'))
server = importlib.util.module_from_spec(spec)
spec.loader.exec_module(server)


class PublishedFilesTest(unittest.TestCase):
    def test_routing_and_source_isolation(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for name in ('blog', 'garden'):
                (root / 'current' / name).mkdir(parents=True)
                (root / 'current' / name / 'index.html').write_text(name)
            (root / 'current' / 'snapshot.json').write_text('{"code":200}')
            (root / 'current' / 'garden' / 'article.html').write_text('article')
            (root / '.env').write_text('private')
            http = ThreadingHTTPServer(('127.0.0.1', 0), partial(server.Handler, root=root))
            thread = threading.Thread(target=http.serve_forever, daemon=True)
            thread.start()
            base = f'http://127.0.0.1:{http.server_port}'
            try:
                for route, content in [('/blog/post?note-id=123', b'blog'), ('/blog/api/heptabase?x=1', b'{"code":200}'), ('/garden/article', b'article')]:
                    with urlopen(base + route) as response:
                        self.assertEqual(response.read(), content)
                for route in ('/.env', '/blog/%2e%2e/%2eenv', '/garden/missing.js', '/blog/static/missing.js', '/source/package.json'):
                    with self.assertRaises(HTTPError) as failure:
                        urlopen(base + route)
                    self.assertEqual(failure.exception.code, 404)
            finally:
                http.shutdown()
                http.server_close()
                thread.join()


if __name__ == '__main__':
    unittest.main()
