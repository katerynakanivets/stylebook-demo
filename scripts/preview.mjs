import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = process.cwd();
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.avif':'image/avif', '.pdf':'application/pdf' };
const allowed = ['/output/','/src/','/assets/wardrobe/','/assets/moodboard/','/assets/shopping/','/references/pinterest/','/references/instagram/'];
const port = Number(process.env.STYLEBOOK_PORT ?? 4173);
const pages = { '/':'/output/index.html', '/uk.html':'/output/uk.html',
  '/print.html':'/output/print.html', '/print-uk.html':'/output/print-uk.html' };
http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://127.0.0.1');
    const pathname = pages[url.pathname] ?? decodeURIComponent(url.pathname);
    const path = resolve(root,`.${pathname}`);
    const finalPath = path.slice(root.length).split(sep).join('/');
    if (!['GET','HEAD'].includes(req.method) || !path.startsWith(root+sep) || !allowed.some(prefix=>finalPath.startsWith(prefix)) || !mime[extname(path)]) throw Error('Not found');
    if (!(await stat(path)).isFile()) throw Error('Not found');
    res.writeHead(200, { 'Content-Type': mime[extname(path)], 'Cache-Control':'no-store' });
    if (req.method==='HEAD') res.end();
    else createReadStream(path).pipe(res);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port,'127.0.0.1',()=>console.log(`http://127.0.0.1:${port}`));
