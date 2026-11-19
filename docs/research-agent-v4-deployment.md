# 科研 Agent 框架 v4：职责、任务契约与模型路由部署方案

日期：2026-11-11。用户已批准本方案的部署。本文是 v4 设计与实施历史，不是当前架构或待办清单；后续 v5/R13/R14 对职责、路由与证据流程作了修订。当前规则以 Agent/指南和[框架整改主稿](discussions/agent-framework-remediation.md)为准，实际部署与验收结果见[验收记录](research-orchestration-validation.md)。下文各阶段状态仅描述 v4 实施时点，不据此推断当前文件或行为。

## 1. 为什么做 major revision

原框架已经划分研究总负责人、调查协调器、两条工作线和科学专家，最终集成与版本责任并非空白。主要不足发生在角色内部：同一个文献专家既核实一条书目信息，也完成开放综述；同一个运行者既读取状态，也处理启动与重试。调用者必须同时推断任务边界、选择角色和决定模型档位，容易按角色最复杂的职责保守选模。

本次让事实提取、代码定位、运行观察、既定验证和明确修改各有独立执行入口；综合、诊断和科学判断继续由原角色负责。用户接受有价值的重复核查和协调开销，因此这里优先优化责任可解释性和选模可预测性，不以减少角色数作为目标，也不设 Flash 调用占比目标。

用户在本次部署前已确认现有行为经过验证，只是尚未更新文件。维护记录应写为“用户确认已验证，详细轨迹尚未归档”，不能继续由旧文档的缺项推断用户没有验证，也不能把用户确认改写为本轮工具实测。已有可复用证据保留；仅新增角色和改变的调用路径做增量验证。

## 2. 基线、范围与回退

- 改造前提交：`10b32695e77ffeb6fe3aab8393e708cf77d77ca0`。
- 改造前 annotated tag：`pre-agent-framework-major-revision-2026-11-11`，后续不得移动。
- 实施分支：`refactor/research-agent-v4`。
- 范围：用户层角色、共享协议、任务契约、路由配置、检查脚本、当前规范与文档，以及让新目录可发现所必需的 VS Code Agent 目录注册。
- 不迁移到其他 Agent SDK，不增设后台服务、MCP、付费资源或自动审批，不修改模型提供商、reasoning、凭证及 GPU 调度政策，不启动真实训练。

Git tag 保存仓库文件，不保存仓库外的 VS Code 用户设置。目录注册的最小改动是向 `chat.agentFilesLocations` 增加 `~/.copilot/agents/research/workers`；回退到旧版本时移除此项，其他项保持原样。回退优先在独立 worktree/分支读取基线或逐提交 revert，不使用 hard reset/clean 覆盖用户后来改动，不在运行中的实验快照上切换版本。

## 3. 借鉴的机制及本地实现边界

| 来源设计 | 本次借鉴 | 在当前宿主中的实现 |
|---|---|---|
| Deep Agents 的子 Agent 配置与上下文隔离 | 窄角色有明确输入、工具、输出和默认能力档位 | Copilot 自定义 Agent、显式派工包和返回报告 |
| Agents SDK 的 manager ownership 与程序编排 | 调用者保留验收与综合权，稳定约束可以程序检查 | Root/Lead 验收；Node 预检解析任务，不代替委派工具 |
| CrewAI 的 Agent/Task/Flow 分离 | 角色身份、具体任务、整体流程分别维护 | 角色文件、任务契约与配置、科研协作协议 |

这里采用的是设计原则，没有安装这些框架。子调用依然是一次调用、一次返回；文件不是消息总线，任务预检不是宿主全局拦截器，进程持续运行不表示 Agent 常驻。

## 4. 最终角色结构

四个用户入口保持原定位。Research Run 只推进已确认批次，Research Auto 在明确课题内按已有默认授权持续推进；Research Explore 形成构想，Research Investigate 组织科学调查与综合。主会话模型保持用户当前选择，集中路由作用于子调用。

两位 Lead 负责各自交付和验收，不承担另一个全局 Root 的职责。科学专家、Critic 保持不委派的叶子；Debate Moderator 保留有条件的有界专家委派。新执行角色也都是叶子。简单任务可由获准入口直派，不强制走满层级。

