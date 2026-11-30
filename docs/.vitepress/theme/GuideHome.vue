<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import GrowthBadge from './GrowthBadge.vue'
import GardenAIMap from './GardenAIMap.vue'
import { maturity, type Maturity } from './maturity'

const filters = [
  { id: 'all', label: '全部' },
  { id: 'new', label: 'AI 基础' },
  { id: 'test', label: '工具实测' },
  { id: 'work', label: '实战案例' }
] as const

type Filter = typeof filters[number]['id']
interface Card {
  id: string
  category: Exclude<Filter, 'all'>
  eyebrow: string
  title: string
  text: string
  url: string
  stage: Maturity
  tint?: 'green' | 'blue'
  wide?: boolean
  count?: string
  action?: string
  visual?: { file: string; alt: string }
}

const cards: Card[] = [
  { id: 'path', category: 'new', eyebrow: 'AI 基础 · 入门苗圃', title: '零基础 7 天上手路径', text: '从选工具到核对结果，用公开教程练习每天会遇到的工作。', url: '/start/', stage: 'seed', tint: 'green', wide: true, action: '开始练习' },
  { id: 'concepts', category: 'new', eyebrow: 'AI 基础', title: 'AI技术体系全景', text: '用一份展会记录弄清 Token、API、Agent、CLI、MCP 怎么配合。', url: '/basics/concepts.html', stage: 'seed', tint: 'blue', action: '看技术全景' },
  { id: 'models', category: 'new', eyebrow: 'AI 基础', title: '全球AI大模型怎么选', text: '先看全球生态、能力与成本，再用三道职场同题比较历史原始输出。', url: '/topics/global-models.html', stage: 'seed', tint: 'blue', action: '看模型全景' },
  { id: 'test', category: 'test', eyebrow: '工具实测', title: '查海关数据要不要花钱', text: '用紧固件跑一遍免费数据与商业样本，再按查市场、找买家、做监测来选工具。', url: '/tools/trade-data.html', stage: 'sprout', wide: true, action: '看海关数据实测' },
  { id: 'agent-knowledge', category: 'test', eyebrow: '工具选型 · 方案研究', title: '多个 AI 如何共享同一个大脑', text: '一张图看懂云盘、Git、知识库、数据库、记忆框架与 RAG，明确不同 AI 的记忆、上下文和产出应该存在哪里。', url: '/tools/obsidian-agent-knowledge.html', stage: 'seed', wide: true, action: '看共享记忆全景' },
  { id: 'office', category: 'work', eyebrow: '办公实战', title: 'AI办公生产力全景', text: '用一套流程完成邮件、周报、Excel、PPT，按任务选择工具，附可复用教程和交付检查。', url: '/scenarios/', stage: 'seed', wide: true, action: '看办公全景', visual: { file: 'slides-outline.webp', alt: '业务汇报的五页内容结构' } },
  { id: 'export', category: 'work', eyebrow: '制造出海', title: 'AI外贸获客全景', text: '从渠道选择、名单获取、客户背调到合规触达，先明确什么是有效客户。', url: '/topics/overseas-lead-workflow.html', stage: 'seed', action: '看获客路线' }
]

const selected = ref<Filter>('all')
const visibleCards = computed(() => selected.value === 'all' ? cards : cards.filter(card => card.category === selected.value))

const steps = [
  ['一', '从全球模型选型指南找到官方入口，选一个工具开始'],
  ['二', '把需求说清楚，写出任务、材料、格式和限制'],
  ['三', '写完一封邮件、一份周报，核对并修订初稿'],
  ['四', '用一张小表复核公式，再做五页汇报'],
  ['五', '把验证过的提示词和检查步骤留作模板']
]

const updates = [
  { date: '2026-11-30', tag: '修剪', text: '按14个核心决策问题整合知识，保留原始教程与证据', link: '/topics/' },
  { date: '2026-11-26', tag: '新苗', text: '多 AI 共享记忆、知识库与数据归档全景', link: '/tools/obsidian-agent-knowledge.html' },
  { date: '2026-11-25', tag: '新苗', text: '国产大模型能力地图与三道职场同题实测', link: '/models/overview.html' },
  { date: '2026-11-25', tag: '新苗', text: '用紧固件查海关数据，比较免费和付费方案', link: '/tools/trade-data.html' },
  { date: '2026-11-25', tag: '新苗', text: '新增 AI 基础知识地图和工具实测目录', link: '/basics/' },
  { date: '2026-11-24', tag: '新苗', text: '把一周零散记录变成一页周报', link: '/scenarios/weekly-report.html' },
  { date: '2026-11-24', tag: '新苗', text: '发布第 01 期国产 AI 实战周讯', link: '/news/2026-11-24.html' },
  { date: '2026-11-24', tag: '修剪', text: '周报同题对比公开原始回复和核对口径', link: '/compare/weekly-report.html' }
]
</script>

