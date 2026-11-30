<script setup lang="ts">
import { computed, onMounted, onUnmounted, nextTick, ref } from 'vue'
import { withBase } from 'vitepress'
import { challenge, visitorVerified } from './visitor-security'
import messageData from './feedback-discussions.json'

interface Reply {
  author: string
  owner?: boolean
  body: string
  createdAt: string
  replies: Reply[]
}
interface Message {
  number: number
  preview: string
  title: string
  body: string
  author: string
  owner?: boolean
  createdAt: string
  replies: Reply[]
}

function validMessages(entries: unknown): entries is Message[] {
  return Array.isArray(entries) && entries.every(entry => entry && Number.isInteger(entry.number) && typeof entry.preview === 'string' && typeof entry.body === 'string' && typeof entry.title === 'string' && typeof entry.author === 'string' && Array.isArray(entry.replies))
}
const messages = ref<Message[]>(validMessages(messageData) ? messageData : [])
const publicFeed = import.meta.env.VITE_FEEDBACK_FEED
const feedStatus = ref<'loading' | 'ready' | 'stale' | 'error'>('loading')
const page = ref(1)
const pageSize = 5
const totalPages = computed(() => Math.max(1, Math.ceil(messages.value.length / pageSize)))
const shownMessages = computed(() => messages.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const pageNumbers = computed(() => {
  const n = totalPages.value
  return Array.from(new Set([1, ...Array.from({length: 5}, (_, i) => page.value - 2 + i).filter(p => p >= 1 && p <= n), n])).sort((a,b)=>a-b)
})
const listHeading = ref<HTMLElement>()
const expanded = ref<number[]>([])
const selected = ref<number | null>(null)
function dateLabel(value: string) {
  return /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : ''
}
function replyCount(message: Message) {
  return message.replies.reduce((sum, reply) => sum + 1 + (reply.replies?.length || 0), 0)
}
function toggleReplies(number: number) {
  expanded.value = expanded.value.includes(number) ? expanded.value.filter(n => n !== number) : [...expanded.value, number]
}
async function goPage(value: number) {
  page.value = Math.max(1, Math.min(totalPages.value, value))
  selected.value = null
  await nextTick()
  listHeading.value?.scrollIntoView({block:'start'})
}
async function openMessage(number: number) {
  const index = messages.value.findIndex(message => message.number === number)
  if (index < 0) return
  page.value = Math.floor(index / pageSize) + 1
  selected.value = number
  if (!expanded.value.includes(number)) expanded.value.push(number)
  await nextTick()
  document.getElementById('feedback-message-' + number)?.scrollIntoView({block:'start', behavior:'smooth'})
}
const native = ref(false)
async function loadMessages() {
  feedStatus.value = 'loading'
  const merged: Message[] = []
  let nativeOK = false, legacyOK = false
  if (native.value) {
    try {
      let cursor: number | null = null
      do {
        const res = await fetch('/api/guestbook' + (cursor ? '?before=' + cursor : ''), {cache:'no-store',signal:AbortSignal.timeout(8000)})
        if (!res.ok) throw Error('feed')
        const data = await res.json()
        if (!validMessages(data.entries)) throw Error('feed')
        merged.push(...data.entries)
        cursor = Number.isInteger(data.next) && data.next > 0 ? data.next : null
      } while (cursor)
      nativeOK = true
    } catch { /* retain available historical messages */ }
  }
  const sources = [...new Set([publicFeed, 'https://xidaofan1995-art.github.io/cn-ai-guide/feedback-discussions.json', withBase('/feedback-discussions.json')].filter(Boolean))]
  for (const source of sources) {
    try {
      const response = await fetch(source, {signal:AbortSignal.timeout(3500),cache:'no-cache'})
      if (!response.ok) continue
      const entries: unknown = await response.json()
      if (!validMessages(entries)) continue
      if (source === withBase('/feedback-discussions.json') && !entries.length && native.value) continue
      merged.push(...entries)
      legacyOK = true
      break
    } catch { /* fallback */ }
  }
  if (!legacyOK) merged.push(...messages.value.filter(m=>m.number>0))
  if (!nativeOK && native.value) merged.push(...messages.value.filter(m=>m.number<0))
  messages.value = [...new Map(merged.map(m=>[m.number,m])).values()].sort((a,b)=>b.createdAt.localeCompare(a.createdAt))
  page.value = Math.min(page.value,totalPages.value)
  feedStatus.value = native.value ? (nativeOK && legacyOK ? 'ready' : nativeOK || messages.value.length ? 'stale' : 'error') : (legacyOK ? 'ready' : messages.value.length ? 'stale' : 'error')
}
onMounted(()=>{native.value=location.hostname==='simonai.pages.dev';loadMessages()})
const discussions = 'https://github.com/xidaofan1995-art/cn-ai-guide/discussions'
const composeDialog=ref<HTMLDialogElement>()
const nickname=ref('')
const body=ref('')
const status=ref('')
const busy=ref(false)
const verifyBox=ref<HTMLDivElement>()
const verifyNeeded=ref(false)
let stopVerify:(()=>void)|undefined
function closeCompose(){attempt++;stopVerify?.();verifyNeeded.value=false;busy.value=false}
onUnmounted(closeCompose)
function writeMessage(){
  if(!native.value){window.location.assign('https://simonai.pages.dev/feedback/');return}
  status.value='';success.value=false
  composeDialog.value?.showModal()
}
const success=ref(false)
let attempt=0
async function sendMessage(run:number){
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),12000)
  try{
    const response=await fetch('/api/guestbook',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nickname:nickname.value,body:body.value,consent:true}),signal:controller.signal})
    const data=await response.json().catch(()=>null)
    if(run!==attempt)return
    if(!data || typeof data !== 'object')throw Error('留言服务返回异常（HTTP '+response.status+'），请稍后重试。')
    if(!response.ok || data.ok!==true || data.status!=='pending')throw Error(data.error||'提交失败，请稍后重试。')
    success.value=true
    status.value='留言提交成功！审核通过后将在留言树展示。'
    nickname.value='';body.value=''
  }finally{clearTimeout(timer)}
}
async function submitMessage(){
  if(busy.value||body.value.trim().length<2||success.value)return
  const run=++attempt
  busy.value=true;status.value='正在检查人机验证…'
  try{
    const verified=await visitorVerified()
    if(run!==attempt)return
    if(!verified){
      stopVerify?.();verifyNeeded.value=true;status.value='请完成人机验证，完成后自动提交。';await nextTick()
      if(!verifyBox.value)throw Error('验证组件未加载，请重试')
      stopVerify=await challenge(verifyBox.value,async()=>{
        if(run!==attempt||!composeDialog.value?.open)return
        verifyNeeded.value=false;busy.value=true;status.value='验证通过，正在提交…'
        try{await sendMessage(run)}catch(e){if(run===attempt)status.value=(e as Error).name==='AbortError'?'提交超时，请检查网络后重试。':String((e as Error).message)}finally{if(run===attempt)busy.value=false}
      },s=>{if(run===attempt){status.value=s;busy.value=false}})
      return
    }
    status.value='正在提交留言…'
    await sendMessage(run)
  }catch(e){if(run===attempt)status.value=(e as Error).name==='AbortError'?'提交超时，请检查网络后重试。':String((e as Error).message)}finally{if(run===attempt)busy.value=false}
}
function displayName(entry: { author: string; owner?: boolean }) {
  return entry.owner ? '桔子哥' : entry.author
}

