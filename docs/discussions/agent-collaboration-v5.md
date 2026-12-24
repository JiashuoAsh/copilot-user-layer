# Agent 协作能力 v5：分篇讨论导航

V5 状态快照：01 当时已部署；02–04 的重构已写入本机用户层配置，目标 VS Code 会话的加载与实际派工尚未验收。实际验证与覆盖边界见[验收记录](../research-orchestration-validation.md)。更新：2026-11-20。

本页保留 V5 分篇设计基线。对 Anthropic 实际实现及 V5 候选版剩余差距的评论见[后续讨论](anthropic-orchestration-followup.md)。现行重构见 [V6 主稿](agent-collaboration-v6-architecture.md)及[用户层规格](../../COPILOT_USER_LAYER_SPEC.md)。返回[文档导航](../README.md)。

## 问题与目标

优先改善开放科研问题中的背景理解、重要问题识别与初始拆解，减少过早关注边角问题。用户要求完整、具体的方案，复杂任务质量优先。

R8 按用户要求将过大的 R7 拆成四篇，01 已单独批准并部署。真实使用暴露协作缺口后，诊断、决策与验证路线集中在[Agent 框架问题与整改](agent-framework-remediation.md)；R14 已重构 Context 的工作流，状态见该主稿及[验收记录](../research-orchestration-validation.md)。各篇的确认范围独立，设计确认不等于实施或验证完成。

## 讨论顺序与状态

| 顺序 | 文件与内容 | 状态 |
|---|---|---|
| 01 | [领域公共背景](agent-collaboration-v5-01-context.md)：职责、中立性、交互、目录/CMTTA、按需读取与交付 | 内容已定稿并部署；工作流及验证另见整改主稿 |
| 02 | [方向探索与初始拆题](agent-collaboration-v5-02-exploration.md)：摸底、候选比较、定向深查 | Q-004/Q-006 已落实到 Explore 配置；效果待验证 |
| 03 | [架构与协作机制参考](agent-collaboration-v5-03-mechanisms.md)：架构、Anthropic、Claude Research、系统边界、SDK | 已确认复杂协作优先、简单也可自主派工、保留 Copilot（Q-001）；外部 SDK 暂缓 |
| 04 | [执行、实施与验收](agent-collaboration-v5-04-execution.md)：动态计划、工作线交接、核验、角色、交付和回退 | 配置已落地，不另建调度 CLI（Q-002）；运行验收标准见 P-007 和 Q-003，无需用户切换版本或手测 |

已解决评论见 [01 的历史归档](archive/agent-collaboration-v5-01-context.md)和[总稿与 02–04 的评论归档](archive/agent-collaboration-v5-comments.md)。专项整改不重新打开 01 的中立性与内容布局决定；未决分歧留在对应篇正文。

## 用户已明确的原则与确认范围

