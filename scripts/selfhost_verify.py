"""Read-only HTTP checks for the deployed loopback publishing service."""
import hashlib
import json
import os
from datetime import datetime, timezone
import re
from urllib.request import urlopen

BASE = os.environ.get('VERIFY_BASE', 'http://127.0.0.1:18880').rstrip('/')


def read(route):
    with urlopen(BASE + route, timeout=30) as response:
        assert response.status == 200, route
        return response.read()


health = json.loads(read('/blog/health.json'))
snapshot = json.loads(read('/blog/api/heptabase'))
assert health['updatedAt'] == snapshot['updatedAt']
age = datetime.now(timezone.utc) - datetime.fromisoformat(health['updatedAt'].replace('Z', '+00:00'))
assert -60 <= age.total_seconds() <= 7200, 'Published data is stale'
assert len(snapshot['data']['cards']) == health['cards']
assert any(c['id'] == 'd47a1427-3c90-4ce2-9bf3-b7fab60cb05e' for c in snapshot['data']['cards'])
html = read('/blog/post?note-id=d47a1427-3c90-4ce2-9bf3-b7fab60cb05e').decode()
for asset in re.findall(r'(?:src|href)="(/blog/[^"?]+)', html):
    read(asset)
assert b'<html' in read('/garden/')
index = json.loads(read('/garden/static/contentIndex.json'))
assert len(index) == health['cards'], 'Quartz and React page counts differ'
images = set()


def walk(node):
    if isinstance(node, dict):
        if node.get('type') == 'image':
            src = node.get('attrs', {}).get('src') or ''
            if src.startswith('/blog/assets/'):
                images.add(src)
        for value in node.values():
            walk(value)
    elif isinstance(node, list):
        for item in node:
            walk(item)


for card in snapshot['data']['cards']:
    walk(json.loads(card['content']))
for image in images:
    content = read(image)
    assert hashlib.sha256(content).hexdigest() == image.rsplit('/', 1)[1].split('.')[0]
assert images
print(json.dumps({'ok': True, 'schema': health['schema'], 'cards': health['cards'],
                  'verifiedImages': len(images), 'unavailableSources': len(health['failed'])}))
