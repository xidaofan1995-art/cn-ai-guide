import assert from 'node:assert/strict'
import { readdir, readFile, access } from 'node:fs/promises'
import { onRequestGet, onRequestPost } from '../functions/api/guestbook.js'

const config=JSON.parse(await readFile(new URL('../docs/public/_routes.json',import.meta.url),'utf8'))
const apiFiles=await readdir(new URL('../functions/api/',import.meta.url),{recursive:true})
for(const file of apiFiles.filter(x=>/\.(?:js|mjs|ts)$/.test(x)&&!x.endsWith('.d.ts'))){
  const route='/api/'+file.replaceAll('\\','/').replace(/\.(?:js|mjs|ts)$/,'').replace(/\/index$/,'')
  assert.ok(config.include.includes(route)||config.include.includes('/api/*'),'Missing Cloudflare route: '+route)
  assert.ok(!config.exclude.includes(route),'Excluded Cloudflare route: '+route)
}
for(const route of ['/api/ask','/api/visitor','/api/guestbook'])assert.ok(config.include.includes(route)||config.include.includes('/api/*'),route)
for(const path of ['index','basics/index','topics/index','tools/index','feedback/index','about/index']){
 await access(new URL('../docs/'+path+'.md',import.meta.url))
}
const headers={'Origin':'https://simonai.pages.dev','Content-Type':'application/json'}
const url='https://simonai.pages.dev/api/guestbook'
const badOrigin=await onRequestPost({request:new Request(url,{method:'POST',headers:{...headers,Origin:'https://other.example'},body:'{}'}),env:{}})
assert.equal(badOrigin.status,403)
const unauth=await onRequestPost({request:new Request(url,{method:'POST',headers,body:'{}'}),env:{EXPLORER_DB:{}}})
assert.equal(unauth.status,403)
assert.equal((await unauth.json()).challenge,true)
const env={EXPLORER_DB:{prepare(sql){assert.match(sql,/status='approved'/);return {all:async()=>({results:[]})}}}}
const empty=await onRequestGet({request:new Request(url),env})
assert.equal(empty.status,200)
assert.deepEqual(await empty.json(),{entries:[],next:null})
const badCursor=await onRequestGet({request:new Request(url+'?before=abc'),env})
assert.equal(badCursor.status,400)
console.log('PASS: API routing, six main pages, approved-only guestbook GET, invalid cursor, cross-origin and unverified POST rejection.')
