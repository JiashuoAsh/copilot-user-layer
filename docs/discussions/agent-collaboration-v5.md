# Agent 协作能力 v5：分篇讨论导航

状态：01 内容设计已收敛并部署；Research Context 的问题驱动工作流于 R14 更新并部署，真实行为仍待后续任务观察；02–04 保留各自讨论状态。轮次：R14 导航更新。更新：2026-11-19。

## 问题与目标

优先改善开放科研问题中的背景理解、重要问题识别与初始拆解，减少过早关注边角问题。用户要求完整、具体的方案，复杂任务质量优先。

R8 按用户要求将过大的 R7 拆成四篇，01 已单独批准并部署。真实使用暴露协作缺口后，诊断、决策与验证路线集中在[Agent 框架问题与整改](agent-framework-remediation.md)；R14 已重构 Context 的工作流，状态见该主稿及[验收记录](../research-orchestration-validation.md)。02 可另行接续，03–04 的原讨论状态不因 01/R14 部署而改变；拆分或单篇批准均不表示采用其他篇。

## 讨论顺序与状态

| 顺序 | 文件与内容 | 状态 |
|---|---|---|
| 01 | [领域公共背景](agent-collaboration-v5-01-context.md)：职责、中立性、交互、目录/CMTTA、按需读取与交付 | Q-005 内容已收敛；配置已部署，真实建库零委派转入专项整改 |
| 02 | [方向探索与初始拆题](agent-collaboration-v5-02-exploration.md)：摸底、优先因素、候选比较、质询与投入尺度 | 可接续讨论；Q-004/Q-006 待反馈 |
| 03 | [架构与协作机制参考](agent-collaboration-v5-03-mechanisms.md)：架构、Anthropic、Claude Research、系统边界、SDK | 后续参考；泛化结构及 Q-001 暂缓 |
| 04 | [执行、实施与评测](agent-collaboration-v5-04-execution.md)：任务图、任务包、核验、角色、实施评测与回退 | 暂缓；Q-002/Q-003 未确认，不要求现在逐项审批 |

01 的已解决评论移至[历史归档](archive/agent-collaboration-v5-01-context.md)，主稿保留当前设计。专项整改不重新打开其中立性与内容布局决定；后续篇章仍保留实质方案和分歧。

## 用户已明确的原则与确认范围

- 领域背景是项目内跨课题共享的中立公共知识，与自主研究记录分开；不以用户观点形成领域结论。
- Explore 用于确定具体研究方向；研究偏好、选题直觉和未验证经验留在个人或课题记录。
- 设计可以改造或替换现有框架和 Agent；现有能力是基线，不是设计上限。
- 用户于 2026-11-13 批准独立 Research Context 及公共背景规则部署；实际领域库在具体项目使用时建立，不在个人配置目录预建。
- 方向讨论可以基于文献与背景形成候选，不必等本项目实验；具体流程与投入尺度仍是建议。

### 全稿设计原则

> user: **DISCUSSION GLOBAL! IMPORTANT!** 你在设计的时候不必强制复用现在的框架以及 Agent，如果当前的 Agent 可以覆盖我的任务范围，那你可以用当前的 Agent 框架。如果不能的话，你可以破坏性地提出新的框架，或者改造现在的框架

**Agent 回应（全稿设计原则）**：已按此调整。现有角色与协议是已部署基线，不是方案必须服从的结构约束；允许新增、合并、替换角色及改写框架。本稿不再以“首版不新增角色”否定领域职责分离。具体变更仍需说明解决什么缺口、迁移影响及如何验证；提出破坏性方案不等于本轮已获准改配置、删除文件或中断活动任务。

## 现状与重要边界

现有系统已有角色分工、任务包、依赖、版本失效、共享预算、嵌套调用、单写者、验收与返修；不能将其包装为 v5 首次新增能力。完整边界见 [03](agent-collaboration-v5-03-mechanisms.md#4-重要系统现实边界)。

原生子代理按一次请求、一次返回设计；不保证成员邮箱、原 worker 续接、跨窗口常驻或自动恢复。预检与观测不证明内容正确、真实模型身份或运行时强制拦截。

当前仍以[协作协议](../../research-guides/orchestration.md)、[任务契约](../../research-guides/task-contracts.md)、[路由配置](../../research-guides/model-routing.json)、[项目记录规范](../../research-guides/project-records.md)和新增[公共背景指南](../../research-guides/domain-context.md)为准；[已部署的父子任务契约](agent-runtime-contracts.md)不在此重开。

背景不足、理解综合不足、交接损失和过早按角色拆题都可能影响表现，具体成因未诊断；不归咎用户，不以增加人数或阅读量推定改进。

## 原编号追溯

| 原编号 | 当前定位 |
|---|---|
| P-001 / P-002 | 04：[交付任务图](agent-collaboration-v5-04-execution.md#p-001以交付任务图组织协作后续参考) / [轻量协调程序](agent-collaboration-v5-04-execution.md#p-002增加轻量协调程序暂缓讨论) |
| P-003 / P-004 | 04：[任务上下文](agent-collaboration-v5-04-execution.md#p-003按任务组织上下文) / [核验与返修](agent-collaboration-v5-04-execution.md#p-004围绕要求核验综合和返修) |
| P-005 / P-006 / P-007 | 04：[角色与失败](agent-collaboration-v5-04-execution.md#p-005模式角色模型和失败处理) / [文件范围](agent-collaboration-v5-04-execution.md#p-006文件级落地范围) / [实施评测回退](agent-collaboration-v5-04-execution.md#p-007实施阶段验证与回退) |
| P-008 | [01 背景职责与交付](agent-collaboration-v5-01-context.md) → [02 拆题与方向形成](agent-collaboration-v5-02-exploration.md)；[03 官方机制与接续](agent-collaboration-v5-03-mechanisms.md#2-p-008官方机制实现逻辑与目标) |
| Q-001 | [03 宿主选择](agent-collaboration-v5-03-mechanisms.md#q-001-是否保留-copilot-作为宿主)，含原第 10 节 SDK 备选 |
| Q-002 / Q-003 | 04：[任务图取舍](agent-collaboration-v5-04-execution.md#q-002-是否引入程序管理的任务图) / [核验与切换标准](agent-collaboration-v5-04-execution.md#q-003-独立核验和默认版本切换采用什么标准) |
| Q-004 / Q-006 | 02：[抓住关键问题](agent-collaboration-v5-02-exploration.md#q-004-怎样在拆题前理解背景并抓住关键问题) / [成本与方向讨论](agent-collaboration-v5-02-exploration.md#q-006-怎样控制早期调查成本并用讨论形成方向) |
| Q-005 | [01 背景职责与交互](agent-collaboration-v5-01-context.md#q-005-背景核查职责context-与用户交互怎样组织)，内容决定已收敛；协作问题见专项整改 |

## R8 维护范围

R8 拆分时，20 条既有用户原话及对应回应分布在五份讨论文档，各保留一次，当时未另建归档。后续 01 增补了评论；R10 导航更新时，其 R13 稿内的全部 11 条原话已逐字核对后移至归档，处理结果以摘要保存。其他篇章原话不动。该历史计数不作为当前文档数量或评论总数。

R8 当时只编辑讨论文档及四条精确 Git 白名单；后续 01 的配置部署与本轮文档整理分别记录，不用旧轮次范围描述当前状态。本轮收敛 01、归档评论、增加整改文档及两条精确 Git 白名单，未修复运行行为或执行诊断实验。任何确认仅覆盖用户明确同意的内容。
