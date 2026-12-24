# Agent 框架 v5 实施蓝图

**历史蓝图。** 原稿更新于 2026-11-15，记录 R7 阶段的实施安排；2026-11-19 归档。下文的目标、角色分工与接入状态均为该时点记录，不是当前运行指令或待办。

当时记录 Q-001 深读角色、Q-002 年度窗口及 Q-004 按需加载已接入。现行状态与待决项见[整改主稿](../agent-framework-remediation.md)，Research Context 的最新工作流见 [R14](../agent-framework-remediation.md#9-2026-11-19research-context-工作流重构)，验证证据见[验收记录](../../research-orchestration-validation.md)。

## 1. 最终要建成什么

目标是一个轻量的 orchestrator-worker 框架：主 Agent 负责理解目标、拆分问题、选择调查能力、综合结果和交付；子 Agent 在独立上下文中完成主体搜索、阅读、比较和证据工作。主 Agent 不先把全部材料吸收完，再把剩余工作象征性地交给子 Agent。

### 角色分工

| 层级 | 角色 | 核心职责 | 是否继续向下派工 |
| --- | --- | --- | --- |
| 用户入口 | Research Context | 建立/维护领域背景；发现缺口后直接派 Scout、Paper Reader，复杂专题派 Investigate | 是 |
| 用户入口 | Research Explore | 从背景形成具体研究方向；派定向发现、深读和证据核查 | 是 |
| 用户入口 | Research Investigate | 组织一个有界复杂科研问题的多条证据线并综合 | 是 |
| 用户入口 | Research Run / Auto | 组织完整研究工作线，连接调查、实现和实验 Lead | 是 |
| 发现 | Literature Scout | 广泛发现、题录核实、研究地图和重点阅读对象 | 否 |
| 深读 | Paper Reader | 读取指定论文或明确的小组论文，解释方法、图表、公式和实验证据 | 否 |
| 专业判断 | Evidence Auditor、Reproducibility Engineer、Experiment Designer、Critic | 分别处理证据审计、实现可行性、验证设计和独立批评 | 否，除非未来另有明确设计 |
| 窄执行 | Source Extractor、Code Locator、Run Observer、Validation Runner、Bounded Editor 等 | 完成已有边界的事实、定位、观察、验证或语义编辑 | 否 |

`paper-reading` 保留为 Paper Reader 可按需读取的方法 Skill。Skill 描述如何读，Agent 决定谁在独立上下文中执行；两者不是互相替代的同一层。

## 2. 一次任务怎样运行

以“更新 CMTTA 公共背景”为例：

1. Context 读取范围、已有入口和本轮目标，只做足以拆分工作的初步理解。
2. Context 识别缺口，例如“领域地图”“代表论文深读”“基准协议”“当前困难”。
3. Context 直接把地图交给 Literature Scout，把关键论文交给 Paper Reader；需要跨多条证据线综合时交给 Research Investigate。独立子题并行，存在依赖时后置。
4. 每个子 Agent 在自己的上下文中搜索、阅读、核查、压缩，并返回结论、来源、条件、反例和未完成项；必要时写入独立的任务产物。
5. Context 或 Investigate 综合返回结果，只对影响结论的缺口定向补查，不重读所有原始材料。
6. Context 更新公共背景正文，说明本轮实质认识、来源、范围和缺口。用户看到的是可读成果，不需要查看内部 JSON 或调用账本。

简单事实、单篇小问题或局部增量可直接处理；框架鼓励委派，但不为形式上的调用而制造团队。

## 3. 路由分成两层

### 任务路由

由每个承担派工的 Agent 在自己的工作流中完成：根据知识缺口判断是否委派、选择哪种能力、传递什么背景、怎样接收结果。

典型映射：

| 任务缺口 | 首选角色 |
| --- | --- |
| 领域地图、术语、代表工作 | Literature Scout |
| 指定论文或小组论文的深入理解 | Paper Reader |
| 多条证据线的复杂综合 | Research Investigate |
| 主张是否被证据支持 | Evidence Auditor |
| 论文方法能否实现或复现 | Reproducibility Engineer |
| 需要基线、消融或判别实验 | Experiment Designer |
| 已有方案需要独立质疑 | Critic |

### 配置路由

`research-guides/model-routing.json` 只维护 taskType 到角色、模型档位和必要报告信息的共享映射。解析器可以校验已选任务，但不会替 Agent 理解用户问题或自动调用子 Agent。Paper Reader 的任务类型加入这里后，Context、Explore、Investigate 和 Run/Auto 仍需在各自工作流中决定什么时候使用它。

## 4. 删除哪些旧机制

已清理的自行加入的协作资源管理层包括：

- `callsPerRound`、`maxDelegationEdges` 及其对应的固定深度/首波限制。
- `remainingCalls`、预留扣账、额度耗尽续轮和余额审查。
- 普通只读派工必须填写的无关完整 JSON、CLI 预检和无关 release 字段。

保留实际任务仍需要的约束：真实调用者和目标角色、任务目标、必要输入、读写范围、动作边界、写入任务的验收条件，以及实验/运行任务自身的身份和收据。用户管理费用和资源上限；框架不代替用户建立账户账本。

## 5. 文件级改动

1. 新增 `agents/research/specialists/paper-reader.agent.md`，提供独立论文深读能力。
2. 更新 Context、Explore、Investigate、Research Run、Research Auto 的派工流程和 Agent 白名单。
3. 更新 `orchestration.md`，移除固定扇出/深度/额度叙述，改为目标驱动的轻量派工原则。
4. 更新 `model-routing.json`，增加 Paper Reader taskType，移除协作调用额度字段；保留模型档位映射。
5. 更新 `task-contracts.md` 与 `resolve-research-task.cjs`，把任务必要信息与协作配额解耦；不再强制 `remainingCalls` 和深度限制。
6. 更新 `research-routing.test.cjs` 与静态校验器，覆盖 Paper Reader、各入口路径和轻量任务包。
7. 更新 `agent-framework-remediation.md`、用户体验指南和验收记录，明确实施状态；不把本地静态检查写成真实科研协作通过。

R7 补充：新增短 `collaboration-core.md`，活动角色按任务加载专门规则，叶子不通读目录；近期覆盖从截止年份减二的 1 月 1 日起，补查官方 venue 并报告缺口。五个科学专家允许指定独立报告写入，仍不修改源码或公共正文。清理 Lead、Moderator、模板和总规格的旧配额；Q-003 的进一步调度选择仍待确认。

## 6. 用户怎样验收

不安排批量付费测试。完成本地配置检查后，用户选择一个真正需要的任务，例如更新 CMTTA 背景或阅读一篇论文。只需要反馈：

- 主 Agent 是否主动把主体工作交给合适的子 Agent；
- 子 Agent 是否真的完成了搜索/深读，而不是只返回题录；
- 主 Agent 是否给出有据的综合，减少用户反复接管；
- 论文深读是否比当前直接在主会话中阅读更清楚。

用户体验不佳时，依据具体任务和结果继续修订，不要求用户先分析 JSON、调用次数或 provider。