const positions = [
  [32, 29, 26, 20], [52, 20, 50, 16], [72, 26, 74, 21],
  [17, 50, 17, 61], [50, 51, 50, 57], [84, 49, 83, 61],
  [13, 31, 8, 37], [61, 41, 92, 37],
  [32, 58], [71, 57]
]

const bottles = computed(() => positions.map(([x, y, mobileX, mobileY], index) => ({
  style: {
    '--bottle-x': x + '%',
    '--bottle-y': y + '%',
    '--bottle-mobile-x': (mobileX ?? x) + '%',
    '--bottle-mobile-y': (mobileY ?? y) + '%',
    '--bottle-delay': (index * -0.57) + 's'
  },
  wideOnly: mobileX === undefined,
  message: messages.value[index]
})))
</script>

<template>
  <section class="feedback-tree" aria-label="树上的留言瓶">
    <div class="feedback-tree-stage">
      <img class="feedback-tree-art" :src="withBase('/images/feedback-tree.webp')" alt="" width="1200" height="800" fetchpriority="high">

      <component
        is="button"
        v-for="(bottle, index) in bottles"
        :key="index"
        class="feedback-bottle"
        :class="{ 'feedback-bottle-filled': bottle.message, 'feedback-bottle-wide-only': bottle.wideOnly }"
        :style="bottle.style"
        type="button"
        :aria-label="bottle.message ? '读留言：' + bottle.message.preview : '空瓶 ' + (index + 1) + '，写留言'"
        @click="bottle.message ? openMessage(bottle.message.number) : writeMessage()"
      >
        <span class="feedback-bottle-hanging" aria-hidden="true">
          <span class="feedback-bottle-cork"></span>
          <span class="feedback-bottle-glass">
            <span v-if="bottle.message" class="feedback-bottle-paper"></span>
            <span v-else class="feedback-bottle-plus">+</span>
          </span>
        </span>
        <span v-if="bottle.message" class="feedback-bottle-preview">{{ bottle.message.preview }}</span>
      </component>
    </div>

    <div class="guide-feedback-actions">
      <button class="guide-feedback-write" type="button" @click="writeMessage">挂一条留言</button>
    </div>
    <p class="guide-feedback-access">无需注册，留言审核后公开。请勿填写个人隐私或公司机密。</p>

    <section class="feedback-list" aria-labelledby="feedback-list-title">
      <div class="feedback-list-heading">
        <h2 id="feedback-list-title" ref="listHeading">全部留言 <span v-if="feedStatus === 'ready' || messages.length">（{{ messages.length }}）</span></h2>
        <span>最新发布</span>
      </div>
      <p v-if="feedStatus === 'loading'" role="status" class="feedback-list-state">正在加载留言…</p>
      <p v-if="feedStatus === 'stale'" role="status" class="feedback-list-state">部分历史留言暂未同步，已显示可用留言。</p>
      <div v-if="feedStatus === 'error'" class="feedback-list-state" role="status">留言暂时无法加载。<button type="button" @click="loadMessages">重试</button></div>
      <p v-if="(feedStatus === 'ready' || feedStatus === 'stale') && !messages.length" class="feedback-list-state">还没有公开留言，欢迎留下第一条。</p>
      <article v-for="message in shownMessages" :id="'feedback-message-' + message.number" :key="message.number" class="feedback-entry" :class="{ 'feedback-selected': selected === message.number }">
        <div class="feedback-entry-meta"><span class="feedback-avatar" aria-hidden="true">{{ displayName(message).slice(0,1).toUpperCase() }}</span><strong>{{ displayName(message) }}</strong><span v-if="message.owner" class="feedback-owner">站长</span><time :datetime="message.createdAt">{{ dateLabel(message.createdAt) }}</time></div>
        <h3 v-if="message.title">{{ message.title }}</h3>
        <p class="feedback-entry-body">{{ message.body }}</p>
        <div class="feedback-entry-actions">
          <button v-if="replyCount(message)" type="button" :aria-expanded="expanded.includes(message.number)" @click="toggleReplies(message.number)">{{ expanded.includes(message.number) ? '收起回复' : '查看回复' }}（{{ replyCount(message) }}）</button>
          <span v-else>暂无回复</span>
          <a v-if="message.number > 0" :href="discussions + '/' + message.number" target="_blank" rel="noopener noreferrer">历史原帖 ↗</a>
        </div>
        <div v-if="expanded.includes(message.number) && message.replies.length" class="feedback-replies">
          <div v-for="(reply, i) in message.replies" :key="i" class="feedback-reply">
            <div class="feedback-reply-meta"><strong>{{ displayName(reply) }}</strong><span v-if="reply.owner" class="feedback-owner">站长</span><time :datetime="reply.createdAt">{{ dateLabel(reply.createdAt) }}</time></div>
            <p>{{ reply.body }}</p>
            <div v-for="(nested, j) in reply.replies" :key="j" class="feedback-reply feedback-nested">
              <div class="feedback-reply-meta"><strong>{{ displayName(nested) }}</strong><span v-if="nested.owner" class="feedback-owner">站长</span><time :datetime="nested.createdAt">{{ dateLabel(nested.createdAt) }}</time></div>
              <p>{{ nested.body }}</p>
            </div>
          </div>
        </div>
      </article>
      <nav v-if="totalPages > 1" class="feedback-pagination" aria-label="留言分页">
        <button type="button" :disabled="page === 1" @click="goPage(page - 1)">上一页</button>
        <template v-for="(p, i) in pageNumbers" :key="p">
          <span v-if="i > 0 && p > pageNumbers[i - 1] + 1">…</span>
          <button type="button" :aria-current="page === p ? 'page' : undefined" @click="goPage(p)">{{ p }}</button>
        </template>
        <button type="button" :disabled="page === totalPages" @click="goPage(page + 1)">下一页</button>
      </nav>
    </section>
    <dialog ref="composeDialog" class="native-compose" aria-labelledby="native-compose-title" @close="closeCompose">
      <form method="dialog"><button class="native-close" aria-label="关闭">×</button></form>
      <h2 id="native-compose-title">挂一条留言</h2>
      <div v-if="success" class="native-fields" role="status"><p>{{ status }}</p><button class="native-submit" type="button" @click="composeDialog?.close()">完成</button></div>
      <form v-else class="native-fields" @submit.prevent="submitMessage">
        <input v-model="nickname" :disabled="busy || verifyNeeded" maxlength="20" placeholder="网名（选填，留空随机生成）" aria-label="网名">
        <textarea v-model="body" :disabled="busy || verifyNeeded" maxlength="500" rows="4" placeholder="写下你的问题或建议…" aria-label="留言内容" required></textarea>
        <p class="native-count">{{ body.length }}/500</p>
        <div v-if="verifyNeeded"><div ref="verifyBox"></div><button type="button" @click="stopVerify?.();verifyNeeded=false;attempt++;busy=false;status='请重新提交留言。';">重新验证</button></div>
        <button class="native-submit" type="submit" :disabled="busy || verifyNeeded || body.trim().length < 2">{{ busy ? '提交中…' : verifyNeeded ? '等待验证…' : '提交留言' }}</button>
        <p class="guide-feedback-access">提交即同意审核通过后公开网名和留言；请勿填写隐私信息。</p>
        <p v-if="status" role="status" class="native-status">{{ status }}</p>
      </form>
    </dialog>

  </section>
