let loader:Promise<any>|undefined
function loadTurnstile(){
 if((window as any).turnstile)return Promise.resolve((window as any).turnstile)
 if(!loader)loader=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true
   const timer=setTimeout(()=>{script.remove();loader=undefined;reject(Error('验证组件加载超时'))},15000)
   script.onload=()=>{const t=(window as any).turnstile;if(t)t.ready(()=>{clearTimeout(timer);resolve(t)});else{clearTimeout(timer);loader=undefined;reject(Error('验证组件未加载'))}}
   script.onerror=()=>{clearTimeout(timer);script.remove();loader=undefined;reject(Error('验证组件加载失败'))};document.head.appendChild(script)
 })
 return loader
}
export async function visitorPost(data:any){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);try{const r=await fetch('/api/visitor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal});const j=await r.json();if(!r.ok)throw Error(j.error||'请求失败');return j}catch(e){if((e as Error).name==='AbortError')throw Error('验证请求超时，请检查网络后重试');throw e}finally{clearTimeout(timer)}}
export async function visitorVerified(){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),5000);try{const r=await fetch('/api/visitor',{cache:'no-store',signal:controller.signal});return r.ok&&(await r.json()).verified===true}catch{return false}finally{clearTimeout(timer)}}
export async function challenge(el:HTMLElement,onOK:()=>void,onError:(s:string)=>void){
 const t=await loadTurnstile()
 if(!el.isConnected)return
 const id=t.render(el,{sitekey:'0x4AAAAAAGZVhdtJnfTXnIFd',action:'site_interaction',appearance:'interaction-only',callback:async(token:string)=>{try{await visitorPost({op:'verify',token});t.remove(id);onOK()}catch(e){onError(String((e as Error).message));t.reset(id)}},'error-callback':()=>{onError('验证暂不可用，请重试');return true},'expired-callback':()=>t.reset(id)})
 return ()=>{try{t.remove(id)}catch{}}
}
const KEY='simonai-archive-delete-v1'
export function archiveKey(create=true):string|null{
 try{const old=localStorage.getItem(KEY);if(old&&/^[a-f0-9]{64}$/.test(old))return old;if(!create)return null;const key=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem(KEY,key);return key}catch{return null}
}
export async function deleteArchive(){const key=archiveKey(false);if(!key)return false;await visitorPost({op:'delete',key});localStorage.removeItem(KEY);return true}
