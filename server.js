const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const types = {html:'text/html', css:'text/css', xml:'application/xml', txt:'text/plain',svg:'image/svg+xml',webp:'image/webp',jpg:'image/jpeg'}
const files = new Map()
for (const f of fs.readdirSync(__dirname)) {
  const ext = f.split('.').pop()
  if (!Object.hasOwn(types, ext) || !/^[a-z0-9-]+\.[a-z]+$/.test(f)) continue
  files.set(f==='index.html'?'/':'/'+f, [types[ext],fs.readFileSync(path.join(__dirname,f))])
}
http.createServer((req,res)=>{
  const uri=req.url.split('?')[0]
  if(!['GET','HEAD'].includes(req.method))return res.writeHead(405,{Allow:'GET, HEAD'}).end()
  if(uri==='/index.html')return res.writeHead(301,{Location:'/'}).end()
  const result=files.get(uri)
  if(!result) return res.writeHead(404,{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex'}).end('<!doctype html><html lang="en"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Page not found | Star Dental</title><link rel="stylesheet" href="/style.css"><main><h1>404 · Page not found</h1><p><a href="/">Emergency dental guide</a> · <a href="/urgencia-dental.html" lang="es">Guía de urgencias dentales</a></p></main></html>')
  res.writeHead(200,{'Content-Type':result[0]+(result[0].startsWith('image/')?'':'; charset=utf-8'),'Content-Length':result[1].length,'X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=0, must-revalidate'})
  res.end(result[1])
}).listen(Number(process.env.PORT || 8080),process.env.BIND_ADDRESS || '0.0.0.0')