</template>

<style scoped>
.feedback-tree {
  margin-inline: auto;
  text-align: center;
}

.feedback-tree-stage {
  position: relative;
  width: min(100%, 580px);
  aspect-ratio: 3 / 2;
  margin: 3px auto -14px;
}

.feedback-tree-art {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}

.vp-doc .feedback-bottle,
.feedback-bottle {
  position: absolute;
  z-index: 1;
  top: var(--bottle-y);
  left: var(--bottle-x);
  display: grid;
  justify-items: center;
  justify-content: center;
  width: max-content;
  min-width: 44px;
  min-height: 48px;
  max-width: 133px;
  gap: 5px;
  transform: translateX(-50%);
  color: #254634;
  text-decoration: none;
}

.feedback-bottle:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 4px;
  border-radius: 8px;
}

.feedback-bottle:is(:hover, :focus-visible) {
  z-index: 2;
}

.feedback-bottle-hanging {
  --cord-length: clamp(7px, 1.1vw, 15px);
  position: relative;
  display: grid;
  justify-items: center;
  padding-top: var(--cord-length);
  transform-origin: top center;
  animation: feedback-bottle-sway 6s ease-in-out var(--bottle-delay) infinite alternate;
}

.feedback-bottle-hanging::before {
  position: absolute;
  top: 0;
  left: calc(50% - .5px);
  width: 1px;
  height: var(--cord-length);
  background: #68574a;
  content: '';
}