- 领域背景是项目内跨课题共享的中立公共知识，与自主研究记录分开；不以用户观点形成领域结论。
- Explore 用于确定具体研究方向；研究偏好、选题直觉和未验证经验留在个人或课题记录。
- 设计可以改造或替换现有框架和 Agent；现有能力是基线，不是设计上限。
- 用户于 2026-11-13 批准独立 Research Context 及公共背景规则部署；实际领域库在具体项目使用时建立，不在个人配置目录预建。
- 方向讨论可以基于文献与背景形成候选，不必等本项目实验；具体流程与投入尺度见已确认的 [02 设计](agent-collaboration-v5-02-exploration.md)。
- 默认走[复杂协作](agent-collaboration-v5-03-mechanisms.md#复杂任务的委派原则)，判明简单才走短路径，且仍可自主派工。
- 同一版补齐核心协作；必要验收由 Agent 集中完成，不要求用户反复手测。运行时[附带校验不阻塞无关主实验](agent-collaboration-v5-04-execution.md#校验不得阻塞无关主实验)。

### 全稿设计原则

现有角色与协议是比较基线，不限制复用、改造或替换。各项建议须说明具体缺口、迁移影响和验证方式；可以提出变更，不等于已授权实施。[用户原话与处理记录](archive/agent-collaboration-v5-comments.md#总稿架构设计范围)。

## 现状与重要边界

此页只维护讨论状态和入口。[03 的系统边界](agent-collaboration-v5-03-mechanisms.md#4-重要系统现实边界)保留机制参考，与当前运行规则分开。

原生子代理按一次请求、一次返回设计；不保证成员邮箱、原 worker 续接、跨窗口常驻或自动恢复。预检与观测不证明内容正确、真实模型身份或运行时强制拦截。

本文不维护运行规则。持续维护的[协作协议](../../research-guides/orchestration.md)、[任务契约](../../research-guides/task-contracts.md)、[路由配置](../../research-guides/model-routing.json)、[项目记录规范](../../research-guides/project-records.md)和[公共背景指南](../../research-guides/domain-context.md)可用于查阅现行口径，不是 V5 的固定快照；[父子任务契约的既有部署记录](agent-runtime-contracts.md)不在此重开。

背景不足、理解综合不足、交接损失和过早按角色拆题都可能影响表现，具体成因未诊断；不归咎用户，不以增加人数或阅读量推定改进。

## 原编号追溯

| 原编号 | 当前定位 |
|---|---|
| P-001 / P-002 | 04：[动态工作计划](agent-collaboration-v5-04-execution.md#p-001复杂任务维护动态工作计划) / [用现有工具落实协调](agent-collaboration-v5-04-execution.md#p-002用现有工具落实协调) |
| P-003 / P-004 | 04：[任务上下文](agent-collaboration-v5-04-execution.md#p-003按任务组织上下文) / [核验与返修](agent-collaboration-v5-04-execution.md#p-004围绕要求核验综合和返修) |
| P-005 / P-006 / P-007 | 04：[角色与失败](agent-collaboration-v5-04-execution.md#p-005模式角色模型和失败处理) / [文件范围](agent-collaboration-v5-04-execution.md#p-006文件级落地范围) / [实施评测回退](agent-collaboration-v5-04-execution.md#p-007实施阶段验证与回退) |
| P-008 | [01 背景职责与交付](agent-collaboration-v5-01-context.md) → [02 拆题与方向形成](agent-collaboration-v5-02-exploration.md)；[03 官方机制与接续](agent-collaboration-v5-03-mechanisms.md#2-p-008官方机制实现逻辑与目标) |
| Q-001 | [03 宿主选择](agent-collaboration-v5-03-mechanisms.md#q-001-是否保留-copilot-作为宿主)，含原第 10 节 SDK 备选 |
| Q-002 / Q-003 | 04：[任务图取舍](agent-collaboration-v5-04-execution.md#q-002-是否引入程序管理的任务图) / [核验与运行验收标准](agent-collaboration-v5-04-execution.md#q-003-独立核验和默认版本切换采用什么标准) |
| Q-004 / Q-006 | 02：[抓住关键问题](agent-collaboration-v5-02-exploration.md#q-004-怎样在拆题前理解背景并抓住关键问题) / [成本与方向讨论](agent-collaboration-v5-02-exploration.md#q-006-怎样控制早期调查成本并用讨论形成方向) |
| Q-005 | [01 背景职责与交互](agent-collaboration-v5-01-context.md#q-005-背景核查职责context-与用户交互怎样组织)，内容决定已收敛；协作问题见专项整改 |

## R8 维护范围

R8 拆分时，20 条既有用户原话及对应回应分布在五份讨论文档，当时未另建归档。后续 01 增补了评论；R10 导航更新时，其 R13 稿内的全部 11 条原话已逐字核对后移至归档。2026-11-20 整理 02–04 新一轮评论，原话、位置和确认范围见上方归档链接。历史计数不作为当前评论总数。

R8 拆分只涉及讨论文档及精确 Git 白名单。后续 01 部署、R14 调整及验证另见整改主稿和验收记录。任何确认仅覆盖用户明确同意的内容。
