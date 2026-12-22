"""Static file server with HTTP Range support (like Live Server / GitHub Pages), for audio seek tests.
Usage: range_server.py port root"""
import http.server, os, sys, re
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def send_head(self):
        rng = self.headers.get('Range'); path = self.translate_path(self.path)
        if not rng or not os.path.isfile(path): return super().send_head()
        m = re.match(r'bytes=(\d*)-(\d*)', rng); size = os.path.getsize(path)
        a = int(m.group(1)) if m.group(1) else 0; z = int(m.group(2)) if m.group(2) else size - 1
        f = open(path, 'rb'); f.seek(a); self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path)); self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Range', f'bytes {a}-{z}/{size}'); self.send_header('Content-Length', str(z - a + 1)); self.end_headers()
        self._left = z - a + 1; return f
    def copyfile(self, src, dst):
        n = getattr(self, '_left', None)
        if n is None: return super().copyfile(src, dst)
        while n > 0:
            b = src.read(min(65536, n))
            if not b: break
            dst.write(b); n -= len(b)
    def end_headers(self):
        if not self.headers.get('Range'): self.send_header('Accept-Ranges', 'bytes')
        super().end_headers()
os.chdir(sys.argv[2]); http.server.ThreadingHTTPServer(('', int(sys.argv[1])), H).serve_forever()
