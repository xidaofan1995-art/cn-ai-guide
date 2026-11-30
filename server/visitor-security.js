const HOST='simonai.pages.dev'
const SITEKEY='0x4AAAAAAGZVhdtJnfTXnIFd'
const H={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
export const json=(x,status=200,extra={})=>Response.json(x,{status,headers:{...H,...extra}})
export const sameOrigin=r=>new URL(r.url).hostname===HOST&&r.headers.get('Origin')==='https://'+HOST
export const validKey=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s)
export async function hash(s){const b=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));return [...b].map(x=>x.toString(16).padStart(2,'0')).join('')}
const random=()=>[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join('')
export async function verified(r,env){
 const key=(r.headers.get('Cookie')||'').match(/(?:^|;\s*)explorer_verified=([a-f0-9]{64})(?:;|$)/)?.[1]
 if(!key||!env.EXPLORER_DB)return false
 return !!(await env.EXPLORER_DB.prepare('SELECT 1 FROM visitor_sessions WHERE token_hash=? AND expires>unixepoch()').bind(await hash(key)).first())
}
export function redact(s){
 return String(s).replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,'[邮箱已隐藏]').replace(/(?:\+?\d[\d ()-]{8,}\d)/g,'[号码已隐藏]').replace(/(?:sk-[a-z0-9_-]{12,}|Bearer\s+[a-z0-9._-]{12,})/gi,'[密钥已隐藏]')
}
const sensitive=s=>/-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:密码|口令|身份证|银行卡|access.?token|api.?key|secret.?key)\s*[:：=]/i.test(s)
export async function saveChat(env,{id,key,created,q,answer,sources}){
 if(!validKey(key)||sensitive(q)||sensitive(answer))return false
 const owner=await hash(key)
 await env.EXPLORER_DB.prepare("INSERT OR IGNORE INTO consented_chats(id,owner_hash,created,question,answer,source_paths,consent_version) SELECT ?,?,?,?,?,?,'2026-11-30-v1' WHERE NOT EXISTS (SELECT 1 FROM revoked_archive_keys WHERE owner_hash=? AND expires>unixepoch())").bind(id,owner,created,redact(q),redact(answer),JSON.stringify(sources.map(x=>x.url)),owner).run()
 return true
}
export async function visitorPost(request,env){
 if(!sameOrigin(request))return json({error:'仅支持本站访问'},403)
 const db=env.EXPLORER_DB;if(!db)return json({error:'服务暂不可用'},503)
 const reader=request.body?.getReader();if(!reader)return json({error:'无效请求'},400)
 let size=0,parts=[];while(true){const x=await reader.read();if(x.done)break;size+=x.value.length;if(size>8192){await reader.cancel();return json({error:'内容过长'},413)}parts.push(x.value)}
 const bytes=new Uint8Array(size);let pos=0;for(const p of parts){bytes.set(p,pos);pos+=p.length}
 let data;try{data=JSON.parse(new TextDecoder().decode(bytes))}catch{return json({error:'无效请求'},400)}
 if(!data||typeof data!=='object')return json({error:'无效请求'},400)
 try{
  if(data.op==='verify'){
   if(!env.TURNSTILE_SECRET||typeof data.token!=='string'||data.token.length>2048)return json({error:'请完成人机验证'},400)
   const result=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:data.token})})
   const v=await result.json()
   if(!v.success||v.hostname!==HOST||v.action!=='site_interaction')return json({error:'验证未通过，请重试'},403)
   const key=random()
   await db.prepare('INSERT INTO visitor_sessions(token_hash,expires) VALUES(?,unixepoch()+3600)').bind(await hash(key)).run()
   return json({ok:true},200,{'Set-Cookie':'explorer_verified='+key+'; Path=/api; Max-Age=3600; HttpOnly; Secure; SameSite=Strict'})
  }
  if(data.op==='delete'){
   if(!validKey(data.key))return json({error:'缺少删除凭证'},400)
   const owner=await hash(data.key)
   await db.batch([db.prepare('INSERT OR REPLACE INTO revoked_archive_keys VALUES(?,unixepoch()+2678400)').bind(owner),db.prepare('DELETE FROM consented_chats WHERE owner_hash=?').bind(owner),db.prepare('DELETE FROM private_feedback WHERE owner_hash=?').bind(owner)])
   return json({ok:true})
  }
  if(data.op==='feedback'){
   if(!await verified(request,env))return json({error:'请先完成人机验证',challenge:true},403)
   if(!validKey(data.key)||typeof data.body!=='string'||data.body.trim().length<5||data.body.length>1000||data.consent!==true)return json({error:'请填写5–1000字并确认保存'},400)
   if(sensitive(data.body))return json({error:'请移除密码、证件或密钥等敏感内容'},400)
   const ip=request.headers.get('CF-Connecting-IP');if(!ip)return json({error:'无法确认来源'},403)
   const row=await db.prepare('SELECT salt FROM settings WHERE id=1').first()
   const day=new Date().toISOString().slice(0,10),owner=await hash(data.key),visitor=await hash(row.salt+'|feedback|'+day+'|'+ip)
   const now=Date.now()
   const res=await db.prepare('INSERT INTO feedback_limits(visitor,day,created) SELECT ?,?,? WHERE (SELECT count(*) FROM feedback_limits WHERE day=? AND visitor=?)<3 AND (SELECT count(*) FROM feedback_limits WHERE day=?)<100').bind(visitor,day,now,day,visitor,day).run()
   if(res.meta?.changes!==1)return json({error:'今日留言额度已用完'},429)
   const saved=await db.prepare('INSERT INTO private_feedback(id,owner_hash,created,body) SELECT ?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM revoked_archive_keys WHERE owner_hash=? AND expires>unixepoch())').bind(crypto.randomUUID(),owner,now,redact(data.body.trim()),owner).run()
   if(saved.meta?.changes!==1)return json({error:'保存凭证已撤销，请刷新后重试'},409)
   return json({ok:true})
  }
  return json({error:'无效操作'},400)
 }catch{return json({error:'服务暂不可用，请稍后重试'},503)}
}
export const visitorConfig={sitekey:SITEKEY}
