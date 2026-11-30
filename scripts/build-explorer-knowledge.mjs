import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
const paths = [
  [
    "basics/concepts",
    "模型 API Token MCP Skill 插件 Agent CLI 技术体系"
  ],
  [
    "topics/global-models",
    "大模型 国产 国外 GPT Claude Gemini DeepSeek 千问 模型选型"
  ],
  [
    "topics/ai-data-privacy",
    "数据 隐私 安全 合规 脱敏 账号 上传"
  ],
  [
    "topics/chart-quality",
    "可靠 核验 数据 图表 幻觉 证据 研究质量"
  ],
  [
    "tools/obsidian-agent-knowledge",
    "知识库 RAG 记忆 Obsidian Notion 云盘 Git 同步"
  ],
  [
    "topics/multi-agent-workflow",
    "自动化 多Agent 工作流 手机 电脑 Hermes WorkBuddy 协作"
  ],
  [
    "topics/ai-cost",
    "API 订阅 会员 成本 价格 免费 付费 预算"
  ],
  [
    "topics/local-llm",
    "本地 模型 部署 Ollama 显存 内存 离线"
  ],
  [
    "topics/vibe-coding",
    "编程 开发 网站 代码 IDE Vibe Coding"
  ],
  [
    "topics/overseas-product-selection",
    "市场调研 用户研究 竞品 需求 产品 选品 水墨屏"
  ],
  [
    "topics/hardware-development",
    "智能硬件 产品开发 供应链 ODM IPD 研发 量产"
  ],
  [
    "topics/overseas-lead-workflow",
    "外贸 出海 获客 客户 买家 背调 展会 SEO"
  ],
  [
    "tools/trade-data",
    "海关 提单 贸易 数据 免费 付费 买家"
  ],
  [
    "scenarios/index",
    "办公 Excel PPT 邮件 周报 文案 提示词"
  ],
  [
    "topics/smart-home-ecosystem",
    "全屋智能 智能家居 传感器 协议"
  ],
  [
    "topics/smart-camera",
    "摄像头 安防 录像 监控"
  ]
]
const entries = paths.map(([path,tags]) => {
  const raw = readFileSync('docs/'+path+'.md','utf8')
  const title = raw.match(/^# (.+)$/m)?.[1] || path
  const clean = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,'')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'')
    .replace(/<!--[^]*?-->/g,'')
    .replace(/!\[[^\]]*\]\([^\n]*?\)/g,'')
    .replace(/\[([^\]]+)\]\([^\n]*?\)/g,'$1')
    .replace(/<[^>]+>/g,'')
    .replace(/https?:\/\/[^\s)]+/g,'')
  const sections = clean.split(/\n(?=#{1,3} )/).map(s=>s.trim()).filter(s=>s.length>60)
  const chunks = sections.flatMap(s=>{const result=[];for(let i=0;i<s.length;i+=1100) result.push(s.slice(i,i+1100));return result}).filter(s=>s.length>50)
  return {title,tags,url:'/'+path.replace(/\/index$/,'/')+(path.endsWith('/index')?'':'.html'),chunks}
})
mkdirSync('server',{recursive:true})
writeFileSync('server/explorer-knowledge.generated.js','export default '+JSON.stringify(entries)+'\n')
console.log('Explorer: indexed '+entries.length+' public articles')
