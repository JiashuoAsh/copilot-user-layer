# V6 任务契约与可选预检

派工者先按[公共核心](collaboration-core.md)准备问题、必要材料和预期产物，按[路由配置](model-routing.json)中适用类型选择角色与模型。普通只读派工可用自然语言，不要求 CLI、完整 JSON 或等价的逐字段人工预检。已有明确输入来源可直接引用，不为填表虚构 revision 或研究课题。

下文 JSON 是主动使用解析器或项目既有结构化系统时的接口；其严格校验保留，但不自动变成所有模型调用的前置手续。预检不执行任务，也不是自动调度器、权限沙箱或用户批准队列。

任务身份、项目记录、单写者、版本失效、实验收据和最终验收遵循[协作协议](orchestration.md)。调用次数、调用深度、余额、扣账和续轮不属于框架契约。用户明确设置的费用、时间或资源上限仍然有效，由实际工作流遵守。

## 派工顺序

1. **先按要验收的结果辨入口**：见[入口怎么选](#入口怎么选)。入口由用户启动；同一获准入口可完成多项交付，无权的部分才交可复用材料并说明缺口，不互调、不自动升级权限。
2. **先选路径，再选角色**：固定对象、条件和交付且不需选优时直做或直派；一个可定点核实的事实就能决定比较是否成立时，先核该事实。若核后仍需要形成或比较合理选项，或一开始就是开放问题，按[多 Agent 讨论](orchestration.md#面对问题时的多-agent-讨论)首派互补只读席，不等定稿。独立交付分别派工，有依赖的只等真正前置产物。只有需要根据回传反复分派并验收整条工作线时，Context 或 Run/Auto 才派各自专用的协调者；材料多不升层。证据不足按[调查步骤](investigation.md#调查步骤)补证，不把自查当独立意见。
3. **核边、选档、交材料**：从当前角色定义的「子 Agent 路由」找 `taskType`，按[配置](model-routing.json)读取条目及档位，核对真实调用者的 `agents` 白名单、`agent` 工具和目标可调用状态。交目标、实际材料/版本、允许动作、验收和停止条件。写入或运行另交独占范围及当前 revision 的放行；普通只读不要求 JSON、release 或新建账本。
4. **回传后验收或改派**：匹配实际版本与尝试，核直接来源或产物；未达到标准则带具体缺口退回。若缺口改变了交付类别或权限，换对应角色并重新核对授权，不只升模型、不让原角色顺手补做。可取得且能改变判断才续查，过期回传不覆盖当前状态。

### 入口怎么选

| 用户要的结果 | 入口及该角色的首派表 |
| --- | --- |
| 从现象找问题，提出待检验解释、方法或设计 | [Research Explore](../agents/research/entry/research-explore.agent.md#子-agent-路由) |
| 判断已有材料支持什么，或评审已有稿件或方案 | [Research Investigate](../agents/research/entry/research-investigate.agent.md#子-agent-路由) |
| 解释跨课题通用设定，或维护公共背景 | [Research Context](../agents/research/entry/research-context.agent.md#子-agent-路由) |
| 查指定运行状态，或交已授权的运行、计算、图件、稿件改动 | [Research Run](../agents/research/entry/research-run.agent.md#子-agent-路由) |
| 明确要求在一个课题内自主决定并推进 | [Research Auto](../agents/research/entry/research-auto.agent.md#子-agent-路由) |

复合请求按依赖而非关键词排序。例如「先判断表 2 是否公平，可比才按原协议重算」：获准重算的 Run/Auto 先直派 `evidence.audit`，证据足以确认可比才交 `result.analyze`；即使已获准重算，缺证仍不能放行依赖该判定的计算。若当前只有 Investigate 入口，完成判定并回传材料，标明未重算；与该判定无关、已获准的工作继续。

### 协调者怎么继续派

[Evidence Lead](../agents/research/coordination/evidence-lead.agent.md#子-agent-路由) 组织只读证据专题；[Implementation Lead](../agents/research/coordination/implementation-lead.agent.md#子-agent-路由) 组织联动修改、派修和复验；[Experiment Lead](../agents/research/coordination/experiment-lead.agent.md#子-agent-路由) 只组织已放行的批次。三者只接 Run/Auto，不互调。叶子不派子 Agent，缺材料或越权时把缺口交直接调用者。

[Domain Evidence Lead](../agents/research/coordination/domain-evidence-lead.agent.md#子-agent-路由) 只接 Context 已划定的公共背景工作线。给定范围后，由各专题实例自主组织只读取证并回传综合；不主持 Context 的范围讨论，不写背景正文，不介入课题判断。所有协调者均不互调。

## 必要读取范围

父级传业务材料和[公共核心](collaboration-core.md)中适用的规范路径/章节；链接不要求递归通读。叶子使用父级给出的角色、档位和本题返回要求，无需重新读取路由表或了解其他任务类型。已有有效读取可复用。

使用结构化载荷时 `scope.readPaths` 包含本题材料和适用规范所在路径；`writePaths` 与动作单独声明。读路径不授予编辑、执行或运行控制权限。子 Agent 发现范围外必要材料时返回具体路径和用途，由父级在已有授权内补齐；不因未附无关规范阻塞普通读取。

## JSON 输入

对象顶层接受以下字段：

| 字段 | 规则 |
| --- | --- |
| `taskId` | 必填非空字符串。 |
| `taskType` | 必填，必须存在于路由表。 |
| `caller` | 必填真实父角色名。 |
| `role` | 可省略；提供时必须等于任务类型角色。 |
| `tier` | 可省略，使用 `defaultTier`；换档时填写非空 `overrideReason`。 |
| `harness` | 可省略，当前配置默认为 `local`。 |
| `catalogVersion` / `catalogHash` | 可选的当前配置版本和指纹；过期则拒绝。 |
| `project` | 必填绝对路径。 |
| `inputs` | 必填对象；包含配置要求的非空字符串，且必须有 `revision`。 |
| `authority` | 必填 `{source, actions}`；动作必须包含所有 required actions，且不得越过 allowed actions。 |
| `delegationAuthority` | 可选的下游动作投影；仅在目标确实能继续派工且任务类型声明允许时使用。 |
| `scope` | 必填 `{readPaths, writePaths}`；读路径非空，写路径按实际写入动作声明。 |
| `acceptance` | 必填非空字符串，写明验收条件或权威记录位置。 |
| `release` | 任务含 `edit`、`launch`、`terminate` 或 `environment-change` 时必填；纯只读/validate 不强制。 |

动作词汇为 `read`、`edit`、`validate`、`launch`、`terminate`、`environment-change`、`external-write`。词汇存在不代表当前任务允许使用；升级模型不改变角色或动作边界。

`inputs.revision` 标识任务实际依赖的材料、代码、配置、数据或方法快照。脚本检查字符串形式，父级和 worker 仍须读取引用并核对内容。验证任务的 `cwd`、`logPath` 为绝对路径，日志必须位于声明的独占写路径内；观察任务只返回状态，不写命令证据。

`scope` 是任务声明，不是 filesystem sandbox。路径检查不证明真实文件权限、授权来源、进程身份或命令副作用；父级仍负责所有权、独占写者和运行身份核对。

`Research Context` 的子任务及 `Domain Evidence Lead` 的下游均只可接受 `read`。获准的公共背景写入由 Context 自己完成，不向下转授。写入、渲染、运行、外部操作均按各自角色和授权核对，工具可用不等于授权。

## 写入任务的 release

结构化 release 为：

```json
{
  "revision": "method-r3/code-abc123",
  "conditions": "实现条件见当前 method",
  "scope": "本任务源码和独占测试产物",
  "feasibility": "既有环境可执行验证",
  "acceptance": "按项目 implementation 记录验收",
  "blockers": []
}
```

前五项为非空字符串，`revision` 必须等于 `inputs.revision`，`blockers` 必须为空。简短字符串 release 可引用已经核对过的同一放行结论，但不能由脚本证明其真实性。`experiment.retry` 不接受简短字符串或首次启动的 release；对象必须另带 `retry: {previousRun, runId}`，与 `inputs` 的旧、新尝试分别一致且两者不同。入口仍须实际核对旧尝试状态和本次放行。

`manuscript.draft` 获准落盘时，`inputs.manuscriptBase` 填主稿的绝对路径或相对 `project` 的路径，`draftPath` 填独占草稿绝对路径；预检按规范化路径拒绝与主稿同路径，不解析符号链接或核实实际文件归属。

## 报告与验收

普通报告可以使用自然语言，先给结论，再给可定位依据、来源、限制、冲突和未完成项。配置中的字段是信息要求，不要求每份报告都使用 JSON。

结构化报告共同信息为：`taskId`、`inputRevision`、`status`、`evidence`、`gaps`、`requestedModel` 和 `actualModel`。持久跟踪的返回带回派工时的同一尝试标识，不能用稳定交付名或相同输入版本替代。普通报告以自然语言覆盖本题结论、实际来源/版本、证据和缺口；已有 ID/模型记录则沿用，不为普通事实查询造字段。`actualModel` 不可见时为未知（JSON 为 `null`）；worker 自述不能证明宿主回执。不得把预检通过写成执行成功。

Paper Reader 的报告应额外覆盖 `synthesis`、`sources`、`readingCoverage`、`claims`、`limitations` 和 `uncertainties`；具体格式见 [Paper Reader](../agents/research/specialists/paper-reader.agent.md)。

### 详细报告与接收核查

Context 和 Investigate 均可直派允许的只读叶子，不互调。经 Domain Evidence Lead 的专题由该协调者先验收叶子原证，再把综合、适用条件、原证位置、异议与缺口交给 Context。已有报告先核对直接依据与前提，再按决定性缺口续查。只读角色向直接调用者回传，不写报告文件；需要持久记录时由获准入口保存。结果分析、制图和草拟按任务单独分配独占输出；任何交付不自动合入主稿。

## 程序接口

`scripts/resolve-research-task.cjs` 导出：

- `resolveTask(task, { catalog, roles })`：纯校验函数，不修改输入，不执行任务。
- `validateCatalog(catalog, roles?)`：校验当前目录、档位、动作、输入和报告要求。
- `catalogHash(catalog)`：计算稳定配置指纹。
- `loadCatalog(root?)` / `loadRoleGraph(root?)`：显式加载当前目录和角色图。

解析器仍拒绝未知角色、未知动作、越权范围、无效版本、非法 release、self-delegation、不可调用目标和不在白名单的调用。它不创建、计算或校验调用额度与委派深度。