.feedback-bottle-cork {
  z-index: 1;
  width: 46%;
  height: 7px;
  margin-bottom: -2px;
  border: 1px solid #8b694c;
  border-radius: 2px 2px 1px 1px;
  background: linear-gradient(100deg, #b69773, #d5bb97 50%, #a8835e);
}

.feedback-bottle-glass {
  position: relative;
  display: grid;
  place-items: center;
  width: clamp(32px, 5vw, 47px);
  height: clamp(35px, 5.8vw, 53px);
  border: 1.5px solid #649076;
  border-radius: 38% 38% 25% 25% / 26% 26% 19% 19%;
  background: linear-gradient(120deg, #eff8f4e8, #ffffffed 47%, #dcece0ed);
  box-shadow: inset 2px 0 4px #ffffffcf, inset -3px -3px 4px #66907636, 0 3px 9px #213c2836;
  transition: background .18s ease, box-shadow .18s ease;
}

.feedback-bottle-plus {
  margin-top: -2px;
  color: #346448;
  font-size: 22px;
  font-weight: 500;
  line-height: 1;
}

.feedback-bottle-paper {
  width: 48%;
  height: 55%;
  transform: rotate(-12deg);
  border: 1px solid #b3a080;
  border-radius: 2px 1px 3px 1px;
  background: repeating-linear-gradient(0deg, #fbf6ea 0 4px, #dacaad 4px 5px);
}

.feedback-bottle-filled .feedback-bottle-glass {
  border-color: #3a7652;
  background: linear-gradient(112deg, #e3f3e4, #f0f8ef 46%, #a9d0b3);
}

.feedback-bottle:is(:hover, :focus-visible) .feedback-bottle-glass {
  background: #fff;
  box-shadow: 0 0 0 3px #fff9, 0 4px 13px #213c284a;
}

.feedback-bottle-preview {
  padding: 4px 7px;
  border: 1px solid #c5d5c7;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 2px 8px #213c2820;
  font-size: 12px;
  font-weight: 650;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

@keyframes feedback-bottle-sway {
  from { transform: rotate(-3deg); }
  to { transform: rotate(3deg); }
}

@media (max-width: 560px) {
  .feedback-tree-stage {
    width: min(100%, 315px);
    aspect-ratio: 1.12;
    margin-bottom: -5px;
  }

  .feedback-bottle,
  .vp-doc .feedback-bottle {
    top: var(--bottle-mobile-y);
    left: var(--bottle-mobile-x);
    max-width: 72px;
  }

  .feedback-bottle.feedback-bottle-wide-only {
    display: none;
  }

  .feedback-bottle-preview {
    font-size: 11px;
  }
}

.feedback-list{max-width:720px;margin:26px auto 0;text-align:left;border-top:1px solid var(--vp-c-divider)}
.feedback-list-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 0}
.vp-doc .feedback-list-heading h2{font-size:22px;margin:0;padding:0;border:0;scroll-margin-top:90px}
.feedback-list-heading>span,.feedback-list-state,.feedback-entry-meta time,.feedback-reply-meta time,.feedback-entry-actions{color:var(--vp-c-text-2);font-size:13px}
.feedback-entry{border-top:1px solid var(--vp-c-divider);padding:17px 0;scroll-margin-top:90px;overflow-wrap:anywhere}
.feedback-selected{background:var(--vp-c-bg-soft);border-radius:8px;padding-inline:10px}
.feedback-entry-meta,.feedback-reply-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px}
.feedback-entry-meta time,.feedback-reply-meta time{margin-left:auto}
.feedback-avatar{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#e6efe3;color:#365b3c;font-weight:600}
.feedback-owner{color:#467249;background:#e7f0e4;border-radius:4px;padding:0 5px;font-size:11px}
.vp-doc .feedback-entry h3{font-size:16px;line-height:1.5;margin:8px 0 5px}
.vp-doc .feedback-entry-body,.vp-doc .feedback-reply p{white-space:pre-wrap;font-size:14px;line-height:1.7;margin:6px 0 10px}
.feedback-entry-actions{display:flex;gap:16px;align-items:center}
.feedback-entry-actions button,.feedback-list-state button{color:var(--vp-c-brand-1);min-height:36px}
.feedback-entry-actions a{font-size:12px;font-weight:400}
.feedback-replies{background:var(--vp-c-bg-soft);padding:4px 12px;border-radius:8px;margin-top:6px}
.feedback-reply{padding:10px 0}
.feedback-reply+.feedback-reply{border-top:1px solid var(--vp-c-divider)}
.feedback-nested{margin-left:12px;padding-left:10px;border-left:2px solid var(--vp-c-divider)}
.feedback-pagination{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:16px 0 4px}
.feedback-pagination button{min-width:34px;min-height:36px;padding:4px 8px;border:1px solid var(--vp-c-divider);border-radius:6px;font-size:13px}
.feedback-pagination button[aria-current="page"]{background:var(--garden-orange);border-color:var(--garden-orange);font-weight:600}
.feedback-pagination button:disabled{opacity:.4;cursor:not-allowed}
@media(max-width:560px){.feedback-list{margin-top:20px}.vp-doc .feedback-list-heading h2{font-size:20px}}

.native-compose{position:fixed;inset:0;width:min(calc(100% - 32px),420px);max-height:85dvh;overflow:auto;margin:auto;padding:20px;border:1px solid var(--vp-c-divider);border-radius:16px;background:var(--vp-c-bg);color:var(--vp-c-text-1);text-align:left}
.native-compose::backdrop{background:#243d2b66}.native-close{position:absolute;top:10px;right:12px;width:40px;height:40px;font-size:26px}
.vp-doc .native-compose h2{font-size:22px;margin:0 40px 16px 0;border:0;padding:0}
.native-fields{display:grid;gap:10px}.native-fields input,.native-fields textarea{width:100%;border:1px solid var(--vp-c-divider);border-radius:8px;padding:10px;background:var(--vp-c-bg);font-size:16px;line-height:1.5}
.vp-doc .native-count{margin:0;text-align:right;font-size:12px;color:var(--vp-c-text-2)}
.native-submit{min-height:44px;background:var(--garden-orange);border-radius:8px;font-weight:650}.native-submit:disabled{opacity:.5;cursor:not-allowed}
.vp-doc .native-status{font-size:14px;margin:0;color:var(--vp-c-text-1)}
</style>
