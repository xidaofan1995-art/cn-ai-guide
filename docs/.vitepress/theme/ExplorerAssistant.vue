<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, withBase } from 'vitepress'
import mascot from './explorer-mascot'

const route = useRoute()
const ready = ref(false)
const open = ref(false)
const hidden = ref(false)
const still = ref(false)
const moving = ref(false)
const scrolling = ref(false)
const query = ref('')
const aiAvailable = ref(false)
const aiOwner = ref(false)
const aiMode = ref('')
const aiChecking = ref(false)
const aiBusy = ref(false)
const aiAnswer = ref('')
const aiQuestion = ref('')
const aiError = ref('')
const aiSources = ref<{title:string;url:string}[]>([])
let aiController: AbortController | undefined
let aiVersion = 0
async function checkAI() {
  if (window.location.hostname !== 'simonai.pages.dev') return
  aiChecking.value = true
  try {
    const response = await fetch('/api/ask', {cache:'no-store'})
    const data = await response.json()
    aiAvailable.value = response.ok && data.available === true
    aiOwner.value = response.ok && data.owner === true
  } catch { aiAvailable.value = false; aiOwner.value = false }
  finally { aiChecking.value = false }
}
async function askAI() {
  const question = query.value.trim()
  if (aiBusy.value || aiChecking.value || question.length < 2) return
  const version = ++aiVersion
  aiAnswer.value = ''; aiError.value = ''; aiSources.value = []; aiQuestion.value = question; aiMode.value = ''
  if (/^(你好|您好|哈喽|嗨|hello|hi)[！!。.\s]*$/i.test(question)) {
    aiMode.value='local'
    aiAnswer.value='你好，我是桔子哥。你可以问我 AI 模型怎么选、如何搭建共享知识库、怎样做市场调研或外贸获客。'
    return
  }
  if (!aiAvailable.value) {
    aiMode.value='local'
    aiAnswer.value='AI 问答目前尚未开放。下方是与问题相关的站内资料，可先查看原文；不会消耗模型额度。'
    return
  }
  aiBusy.value = true
  const controller = new AbortController()
  aiController = controller
  const timeout = setTimeout(() => controller.abort(), 105000)
  try {
    const response = await fetch('/api/ask', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({question}), signal:controller.signal})
    const data = await response.json()
    if(version !== aiVersion) return
    if(!response.ok) {
      aiError.value = data.error || 'AI 问答暂不可用'
      if (aiOwner.value && data.diagnostic) {
        const d=data.diagnostic
        aiError.value += '（诊断：'+String(d.stage || 'unknown')+'；HTTP '+String(d.httpStatus ?? '未知')+'；业务码 '+String(d.businessCode ?? '未知')+'）'
      }
      return
    }
    aiMode.value = data.mode === 'ai' ? 'ai' : 'local'
    aiAnswer.value = typeof data.answer === 'string' ? data.answer : '暂未得到回答'
    aiSources.value = Array.isArray(data.sources) ? data.sources.filter((x: any) => typeof x.title === 'string' && typeof x.url === 'string' && /^\/(?:topics|tools|basics|scenarios)\//.test(x.url)) : []
  } catch { if(version===aiVersion) aiError.value = '问答暂未完成，请使用下方知识入口。' }
  finally { clearTimeout(timeout); if(version===aiVersion) aiBusy.value = false }
}
function submitOnEnter(event: KeyboardEvent) {
  if(event.isComposing) return
  event.preventDefault()
  void askAI()
}
function clearAI() {
  ++aiVersion; aiController?.abort(); aiBusy.value=false; aiAnswer.value=''; aiError.value=''; aiSources.value=[]; aiQuestion.value=''; aiMode.value=''
}

const trigger = ref<HTMLButtonElement>()
const input = ref<HTMLInputElement>()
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
const shortcuts = [entries[2], entries[5], entries[10], entries[14], entries[16]]
const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return shortcuts
  const words = q.split(/[\s，。！？、,!?]+/).filter(Boolean)
  return entries.map(e => {
    const corpus = (e.title + ' ' + e.tags).toLowerCase()
    const score = words.reduce((n, w) => n + (corpus.includes(w) ? 5 : 0), 0)
      + (q.length > 2 ? e.tags.split(' ').reduce((n, w) => n + (w.length > 1 && q.includes(w.toLowerCase()) ? 2 : 0), 0) : 0)
    return { ...e, score }
  }).filter(e => e.score > 0).sort((a, b) => b.score - a.score).slice(0, 5)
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
function scroll() {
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
  open.value = false
  if (focus) nextTick(() => trigger.value?.focus())
}
function toggle() {
  clearTimeout(scrollTimer); scrolling.value = false
  if (open.value) close(true)
  else { open.value = true; nextTick(() => input.value?.focus()); void checkAI() }
}
function hide() { close(); hidden.value = true; save() }
function wake() { hidden.value = false; save(); nextTick(() => trigger.value?.focus()) }
function toggleMotion() { still.value = !still.value; save() }
function keydown(e: KeyboardEvent) { if (e.key === 'Escape' && open.value) close(true) }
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
  if (document.readyState === 'complete') initialize()
  else window.addEventListener('load', initialize, { once: true })
})
onUnmounted(() => {
  stopMotion(); clearTimeout(loadTimer); clearTimeout(scrollTimer); clearAI()
  motion?.removeEventListener('change', schedule)
  document.removeEventListener('visibilitychange', schedule)
  document.removeEventListener('keydown', keydown)
  window.removeEventListener('scroll', scroll)
  window.removeEventListener('load', initialize)
})
watch([open, hidden, still], schedule)
watch(() => route.path, () => { close(); clearAI(); query.value = ''; scrolling.value = false; clearTimeout(scrollTimer) })
</script>

