<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, withBase } from 'vitepress'
import mascot from './explorer-mascot'
import {challenge,visitorVerified,archiveKey,deleteArchive} from './visitor-security'

const route = useRoute()
const ready = ref(false)
const open = ref(false)
const hidden = ref(false)
const still = ref(false)
const moving = ref(false)
const scrolling = ref(false)
const mapOverlap = ref(false)
const query = ref('')
const aiAvailable = ref(false)
const aiOwner = ref(false)
const aiChecking = ref(false)
const aiBusy = ref(false)
const consent = ref(false)
const verifyBox = ref<HTMLDivElement>()
const verifyNeeded = ref(false)
const verifyStatus = ref('')
let stopVerify: (()=>void)|undefined
async function startVerify(){
  stopVerify?.(); verifyNeeded.value=true;verifyStatus.value='正在加载人机验证…'
  await nextTick()
  try{if(verifyBox.value)stopVerify=await challenge(verifyBox.value,()=>{verifyNeeded.value=false;verifyStatus.value='验证完成，请发送问题。'},s=>{verifyStatus.value=s})}
  catch(e){verifyStatus.value=String((e as Error).message)}
}
async function removeSaved(){
  if(aiBusy.value)return
  try{const ok=await deleteArchive();consent.value=false;verifyStatus.value=ok?'已删除本浏览器保存的聊天及私密留言。':'当前浏览器没有保存凭证。'}catch{verifyStatus.value='删除未完成，请重试。'}
}
type Source = {title:string;url:string}
type Turn = {id:number;question:string;answer:string;mode:'pending'|'ai'|'local'|'error';sources:Source[]}
const turns = ref<Turn[]>([])
const detail = ref<Turn|null>(null)
const reader = ref<HTMLDialogElement>()
const trigger = ref<HTMLButtonElement>()
const input = ref<HTMLInputElement>()
const answerBody = ref<HTMLDivElement>()
let aiController: AbortController | undefined
let aiVersion = 0
let serial = 0
function scrollChat() { nextTick(() => { if(answerBody.value) answerBody.value.scrollTop=answerBody.value.scrollHeight }) }
function scrollAnswer(id:number) { nextTick(() => { const body=answerBody.value;const el=body?.querySelector<HTMLElement>('[data-turn="'+id+'"] .assistant-bubble');if(body&&el)body.scrollTop=Math.max(0,el.offsetTop-8) }) }
function cleanText(value:string){return value.replace(/^#{1,6}\s+/gm,'').replace(/\*\*([^*\n]+)\*\*/g,'$1').replace(/^[-*_]{3,}\s*$/gm,'').trim()}
function preview(value:string){const t=cleanText(value);if(t.length<=420)return t;const part=t.slice(0,420);const i=Math.max(part.lastIndexOf('。'),part.lastIndexOf('！'),part.lastIndexOf('？'),part.lastIndexOf('\n'));return (i>240?part.slice(0,i+1):part).trim()+'…'}
function longAnswer(value:string){return cleanText(value).length>420}
function showDetail(t:Turn){detail.value=t;nextTick(()=>{if(reader.value&&!reader.value.open)reader.value.showModal()})}
function closeDetail(){reader.value?.close();detail.value=null}
async function checkAI() {
  if (window.location.hostname !== 'simonai.pages.dev') return
  aiChecking.value = true
  const controller = new AbortController()
  const timer = setTimeout(()=>controller.abort(),5000)
  try {
    const response = await fetch('/api/ask', {cache:'no-store',signal:controller.signal})
    const data = await response.json()
    aiAvailable.value = response.ok && data.available === true
    aiOwner.value = response.ok && data.owner === true
  } catch { aiAvailable.value = false; aiOwner.value = false }
  finally { clearTimeout(timer); aiChecking.value = false }
}
async function askAI() {
  const question=query.value.trim()
  if(aiBusy.value||aiChecking.value||question.length<2)return
  const isGreeting=/^(你好|您好|哈喽|嗨|hello|hi)[！!。.\s]*$/i.test(question)
  if(aiAvailable.value&&!isGreeting&&!await visitorVerified()){await startVerify();return}
  if(aiBusy.value)return
  const history=turns.value.filter(t=>t.mode==='ai').slice(-3).map(t=>({question:t.question,answer:t.answer.slice(0,900)}))
  const localSources=results.value.map(t=>({title:t.title,url:t.path}))
  const id=++serial,version=++aiVersion
  turns.value.push({id,question,answer:'',mode:'pending',sources:[]})
  if(turns.value.length>100)turns.value.shift()
  query.value=''
  const set=(answer:string,mode:Turn['mode'],sources:Source[]=[])=>{
    const t=turns.value.find(t=>t.id===id);if(t){t.answer=answer;t.mode=mode;t.sources=sources}
    scrollAnswer(id)
  }
  scrollChat()
  if (/^(你好|您好|哈喽|嗨|hello|hi)[！!。.\s]*$/i.test(question)) {
    set('你好！我是桔子哥的 AI 助手。你可以告诉我想解决的问题、预算或者使用场景，我会帮你比较方案。','local');return
  }
  if(!aiAvailable.value){set('AI 问答暂不可用，可以先查看相关站内资料。','local',localSources);return}
  aiBusy.value=true
  const controller=new AbortController();aiController=controller
  const timeout=setTimeout(()=>controller.abort(),105000)
  try{
    const response=await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,history,...(consent.value&&archiveKey()?{archiveKey:archiveKey()}: {})}),signal:controller.signal})
    const data=await response.json()
    if(version!==aiVersion)return
    if(!response.ok){set(data.error||'AI 问答暂不可用','error',localSources);if(data.challenge){query.value=question;await startVerify()}return}
    const sources:Source[]=Array.isArray(data.sources)?data.sources.filter((x:any)=>typeof x.title==='string'&&typeof x.url==='string'&&/^\/(?:topics|tools|basics|scenarios)\//.test(x.url)):[]
    set(typeof data.answer==='string'?data.answer:'暂未得到回答',data.mode==='ai'?'ai':'local',sources)
  }catch{if(version===aiVersion)set('问答暂未完成，请稍后重试。','error',localSources)}
  finally{clearTimeout(timeout);if(version===aiVersion)aiBusy.value=false}
}
function submitOnEnter(event:KeyboardEvent){if(event.isComposing)return;event.preventDefault();void askAI()}
function clearAI(){++aiVersion;aiController?.abort();aiBusy.value=false;turns.value=[];query.value='';closeDetail()}
function newChat(){if(aiBusy.value)return;clearAI();scrollChat()}
function example(q:string){query.value=q;nextTick(()=>input.value?.focus())}

