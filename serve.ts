// Local offline static server for the APEX LEDGER game.
import { createReadStream,statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname,join,normalize,resolve,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(fileURLToPath(new URL('./game',import.meta.url)));
const a=process.argv.slice(2),pi=a.indexOf('--port'),requested=pi<0?8080:Number(a[pi+1]),port=Number.isInteger(requested)&&requested>0&&requested<65536?requested:8080;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8'};
createServer((req,res)=>{const u=new URL(req.url??'/','http://localhost');let p;try{p=decodeURIComponent(u.pathname);}catch{res.writeHead(400).end('bad request');return;}if(p.endsWith('/'))p+='index.html';const f=resolve(join(root,normalize(p)));if(f!==root&&!f.startsWith(root+sep)){res.writeHead(403).end('forbidden');return;}let size;try{const st=statSync(f);if(!st.isFile())throw Error();size=st.size;}catch{res.writeHead(404).end('not found');return;}res.writeHead(200,{'content-type':MIME[extname(f).toLowerCase()]??'application/octet-stream','content-length':size,'cache-control':'no-store'});createReadStream(f).pipe(res);}).listen(port,'127.0.0.1',()=>console.log(`game/ is on http://localhost:${port}`));
