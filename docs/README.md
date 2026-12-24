# 用户层文档导航

首次使用或换机先读[安装与团队协作](team-setup.md)。入口选择见[仓库首页](../README.md)。

这里区分现行规则、验证证据、正在讨论的设计和历史记录。讨论稿、上游示例及历史文件都不是 Agent 的执行指令。新议题在 `discussions/` 单独开稿；已有决定和证据继续链接原文，不为新讨论重写旧版。

## 当前重构

- [V6：从科研问题到论文证据](discussions/agent-collaboration-v6-architecture.md)：架构主稿，涵盖选题、实验、写作、返修与调用链。用户已授权启动重构；文档和配置变化不等于目标 VS Code 会话已验收。
- [具体角色文件树](../COPILOT_USER_LAYER_SPEC.md#42-agents)：共享 Critic、五个用户入口、四位 Lead、七个只读专家和九个任务执行叶子。Context 可派 Domain Evidence Lead，Run/Auto 可派其余三位 Lead；五个入口不互调。

## 现行规则和证据

| 要查什么 | 文件 |
| --- | --- |
| 用户层范围、Agent 职责及当前状态 | [用户层规格](../COPILOT_USER_LAYER_SPEC.md) |
| 实际派工、授权、调度、状态与路由 | [公共核心](../research-guides/collaboration-core.md)、[协作协议](../research-guides/orchestration.md)、[任务契约](../research-guides/task-contracts.md)、[路由配置](../research-guides/model-routing.json)；调查与续查见[调查指南](../research-guides/investigation.md) |
| 哪些改动已有证据、哪些仍缺证据 | [研究协作验收记录](research-orchestration-validation.md)，按版本和场景解读；[Context 路由观察](discussions/research-context-routing-observations.md)保留 R14 前的案例，不能作为 V6 行为验收 |
| 实际使用时如何识别问题 | [体验指南](agent-framework-user-testing.md)提供早期案例和反馈方式，不是 V6 运行规则或要求用户执行的发布检查清单 |
| 技能来源、适配与验证 | [适配记录](skill-adaptations.md)、[技能验收](skill-validation.md) |

## 设计参考与历史

- [V5 分篇导航](discussions/agent-collaboration-v5.md)与 [Anthropic 实现对照后的 V5 讨论](discussions/anthropic-orchestration-followup.md)：保留上一轮的设计、配置状态、验收界限和未决选择。V5 当时的配置与观察不代表 V6。
- [Anthropic Research 与 Cookbook 实现](discussions/anthropic-research-orchestration.md)：上游代码、提示词、产品文章及本地示例，按证据类型区分。
- [框架整改](discussions/agent-framework-remediation.md)、[父子任务契约](discussions/agent-runtime-contracts.md)、[研究方案和记录布局](discussions/research-proposal-and-record-layout.md)：既有问题、决定和部署结果。运行口径以现行规则为准。
- 退役角色原定义：[Method Lead](discussions/archive/method-lead-v5.md)、[Bounded Editor](discussions/archive/bounded-editor-v5.md)、[Debate Moderator](discussions/archive/debate-moderator-v5.md)。归档文件不参与 Agent 注册或调用。
- [V5 评论归档](discussions/archive/agent-collaboration-v5-comments.md)、[旧版 V5 实施蓝图](discussions/archive/agent-framework-v5-implementation.md)：保留原话和设计演变，不作为当前待办。其他专题的评论归档由各自正文链接。
- [早期规划](research-agent-collaboration-plan.md)、[讨论与决定](research-agent-collaboration-discussion.md)、[v4 部署方案](research-agent-v4-deployment.md)、[内容审查台账](agent-content-review.md)：保留旧路径供追溯，旧角色、规则和测试结果不代表候选版。