const entries = [
  {
    "title": "从零开始：7 天练习",
    "path": "/start/",
    "tags": "入门 学习 新手"
  },
  {
    "title": "AI技术体系全景",
    "path": "/basics/concepts",
    "tags": "模型 Token API Agent CLI MCP Skill 插件 概念"
  },
  {
    "title": "全球AI大模型全景",
    "path": "/topics/global-models",
    "tags": "模型 ChatGPT Claude Gemini GPT DeepSeek 国产 国外 对比 选择"
  },
  {
    "title": "AI数据安全与隐私",
    "path": "/topics/ai-data-privacy",
    "tags": "隐私 安全 数据 合规 脱敏"
  },
  {
    "title": "AI输出质量控制",
    "path": "/topics/chart-quality",
    "tags": "可靠 证据 核对 事实 图表 幻觉"
  },
  {
    "title": "AI知识库与记忆体系",
    "path": "/tools/obsidian-agent-knowledge",
    "tags": "Obsidian Notion RAG 知识库 记忆 同步 多智能体 检索"
  },
  {
    "title": "个人AI自动化与多Agent",
    "path": "/topics/multi-agent-workflow",
    "tags": "Agent 智能体 自动化 WorkBuddy Hermes 工作流 手机 电脑 跨端"
  },
  {
    "title": "AI订阅与API成本",
    "path": "/topics/ai-cost",
    "tags": "费用 免费 付费 价格 预算 会员 成本"
  },
  {
    "title": "本地大模型部署",
    "path": "/topics/local-llm",
    "tags": "本地 Ollama LM Studio 离线 内存 显存"
  },
  {
    "title": "Vibe Coding与AI开发",
    "path": "/topics/vibe-coding",
    "tags": "编程 开发 网站 代码 产品 IDE"
  },
  {
    "title": "AI市场研究与产品选品",
    "path": "/topics/overseas-product-selection",
    "tags": "市场调研 竞品 需求 用户研究 选品 水墨屏 产品"
  },
  {
    "title": "智能硬件产品开发与产业链",
    "path": "/topics/hardware-development",
    "tags": "智能硬件 产品经理 IPD 研发 ODM 供应链"
  },
  {
    "title": "AI外贸获客全景",
    "path": "/topics/overseas-lead-workflow",
    "tags": "外贸 出海 客户 买家 潜客 B2B 背调 展会"
  },
  {
    "title": "海关数据选型实查",
    "path": "/tools/trade-data",
    "tags": "外贸 海关 贸易 数据 买家 付费"
  },
  {
    "title": "AI办公生产力全景",
    "path": "/scenarios/",
    "tags": "办公 Excel PPT 邮件 周报 文案 提示词"
  },
  {
    "title": "工具与实践总览",
    "path": "/tools/",
    "tags": "工具 推荐 测评 插件 应用"
  },
  {
    "title": "留言板：反馈与需求",
    "path": "/feedback/",
    "tags": "联系 客服 建议 反馈 自研"
  },
  {
    "title": "关于网站",
    "path": "/about/",
    "tags": "关于 作者 网站 收费 原则"
  },
  {
    "title": "全屋智能生态（延伸研究）",
    "path": "/topics/smart-home-ecosystem",
    "tags": "智能家居 全屋智能 传感器 协议"
  },
  {
    "title": "智能摄像头（延伸研究）",
    "path": "/topics/smart-camera",
    "tags": "摄像头 安防 录像"
  }
]
const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  const words = q.split(/[\s，。！？、,!?]+/).filter(Boolean)
  return entries.map(e => {
    const corpus = (e.title + ' ' + e.tags).toLowerCase()
    const score = words.reduce((n, w) => n + (corpus.includes(w) ? 5 : 0), 0)
      + (q.length > 2 ? e.tags.split(' ').reduce((n, w) => n + (w.length > 1 && q.includes(w.toLowerCase()) ? 2 : 0), 0) : 0)
    return { ...e, score }
  }).filter(e => e.score > 0).sort((a, b) => b.score - a.score).slice(0, 3)
})
let timer: ReturnType<typeof setTimeout> | undefined
let endTimer: ReturnType<typeof setTimeout> | undefined
let loadTimer: ReturnType<typeof setTimeout> | undefined
let lastScroll = 0
let scrollTimer: ReturnType<typeof setTimeout> | undefined
let motion: MediaQueryList | undefined
function stopMotion() {
  clearTimeout(timer); clearTimeout(endTimer); moving.value = false
}
function schedule() {
  stopMotion()
  if (!ready.value || open.value || hidden.value || still.value || document.hidden || motion?.matches) return
  timer = setTimeout(() => {
    if (Date.now() - lastScroll < 2200) { schedule(); return }
    moving.value = true
    endTimer = setTimeout(schedule, 650)
  }, 18000 + Math.random() * 12000)
}
function checkMapOverlap() {
  const map = document.querySelector('.garden-ai-map')
  if (!map || !window.matchMedia('(max-width: 767px)').matches) { mapOverlap.value=false; return }
  const rect=map.getBoundingClientRect()
  mapOverlap.value=rect.bottom>window.innerHeight-112 && rect.top<window.innerHeight && rect.right>window.innerWidth-112
}
function scroll() {
  checkMapOverlap()
  lastScroll = Date.now()
  if (moving.value) schedule()
  if (open.value) return
  scrolling.value = true
  clearTimeout(scrollTimer)
  scrollTimer = setTimeout(() => { scrolling.value = false }, 750)
}
function save() {
  try { localStorage.setItem('garden-explorer-v1', JSON.stringify({ hidden: hidden.value, still: still.value })) } catch {}
}
function close(focus = false) {
  stopVerify?.();verifyNeeded.value=false;closeDetail(); open.value = false
  if (focus) nextTick(() => trigger.value?.focus())
}
function toggle() {
  clearTimeout(scrollTimer); scrolling.value = false
  if (open.value) close(true)
  else { open.value = true; nextTick(() => { if (window.matchMedia('(pointer: fine)').matches) input.value?.focus() }); void checkAI(); scrollChat() }
}
function hide() { close(); hidden.value = true; save() }
function wake() { hidden.value = false; save(); nextTick(() => trigger.value?.focus()) }
function toggleMotion() { still.value = !still.value; save() }
function keydown(e: KeyboardEvent) { if (e.key === 'Escape' && open.value && !reader.value?.open) close(true) }
function fullSearch() {
  close()
  nextTick(() => {
    const button = document.querySelector<HTMLButtonElement>('.VPNavBarSearch button, .DocSearch-Button')
    if (button) button.click()
    else window.location.href = withBase('/topics/')
  })
}
function initialize() {
  loadTimer = setTimeout(() => {
    ready.value = true
    checkMapOverlap()
    const url = new URL(window.location.href)
    if (url.searchParams.get('explorer') === '1') {
      hidden.value = false; open.value = true; void checkAI()
      url.searchParams.delete('explorer')
      window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash)
    } else schedule()
  },600)
}
onMounted(() => {
  try {
    const prefs = JSON.parse(localStorage.getItem('garden-explorer-v1') || '{}')
    hidden.value = prefs.hidden === true; still.value = prefs.still === true
  } catch {}
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change', schedule)
  document.addEventListener('visibilitychange', schedule)
  document.addEventListener('keydown', keydown)
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('resize', checkMapOverlap, { passive: true })
  nextTick(checkMapOverlap)
  if (document.readyState === 'complete') initialize()
  else window.addEventListener('load', initialize, { once: true })
})
onUnmounted(() => {
  stopVerify?.();stopMotion(); clearTimeout(loadTimer); clearTimeout(scrollTimer); clearAI()
  motion?.removeEventListener('change', schedule)
  document.removeEventListener('visibilitychange', schedule)
  document.removeEventListener('keydown', keydown)
  window.removeEventListener('scroll', scroll)
  window.removeEventListener('resize', checkMapOverlap)
  window.removeEventListener('load', initialize)
})
watch([open, hidden, still], schedule)
watch(() => route.path, () => { close(); scrolling.value = false; clearTimeout(scrollTimer); nextTick(checkMapOverlap) })
</script>

