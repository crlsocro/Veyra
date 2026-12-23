import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.woff2':'font/woff2','.gz':'application/octet-stream'}
createServer(async (req,res)=>{
  const path=req.url.split('?')[0]
  const file=path==='/'?'index.html':path.slice(1)
  if(!/^([a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+$/.test(file)||file.includes('..')) return res.writeHead(400).end()
  try {
    const bytes=await readFile(new URL('./dist/'+file,import.meta.url))
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(bytes)
  } catch {res.writeHead(404).end()}
}).listen(4173,'127.0.0.1',()=>console.log('Veyra is running at http://127.0.0.1:4173/'))