<template>
  <Teleport to="body">
    <aside v-if="ready" class="explorer" :class="{ 'is-scrolling': scrolling && !open && !hidden }" aria-label="桔子哥网站助手">
      <button v-if="hidden" class="wake" type="button" @click="wake">唤醒桔子哥</button>
      <template v-else>
        <section v-if="open" id="explorer-panel" class="panel" aria-label="桔子哥知识问答与导览" role="region">
          <header class="panel-head">
            <div><strong>桔子哥 · AI Explorer</strong><small>知识研究与工具选型助手</small></div>
            <button class="close" type="button" aria-label="收起助手" @click="close(true)">×</button>
          </header>
          <div class="panel-body">
            <p>有什么 AI 知识或工具选型问题？我会结合知识全景、方案比较和实际条件，帮助你做出选择。</p>
            <small class="notice service-status" aria-live="polite">{{ aiChecking ? '正在检查服务…' : aiAvailable ? (aiOwner ? '站长私有 AI 问答 · 已连接' : 'AI 问答已开放') : 'AI 问答暂未开放 · 站内导览可用' }}</small>
            <label class="search-label" for="explorer-query">你的问题</label>
            <input id="explorer-query" ref="input" v-model="query" type="text" maxlength="300" placeholder="例如：个人知识库怎么选？" @keydown.enter="submitOnEnter" />
            <div class="ai-controls">
              <button type="button" class="ask-button" :disabled="aiBusy || aiChecking || query.trim().length < 2" @click="askAI">{{ aiBusy ? '正在研究…' : '发送问题' }}</button>
              <small v-if="aiAvailable">每天最多10次 · 间隔20秒 · 深度问答</small>
            </div>
            <div v-if="aiBusy || aiAnswer || aiError" class="ai-result" aria-live="polite">
              <strong>{{ aiQuestion }}</strong>
              <small v-if="aiMode" class="notice">{{ aiMode === 'ai' ? 'AI 生成回答' : '本地提示 · 未调用模型' }}</small>
              <p v-if="aiBusy">正在综合站内资料、比较方案与适用条件…</p>
              <p v-else-if="aiError" class="ai-error">{{ aiError }}</p>
              <p v-else class="ai-text">{{ aiAnswer }}</p>
              <div v-if="aiSources.length" class="results">
                <small class="section-label">检索参考（请打开原文核对）</small>
                <a v-for="source in aiSources" :key="source.url" :href="withBase(source.url)" @click="close()">{{ source.title }} <span aria-hidden="true">→</span></a>
              </div>
            </div>
            <small class="section-label">{{ query.trim() ? '相关站内文章（独立检索）' : '你可以从这些问题开始' }}</small>
            <div v-if="results.length" class="results">
              <a v-for="item in results" :key="item.path" :href="withBase(item.path)" @click="close()">{{ item.title }} <span aria-hidden="true">→</span></a>
            </div>
            <p v-else class="empty">暂未匹配到精选内容，可使用全站搜索或留言板。</p>
            <div class="actions"><button type="button" @click="fullSearch">全站搜索</button><a :href="withBase('/feedback/')">提建议 / 联系站长</a></div>
            <small class="notice">{{ aiAvailable ? "主动提交 AI 问答时，问题将发送给当前启用的 MiniMax 或 Cloudflare 模型；请勿输入隐私、密钥或企业机密。回答结合站内资料及通用知识，不实时联网，请核对事实与来源。" : "当前只有本地导览与快捷问候，不会上传关键词。" }}</small>
          </div>
          <footer class="panel-footer">
            <button type="button" @click="toggleMotion">{{ still ? '恢复动作' : '暂停动作' }}</button>
            <button type="button" @click="hide">隐藏助手</button>
          </footer>
        </section>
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
</style>