<template>
  <Teleport to="body">
    <aside v-if="ready" class="explorer" :class="{ 'is-scrolling': scrolling && !open && !hidden, 'map-overlap': mapOverlap && !open }" aria-label="桔子哥网站助手">
      <button v-if="hidden" class="wake" type="button" @click="wake">唤醒桔子哥</button>
      <template v-else>
        <section v-if="open" id="explorer-panel" class="panel" aria-label="桔子哥知识问答与导览" role="region">
          <header class="panel-head">
            <div><strong>桔子哥 · AI Explorer</strong><small>知识研究与工具选型助手</small></div>
            <button class="close" type="button" aria-label="收起助手" @click="close(true)">×</button>
          </header>
          <div ref="answerBody" class="panel-body chat-body" role="log" aria-label="对话记录" aria-live="polite">
            <div class="assistant-line">
              <img class="chat-avatar" :src="mascot" alt="" />
              <div class="assistant-bubble welcome">
                <p>你好，我是桔子哥的 AI 助手。想弄懂 AI，还是选对工具、解决业务问题？告诉我你的场景和预算，我们一起找方案。</p>
                <div v-if="!turns.length" class="examples"><span>不妨问我：</span>
                  <button type="button" @click="example('个人AI知识库怎么选？')">个人AI知识库怎么选？</button>
                  <button type="button" @click="example('如何用AI做市场调研？')">如何用AI做市场调研？</button>
                </div>
              </div>
            </div>
            <div v-for="turn in turns" :key="turn.id" :data-turn="turn.id" class="chat-turn">
              <div class="user-bubble">{{ turn.question }}</div>
              <div class="assistant-line">
                <img class="chat-avatar" :src="mascot" alt="" />
                <div class="assistant-bubble" :class="{ 'is-error': turn.mode === 'error' }">
                  <p v-if="turn.mode === 'pending'" class="thinking">正在思考…</p>
                  <template v-else>
                    <small v-if="turn.mode !== 'ai'" class="notice">{{ turn.mode === 'local' ? '本地提示' : '服务提示' }}</small>
                    <p class="chat-text">{{ preview(turn.answer) }}</p>
                    <button v-if="longAnswer(turn.answer)" type="button" class="read-more" @click="showDetail(turn)">阅读全文 ↗</button>
                    <details v-if="turn.sources.length" class="reference-list"><summary>参考资料（{{ turn.sources.length }}）</summary>
                      <div class="results"><a v-for="source in turn.sources" :key="source.url" :href="withBase(source.url)" @click="close()">{{ source.title }} <span aria-hidden="true">↗</span></a></div>
                    </details>
                  </template>
                </div>
              </div>
            </div>
          </div>
          <div class="composer">
            <small v-if="aiChecking || !aiAvailable || aiOwner" class="notice service-status" aria-live="polite">{{ aiChecking ? '正在检查服务…' : aiAvailable ? '站长私有问答' : 'AI 暂未开放 · 站内导览可用' }}</small>
            <div class="composer-row">
              <input id="explorer-query" ref="input" v-model="query" type="text" maxlength="300" aria-label="你的问题" placeholder="输入你的问题…" @keydown.enter="submitOnEnter" />
              <button type="button" class="ask-button" :disabled="aiBusy || aiChecking || query.trim().length < 2" @click="askAI">{{ aiBusy ? '分析中' : '发送' }}</button>
            </div>
            <div v-if="verifyNeeded" class="verify-box"><div ref="verifyBox"></div><button type="button" @click="startVerify">重新验证</button></div>
            <small v-if="verifyStatus" class="notice" role="status">{{ verifyStatus }}</small>
            <label v-if="aiAvailable" class="consent-line"><input type="checkbox" v-model="consent" :disabled="aiBusy" /> 同意保存脱敏问答，帮助改进网站（可选）</label>
            <small class="notice privacy-note">{{ aiAvailable ? '问题及近期对话由 MiniMax 等模型处理，勿输入敏感信息。' : '本地检索，不上传关键词。' }}</small>
          </div>
          <footer class="panel-footer">
            <button type="button" :disabled="aiBusy" @click="newChat">新对话</button><button type="button" @click="fullSearch">搜索</button>
            <a :href="withBase('/feedback/')" @click="close()">反馈</a>
            <details class="settings"><summary>设置</summary>
              <div class="settings-body">
                <button type="button" @click="toggleMotion">{{ still ? '恢复动作' : '暂停动作' }}</button>
                <button type="button" @click="hide">隐藏助手</button>
                <button type="button" :disabled="aiBusy" @click="removeSaved">删除本浏览器已保存数据</button>
                <a :href="withBase('/about/#隐私与内容使用')" @click="close()">隐私与内容使用</a>
                <small class="notice">AI 问答主动提交后由 MiniMax 或已启用的备用模型处理，不实时联网。每个网络地址每日25次、间隔20秒。未勾选保存时，聊天仅留当前页面会话；最近3轮摘要随追问发送。勾选后本轮脱敏问答在站长私有库保留30天。请勿输入隐私、密钥或企业机密。</small>
              </div>
            </details>
          </footer>
        </section>
        <dialog ref="reader" class="answer-dialog" aria-labelledby="answer-reader-title" @close="detail=null" @click.self="closeDetail()">
          <div v-if="detail" class="reader-shell">
            <header><strong id="answer-reader-title">桔子哥 · 完整回答</strong><button type="button" class="close" aria-label="关闭完整回答" @click="closeDetail()">×</button></header>
            <div class="reader-content"><h3>{{ detail.question }}</h3><p>{{ cleanText(detail.answer) }}</p>
              <details v-if="detail.sources.length" class="reference-list"><summary>参考资料（{{ detail.sources.length }}）</summary><div class="results"><a v-for="source in detail.sources" :key="source.url" :href="withBase(source.url)" @click="close()">{{ source.title }} ↗</a></div></details>
            </div>
          </div>
        </dialog>
        <button ref="trigger" class="launcher" type="button" :aria-expanded="open" aria-controls="explorer-panel" :aria-label="open ? '收起桔子哥助手' : '打开桔子哥助手'" @click="toggle">
          <img :src="mascot" alt="" width="69" height="132" :class="{ moving }" decoding="async" />
          <span>{{ open ? '收起' : '问桔子哥' }}</span>
        </button>
      </template>
    </aside>
  </Teleport>
