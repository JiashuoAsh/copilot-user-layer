# v5 任务契约与可选预检

派工者先按[公共核心](collaboration-core.md)准备问题、必要材料和预期产物，按[路由配置](model-routing.json)中适用类型选择角色与模型。普通只读派工可用自然语言，不要求 CLI、完整 JSON 或等价的逐字段人工预检。已有明确输入来源可直接引用，不为填表虚构 revision 或研究课题。

下文 JSON 是主动使用解析器或项目既有结构化系统时的接口；其严格校验保留，但不自动变成所有模型调用的前置手续。预检不执行任务，也不是自动调度器、权限沙箱或用户批准队列。

任务身份、项目记录、单写者、版本失效、实验收据和最终验收遵循[协作协议](orchestration.md)。调用次数、调用深度、余额、扣账和续轮不属于框架契约。用户明确设置的费用、时间或资源上限仍然有效，由实际工作流遵守。

## 派工顺序

1. 从 `taskTypes` 选择一个可验收交付，只读取对应条目与所选档位；配置里的输入/证据要求按本任务适用含义传递，不复制整张表给叶子。
2. 填真实 `caller`，核对当前 Agent frontmatter 的 `agents` 白名单、`agent` 工具和目标角色的可调用状态。叶子不能派工，不能伪造 `Native Agent` 或通配符角色。
3. 传递问题、必要材料及实际版本/来源、产物和完成条件。只读任务不填无关 release；写入或运行任务保留当前 revision 的最小 release、独占范围和恢复/验证条件。任务已有 ID 时沿用，普通查询不创建管理账本。
4. 按实际动作核对角色白名单、授权和范围即可；只有项目要求结构化载荷或确需程序校验时使用下文接口。不为普通查询重建全部字段，也不将 CLI 失败混同于子调用失败。
5. 接收报告后核对来源、输入版本、实际改动或运行收据，再置为 `complete`。未完成、不可访问和版本失效都保留为明确缺口。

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

`inputs.revision` 标识任务实际依赖的材料、代码、配置、数据或方法快照。脚本检查字符串形式，父级和 worker 仍须读取引用并核对内容。验证任务的 `cwd`、`logPath` 为绝对路径，日志必须位于声明的独占写路径内；观察任务只有显式 `validate` 时才可写命令证据。

`scope` 是任务声明，不是 filesystem sandbox。路径检查不证明真实文件权限、授权来源、进程身份或命令副作用；父级仍负责所有权、独占写者和运行身份核对。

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

前五项为非空字符串，`revision` 必须等于 `inputs.revision`，`blockers` 必须为空。简短字符串 release 可引用已经核对过的同一放行结论，但不能由脚本证明其真实性。

## 报告与验收

普通报告可以使用自然语言，先给结论，再给可定位依据、来源、限制、冲突和未完成项。配置中的字段是信息要求，不要求每份报告都使用 JSON。

结构化报告共同信息为：`taskId`、`inputRevision`、`status`、`evidence`、`gaps`、`requestedModel` 和 `actualModel`。普通报告以自然语言覆盖本题结论、实际来源/版本、证据和缺口；已有 ID/模型记录则沿用，不为普通事实查询造字段。`actualModel` 不可见时为未知（JSON 为 `null`）；worker 自述不能证明宿主回执。不得把预检通过写成执行成功。

Paper Reader 的报告应额外覆盖 `synthesis`、`sources`、`readingCoverage`、`claims`、`limitations` 和 `uncertainties`；具体格式见 `agents/research/specialists/paper-reader.agent.md`。

### 详细报告与接收核查

调用流程由派工者按实际问题组织，模型映射表不替代发现、深读和综合的接续判断。Context 可直接派 Scout、Reader 和 Investigate；Investigate 接到已有报告时先核对并综合，缺材料时再派定向调查。

值得保留的调查/阅读分配独占报告路径及已有授权内的写入范围。Investigate 可按 `research.investigate` 的 `allowedDelegatedActions` 投影实际下游报告写权，自己不因下游可写而取得公共正文写权。普通自然语言派工讲清来源、范围、写入条件和验收即可，不另造管理载荷；结构化任务仍按下文接口核对。未授权写入时返回完整必要分析，不阻塞可完成的只读任务。

Worker 保存详细论证，向父级返回路径、关键结论、直接证据定位、核查状态和缺口。父级核对影响结论的来源与前提后接受；未确认事实不当作下游已知事实，纠错时回查受影响结论。公共正文由 Context/当前 root 集成，工作报告保留来源与过程依据，不作为第二份持续更新的公共正文。

## 程序接口

`scripts/resolve-research-task.cjs` 导出：

- `resolveTask(task, { catalog, roles })`：纯校验函数，不修改输入，不执行任务。
- `validateCatalog(catalog, roles?)`：校验v5目录、档位、动作、输入和报告要求。
- `catalogHash(catalog)`：计算稳定配置指纹。
- `loadCatalog(root?)` / `loadRoleGraph(root?)`：显式加载当前目录和角色图。

解析器仍拒绝未知角色、未知动作、越权范围、无效版本、非法 release、self-delegation、不可调用目标和不在白名单的调用。它不创建、计算或校验调用额度与委派深度。
