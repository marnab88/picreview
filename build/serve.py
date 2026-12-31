#!/usr/bin/env python3
"""Local preview: python3 build/serve.py  ->  http://localhost:8080 (clean URLs, /api stubbed)."""
import http.server, os, json, sys
PUB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=PUB, **k)
    def do_POST(self):
        self.send_response(503); self.send_header('content-type', 'application/json'); self.end_headers()
        self.wfile.write(json.dumps({'error': 'local preview: api not running'}).encode())
    def send_head(self):
        p = self.path.split('?')[0].split('#')[0]
        if p != '/' and not os.path.splitext(p)[1] and os.path.exists(os.path.join(PUB, p.lstrip('/') + '.html')):
            self.path = p + '.html'
        return super().send_head()
    def log_message(self, *a): pass
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
print('http://localhost:%d' % port)
http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