<template>
  <div class="garden-wrap garden-home">
    <section class="garden-hero" aria-labelledby="garden-hero-title">
      <div class="garden-hero-copy">
        <p class="garden-eyebrow garden-rise"><span aria-hidden="true">✿</span> 桔子哥的 AI 知识花园</p>
        <h1 id="garden-hero-title" class="garden-rise garden-delay-1">
          从全局探索 AI，<br class="garden-title-break"><em>让决策更高效。<svg viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true"><path d="M2 8 Q60 1 100 5 T198 4" fill="none" stroke="#7fbf8e" stroke-width="3" stroke-linecap="round" /></svg></em>
        </h1>
        <p class="garden-intro garden-rise garden-delay-1">看了很多 AI 文章，却依然不知道工具怎么选、方案怎么定？<br><span class="garden-intro-value">拒绝碎片化阅读，用全景图表、工具对比与实战案例，系统探索 AI，减少重复探索，提升决策效率。</span></p>

      </div>

      <GardenAIMap class="garden-rise garden-delay-2" />

      <div class="garden-hero-actions garden-rise garden-delay-2">
        <a class="garden-btn garden-btn-primary" :href="withBase('/topics/')">探索 AI 知识全景</a>
        <a class="garden-btn garden-btn-secondary" :href="withBase('/tools/')">发现工具与实践</a>
      </div>

      <div class="garden-nursery garden-rise garden-delay-2" aria-label="栏目入口">
        <div class="garden-plot">
          <a class="garden-cell garden-cell-basics" :href="withBase('/basics/')">
            <span class="garden-cell-kicker">知识地图</span>
            <strong class="garden-cell-title">AI 基础 <span aria-hidden="true">↗</span></strong>
            <span class="garden-cell-desc">从模型怎么选，到 API、Agent、CLI 和 MCP 怎么配合。</span>
            <span class="garden-leaf" aria-hidden="true">🌿</span>
          </a>
          <a class="garden-cell garden-cell-tests" :href="withBase('/tools/')">
            <span class="garden-cell-kicker">同题验证</span>
            <strong class="garden-cell-title">工具与实践 <span aria-hidden="true">↗</span></strong>
            <span class="garden-cell-desc">海关数据选型<br>多 AI 共享记忆</span>
            <span class="garden-cell-status"><GrowthBadge stage="seed" /></span>
            <span class="garden-leaf" aria-hidden="true">🍃</span>
          </a>
          <a class="garden-cell garden-cell-office" :href="withBase('/scenarios/#office')">
            <span class="garden-cell-kicker">常用任务</span>
            <strong class="garden-cell-title">办公实战 <span aria-hidden="true">↗</span></strong>
            <span class="garden-cell-desc">邮件 · 周报 · Excel · PPT</span>
          </a>
          <a class="garden-cell garden-cell-export" :href="withBase('/topics/overseas-lead-workflow.html')">
            <span class="garden-cell-kicker">出海案例</span>
            <strong class="garden-cell-title">制造出海 <span aria-hidden="true">↗</span></strong>
            <span class="garden-cell-desc">从渠道选择到客户开发</span>
          </a>
        </div>
      </div>
    </section>

    <section class="garden-legend garden-rise garden-delay-3" aria-labelledby="garden-legend-title">
      <div class="garden-legend-intro">
        <h2 id="garden-legend-title">每篇文章都有成熟度</h2>
        <p>就像植物，内容会持续生长、定期回访修剪。</p>
      </div>
      <ul class="garden-legend-list">
        <li v-for="item in maturity" :key="item.label">
          <span class="garden-legend-icon" aria-hidden="true">{{ item.icon }}</span>
          <span><strong>{{ item.label }}</strong><small>{{ item.detail }}</small></span>
        </li>
      </ul>
    </section>

    <section aria-labelledby="garden-bento-title">
      <div class="garden-section-head">
        <div><h2 id="garden-bento-title">从手上的任务开始</h2></div>
        <div class="garden-filters" role="group" aria-label="内容筛选">
          <button v-for="filter in filters" :key="filter.id" type="button" :aria-pressed="selected === filter.id" @click="selected = filter.id">{{ filter.label }}</button>
        </div>
      </div>
      <p class="visually-hidden" role="status">显示 {{ visibleCards.length }} 张内容卡</p>
      <div class="garden-bento">
        <article v-for="card in visibleCards" :key="card.id"
          :class="['garden-card', card.tint && 'garden-tint-' + card.tint, { 'garden-wide': card.wide, 'garden-path': card.id === 'path' }]">
          <span class="garden-card-eyebrow">{{ card.eyebrow }}</span>
          <h3>{{ card.title }}</h3>
          <p>{{ card.text }}</p>
          <img v-if="card.visual" class="garden-card-visual" :src="withBase('/images/' + card.visual.file)" :alt="card.visual.alt" width="1080" height="570" loading="lazy">

          <template v-if="card.id === 'path'">
            <ol class="garden-steps">
              <li v-for="[index, text] in steps" :key="index"><span aria-hidden="true">{{ index }}</span>{{ text }}</li>
            </ol>
            <p class="garden-path-note">🌿 练完留下一套提示词模板和一份核对清单</p>
          </template>

          <div class="garden-card-foot">
            <span><GrowthBadge :stage="card.stage" :count="card.count" /></span>
            <a :href="withBase(card.url)" :aria-label="(card.action || '进园') + '：' + card.title">{{ card.action || '进园' }} <span aria-hidden="true">→</span></a>
          </div>
        </article>
      </div>
    </section>

    <section class="garden-updates" aria-labelledby="garden-update-title">
      <div class="garden-section-head">
        <div><h2 id="garden-update-title">花园最近在忙什么</h2><p>每次模型大版本更新，相关教程会回访修订。</p></div>
        <a :href="withBase('/news/')">查看 AI 资讯 <span aria-hidden="true">→</span></a>
      </div>
      <ul class="garden-update-list">
        <li v-for="item in updates" :key="item.link">
          <time :datetime="item.date">{{ item.date.slice(5) }}</time>
          <span :class="['garden-update-tag', item.tag === '新苗' ? 'garden-new' : 'garden-fix']">{{ item.tag }}</span>
          <a :href="withBase(item.link)">{{ item.text }}</a>
        </li>
      </ul>
    </section>
  </div>
</template>