```mermaid
flowchart TD
    U[用户] --> R[Research Run / Auto]
    U --> E[Research Explore]
    U --> I[Research Investigate]
    R --> I
    R --> L1[Implementation Lead]
    R --> L2[Experiment Lead]
    I --> S[科学专家与 Critic]
    I --> D[Debate Moderator]
    D --> S
    E --> I
    E --> S
    I --> W1[Source Extractor / Code Locator]
    E --> W1
    L1 --> W2[Code Locator / Validation Runner / Bounded Editor / Research Implementer]
    L2 --> W3[Run Observer / Experiment Runner]
    L1 --> S
    L2 --> S
    R --> W1
    R --> W2
    R --> W3
```

图用于说明责任；精确允许边由 Agent frontmatter 声明，并由检查器核对。最长仍为 Root → Investigate → Moderator → 专家，共三条委派边。

### 4.1 五个新执行角色

| 角色 / 任务类型 | 默认档位 | 做什么 | 不做什么 | 交付证据 |
|---|---|---|---|---|
| Source Extractor / `source.extract` | economy | 指定材料或明确查询边界内提取事实、定义、配置、书目信息 | 开放综述、相关性排名、科学结论、外部资料库写入 | 事实/原文、精确定位、出处、未取得项 |
| Code Locator / `code.locate` | economy | 定位符号、配置入口、调用链和测试 | 正确性诊断、实现方案、源码编辑 | 路径/行号、调用关系、读取范围、未解析关系 |
| Run Observer / `run.observe` | economy | 查询指定运行身份、日志、进度、退出状态、原始指标 | 启动/终止/重试、调参、科学解释 | run 身份、观察时刻、状态、日志/产物定位 |
| Validation Runner / `validation.execute` | economy | 在指定环境执行给定短时 CPU 验证命令 | 自选测试集、源码修复、依赖安装、GPU/训练启动 | 原命令、退出码、独占日志、检查结果 |
| Bounded Editor / `edit.bounded` | economy | 已明确语义、指定路径、有现成验收的修改 | 自行设计方法、改协议或解决复杂状态问题 | 差异、验收结果、偏差、剩余缺口 |

小改动按语义而非行数界定。修改两行预测/更新顺序可能具有重大科学含义，必须交给 Research Implementer；修改很多处已明确的文字不一定需要科学判断。Validation Runner 运行检查，不决定这些检查是否足以支持科学主张。

Code Locator 接管科研链路中的常规定位；普通工程仍可使用 Native Explore。Source Extractor 的检索边界要明确，不把“调查整个领域”伪装为经济档提取。Run Observer 只观察父级指定的运行，不扫描无关 GPU 或处置进程。

运行观察对目标运行和研究记录只读。纯 read 包不写文件；终端查询按通用规则需要日志时，另显式授予仅用于命令证据的 `validate` 和独占 `inputs.logPath`，不授予 edit/launch/terminate。这样既保留查询证据，也不通过角色文档豁免全局终端日志要求。

### 4.2 原角色的默认任务与决定权

| 角色 | 默认档位 | 责任 |
|---|---|---|
| Implementation Lead | standard | 接受科学条件，制定技术拆分与集成方案，验收实现 |
| Experiment Lead | standard | 将固定协议组织成批次，管理运行证据与结果解释 |
| Literature Scout | standard | 文献覆盖、相关性、研究脉络及综合 |
| Reproducibility Engineer | standard | 方法到实现要求、状态/信息条件、可行性与复现风险 |
| Research Implementer | standard | 需要技术判断的研究实现与修复 |
| Experiment Runner | standard | 已授权启动、重试及身份核实后的进程处置 |
| Experiment Designer | critical | 对照、测量与判别性实验设计 |
| Evidence Auditor / Critic | critical | 独立证据审计与关键审查 |
| Debate Moderator | critical | 符合条件的重要争议主持 |

科学条件和实现要求由复现专家提供，具体技术方案及实现验收由 Implementation Lead 负责；Designer 提供实验设计，Experiment Lead 负责批次和协议一致性；方法/协议最终采用和共享记录集成归 Root。协作中的重复检查可以保留，但最终接收者不能模糊。

