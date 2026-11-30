import {json,sameOrigin,verified,hash,redact} from '../../server/visitor-security.js'

const HOST='simonai.pages.dev'
const PAGE_SIZE=100
const clean=s=>s.normalize('NFKC').replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'').trim()
const secret=s=>/-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:密码|口令|身份证|银行卡|access.?token|api.?key|secret.?key)\s*[:：=]/i.test(s)
export async function onRequestGet({request,env}){
 if(new URL(request.url).hostname!==HOST||!env.EXPLORER_DB)return json({error:'服务暂不可用'},503)
 const cursor=new URL(request.url).searchParams.get('before')
 if(cursor!==null&&(!/^\d{1,15}$/.test(cursor)||Number(cursor)<1))return json({error:'无效页码'},400)
 try{
   const db=env.EXPLORER_DB
   const q=cursor?db.prepare("SELECT id,nickname,body,created,owner_reply,reply_created FROM public_guestbook WHERE status='approved' AND id<? ORDER BY id DESC LIMIT 101").bind(Number(cursor)):db.prepare("SELECT id,nickname,body,created,owner_reply,reply_created FROM public_guestbook WHERE status='approved' ORDER BY id DESC LIMIT 101")
   const {results}=await q.all()
   return json({entries:results.slice(0,PAGE_SIZE).map(x=>({number:-x.id,preview:Array.from(x.body).slice(0,15).join('')+(Array.from(x.body).length>15?'…':''),title:'',body:x.body,author:x.nickname,owner:false,createdAt:new Date(x.created).toISOString(),replies:x.owner_reply?[{author:'桔子哥',owner:true,body:x.owner_reply,createdAt:new Date(x.reply_created||x.created).toISOString(),replies:[]}]:[]})),next:results.length>PAGE_SIZE?results[PAGE_SIZE-1].id:null})
 }catch{return json({error:'留言暂时无法加载'},503)}
}
export async function onRequestPost({request,env}){
 if(!sameOrigin(request))return json({error:'仅支持本站访问'},403)
 const db=env.EXPLORER_DB;if(!db)return json({error:'服务暂不可用'},503)
 try{
   if(!await verified(request,env))return json({error:'请先完成人机验证',challenge:true},403)
   const reader=request.body?.getReader();if(!reader)return json({error:'无效请求'},400)
   let size=0,parts=[];while(true){const x=await reader.read();if(x.done)break;size+=x.value.length;if(size>4096){await reader.cancel();return json({error:'内容过长'},413)}parts.push(x.value)}
   const bytes=new Uint8Array(size);let pos=0;for(const p of parts){bytes.set(p,pos);pos+=p.length}
   let data;try{data=JSON.parse(new TextDecoder().decode(bytes))}catch{return json({error:'无效请求'},400)}
   if(!data||typeof data.body!=='string'||typeof data.nickname!=='string'||data.consent!==true)return json({error:'请填写留言并确认公开'},400)
   const body=clean(data.body),name=clean(data.nickname)
   if(Array.from(body).length<2||Array.from(body).length>500||Array.from(name).length>20)return json({error:'留言2–500字，网名最多20字'},400)
   if(secret(body)||secret(name)||redact(body)!==body||redact(name)!==name)return json({error:'请移除联系方式、证件或密钥等敏感信息'},400)
   if(/桔子哥|橘子哥|站长|管理员|官方|admin|moderator|owner|simon/i.test(name))return json({error:'请使用其他网名，不可冒用站长或管理身份'},400)
   const ip=request.headers.get('CF-Connecting-IP');if(!ip)return json({error:'无法确认来源'},403)
   const row=await db.prepare('SELECT salt FROM settings WHERE id=1').first();if(!row?.salt)return json({error:'服务暂不可用'},503)
   const day=new Date().toISOString().slice(0,10),visitor=await hash(row.salt+'|guestbook|'+day+'|'+ip),now=Date.now()
   const nickname=name||('探索者'+(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000))
   const result=await db.prepare("INSERT INTO public_guestbook(nickname,body,created,status,visitor_hash,day) SELECT ?,?,?,'pending',?,? WHERE (SELECT count(*) FROM public_guestbook WHERE day=? AND visitor_hash=?)<3 AND (SELECT count(*) FROM public_guestbook WHERE day=?)<100 AND NOT EXISTS(SELECT 1 FROM public_guestbook WHERE visitor_hash=? AND created>? )").bind(nickname,body,now,visitor,day,day,visitor,day,visitor,now-20000).run()
   if(result.meta?.changes!==1)return json({error:'留言过于频繁或今日额度已用完'},429)
   return json({ok:true,status:'pending',nickname},201)
 }catch{return json({error:'提交未完成，请稍后重试'},503)}
}
