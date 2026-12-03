<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { withBase } from 'vitepress'

const props = withDefaults(defineProps<{
  src: string
  title: string
  minHeight?: number
}>(), {
  minHeight: 760
})

const frameRef = ref<HTMLIFrameElement | null>(null)
const frameHeight = ref<number>(props.minHeight)
let ro: ResizeObserver | null = null

const resolvedSrc = computed(() => withBase(props.src))

function syncHeight() {
  const doc = frameRef.value?.contentDocument
  if (!doc) return
  const bodyH = doc.body?.scrollHeight || 0
  const docH = doc.documentElement?.scrollHeight || 0
  const next = Math.max(bodyH, docH)
  if (next > 240) {
    frameHeight.value = next + 12
  }
}

function onLoad() {
  syncHeight()
  setTimeout(syncHeight, 350)
  setTimeout(syncHeight, 1200)
  const doc = frameRef.value?.contentDocument
  if (doc?.body && typeof ResizeObserver !== 'undefined') {
    ro?.disconnect()
    ro = new ResizeObserver(() => syncHeight())
    ro.observe(doc.body)
  }
}

onBeforeUnmount(() => {
  ro?.disconnect()
  ro = null
})
</script>

<template>
  <figure class="visual-embed">
    <div class="visual-embed__bar">
      <span class="visual-embed__title">{{ title }}</span>
      <a class="visual-embed__open" :href="resolvedSrc" target="_blank" rel="noopener noreferrer">
        单独打开 ↗
      </a>
    </div>
    <iframe
      ref="frameRef"
      class="visual-embed__frame"
      :src="resolvedSrc"
      :title="title"
      :style="{ height: frameHeight + 'px' }"
      loading="lazy"
      @load="onLoad"
    />
  </figure>
</template>

<style scoped>
.visual-embed {
  margin: 22px 0 26px;
  max-width: 100%;
  border: 1px solid var(--vp-c-divider, #ECEEEA);
  border-radius: 18px;
  overflow: hidden;
  background: #FFFFFF;
  box-shadow: 0 1px 2px rgba(29, 31, 28, .04), 0 8px 24px rgba(29, 31, 28, .06);
}
.visual-embed__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 18px;
  background: #F6F7F6;
  border-bottom: 1px solid var(--vp-c-divider, #ECEEEA);
  font-size: 13px;
}
.visual-embed__title {
  font-weight: 600;
  color: #1D1F1C;
}
.visual-embed__open {
  flex-shrink: 0;
  font-size: 12.5px;
  font-weight: 600;
  color: #2F7D46;
  text-decoration: none;
}
.visual-embed__open:hover {
  text-decoration: underline;
}
.visual-embed__frame {
  display: block;
  width: 100%;
  border: 0;
  background: #FFFFFF;
}
</style>