专家可以自行完成与当前判断紧密关联的局部取证。可预见、可共享的较大提取任务，由 Root/Lead 先交给执行角色。专家遇到超范围缺口时返回具体取证请求，父级派发后携带旧分析和新证据重新调用专家；这是新调用，继续扣账，不假定原 worker 能续接。

## 5. 任务与选模如何分开

[路由配置](../research-guides/model-routing.json)是任务类型、允许角色、档位与本机精确模型绑定的唯一机器可读表。[任务契约](../research-guides/task-contracts.md)解释字段和验收语义；[协作协议](../research-guides/orchestration.md)维护授权、版本、所有权和流程。角色文件不写物理 `model:`，避免机器绑定散落在二十份角色文件里。

派工者先选择任务类型，再使用对应角色和默认档位。覆盖默认档位需要具体原因，覆盖不能突破角色、动作或调用白名单；升级模型不获得新权限。关键任务直接选 critical；不要求依次尝试所有档位。验收失败时保留结果、证据和具体缺口，再升级或换到有判断职责的角色；下一任务重新使用其默认档位。

经济档角色允许因文本复杂度或验收失败升级模型；从“提取事实”变成“判断科学含义”必须改派对应专家，即使当前执行模型已经升级。critical 任务不能仅凭一句 override 原因降为普通审查；关键模型不可用时保留未完成状态，继续独立工作。

## 6. 预检如何使用与不能保证什么

[预检脚本](../scripts/resolve-research-task.cjs)读取任务 JSON 和集中配置，验证任务类型、调用者白名单、角色、输入字段、声明动作/范围、默认档位/覆盖理由、输入版本、剩余配额与当前深度，返回角色、精确 Local 模型参数、配置版本/指纹和证据字段。

脚本只解析和检查，不调用模型、不运行任务、不修改账本，也不能核实声明权限是否真的来自用户或所有路径是否安全。父级在派发前实际扣账并显式调用 `runSubagent`。输出的 requested model 不是实际模型回执。

有执行工具的入口可在仓库根目录运行 `node scripts/resolve-research-task.cjs /absolute/path/task.json`。无执行工具的 Explore/Investigate/Experiment Lead 直接读取同一份配置和任务契约，做等价检查；不因缺少 Node 或执行工具而请求扩大权限。手工检查应记录所用配置版本、调用边与选模原因，不能声称已运行脚本。

本次不增设 LLM 选模角色、全局 Hook、调度服务或自定义 frontmatter。静态检查核对配置与 Agent 文件一致；没有 Hook 的正常调用仍可能旁路预检，因此完成报告不能使用“全局硬路由已生效”之类说法。

## 7. 轻任务也有契约，但不携带无关全案

每个任务都有身份、项目、任务类型、输入版本、授权来源/动作、读写范围、验收和调用信息。只读提取无需填写 GPU、环境准备和全研究方向 release；源码编辑与实验执行保留当前 revision 的 release、独占写入、固定输入等适用字段。

共同返回 task ID、实际输入版本、证据和缺口；执行任务返回命令/退出状态，分析任务返回来源及判断依据。子任务报告进入 `awaiting-review`，父级验收后才 complete。运行状态与任务交付状态分开：观察报告完成不表示被观察的训练已经完成。

例如“定位评测入口”应返回文件和调用关系；发现时序歧义就把它列为问题，不顺手修复。Implementation Lead 收到定位证据后决定需要复现核查还是实现任务；Implementer 返回修改和测试；如需独立重复执行，交给 Validation Runner；Root 决定如何更新共享研究记录。

## 8. 预算、并行与授权

默认每轮从六次提高到十二次，包含 Lead、叶子、失败和重试，不给每个子树另发十二次。Root 预留不重叠额度，分支结束回收余额。额度属于指令约束，不是服务商账单或宿主硬限制。

独立且输入就绪的分支在宿主支持时批量并行；同路径写入串行或使用独立 worktree。单轮耗尽先综合，由 Root 在授权内决定下一轮；用户明确总调用/费用/时间上限跨轮累计，达到后停止对应动作。Run 与 Auto 的目标和授权差异保持不变。

