---
description: 一张图看懂全球 AI 大模型与智能体：公司、能力、测评、成本拐点与交付边界
maturity: sprout
---

<script setup>
import ModelExamples from '../.vitepress/theme/ModelExamples.vue'
</script>

# 一张图看懂全球 AI 大模型与智能体：公司、能力、测评与交付边界

**资料整理：2026-12-03 · 实测沿用 2026-11-24 至 25 日历史样本 · 动态数据请按官方入口复核**

::: info 事实与口径声明
本文严格区分「已核官方/第三方事实」「AI 选型建议」与「历史小样本验收教学」。文内测评与价格快照为 2026-11 至 2026-12 查阅记录，动态版本与资费请以官方入口为准。
:::

## 一、30 秒概览：先分清 AI 世界的 4 层结构

别一上来就问「哪个模型最强」。**大模型是能力大脑，聊天 App 是入口，API 是程序管道，智能体（Agent）是按权限动手干活的应用**——它们分属四个层级，不是同一级的竞争对手。

<VisualEmbed src="/visuals/a01-four-layer-architecture.html" title="A01 图 1｜AI 世界的 4 层结构 ＋ 交付物边界" :minHeight="1040" />

- **结论 1**：能看懂截图 ≠ 能按原样改图或生成视频；能写出漂亮文案 ≠ 拥有读写本地文件或发邮件的权限。
- **结论 2**：对绝大多数个人与职场任务，**先固定 1 个顺手通用入口 + 用自己的 3 个高频任务试跑验收**，远比天天追新榜单有效。
- **结论 3**：凡涉及发客户邮件、付款、删库或覆写正式资料，一律设为**「生成草稿 + 人工确认」**的不可逾越红线。

---

## 二、5 分钟理解与决策：测评怎么看、成本拐点在哪？

<VisualEmbed src="/visuals/a01-benchmark-and-cost-v06.html" title="A01 图 2｜权威第三方测评分区 ＋ 推理成本拐点" :minHeight="820" />

### 1. 全球代表模型家族与官方核对入口

下列代表家族为生态示例，并非性能排名；具体版本、价格与许可请从官方产品页复核：

| 家族 / 代表入口 | 生态方向 | 官方核对入口 |
| --- | --- | --- |
| **GPT / OpenAI** | 通用推理、多模态、API、工具与代码智能体 | [OpenAI 模型文档](https://developers.openai.com/api/docs/models) |
| **Claude / Anthropic** | 复杂代码工程、长文档理解与工具调用 | [Anthropic 官方文档](https://platform.claude.com/docs) |
| **Gemini / Google** | 原生多模态、超长上下文与 Google 生态集成 | [Gemini API 文档](https://ai.google.dev/gemini-api/docs) |
| **Llama / Meta、Gemma / Google** | 开放权重生态，支持本地与私有化推理 | [Llama](https://www.llama.com/) · [Gemma](https://ai.google.dev/gemma) |
| **Qwen、DeepSeek 及国产家族** | 国内直连、高性价比 API 与开放权重 | [国产大模型全景与账单](../models/overview.md) |

### 2. 六款常见客户端与智能体工作台定位对比

| 产品名称（提供方） | 所属层级 | 核心用途 | 能力边界与验收重点 |
| --- | --- | --- | --- |
| **Cherry Studio**（CherryHQ） | 多模型聚合工作台 | 统一桌面端切换多家云端/本地模型、知识库与工具 | 本身不是大模型；效果取决于所绑模型与权限（[GitHub](https://github.com/CherryHQ/cherry-studio)） |
| **OpenClaw**（开源项目） | 开源自托管 Agent 底座 | 自托管环境中接消息渠道与本地工具，跑长任务 | 需部署维护；边界取决于宿主环境与授权（[官方文档](https://docs.openclaw.ai/help/faq/what-is-openclaw)） |
| **Hermes Agent**（Nous Research） | 开源自进化 Agent 底座 | 本地优先，配置模型、长期记忆、Skills 与定时任务 | 区分：Hermes Agent 是框架，Hermes 4 是大模型（[文档](https://hermes-agent.nousresearch.com/docs/)） |
| **WorkBuddy**（腾讯） | 桌面办公智能体工作台 | 自选模型与授权目录，批量处理文件并落盘交付 | 仅操作授权目录；核对文件落盘、溯源与漏读（[官方说明](https://intl.cloud.tencent.com/zh/document/product/1316/84504)） |
| **豆包 / 豆包工作**（字节跳动） | AI 助手 → 办公智能体 | 日常问答创作；豆包工作可拆多步并编辑交付文件 | 区分普通豆包与豆包工作，核验导出原文件（[官方发布](https://www.bytedance.com/newsroom/introducing-doubao-work?locale=zh)） |
| **阿里悟空**（钉钉 / 阿里） | 企业级协同智能体 | 在钉钉企业环境编排文档、日程与审批流程 | 强依赖组织权限边界，须明确读写范围（[产品介绍](https://home.alibabagroup.com/zh-HK/document-1971078136456019968)） |

### 3. 为什么「榜单第一」不一定最划算？（隐藏的推理成本陷阱）

已核第三方基准事实（[Artificial Analysis GPT-6.2 Astra](https://artificialanalysis.ai/models/gpt-6-2-astra) · 查阅 2026-12-02）：
- `GPT-6.2 Astra` 在 `xhigh` 与 `max` 两档**同得 62 分**，但 `xhigh` 消耗 2,710 万输出 Token，而 `max` 消耗 6,580 万输出 Token——同一份 62 分，最高档多烧约 **143%** Token（相对 `max`，`xhigh` 省约 59%）。
- **选型启示**：把最高推理档留给最关键的 10% 难题，其余 90% 常规任务交给均衡档或高性价比国产主力，综合投入产出比更高。

---

## 三、深度探索：三道职场同题历史样本与自测法

同一份虚构展会材料用于客户表、报价核算和英文邮件，验收标准预先设定。以下保留历史原始输出（2026-11-24 至 25 日），用于学习如何验收挑错，**不把不同参数规模的小样本外推为模型家族排名**：

| 同题 | 预先写好的验收条件 |
| --- | --- |
| 整理展会客户表 | 三家公司各一行。Northstar 的 500 件属于试制，Oak 的 20,000 件是潜在年用量。A1、A4 均需在表里找到，Harbor 和 Oak 的空白保留为未提供。 |
| 核算 500 件报价 | A 厂为 575 元；B 厂起订 1000 件本次不能下单；C 厂已知 515 元加未定运费，运费不超过 85 元才在预算内；只有运费低于 60 元，C 总成本才低于 A。 |
| 写英文跟进邮件 | 请对方确认最新图纸、材料牌号和盐雾测试要求，收到后再复核；保持 80–120 英文词，不承诺价格、交期或一定达标。 |

<ModelExamples />

### 怎么用自己的任务复测
- 固定同一份脱敏材料、提示词、模型精确 ID、工具/联网开关与日期；保存完整原始输出（包括失败样本），再遮住模型名按任务标准盲评。
- 第三方综合榜单参考：[Artificial Analysis](https://artificialanalysis.ai/models/) · [OpenRouter Rankings](https://openrouter.ai/rankings?stream=top)（平台 API 流量，不代表全网用量）。

延伸阅读：[国产大模型全景与月账单](../models/overview.md) · [从聊天到执行：AI 智能体](../basics/concepts.md) · [动手盲评与 5 大变量](./model-experiment.md) · [AI 订阅与 API 成本计算器](./ai-cost.md)

[返回知识专题目录](./index.md)
