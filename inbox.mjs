// Local review tool only. Do not publish, proxy or tunnel this server.
import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {existsSync} from 'node:fs'
import path from 'node:path'

const file=path.join(process.env.BETA_DIR || '.data','interest.sqlite')

const port=Number(process.env.INBOX_PORT || 3212)
const host='127.0.0.1'
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function read(){
  if(!existsSync(file))return []
  const db=new DatabaseSync(file,{readOnly:true})
  try {
    return db.prepare("SELECT email,group_concat(platform, ', ') devices,max(consent_at) updated FROM interest GROUP BY email ORDER BY updated DESC").all()
  } finally {db.close()}
}
createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('X-Frame-Options','DENY')
  res.setHeader('X-Robots-Tag','noindex, nofollow')
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
  if(req.headers.host!==host+':'+port || req.method!=='GET' || req.url!=='/' ||
     ['cross-site','same-site'].includes(req.headers['sec-fetch-site'])){
    res.writeHead(403).end()
    return
  }
  let rows
  try{rows=read()}catch{res.writeHead(503).end('Could not read the beta list. Refresh to retry.');return}
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.end(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Skomer · Beta inbox</title>
  <style>body{font:16px/1.6 system-ui;color:#092441;max-width:960px;margin:7vh auto;padding:0 5%;background:#f6f9fd}h1{font:italic 48px Georgia;margin:16px 0}a{color:#0054bb}header,article{display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap}article{padding:18px 0;border-top:1px solid #ced9e5;overflow-wrap:anywhere}small{color:#445974}section{background:#102b4c;color:white;border-radius:18px;padding:25px;margin:28px 0;display:flex;gap:32px;flex-wrap:wrap}strong{display:block;font-size:28px}</style>
  <header><b>Skomer · Local only</b><a href="/">Refresh list</a></header>
  <h1>Beta requests</h1>
  <section><div>People<strong>${rows.length}</strong></div>${['macOS','iOS','iPadOS'].map(p=>`<div>${p}<strong>${rows.filter(r=>r.devices.split(', ').includes(p)).length}</strong></div>`).join('')}</section>
  <p>${rows.length?'One row per email. Device counts overlap. Drafts open in your email app.':'No requests yet. Refresh this page after someone signs up.'}</p>
  ${rows.map(r=>`<article><div><b>${escape(r.email)}</b><br><small>${escape(r.devices)} · ${escape(r.updated)} UTC</small></div><a href="mailto:${encodeURIComponent(r.email)}?subject=Skomer%20beta%20request&body=Thanks%20for%20requesting%20the%20Skomer%20beta%20for%20${encodeURIComponent(r.devices)}.%20We%20have%20your%20request%20and%20will%20email%20you%20if%20a%20spot%20opens.">Draft reply ↗</a></article>`).join('')}</html>`)
}).listen(port,host,()=>console.log('Beta inbox at http://'+host+':'+port))
