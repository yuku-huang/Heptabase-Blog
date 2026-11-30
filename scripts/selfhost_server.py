"""Serve only published blog files and an already validated article snapshot."""
import argparse
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, root, **kwargs):
        self.root = Path(root)
        super().__init__(*args, directory=str(self.root), **kwargs)

    def do_GET(self):
        route = unquote(urlsplit(self.path).path)
        current = self.root / 'current'
        if route in ('/blog', '/garden'):
            self.send_response(302)
            self.send_header('Location', route + '/')
            self.end_headers()
            return
        if route == '/blog/api/heptabase':
            target = current / 'snapshot.json'
        elif route == '/blog/health.json':
            target = current / 'status.json'
        else:
            prefixes = {'/blog/assets/': self.root / 'assets', '/blog/': current / 'blog', '/garden/': current / 'garden'}
            match = next(((p, d) for p, d in prefixes.items() if route.startswith(p)), None)
            if not match:
                self.send_error(404)
                return
            prefix, directory = match
            target = (directory / route[len(prefix):]).resolve()
            if not target.is_relative_to(directory.resolve()) or any(part.startswith('.') for part in Path(route).parts):
                self.send_error(404)
                return
            if target.is_dir():
                target /= 'index.html'
            if not target.is_file() and prefix == '/garden/' and target.suffix == '':
                target = target.with_suffix('.html')
            if not target.is_file() and prefix == '/blog/' and Path(route).suffix == '':
                target = directory / 'index.html'
        if not target.is_file():
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header('Content-Type', self.guess_type(str(target)))
        self.send_header('Content-Length', str(target.stat().st_size))
        self.send_header('Cache-Control', 'no-cache' if target.suffix in ('.json', '.html') else 'public, max-age=3600')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        with target.open('rb') as stream:
            self.copyfile(stream, self.wfile)

    def do_HEAD(self):
        self.send_error(405)

    def list_directory(self, path):
        self.send_error(404)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--root', required=True)
    parser.add_argument('--port', type=int, default=18880)
    args = parser.parse_args()
    ThreadingHTTPServer(('127.0.0.1', args.port), partial(Handler, root=args.root)).serve_forever()
