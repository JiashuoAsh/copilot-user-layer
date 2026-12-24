# 以 Anthropic Research 为基准的多 Agent 设计

用途：解释主 Agent 如何拆题、调用 subagent、接收证据并决定下一步。第 1–2 节描述 Anthropic 公开架构，第 3 节演练本地 Research Context，第 5 节对照 Cookbook 的代码与其他一手资料。本文是设计参考，不是运行指令、部署决定或实测报告。[返回机制参考](agent-collaboration-v5-03-mechanisms.md) · [进入后续讨论](anthropic-orchestration-followup.md)。

## 1. Anthropic 如何组织调查

Anthropic 的 [orchestrator–workers 模式](https://www.anthropic.com/engineering/building-effective-agents)有一个关键区别：工作项由协调者根据具体问题生成，不是把预先写好的「搜索 → 阅读 → 审计」流程套在每个请求上。[Claude Research 工程文章](https://www.anthropic.com/engineering/multi-agent-research-system)描述了这个模式在开放调查中的实现。

| 组件 | 持有什么 | 负责什么 |
| --- | --- | --- |
| LeadResearcher | 用户的总问题、全局计划、已返回的发现 | 拆出有边界的调查任务，安排依赖，综合结果，决定补查还是交付；公开系统用外部 Memory 保留计划。 |
| Research subagent | 本次任务、必要背景、可用工具和独立上下文 | 自己规划局部调查，搜索、回读来源、评估证据，按结果调整下一步；向 Lead 返回有关发现及依据，而不是完整工具历史。 |
| CitationAgent | 调查发现与研究报告 | 文章所述系统在调查结束后定位应引用的来源。引用定位是归属工作，不等同于判定证据是否支持科学主张。 |

```mermaid
flowchart TD
    U[用户问题] --> L[Lead 定义交付和工作线]
    L --> A[Worker A 自主查证]
    L --> B[Worker B 自主查证]
    A --> J{Lead 综合后还有决定性缺口吗}
    B --> J
    J -->|有且可查| F[修改计划并发出定向补查]
    F --> W[Worker 查证并返回]
    W --> J
    J -->|足够回答或明确保留限制| C[完成报告并定位引用]
```

图中的两个 worker 只是例子。**Lead 的循环**是分工、综合和重排；**worker 的循环**是在负责的问题内决定下一条查询、哪份材料值得深读、何时证据足够。文章发表时描述的是一批内可并行、Lead 等这一批返回再推进的同步模式；并行不等于 worker 之间有群聊，也不等于 Lead 可以中途向正在运行的 worker 注入新指令。紧耦合的任务应先解开依赖，不把所有步骤一次并发出去。

## 2. 一次 subagent 调用怎样交接

[Lead 示例提示词](https://github.com/anthropics/claude-cookbooks/blob/main/patterns/agents/prompts/research_lead_agent.md)通过 `run_blocking_subagent` 的 `prompt` 传达任务；这是 Cookbook 的工具名，不是 Copilot 接口，也不能据此反推出生产系统的完整调度实现。一次有效交接应说明：

| 主 Agent 交给 worker | Worker 交回主 Agent |
| --- | --- |
| **目标**：要回答的一个问题，以及它服务的总问题。 | **回答**：先说当前能确认什么、不能确认什么。 |
| **背景和边界**：已知事实、必要材料、范围、适用版本、不能做的事。 | **证据**：来源定位、采用的条件和反例；区别来源明确写了什么、自己推断了什么。 |
| **来源与工具指引**：从哪里起步、哪些来源优先、遇到冲突查什么。不要求父级预写每条查询。 | **缺口**：哪些材料没取得、缺口是否影响结论；必要时附独立详细产物的位置。 |
| **交付要求**：要返回的比较维度、结论形式和停止条件。 | **结果状态**：已回答、部分回答或受阻；建议补查的对象，而不是只说「需要更多研究」。 |

[Worker 示例提示词](https://github.com/anthropics/claude-cookbooks/blob/main/patterns/agents/prompts/research_subagent.md)展示了局部规划、工具选择及根据中间证据调整查询。Lead 收到返回后，要按原问题检查覆盖和证据强度；需要另一条证据，就发新的有界任务并显式带上相关发现，不假定另一位 worker 读过前一位的上下文。固定人数、调用限额、产品工具名和独立引用 Agent 不是本地必须复制的设计。

## 3. 具体示例：更新 CMTTA 公共背景

> 示例请求：更新公共背景中「连续音视频测试时适应」的评价协议与遗忘证据。说明哪些结果能直接比较，哪些结果只能支持当前流的性能判断。这次只更新获准的背景正文，不设计或运行新实验。

以下是**演练**。`P` 是假设已提供的协议版本，`A`、`B` 是假设的论文与证据定位，不代表真实论文结果或实际工具日志。

### 首轮：在主体搜索前分工

`Research Context` 从背景入口确认本轮要交付两件事：一张可回查的协议条件表，以及一段解释「哪些观察可以作为遗忘证据」的专题综合。两条线起步不互相依赖，可以在宿主支持时并行启动：

| 谁调用谁 | 传什么 | 预期返回 |
| --- | --- | --- |
| `Context → Source Extractor`（`source.extract`） | 已知协议 `P`；只提取流顺序、重置条件、预测和更新的先后、是否回访早期域。 | 条件表和原文位置。目标与材料都已知，不交额外协调层。 |
| `Context → Literature Scout`（`literature.map`） | 专题问题、领域范围、既有文献索引、读和返回边界。 | 返回候选来源及覆盖；Context 根据发现决定补查并综合。 |

第二条线的派工简报可以这样写：

> - **问题**：连续音视频适应的已有结果，哪些真正观测了早期域表现，哪些只报告当前流表现？
> - **输入**：本轮背景入口和文献索引；协议 `P` 由另一条线核对，你可先独立调查。
> - **范围**：限连续测试流与音视频输入，优先原论文的方法、评价协议和补充材料；只读，不运行实验，不改公共正文。
> - **交付**：返回候选来源、涉及早期域回访的证据位置、查找覆盖和待深读项，不在发现阶段判定跨协议可比性。

### 专题内部：先决定查什么，再调用具体专家

1. Scout 返回 `A` 和 `B`，标明 `B` 的回访说明尚未从全文核实。此时不派审计，因为尚无具体主张待审。
2. `Context → Paper Reader`（`paper.read`）：给出 `A`、`B` 和具体问题，只比重置规则、预测与更新时点、回访指标。Reader 返回：`A` 方法节说明跨域不重置并回访早期域；`B` 正文表只给当前流分数，附录中提到的回访评估尚未拿到。这个调用依赖上一阶段找到的材料，不与发现任务盲目并发。
3. **Context 决定续查**：`B` 是否还有独立回访结果会改变归类，因此用 `source.extract` 定点查 `B` 附录，携带已知表格和具体缺口，不再泛搜。若附录不可取得，报告「`A` 提供早期域观测；当前能取得的 `B` 材料只支持对已报告流性能的描述，不能判断它是否做过回访」。说明查找范围，不把没看到当作不存在。

### 汇合：主 Agent 如何使用两条线的返回

`Source Extractor` 回报 `P` 在域切换时重置；`Paper Reader` 回报 `A` 跨域保留状态。`Context` 据此发现，`A` 的回访表现不能和 `P` 下的分数直接解释成同一设定的遗忘差异。它回读 `P` 的重置条款和 `A` 的评价段，将结果分开呈现；如果专题结论仍依赖「`A` 的方法导致更少遗忘」这类归因，再按需请 `Evidence Auditor` 核查对照和证据是否足以支持归因，而不是让它重新广搜。

本轮正文因此给出三类结论：可比条件、不可直接比较的证据、以及 `B` 待取得材料。由 `Context` 综合并写入获准的公共正文；独立报告可供复核，不是第二份公共正文。重新派工的理由是「这条缺口会改变结论」，停止的理由是「可支撑的结论已核对，未能取得的证据已明确限制结论」。这两种判断都不是由调用次数决定的。

## 4. 本地如何借鉴而不照搬

- **沿用控制流**：先定交付问题，再交出实质工作；子 Agent 在边界内自主查证，主 Agent 按中间结果调整并对综合负责。
- **区分工作线和证据动作**：上面的直派示例可用于边界明确的交付。V6 的两阶段 Context 先组织范围讨论，再把需要按发现持续派工并验收的公共背景专题交给 Domain Evidence Lead；其只派四个取证叶子。普通 Evidence Lead 仍只接 Run/Auto。历史 R14 的 `Context → Investigate` 不再可用；Investigate 仍是独立用户入口。
- **区分语义决策和配置**：父级先决定交付问题、依赖、责任和权限，再按[任务契约](../../research-guides/task-contracts.md)及[模型路由配置](../../research-guides/model-routing.json)选择允许的角色与档位；路由表不能代替拆题。协作默认靠显式输入、返回和必要的产物引用，不假定共享完整对话、持续在线或原 worker 可续接。
- **验收交付，不数调用**：看主体调查是否早于综合被真正委派，调用者是否根据发现续查，最终判断是否保留决定性证据、条件和未知。角色较少不会单独构成失败；有嵌套轨迹也不能单独证明质量。

本地运行定义以 [Research Context 的路由表](../../agents/research/entry/research-context.agent.md#子-agent-路由)与[领域指南](../../research-guides/domain-context.md)为准。[路由观察记录](research-context-routing-observations.md)保留 R14 历史案例，不作现行版本的运行证据。

## 5. Cookbook 的实际控制流

[官方 Agent Patterns 目录](https://github.com/anthropics/claude-cookbooks/tree/main/patterns/agents)是入口，以下代码和提示词固定到 [Cookbook 快照 `bfe50e5`](https://github.com/anthropics/claude-cookbooks/tree/bfe50e59dbb4f5546a0af9ca36ebb77e637c9ce1/patterns/agents)。本节依据原始 notebook 中的代码与说明；没有执行示例，不用保存的示例输出证明通用效果。

| 一手材料 | 代码或提示词实际上做什么 | 不能从中推出什么 |
| --- | --- | --- |
| [Basic Workflows](https://github.com/anthropics/claude-cookbooks/blob/bfe50e59dbb4f5546a0af9ca36ebb77e637c9ce1/patterns/agents/basic_workflows.ipynb) | `chain()` 依序传前一步结果；`route()` 由模型选已有路线；`parallel()` 用线程池处理调用方给定的输入，再取各项结果。 | 已有明确路线或独立工作不必再加一层动态拆题；并发执行已有任务不等于动态生成任务。 |
| [Orchestrator–Workers](https://github.com/anthropics/claude-cookbooks/blob/bfe50e59dbb4f5546a0af9ca36ebb77e637c9ce1/patterns/agents/orchestrator_workers.ipynb) / [`util.py`](https://github.com/anthropics/claude-cookbooks/blob/bfe50e59dbb4f5546a0af9ca36ebb77e637c9ce1/patterns/agents/util.py) | `FlexibleOrchestrator.process()` 让模型提出具体任务，宿主提取并解析 XML；再以原问题、分支任务和模板所用上下文逐个调 worker。空 `<response>` 标为错误，最后返回规划分析和 `worker_results`。 | 虽然 docstring 写了 parallel，调用在普通 `for` 循环里串行执行。没有根据结果再派工或另调模型综合；综合、重试和并发是示例提出的扩展。XML 是这段代码的解析约定，不是本地只读派工的必需格式。 |
| [Async Multi-Agent Orchestration](https://github.com/anthropics/claude-cookbooks/blob/bfe50e59dbb4f5546a0af9ca36ebb77e637c9ce1/patterns/agents/async_multi_agent_orchestration.ipynb) | 固定团队由 `run_team()` 预先建立；动态版 `run_spawn_lead()` 由 Lead 请求 `create_subagents`，宿主用 `asyncio.create_task` 创建并立即返回 ID。`Hub` 用内存 inbox 和 `Event` 收信；`run_agent()` 把消息附到工具结果，没别的事可做时用 `wait_for_message` 等待。动态示例由 worker 显式发报告，Lead 可查状态、取消；结束时宿主清理任务。 | 信箱、局部回传和取消来自客户端实现，不来自模型或角色名；消息不是插入正在生成的模型调用。内存示例不提供跨进程恢复或外部副作用撤销，也不证明 Claude Research 产品使用同一实现。 |
| [Latency Pressure and Budgets](https://github.com/anthropics/claude-cookbooks/blob/bfe50e59dbb4f5546a0af9ca36ebb77e637c9ce1/patterns/agents/latency_multi_agent.ipynb) | `run_team()` 共享一个 `TeamClock`；`stamp_elapsed()` 在新请求发出前把时间附到最新消息。无时钟、时间压力句、显示共享预算是三个不同设置。此版会自动把 helper 的最终文本投递给 Lead，同一轮工具调用用 `asyncio.gather`，Lead 返回后收尾取消仍在跑的 helper。 | 显示的时长预算是软信号，不是硬终止条件；并发上限、等待超时和取消是另写的代码。示例没有测量回答质量，不支持照搬额度或保证更快。 |
| [Evaluator–Optimizer](https://github.com/anthropics/claude-cookbooks/blob/bfe50e59dbb4f5546a0af9ca36ebb77e637c9ce1/patterns/agents/evaluator_optimizer.ipynb) | `loop()` 先生成，再按原任务评估；`PASS` 才返回，否则将旧尝试和具体反馈传入下一次生成。 | 示例是 `while True`，没有独立的无进展退出分支。可借鉴按原标准定向返修，不把每份交付变成循环审核，也不拿模型的 `PASS` 代替证据。 |
| Research 示例提示词：[Lead](https://github.com/anthropics/claude-cookbooks/blob/bfe50e59dbb4f5546a0af9ca36ebb77e637c9ce1/patterns/agents/prompts/research_lead_agent.md)、[Worker](https://github.com/anthropics/claude-cookbooks/blob/bfe50e59dbb4f5546a0af9ca36ebb77e637c9ce1/patterns/agents/prompts/research_subagent.md)、[Citation](https://github.com/anthropics/claude-cookbooks/blob/bfe50e59dbb4f5546a0af9ca36ebb77e637c9ce1/patterns/agents/prompts/citations_agent.md) | Lead 按问题和依赖分配调查、收到发现后调整；worker 在明确边界内自己选工具和查询，返回来源与冲突；Citation 只为直接支持的主张加引用，要求保持报告正文不变。 | 提示词说明模型应怎样行动，不公开 `run_blocking_subagent` 的生产实现。固定人数不是通用原则，引用步骤也不能替代对主张本身的审核。 |

另外三份 Anthropic 一手资料分别回答不同问题：[Context Engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)把即时检索、结构化外部笔记和子代理压缩区分开，支持交接给高信号材料和可回查引用；[Long-running Agent Harnesses](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)用进度记录和重新核对现场接续新上下文，是编码示例，不是恢复旧 worker；[Managed Agents](https://www.anthropic.com/engineering/managed-agents)用外部会话事件日志、可替换的模型运行循环和独立执行环境实现另一层故障恢复。这些不是 Claude Research 当前内部源码，也不是项目 Markdown 记录可以提供的运行时保证。

本地对照以 [VS Code 官方 subagents 说明](https://code.visualstudio.com/docs/agents/run/subagents)和实际宿主证据为边界。该文档区分 Local 的 `runSubagent`、`agents` 白名单及嵌套设置，与 Copilot harness 的原生 `task`。同在 VS Code 不代表走同一调用路径；先确认实际选择的 harness，不能拿静态角色图或另一个宿主的成功轨迹作证明。
