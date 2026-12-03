---
description: 国产大模型怎么选？一张 6+2 能力地图、交互式月度真实账单模拟与外贸职场验收红线
maturity: sprout
---

<script setup>
import ModelExamples from '../.vitepress/theme/ModelExamples.vue'
</script>

# 国产大模型怎么选？一张能力地图、真实月账单与外贸验收红线

**资料整理：2026-12-03 · 实测沿用 2026-11-25 公开记录 · 动态价格与版本请以官方入口为准**

::: info 与 A01 的分工与时效声明
[全球 AI 大模型与智能体全景](../topics/global-models.md) 已建立「公司 / 大模型 / 产品 / 智能体」四层坐标系；本篇专攻**国产八大家族的场景细分、三种使用形态、交互式月度算账与真实外贸验收红线**。
:::

## 一、30 秒概览

1. **「国产大模型」不是一种能力画像**：DeepSeek 偏推理与代码性价比，Qwen 偏全能与开源企业底座，Kimi 偏超长文档，豆包偏国民交互与多模态，GLM 偏复杂长程与政企私有化——**没有全能第一，只有场景最配**。
2. **先选形态，再选型号，最后看档位**：同一家族的 `Flash / Lite` 与 `Pro / Max` 差距巨大；记录体验必须写清 **入口 + 精确版本 ID + 是否开深度思考/联网**。
3. **对国内团队，非技术约束往往一票否决**：能否**国内稳定直连**、能否**对公开票**、客户图纸与报价**能不能出境**，在真实采购中常常比「榜单高 3 分」更决定成败。

---

## 二、5 分钟理解与决策：6+2 速查 ＋ 月度真实账单模拟

点击下方交互模拟器切换每月 `100 / 1,000 / 5,000` 份文档量，实时对比 3 种调用策略的月度估算账单（教学假设口径，正式采购请核对官方价目）：

<VisualEmbed src="/visuals/a02-cn-cost-simulator.html" title="A02 图 1｜国产 6+2 速查卡 ＋ 交互式月度真实账单" :minHeight="1060" />

### 1. 同一个名字，三种截然不同的交付形态

| 对比维度 | 官方聊天 App / 网页 | 云端开放 API（含聚合平台） | 开放权重（本地 / 私有化部署） |
| --- | --- | --- | --- |
| **典型入口** | 豆包 App、千问、Kimi、DeepSeek 网页、元宝 | 阿里云百炼、火山方舟、DeepSeek 开放平台、腾讯云 TokenHub | Ollama、LM Studio、vLLM / 企业私有集群 |
| **最适合谁** | 普通职场人、个人日常写作与资料梳理 | 产品经理、开发者、批量处理与智能体 | 严禁数据出内网的制造业/外贸/政企团队 |
| **成本与开票** | 免费额度或个人订阅，不适合大批量自动化 | 按百万 Token 计费（区分输入/输出/缓存）；**支持对公开票** | 无按量 API 费，但有硬件折旧、电费与运维人力 |
| **核心坑点** | 容易把「App 搜得准」误当成「裸模型懂得多」 | 账单易被高推理档位或死循环脚本烧穿 | 笔记本 1.5B/7B 量化模型能力与云端旗舰差距显著 |

### 2. 八大家族官方规格入口（2026-11 快照，动态复核）

| 家族 | 代表版本快照 | 适合先试的问题 | 官方核对入口 |
| --- | --- | --- | --- |
| **DeepSeek** | V4.1 Flash、V4 Pro | 整理纪要、代码与多条件推理；读图需核对具体版本 | [DeepSeek 计费](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/) · [本站图鉴](./deepseek.md) |
| **通义千问 Qwen** | Qwen 3.8 Flash、Qwen 4 Max | 图文混合资料做带出处表格、开源与私有化底座 | [阿里云百炼](https://help.aliyun.com/zh/model-studio/text-generation-model/) · [本站图鉴](./qwen.md) |
| **豆包 Seed** | 豆包 Seed 2.1 Lite / Pro | 中文办公、多模态理解与零门槛交互 | [火山方舟更新](https://console.volcengine.com/ark/region:cn-beijing/docs/model-release-announcement) · [本站实练](./doubao.md) |
| **Kimi** | Kimi K3 | 超长多份文档分段提取，逐条回溯原文 | [百炼模型列表](https://help.aliyun.com/zh/model-studio/models?disableWebsiteRedirect=true) |
| **智谱 GLM** | GLM 5.3 | 多步规划、写程序与企业私有化场景 | [百炼调用示例](https://help.aliyun.com/zh/model-studio/openai-compatible-agents-api-agent-create) |
| **MiniMax** | M3.1 Flash | 视频/音频/图文结合的轻量整理与高性价比调用 | [腾讯云 TokenHub](https://cloud.tencent.com/document/product/1823/132246) |
| **阶跃星辰 Step** | Step 5 Preview | 商品标签、展会照片等视觉文本结构化 | [阶跃开放平台](https://platform.stepfun.com/) |
| **小米 MiMo** | MiMo V2.6 Pro Ultraspeed | 表格与代码任务的返工成本对照 | [百炼模型列表](https://help.aliyun.com/zh/model-studio/models?disableWebsiteRedirect=true) |

---

## 三、深度探索：真实外贸错题红框批注与三道职场同题

摘自本站 2026-11-25 公开实测记录，支持切换「500 件工厂报价复核」与「英文跟进邮件」两道考题。三组参数量级与运行条件不同，**仅供学习验收挑错，绝不代表任何家族整体排名**：

<VisualEmbed src="/visuals/a02-office-test-redline.html" title="A02 图 2｜外贸报价与英文邮件「真实验收红框批注」" :minHeight="780" />

### 完整原始同题对照（2026-11-25 留档）

<ModelExamples />

### 选国产模型前必破的 3 个误区
- **误区 1：「国产一定比海外更懂中文办公」** → 这是待测命题，不是铁律。拿同一份真实脱敏文档盲评，不按阵营站队。
- **误区 2：「开放权重 = 免费商用 + 天然隐私安全」** → 仍须核对具体模型许可证；隐私取决于数据流向与日志条款，而非是否开源。
- **误区 3：「免费网页版聊两句就淘汰整个家族」** → 网页默认挂载可能是轻量或旧版，正式选型须记清精确模型 ID、入口与日期。

延伸阅读：[全球 AI 大模型全景](../topics/global-models.md) · [模型盲评与 5 大变量](../topics/model-experiment.md) · [AI 成本计算器](../topics/ai-cost.md) · [周报同题对照](../compare/weekly-report.md)
