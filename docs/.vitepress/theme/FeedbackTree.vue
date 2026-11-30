<script setup lang="ts">
import { computed, onMounted, onUnmounted, nextTick, ref } from 'vue'
import { challenge,visitorVerified,visitorPost,archiveKey,deleteArchive } from './visitor-security'
import { withBase } from 'vitepress'
import messageData from './feedback-discussions.json'

interface Message {
  number: number
  preview: string
}

const messages = ref<Message[]>(messageData)
const publicFeed = import.meta.env.VITE_FEEDBACK_FEED

onMounted(async () => {
  if (!publicFeed) return

  try {
    const response = await fetch(publicFeed, { signal: AbortSignal.timeout(8000) })
    if (!response.ok) return
    const entries: unknown = await response.json()
    if (Array.isArray(entries)) {
      messages.value = entries.filter((entry): entry is Message =>
        entry && Number.isInteger(entry.number) && typeof entry.preview === 'string'
      ).slice(0, 6)
    }
  } catch {
    // The tree keeps its initial state if the public feed cannot be reached.
  }
})
const discussions = 'https://github.com/xidaofan1995-art/cn-ai-guide/discussions'
const composeDialog = ref<HTMLDialogElement>()
const privateBody=ref('')
const privateConsent=ref(false)
const privateBusy=ref(false)
const privateStatus=ref('')
const verifyNeeded=ref(false)
const verifyBox=ref<HTMLDivElement>()
let stopVerify:(()=>void)|undefined
async function verifyFeedback(){
  stopVerify?.();verifyNeeded.value=true;privateStatus.value='正在加载人机验证…';await nextTick()
  try{if(verifyBox.value)stopVerify=await challenge(verifyBox.value,()=>{verifyNeeded.value=false;privateStatus.value='验证完成，请提交留言。'},v=>{privateStatus.value=v})}catch(e){privateStatus.value=String((e as Error).message)}
}
async function sendPrivate(){
 if(privateBusy.value||!privateConsent.value||privateBody.value.trim().length<5)return
 privateBusy.value=true
 try{
   if(!await visitorVerified()){await verifyFeedback();return}
   const key=archiveKey();if(!key)throw Error('浏览器无法保存删除凭证，请允许本地存储。')
   await visitorPost({op:'feedback',key,body:privateBody.value.trim(),consent:true})
   privateStatus.value='留言已提交，仅站长可见。';privateBody.value='';privateConsent.value=false
 }catch(e){privateStatus.value=String((e as Error).message)}finally{privateBusy.value=false}
}
async function removePrivate(){try{privateStatus.value=await deleteArchive()?'已删除本浏览器保存的私密留言与聊天。':'没有可用删除凭证。'}catch{privateStatus.value='删除未完成，请重试。'}}
onUnmounted(()=>stopVerify?.())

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
        :is="bottle.message ? 'a' : 'button'"
        v-for="(bottle, index) in bottles"
        :key="index"
        class="feedback-bottle"
        :class="{ 'feedback-bottle-filled': bottle.message, 'feedback-bottle-wide-only': bottle.wideOnly }"
        :style="bottle.style"
        :href="bottle.message ? discussions + '/' + bottle.message.number : undefined"
        :type="bottle.message ? undefined : 'button'"
        :aria-haspopup="bottle.message ? undefined : 'dialog'"
        :aria-label="bottle.message ? '读留言：' + bottle.message.preview : '空瓶 ' + (index + 1) + '，写留言'"
        @click="bottle.message ? undefined : composeDialog?.showModal()"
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
      <button type="button" class="guide-feedback-write" @click="composeDialog?.showModal()">挂一条留言</button>
      <a :href="discussions">浏览留言与回复 <span aria-hidden="true">↗</span></a>
    </div>
    <p class="guide-feedback-access">公开留言需要 GitHub 账号；私密建议无需账号，仅站长可见。</p>

    <dialog ref="composeDialog" class="feedback-compose" aria-labelledby="feedback-compose-title" @close="stopVerify?.();verifyNeeded=false">
      <form method="dialog">
        <button class="feedback-compose-close" aria-label="关闭">×</button>
      </form>
      <h2 id="feedback-compose-title">给树挂一条留言</h2>
      <p>想让网站哪里更好用？或是最近用 AI 做成了什么小事？</p>
      <div class="guide-feedback-actions">
        <a class="guide-feedback-write" :href="discussions + '/new?category=ideas'">写一条建议 <span aria-hidden="true">↗</span></a>
        <a :href="discussions + '/new?category=show-and-tell'">分享实战经验 <span aria-hidden="true">↗</span></a>
      </div>
      <p class="guide-feedback-access">上述链接将在 GitHub 公开发帖。分享案例时请隐去个人和公司信息。</p>
      <div class="private-feedback">
        <h3>私密建议（无需账号）</h3>
        <textarea v-model="privateBody" maxlength="1000" rows="4" placeholder="告诉我你的需求或建议…" aria-label="私密建议"></textarea>
        <label><input v-model="privateConsent" type="checkbox" /> 同意站长保存脱敏留言30天，用于处理反馈。</label>
        <div v-if="verifyNeeded"><div ref="verifyBox"></div><button type="button" @click="verifyFeedback">重新验证</button></div>
        <div class="guide-feedback-actions"><button class="guide-feedback-write" type="button" :disabled="privateBusy||!privateConsent||privateBody.trim().length<5" @click="sendPrivate">提交私密建议</button><button type="button" @click="removePrivate">删除已保存数据</button></div>
        <p v-if="privateStatus" role="status">{{ privateStatus }}</p>
        <p class="guide-feedback-access">仅站长可见，不在留言树展示。请勿填写密钥、联系方式或公司机密。</p>
      </div>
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
  width: min(100%, 860px);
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

.feedback-bottle:focus-visible,
.feedback-compose-close:focus-visible {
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

.feedback-compose {
  position: fixed;
  inset: 0;
  width: min(calc(100% - 32px), 440px);
  max-height: calc(100dvh - 36px);
  margin: auto;
  padding: 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: var(--garden-radius);
  background: #fff;
  color: var(--vp-c-text-1);
  text-align: left;
  box-shadow: var(--garden-shadow-hover);
}

.feedback-compose::backdrop {
  background: rgba(23, 42, 30, .32);
}

.vp-doc .feedback-compose h2 {
  margin: 0 28px 8px 0;
  padding: 0;
  border: 0;
}

.vp-doc .feedback-compose p {
  margin-bottom: 8px;
}

.feedback-compose-close {
  position: absolute;
  inset: 10px 10px auto auto;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  font-size: 24px;
}

.feedback-compose-close:hover {
  background: var(--vp-c-bg-soft);
}

@keyframes feedback-bottle-sway {
  from { transform: rotate(-3deg); }
  to { transform: rotate(3deg); }
}

@media (max-width: 560px) {
  .feedback-tree-stage {
    aspect-ratio: 1.04;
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
.private-feedback{border-top:1px solid #dce6d8;margin-top:16px;padding-top:12px;font-size:13px;display:grid;gap:8px}.private-feedback textarea{width:100%;padding:9px;border:1px solid #ccd8c9;border-radius:8px;background:#fff;color:#344b39}.private-feedback label{display:flex;gap:6px;align-items:start}.private-feedback input{accent-color:#347d50}.private-feedback button:disabled{opacity:.5;cursor:not-allowed}.feedback-compose{max-height:85dvh;overflow-y:auto}
</style>