GPU 归属、显存、堆叠、留卡和巡检规则继续只引用用户级实验执行指令，不在新角色中复制。新角色不产生新的训练授权，也不借框架验证启动真实实验。

## 9. 文件组织与部署顺序

| 阶段 | 文件与动作 | 可回退交付 |
|---|---|---|
| A：文档与路由 | 本文、`model-routing.json`、`task-contracts.md`、resolver 与测试；配置先只启用存在的角色 | 文档和可测试预检，旧架构仍可工作 |
| B：执行层 | `workers/` 下五个新角色，迁入 Implementer/Runner；修改入口/Lead 白名单、旧角色边界、目录注册和检查器 | 新执行角色已可发现，科研定位不再依赖内置 Explore |
| C：集成与收口 | 共享协议 v4、记录模板、当前总规范、旧规划入口、验收记录与静态契约 | 一致的当前规则与变更验证证据 |

迁移后 `specialists/` 只保留四个科学专家，`workers/` 包含七个执行角色。`inactive/` 不注册，Method Lead 不重新启用，Critic 仍在 `core/`。

阶段提交时不启用指向不存在角色的路由；若某阶段无法独立保持结构检查通过，相关契约和角色激活放在同一提交，不制造人为“绿灯”或弱化原测试。

## 10. 验证与维护

1. 使用现有 Node，无新增依赖。运行 `node --test scripts/research-routing.test.cjs`，覆盖真实任务解析、类型/角色不匹配、父级禁用边、零预算、深度、缺输入/验收、越权动作、缺 release、非法降档、升级理由和非 Local 宿主拒绝。
2. 运行 `node scripts/validate-research-framework.cjs`，覆盖当前目录、图、叶子权限、配置与描述指针、本地链接和旧实验/学术入口等契约；保留既有负例。
3. `node --check` 检查脚本语法，`git diff --check` 检查差异，编辑器诊断检查相关文件。
4. 独立审查角色边界、机器配置与正文一致性、旧职责迁移完整性及验证范围；修正实质问题后复查。
5. 新发现角色若当前会话目录未刷新，通过可用宿主做最小安全调用，或明确记录需新会话发现；不临时扩展角色工具、改名字重试或让用户反复手测。已有行为验证不重跑整套。

终端 stdout/stderr 覆盖工作区 `output.txt` 并实际读取。并行 worker 使用各自获准日志，不能争写父级 `output.txt`。科学正确性、真实 provider 身份、计费、跨宿主兼容性不由上述静态检查证明。

后续换模型只改集中绑定；新增任务类型同时补默认档位、允许角色、动作、输入与证据要求及针对性测试；新增角色同时检查发现目录和调用图。历史验收不改写，新增结果按日期追加。完成后在本分支提交并创建独立版本 tag，原基线 tag 保持不动，不自动推送。

## 11. 实施记录

- 2026-11-11：用户要求详细方案入库并开始部署；已从基线建立实施分支，本文先行落盘。
- 2026-11-11：A/B/C 文件均已实施。集中路由、resolver、七个 workers、全部相关调用者/专家、协议、模板和当前总规范完成集成；外部 VS Code 用户设置增加 workers 目录注册。为保持精确角色图与任务契约同时有效，将依赖的激活改动合并提交，不制造指向缺失角色的中间版本。
- 实际验证：102 项路由测试全部通过，框架 23 个负向检查通过；三个脚本语法、差异空白及相关编辑器检查通过。五个新角色均用 Flash 显式请求完成最小隔离样例，父级核对证据。两轴独立审阅提出的配置同源负例、验证授权投影和日志出口问题已修正；最终独立复查因服务流中断未返回，父级以源码复核和回归测试收口，详情与边界在[验收记录](research-orchestration-validation.md)。
- 发布策略：本地实施分支的一致提交及 annotated tag `research-agent-v4.0.0`；原基线 tag 不移动，不推送。Git 保存提交和标签的实际指向，本文不自引用尚未生成的提交哈希。回退除仓库版本外，需单独移除本轮新增的外部 workers 注册项。