<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData, withBase } from 'vitepress'
import { computed } from 'vue'
import GrowthBadge from './GrowthBadge.vue'
import ExplorerAssistant from './ExplorerAssistant.vue'
import { maturity, type Maturity } from './maturity'

const { Layout } = DefaultTheme
const { frontmatter, page, site } = useData()
const coreByAppendix: Record<string, string> = {
  "models/index.md": "/topics/global-models.html",
  "models/overview.md": "/topics/global-models.html",
  "models/quick-pick.md": "/topics/global-models.html",
  "models/deepseek.md": "/topics/global-models.html",
  "models/qwen.md": "/topics/global-models.html",
  "models/deepseek-self-test.md": "/topics/global-models.html",
  "models/doubao.md": "/topics/global-models.html",
  "compare/index.md": "/topics/global-models.html",
  "compare/weekly-report.md": "/topics/global-models.html",
  "topics/model-experiment.md": "/topics/global-models.html",
  "topics/mcp-explained.md": "/basics/concepts.html",
  "topics/rag-explained.md": "/tools/obsidian-agent-knowledge.html",
  "topics/personal-rag.md": "/tools/obsidian-agent-knowledge.html",
  "topics/mobile-desktop.md": "/topics/multi-agent-workflow.html",
  "topics/workflow-roi.md": "/topics/multi-agent-workflow.html",
  "guides/data-security.md": "/topics/ai-data-privacy.html",
  "guides/data-redline.md": "/topics/ai-data-privacy.html",
  "basics/verify-answers.md": "/topics/chart-quality.html",
  "scenarios/data-verify.md": "/topics/chart-quality.html",
  "topics/hardware-supply-chain.md": "/topics/hardware-development.html",
  "topics/hardware-startup.md": "/topics/hardware-development.html",
  "topics/eink-market-research.md": "/topics/overseas-product-selection.html",
  "topics/precision-parts-outreach.md": "/topics/overseas-lead-workflow.html",
  "topics/export-channels.md": "/topics/overseas-lead-workflow.html",
  "topics/customer-due-diligence.md": "/topics/overseas-lead-workflow.html",
  "topics/export-content.md": "/topics/overseas-lead-workflow.html",
  "topics/export-compliance.md": "/topics/overseas-lead-workflow.html",
  "scenarios/writing.md": "/scenarios/",
  "scenarios/slides.md": "/scenarios/",
  "scenarios/weekly-report.md": "/scenarios/",
  "scenarios/excel.md": "/scenarios/"
}
const coreArticle = computed(() => coreByAppendix[page.value.relativePath])
const updatedFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
})

const lastUpdated = computed(() => {
  if (!page.value.lastUpdated) return

  const date = new Date(page.value.lastUpdated)
  const parts = Object.fromEntries(updatedFormatter.formatToParts(date).map(({ type, value }) => [type, value]))
  return {
    iso: date.toISOString(),
    text: `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`
  }
})

const stage = computed(() => {
  const candidate = frontmatter.value.maturity
  return typeof candidate === 'string' && Object.hasOwn(maturity, candidate)
    ? candidate as Maturity
    : undefined
})
</script>

<template>
  <Layout>
    <template #nav-bar-title-before>
      <img :src="withBase('/brand/orange-explorer.svg')" width="34" height="34" alt="" aria-hidden="true" style="display:block;flex:0 0 34px;width:34px;height:34px;object-fit:contain;margin-right:8px" />
    </template>
    <template #nav-bar-content-after>
      <a class="garden-nav-cta" :href="withBase('/start/')">从零开始 <span aria-hidden="true">→</span></a>
    </template>
    <template #doc-before>
      <p v-if="coreArticle" style="font-size:13px;line-height:1.6;color:var(--vp-c-text-2);margin:0 0 12px">配套参考与历史记录 · <a :href="withBase(coreArticle)" style="color:var(--vp-c-brand-1);text-decoration:underline">优先阅读完整决策指南 →</a></p>
      <div v-if="stage" class="garden-doc-stage">
        <GrowthBadge :stage="stage" meter />
      </div>
    </template>
    <template #doc-footer-before>
      <p v-if="lastUpdated" class="garden-last-updated">
        最后更新：<time :datetime="lastUpdated.iso" title="北京时间">{{ lastUpdated.text }}</time>
      </p>
    </template>
    <template #doc-after>
      <div v-if="stage" class="garden-doc-feedback">
        <span>发现有误，或希望这里多讲一步？</span>
        <a :href="withBase('/feedback/')">去留言板提建议 <span aria-hidden="true">→</span></a>
      </div>
    </template>
    <template #layout-bottom>
      <footer class="garden-footer">
        <div class="garden-wrap garden-footer-inner">
          <span>{{ site.title }} · 教程与练习公开分享</span>
          <span><a :href="withBase('/news/')">AI 资讯</a> · <a :href="withBase('/feedback/')">留言板</a> · <a :href="withBase('/about/')">关于网站</a></span>
        </div>
      </footer>
      <ClientOnly><ExplorerAssistant /></ClientOnly>
    </template>
  </Layout>
</template>
