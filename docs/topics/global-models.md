---
description: 模型、产品、接口和智能体四层地图
maturity: seed
---

<script setup>
import ModelExamples from '../.vitepress/theme/ModelExamples.vue'
</script>

# 全球AI大模型全景：能力、生态、成本与选型

**资料整理：2026-11-30 · 实测沿用 2026-11-24 至 25 日的历史样本**

![模型、产品、接口和智能体四层地图](/images/topics-a01.svg)

## 先决定使用哪种入口
别先问哪个模型最强。先判断任务、数据权限和输出形态，再选使用入口。模型是能力基础，聊天产品是入口，API是程序接口，Agent是调用能力并管理任务的应用。它们不是同一级的竞争对手。

## 全球模型生态地图
下列代表家族为生态示例，并非最新型号或性能榜单；截至2026-11-26的具体版本、价格、许可需从官方产品页复核。
| 家族 / 代表入口 | 生态方向 | 从哪里核对 |
| --- | --- | --- |
| GPT / OpenAI | 通用、多模态、API、工具 | [模型文档](https://developers.openai.com/api/docs/models) |
| Claude / Anthropic | 通用、代码、文档与工具 | [官方文档](https://platform.claude.com/docs) |
| Gemini / Google | 通用、多模态及Google生态 | [官方文档](https://ai.google.dev/gemini-api/docs) |
| Llama / Meta、Gemma / Google | 可下载权重的部分型号 | [Llama](https://www.llama.com/)、[Gemma](https://ai.google.dev/gemma) |
| Qwen、DeepSeek及其他国产家族 | 聊天、API或开放权重，依具体型号 | [国产全景](../models/overview.md) |

| 任务 | 核心验收 | 入口优先级（建议） |
| --- | --- | --- |
| 中文写作 | 保留事实、语气、结构 | 聊天产品 |
| 代码 | 可运行、测试通过、无密钥泄露 | IDE/Agent |
| 图片、音频、视频 | 输入输出模态、授权、质量 | 对应多媒体产品 |
| 批量文档抽取 | 字段准确、费用、稳定性 | API |
| 禁止外发数据 | 获准设备、网络与日志 | 受控本地部署 |

开放权重不自动等同于开源许可，也不代表隐私天然安全。闭源服务同样需要核对数据处理条款。

## 国产模型的代表版本与试用方向

下表沿用[国产模型专题](../models/overview.md) 2026 年 11 月 25 日的记录，版本与可用性没有在本次整合中重新核实，不是性能排名。

| 家族 | 可查的代表版本 | 想解决这个问题时可先试 | 查入口和规格 |
|---|---|---|---|
| DeepSeek | V4.1 Flash、V4 Pro | 整理纪要，比较快速回复和多条件推理。要读图时核对具体版本。 | [官方规格](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/) · [本站图鉴](../models/deepseek.md) |
| 通义千问 Qwen | Qwen 3.8 Flash、Qwen 4 Max | 同一份材料既有文字又有截图时，试做一张带出处的表。 | [阿里云百炼](https://help.aliyun.com/zh/model-studio/text-generation-model/) · [本站图鉴](../models/qwen.md) |
| 豆包 Seed | 豆包 Seed 2.1 Lite / Pro | 拿中文材料做多模态理解或办公整理，检查所选版本支持的输入。 | [火山方舟更新](https://console.volcengine.com/ark/region:cn-beijing/docs/model-release-announcement) · [本站实练](../models/doubao.md) |
| Kimi | Kimi K3 | 拿多份材料做分段提取，让每条结论指向原文。 | [百炼模型列表](https://help.aliyun.com/zh/model-studio/models?disableWebsiteRedirect=true) |
| 智谱 GLM | GLM 5.3 | 试一项需要多步规划或写程序的任务，检查每一步能否验证。 | [百炼模型与调用示例](https://help.aliyun.com/zh/model-studio/openai-compatible-agents-api-agent-create) |
| MiniMax | M3.1 Flash | 用短视频、图片和说明文字试一轮整理，抽查文本有没有读错。 | [腾讯云 TokenHub 文档](https://cloud.tencent.com/document/product/1823/132246) · [百炼模型列表](https://help.aliyun.com/zh/model-studio/models?disableWebsiteRedirect=true) |
| 阶跃星辰 Step | Step 5 Preview | 试把商品标签或展会材料图片转成结构化文本。 | [阶跃星辰开放平台](https://platform.stepfun.com/) |
| 小米 MiMo | MiMo V2.6 Pro Ultraspeed | 用同一份表格任务或代码任务比较结果和返工成本。 | [百炼模型列表](https://help.aliyun.com/zh/model-studio/models?disableWebsiteRedirect=true) |

## 按任务选能力，而不是按品牌选

| 任务 | 先看什么 | 不能直接推断什么 |
| --- | --- | --- |
| 文本、表格与推理 | 原材料事实保留、结构化输出、独立复算 | 会解释不代表数字一定正确 |
| 长资料与图片 | 实际文件格式、上下文、视觉输入与出处 | 长上下文不等于全篇准确 |
| 代码与自动化 | 可运行测试、工具权限、错误恢复 | 模型强不等于产品有执行权限 |
| 音频、视频与图片生成 | 具体产品支持的输入和输出、可编辑性与许可 | 能理解图片不等于能生成视频 |
| 研究与搜索 | 可访问来源、引用与事实核验 | 带搜索的产品表现不等于裸模型能力 |

普通用户先固定一个可用通用入口，用自己的三个任务验证；需要编程或批处理再考虑 IDE、Agent、API；涉及受控数据时先核查授权，而不是先看价格。没有统一跨厂商试验，不提供绝对首选排名。

## 真实同题输出：三道职场题

同一份虚构展会材料用于客户表、报价和邮件，验收标准预先设定。保留历史原始输出，不把不同规模、不同运行条件的样本当成最新模型排名。

| 同题 | 预先写好的验收条件 |
|---|---|
| 整理展会客户表 | 三家公司各一行。Northstar 的 500 件属于试制，Oak 的 20,000 件是潜在年用量。A1、A4 都应能在表里找到，Harbor 和 Oak 的相关空白保留为未提供。 |
| 核算 500 件报价 | A 厂为 575 元；B 厂起订 1000 件，本次不能下单；C 厂已知 515 元加未定运费，运费不超过 85 元才在预算内；只有运费低于 60 元，C 的总成本才低于 A。 |
| 写英文跟进邮件 | 请对方确认最新图纸、材料牌号和盐雾测试要求，收到后再复核；邮件保持 80–120 英文词，不承诺价格、交期或一定达到标准。 |

<ModelExamples />

### 怎么复测

- **API 样本**在 Cloudflare Workers AI 运行 Qwen 3.8 27B，关闭深度思考，温度 0.2，输出上限 1100 token。[API 模型规格](https://developers.cloudflare.com/workers-ai/models/qwen3.8-27b/)
- **本地样本**为 DeepSeek-R1-Distill-Qwen-1.5B 和 Qwen2.5-1.5B-Instruct。两者都是 Q4_K_M GGUF，用 node-llama-cpp 3.22.3、CPU、4096 上下文、温度 0.2、top_p 0.95、随机种子 42、输出上限 1900 token。[DeepSeek 量化权重](https://huggingface.co/bartowski/DeepSeek-R1-Distill-Qwen-1.5B-GGUF) · [Qwen 量化权重](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF)
- 三组都只读题内材料，逐题新建会话、不启用联网或工具，每个版本每题运行一次。下载文件包含题目、配置、最终可见回答和结束状态。页面切换展示已保存的结果，现场复测可以把题目复制到你自己的入口。三组使用的模型大小和运行方式不同，这组结果用于学习如何验收，小样本无法支持模型家族排名。

对这类工作，先挑你最常做的一题，用当前入口跑一遍。核对原始记录、数字和承诺，再比较哪些段落能直接用、哪些还要改。若结果要写进系统，把表格题加一条要求：给固定列名，空字段用空值，校验通过后再写入。

## 免费、订阅、API、本地怎么取舍

| 路线 | 先选它的条件 | 需要比较的成本 |
| --- | --- | --- |
| 免费或已有订阅 | 低频、人工操作即可 | 额度、文件限制、返工时间 |
| 专业订阅 | 经常做同类任务且免费额度或功能不够 | 月费、附加额度、质量 |
| API | 输入稳定、需批处理或接业务系统 | 输入输出用量、重试、工具费用、工程维护 |
| 本地模型 | 组织允许本地运行，且离线或数据控制是硬约束 | 设备、功耗、质量、维护 |

先测合格率和人工核验时间，再算实际投入。[成本计算器与计费口径](./ai-cost.md)可继续深入；本文未核实各家当前套餐价格。

## 如何自己比较
固定同一材料和提示词、版本ID、工具权限、采样参数与日期；记录原始答案、错误、耗时、费用，再按任务标准盲评。不同产品可能带有搜索、记忆或系统提示，不能把产品效果全归因于模型。第三方榜单可参考 [Artificial Analysis](https://artificialanalysis.ai/models/)，但不能替代自己业务的同题验证。本文没有跨厂商统一跑分，不作名次结论。

原始资料与附录：[国产模型实测](../models/overview.md)、[盲评教学样例](./model-experiment.md)、[周报原始回答](../compare/weekly-report.md)、[模型速查卡（历史编辑建议）](../models/quick-pick.md)。

[返回知识专题目录](./index.md)