</template>

<style scoped>
.explorer{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:35;display:flex;flex-direction:column;align-items:flex-end;gap:8px;font-family:var(--vp-font-family-base);color:#35433a;max-width:calc(100vw - 24px);pointer-events:none}
.explorer>*{pointer-events:auto}
.launcher{display:flex;align-items:center;flex-direction:column;gap:1px;border:0;padding:3px 6px 4px;cursor:pointer;background:transparent;touch-action:manipulation}
.launcher{transition:opacity .18s ease}
.explorer.is-scrolling .launcher:not(:focus-visible){opacity:.16;pointer-events:none}
.explorer.map-overlap .launcher:not(:focus-visible),.explorer.map-overlap .wake:not(:focus-visible){visibility:hidden;pointer-events:none}
.launcher img{width:auto;height:104px;object-fit:contain;transform-origin:50% 95%;filter:drop-shadow(0 3px 4px #3c40231f)}
.launcher span,.wake{font-size:11px;line-height:1.4;color:#415540;background:#fffdf6;border:1px solid #dce2d3;border-radius:20px;padding:4px 9px;box-shadow:0 2px 7px #31422b12}
.launcher:focus-visible,.explorer button:focus-visible,.explorer a:focus-visible,.explorer input:focus-visible{outline:2px solid #73946d;outline-offset:2px}
.moving{animation:explorer-nod .65s ease-in-out 1}
@keyframes explorer-nod{0%,100%{transform:rotate(0)}35%{transform:rotate(-4deg) translateY(-2px)}70%{transform:rotate(2deg)}}
.panel{width:340px;max-width:calc(100vw - 28px);max-height:min(560px,calc(100dvh - 155px));overflow:auto;background:#fffdf8;border:1px solid #dce2d3;border-radius:15px;box-shadow:0 9px 32px #303c3326;overscroll-behavior:contain;text-align:left}
.panel-head{display:flex;justify-content:space-between;align-items:center;padding:15px 16px;border-bottom:1px solid #e4e8dd;background:#f1f3e9;gap:8px}
.service-status{margin:0 0 12px;color:#526951}.ai-controls{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:9px}.ask-button{background:#356b43;color:#fff;padding:8px 14px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer}.ask-button:disabled{opacity:.45;cursor:not-allowed}.ai-controls small{font-size:10px;color:#657267}.ai-result{margin:12px 0;padding:10px 11px;background:#f0f5eb;border:1px solid #dbe5d7;border-radius:10px;overflow-wrap:anywhere}.ai-result strong{display:block;font-size:12px;margin-bottom:7px}.ai-result p{margin:0;font-size:13px}.ai-text{white-space:pre-wrap}.ai-error{color:#80583d}.ai-result .results{margin-top:8px}
.panel-head strong{font-size:15px;display:block}.panel-head small,.section-label,.notice{font-size:11px;color:#657267;display:block;line-height:1.6}
.close{font-size:24px;line-height:1;min-width:36px;min-height:36px;cursor:pointer}
.panel-body{padding:14px 16px}.panel-body p{font-size:13px;line-height:1.65;margin:0 0 12px}.search-label{display:block;font-size:12px;font-weight:600;margin-bottom:5px}
.panel-body input{width:100%;box-sizing:border-box;background:#fff;border:1px solid #cbd5c5;border-radius:8px;padding:9px 10px;font-size:16px;color:#35433a;line-height:1.5}
.section-label{margin:12px 0 5px}.results{display:grid;gap:5px}.results a{display:flex;justify-content:space-between;gap:8px;padding:8px 10px;border:1px solid #e4e8dc;border-radius:7px;font-size:13px;background:white;color:#3c5740;text-decoration:none}.results a:hover{background:#eef3e9}.actions{display:flex;gap:13px;flex-wrap:wrap;margin:14px 0 10px;font-size:12px;color:#456748}.actions button,.actions a{color:inherit;text-decoration:underline;cursor:pointer}.panel-footer{display:flex;gap:16px;padding:9px 16px;border-top:1px solid #e4e8dd;font-size:12px;color:#657267}.panel-footer button,.wake{cursor:pointer}
@media(max-width:767px){.explorer{right:max(8px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));z-index:35}.launcher img{height:60px}.launcher span{font-size:10px;padding:3px 7px}.panel{width:min(340px,calc(100vw - 20px));max-height:min(510px,calc(100dvh - 110px))}.panel-body{padding:12px}.panel-head{padding:10px 12px}}
@media(prefers-reduced-motion:reduce){.moving{animation:none}}

/* Compact answer-first panel: one composer, no default recommendation cards. */
.panel{display:flex;flex-direction:column;width:400px;max-height:min(640px,calc(100dvh - 165px));overflow:hidden}
.panel-head{flex:0 0 auto;padding:11px 14px}
.panel-body{min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:12px 14px;flex:1 1 auto}
.panel-body .intro{margin:0;color:#526951;font-size:13px}
.ai-result{margin:0;padding:0;background:transparent;border:0;border-radius:0}
.ai-result .question-label{font-size:14px;margin-bottom:4px;line-height:1.5}
.ai-result .notice{margin-bottom:9px}
.ai-result .ai-text{font-size:14px;line-height:1.72;margin:0}
.composer{flex:0 0 auto;padding:10px 14px 6px;border-top:1px solid #e4e8dd;background:#fffdf8}
.composer-row{display:flex;align-items:stretch;gap:7px}
.composer-row input{flex:1;min-width:0;width:100%;box-sizing:border-box;background:#fff;border:1px solid #cbd5c5;border-radius:9px;padding:9px 10px;font-size:16px;color:#35433a;line-height:1.5}
.composer-row .ask-button{flex-shrink:0;min-width:54px;padding:8px 11px}
.privacy-note{font-size:10px;margin-top:6px}
.reference-list{margin-top:12px;font-size:12px;color:#456748}
.reference-list summary,.settings summary{cursor:pointer;list-style:revert}
.reference-list .results{margin-top:6px}
.reference-list .results a{border:0;border-bottom:1px solid #e4e8dd;border-radius:0;background:transparent;padding:6px 0;font-size:12px}
.panel-footer{flex:0 0 auto;align-items:baseline;padding:6px 14px 9px;border-top:0;gap:16px;font-size:11px}
.panel-footer a{color:inherit;text-decoration:none}
.settings{margin-left:auto;max-width:70%}
.settings-body{display:grid;gap:8px;padding:8px 0}
.settings-body button{text-align:left}
@media(max-width:767px){.panel{width:min(370px,calc(100vw - 20px));max-height:min(560px,calc(100dvh - 110px))}.panel-body{padding:12px}.composer{padding:9px 12px 5px}.panel-footer{padding:6px 12px 8px}.panel-head{padding:10px 12px}}

/* Conversational layout, with a separate accessible reader for long answers. */
.panel{height:min(570px,calc(100dvh - 165px));max-height:calc(100dvh - 165px)}
.chat-body{position:relative;background:#fafbf6;padding:14px;display:flex;flex-direction:column;gap:15px}
.chat-turn{display:flex;flex-direction:column;gap:10px;flex-shrink:0}
.assistant-line{display:flex;align-items:flex-start;gap:7px;flex-shrink:0;min-width:0}
.chat-avatar{width:26px;height:33px;object-fit:contain;flex-shrink:0;margin-top:2px}
.assistant-bubble{background:#fff;border:1px solid #e2e9df;border-radius:3px 12px 12px 12px;padding:10px 12px;min-width:0;max-width:calc(100% - 33px);overflow-wrap:anywhere;font-size:13px;line-height:1.7}
.assistant-bubble p{margin:0;font-size:13px;line-height:1.75}
.assistant-bubble .chat-text{white-space:pre-wrap}
.assistant-bubble .notice{margin-bottom:5px}
.user-bubble{align-self:flex-end;max-width:88%;background:#dcebd8;border-radius:12px 3px 12px 12px;padding:9px 12px;font-size:14px;line-height:1.6;overflow-wrap:anywhere;white-space:pre-wrap}
.examples{display:flex;flex-direction:column;align-items:flex-start;gap:5px;margin-top:9px;font-size:12px;color:#657267}
.examples button,.read-more{color:#347d50;text-align:left;text-decoration:underline;text-underline-offset:3px;cursor:pointer;font-size:12px}
.read-more{margin-top:8px;font-weight:600}
.thinking{color:#657267}
.is-error{background:#fff8ed}
.panel-footer button:disabled{opacity:.5;cursor:not-allowed}
.answer-dialog{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(720px,calc(100vw - 24px));max-height:min(82dvh,760px);padding:0;border:1px solid #dce2d3;border-radius:15px;background:#fffdf8;color:#35433a;box-shadow:0 16px 60px #1e302744;overflow:hidden}
.answer-dialog::backdrop{background:#18251d55}
.reader-shell{display:flex;flex-direction:column;max-height:min(82dvh,760px)}
.reader-shell header{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;background:#f1f3e9;border-bottom:1px solid #e4e8dd;flex-shrink:0}
.reader-content{padding:18px;overflow-y:auto;min-height:0;overscroll-behavior:contain;overflow-wrap:anywhere}
.reader-content h3{font-size:17px;line-height:1.5;margin:0 0 14px}
.reader-content p{white-space:pre-wrap;font-size:15px;line-height:1.8;margin:0}
@media(max-width:767px){.panel{height:min(490px,calc(100dvh - 112px));max-height:calc(100dvh - 112px)}.chat-body{padding:10px;gap:12px}.reader-content{padding:14px}.reader-content p{font-size:14px}}
.consent-line{display:flex;align-items:center;gap:5px;font-size:11px;color:#526951;margin:6px 0}.consent-line input{accent-color:#347d50}.verify-box{max-width:100%;overflow:auto;margin:5px 0}.verify-box button{font-size:11px;color:#347d50;text-decoration:underline}
</style>
