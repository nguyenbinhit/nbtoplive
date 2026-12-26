// Vẽ lại bộ ảnh minh hoạ: node tools/art.mjs <esbuild> <three.module.js> <thư mục public của app>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn, execFileSync } from 'node:child_process';
const [esb, three, app] = process.argv.slice(2), web = path.resolve(import.meta.dirname, '..');
const js = execFileSync(process.execPath, [esb, path.join(web, 'tools/art.js'), '--bundle', '--format=iife', '--alias:three=' + three], { maxBuffer: 1e8 }).toString();
const files = ['be', 'game', 'hu/to'].flatMap(d => fs.readdirSync(path.join(web, d === 'game' ? 'tools' : 'assets', d)).filter(f => f.endsWith('.webp')).map(f => d + '/' + f));
const page = `<!doctype html><base href="/assets/x/../"><style>@font-face{font-family:Archivo;src:url(/assets/fonts/archivo-vi.woff2);font-weight:100 900;unicode-range:U+0102-0103,U+0110-0111,U+01A0-01B0,U+0300-0323,U+1EA0-1EF9}@font-face{font-family:Archivo;src:url(/assets/fonts/archivo-latin.woff2);font-weight:100 900;unicode-range:U+0000-00FF}</style><script>window.FILES=${JSON.stringify(files)};onerror=(m)=>fetch('/err?'+encodeURIComponent(m))</script><script src="/art.js"></script>`;
let ed; const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url);
  if (q.method === 'POST') { const b = []; q.on('data', d => b.push(d)).on('end', () => { fs.writeFileSync(path.join(web, 'assets/art', path.basename(u.split('?')[1]) + '.webp'), Buffer.concat(b)); s.end(); }); return; }
  if (u === '/') return s.end(page); if (u === '/art.js') return s.end(js); if (u.startsWith('/err')) { console.log(u); return s.end(); }
  if (u === '/done') { s.end(); console.log('xong', fs.readdirSync(path.join(web, 'assets/art')).length, 'ảnh'); ed.kill(); srv.close(); setTimeout(() => process.exit(), 300); return; }
  const f = u.endsWith('src-canh.webp') ? path.join(app, 'tym/canh.webp') : u.endsWith('src-vuong.webp') ? path.join(app, 'tym/vuong-mien.webp') : path.join(web, u.replace(/^\/assets\/game\//, '/tools/game/'));
  fs.readFile(f, (e, d) => { if (e) { s.statusCode = 404; return s.end(); } s.end(d); });
}).listen(0, '127.0.0.1', () => { ed = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--user-data-dir=' + path.join(os.tmpdir(), 'nbtl-art'), 'http://127.0.0.1:' + srv.address().port + '/']); setTimeout(() => { console.log('quá giờ'); ed.kill(); process.exit(1); }, 60000); });
