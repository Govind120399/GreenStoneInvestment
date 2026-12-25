"""Static preview. For email delivery use Vercel with configured credentials."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import os, io, zipfile

ROOT = Path(__file__).resolve().parent
class Preview(SimpleHTTPRequestHandler):
    def do_GET(self):
        route = urlsplit(self.path).path
        if route == '/download':
            buf = io.BytesIO()
            with zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED) as archive:
                for f in ROOT.rglob('*'):
                    name = f.relative_to(ROOT)
                    if f.is_file() and not f.is_symlink() and (name.parts[0] in ('js','css','images','webfonts','api') or str(name) in ('README.md','serve.py','package.json','package-lock.json','vercel.json','favicon.ico','sitemap.xml','robots.txt') or (len(name.parts)==1 and f.suffix=='.html')):
                        archive.write(f,'GreenStoneInvestment/'+str(name))
            self.send_response(200)
            self.send_header('Content-Type','application/zip')
            self.send_header('Content-Disposition','attachment; filename="GreenStone-Full.zip"')
            self.send_header('Content-Length',str(buf.tell()))
            self.end_headers()
            self.wfile.write(buf.getvalue())
            return
        if route == '/': route='/index.html'
        if not Path(route).suffix: route += '.html'
        files = {'/'+p.name for p in ROOT.glob('*.html')}
        if route not in files | {'/favicon.ico','/robots.txt','/sitemap.xml'} and not route.startswith(('/js/','/css/','/images/','/webfonts/')):
            return self.send_error(404)
        if '..' in route or '%' in route: return self.send_error(404)
        self.path=route
        super().do_GET()
    def do_POST(self):
        self.send_response(503)
        self.send_header('Content-Type','application/json')
        self.end_headers()
        self.wfile.write(b'{"error":"Email delivery is disabled in this preview. No request was sent."}')
    def list_directory(self,path): self.send_error(404)
if __name__=='__main__':
    os.chdir(ROOT)
    print('Open http://localhost:3000')
    ThreadingHTTPServer((os.getenv('PREVIEW_HOST','127.0.0.1'),3000),Preview).serve_forever()
