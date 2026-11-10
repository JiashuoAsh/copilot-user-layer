# v4 任务契约与委派预检

每次子 Agent 委派前，派工者先读[路由配置](model-routing.json)，按本契约准备任务包，再检查实际调用边、动作、范围、版本、档位和预算。有执行工具时运行[预检脚本](../scripts/resolve-research-task.cjs)；无执行工具时按同一 JSON 配置逐项等价检查。通过条件是得到一个角色、允许的请求档位与模型、当前配置指纹及明确的验收证据要求。

任务类型、角色映射、档位、模型绑定、必需动作/输入/证据只以 JSON 表为准。任务身份与项目记录、授权继承、单写者、版本失效、预算扣账和最终验收遵循[协作协议](orchestration.md)；本文件解释预检载荷，不另建批准队列或第二套完整协议。

## 派工顺序

1. 确认一个可验收交付，从配置的 `taskTypes` 选类型，读取对应 `requiredInputs`、`requiredActions`、`allowedActions` 和 `requiredEvidence`。只读提取携带当前材料/代码/运行证据版本即可，不必填全研究方向的 release 或无关 GPU、环境信息。
2. 以真实父角色填 `caller`，查它当前 Agent frontmatter 的 `agents` 白名单及 `agent` 工具。叶子不能派工；本 CLI 只检查 delegation。用户直接选择入口是另一个事件，不能伪造 `Native Agent` 或虚构父角色来通过检查。人工入口仍遵循协议，后续真实子调用再填它自己的角色名。
3. 填输入 revision、来源、读写范围、验收和适用 release；预留本分支额度，计算 caller 从本次顶层开始的实际委派边数。默认档位不填 `tier`，覆盖时记录具体原因。
4. 执行脚本或等价人工检查。通过后父级依协议在实际委派尝试前扣账，将输出的 `role`、`requestedModel` 显式传入宿主委派工具，并把规范化 `task` 及相关协议/指令交给 worker。预检不扣账，不执行命令、模型、训练或写入记录。
5. 核对返回证据及实际输入版本，先置 `awaiting-review`；父级验收与集成后才确认 `complete`。输出缺项、版本失效、职责越界或工具失败应保留证据和缺口，再按授权安排下一任务。

## JSON 输入

对象顶层只接受下表字段。类型错误、未知顶层字段及未知 `authority` / `delegationAuthority` / `scope` / 结构化 `release` 字段都会报错；不从文本猜测或自动补授权。

| 字段 | 类型与规则 |
|---|---|
| `taskId` | 必填非空字符串；使用协议已有 task/parent 命名约定。 |
| `taskType` | 必填字符串，必须存在于配置表。 |
| `caller` | 必填真实父角色名；CLI 每次读取当前实际 frontmatter，不维护第二份调用白名单。 |
| `role` | 可省略；提供时必须与任务类型的 `role` 完全一致。 |
| `tier` | 可省略，采用 `defaultTier`；必须在 `allowedTiers` 内。 |
| `overrideReason` | 可省略；换档时必填非空字符串，解释复杂度、验收失败或关键判断依据。 |
| `harness` | 可省略，默认 `local`；其他 harness 拒绝，不能把 Local 模型参数直接移用。 |
| `catalogVersion` / `catalogHash` | 可省略；提供时分别是等于当前版本的整数、等于当前指纹的字符串。重用旧包应携带二者，缺省只能证明本次使用当前配置。 |
| `depth` | 必填非负安全整数，是当前 caller 从当前顶层起的边数；Root caller 为 0，实际子调用为 `depth + 1`，不得超过配置上限。 |
| `remainingCalls` | 必填正安全整数，不大于 `limits.callsPerRound`；是已预留、本次调用前的余额，不代表为每棵子树新发额度。 |
| `project` | 必填项目绝对路径；不自动指向个人配置目录，也不要求所有输入位于项目内。 |
| `inputs` | 必填对象。配置列出的每个输入是非空字符串；`revision` 必填。材料、命令、环境、约束或完整结构可用非空引用字符串指向既有协议/记录，无需复制全文。扩展信息也使用字符串引用。 |
| `authority` | 必填 `{ "source": "非空来源", "actions": ["read"] }`。动作唯一、显式列出，包含全部 `requiredActions`，且不得超出 `allowedActions`。来源沿用协议默认授权或真实用户授权，脚本不核实其真实性。 |
| `delegationAuthority` | 可选 `{ "source": "父级已有 grant 的来源", "actions": ["read", "edit", "validate"] }`；动作唯一，允许空数组表示无下游授权。非空时目标必须实际有非空、无通配符的 `agents` 和 `agent` 工具，每个动作同时满足 `allowedDelegatedActions`、可调用后代的任务/角色边界与剩余深度。叶子不得携带非空继承授权。 |
| `scope` | 必填 `{ "readPaths": ["/绝对路径"], "writePaths": [] }`；读路径至少一项，两组路径均为无重复字符串。直接或下游写入动作必须有写路径；协调角色可声明下游范围，纯 `read` 叶子必须为空。 |
| `acceptance` | 必填非空字符串，写明验收条件或指向其权威位置。 |
| `release` | 直接或下游动作含 `edit`、`launch`、`terminate`、`environment-change` 时必填；纯只读或仅 `validate` 不强制。接受下述非空结论或完整对象。 |

动作词汇为 `read`、`edit`、`validate`、`launch`、`terminate`、`environment-change`、`external-write`。词汇存在不代表当前任务允许使用；当前目录不为新叶子开放环境、外部写入或运行控制，也不为 Research Implementer 开放训练启动。运行者的 `edit` 仅用于任务/run-owned 记录与产物，不能据此修改方法或源码；任意类型更换模型仍受原职责限制。

`inputs.revision` 是当前任务实际依赖快照的标识。科学任务按协议携带相关 Q/H/M/P revision、材料位置、代码/config/data 指纹或其既有记录引用；代码定位只需它实际读取的版本。脚本检查字符串存在，父级与 worker 仍须读取引用并核对内容及有效性。`validation.execute` 的 `cwd`、`logPath` 另要求绝对路径，`logPath` 必须在某个声明的 `writePaths` 内。Validation Runner 的 `validate` 可在这些独占路径写命令日志和检查产物，不授予源码编辑权；命令限定为已指定、短时、CPU-only 的既有验证。

`scope` 是任务声明，**不是 filesystem sandbox**。路径检查是语法/词法检查，不解析 symlink、不证明真实文件权限、授权来源、进程身份或实际命令副作用，也不检查文件是否存在。父级分配独占写入范围，worker 核对真实路径与所有权；跨项目只读材料可以单独声明，不能由 `project` 推导隐含权限。

`authority` 仅表示本角色直接动作；`delegationAuthority` 是同包内父级已有 grant 的下游投影，不能让 Lead 自行 edit/launch，也不是新许可。catalog 的可选 `allowedDelegatedActions` 是唯一动作上限（缺省无下游动作），不自动授权。投影只沿实际白名单、可调用角色与有 `agent` 工具的中间节点传递，每层受其下游上限约束；升级档位不改变边界。Run Observer 对被观察运行及研究记录保持只读，默认 read 包无写路径；需要终端查询时可额外显式授予 `validate`，仅写命令证据。此时必填绝对 `inputs.logPath`，且须落在声明的独占写路径内；它不能写 run 状态或修改源数据。遵循适用的 stdout/stderr 日志规则（需要 workspace/output.txt 时分配独占任务工作区），不与其他分支争写。其他验证日志也须有直接或下游 `validate`；Lead 自身仅 `read` 时可承接下游验证写范围，单独声明写范围不授予动作。

例如 Root → Implementation Lead 使用 `authority.actions=["read"]`、`delegationAuthority.actions=["read","edit","validate"]`，同时给定当前已明确的写路径和最小 release；Lead → Implementer 时将适用子集放入叶子的 `authority`，不把非空 `delegationAuthority` 传给叶子。下游读写路径均须收窄到父包已授范围，release 可复用当前相关 revision 已放行的部分；不要求父级预先放行全研究方向，未就绪部分稍后另派。脚本没有父包或真实 grant 凭证，不能证明 `source` 真实性、父子动作/路径子集或 release 内容已就绪；调用双方须读原 grant 并核对，不能把预检通过当作实际执行授权。脚本不扫描或执行 `inputs.command`。

## 写入任务的 release

一句非空结论可以复用协议已有最小放行记录，例如“当前 revision 的修改范围、实现条件和验收已明确，无未处置阻塞；详见项目 implementation 记录”。这种简写不能由脚本证明 revision 相符，调用双方须实际核对。结构化形式为：

```json
{
  "revision": "method-r3/protocol-r2/code-abc123",
  "conditions": "实现条件见现有 method 当前版本",
  "scope": "本任务源码和独占测试产物",
  "feasibility": "既有环境已可执行所需 CPU 验证",
  "acceptance": "按项目 implementation 记录的验收条件检查",
  "blockers": []
}
```

六个键都必填，前五项为非空字符串；`revision` 必须与 `inputs.revision` 相同，`blockers` 为字符串数组且为空。未处置的实质阻塞先解决或返回 `blocked`，普通不确定性和未来优化按协议处理。release 是当前交付的科学/技术就绪结论，不能创造授权，也不要求额外的用户批准文件。

实验 launch/retry 必须显式有 `launch`，terminate 必须显式有 `terminate`，三者都保留 `edit` 以写任务/run-owned 产物；某个动作不能替代另一个。运行与资源条件按[实验执行规范](../instructions/experiment-execution.instructions.md)，结果归因与固定输入按[实验比较规范](../instructions/experiment-comparison.instructions.md)。父级与执行者实际读取适用指令；本契约不复制或改变 GPU 规则。重试还须提供 `previousRun`，终止须提供已核实的 `processIdentity` 和 `reason`；脚本只检查声明，实际身份核实仍是执行前义务。

## CLI 示例与验证标准

前置条件：在本配置仓库根目录使用已有、支持 `node:test` 和 `structuredClone` 的 Node（Node 18 或更新）；无需安装依赖。四个路由文件与相应角色应已一同部署，真实父角色白名单包含目标。并行部署期间角色暂缺会报错，不能绕过白名单。任务文件可位于既有项目任务目录或独占日志目录。

以下是合法的只读代码定位包；路径表示声明，执行实际任务前将其替换为本项目的真实路径和快照。

```json
{
  "taskId": "effort-a.round-1.locate-1",
  "taskType": "code.locate",
  "caller": "Implementation Lead",
  "depth": 1,
  "remainingCalls": 3,
  "project": "/work/project-a",
  "inputs": {
    "revision": "code-abc123",
    "targets": "定位 src/evaluate.py 的评测入口、调用者和现有测试"
  },
  "authority": {
    "source": "父级任务 effort-a.round-1 的项目内只读定位授权",
    "actions": ["read"]
  },
  "scope": {
    "readPaths": ["/work/project-a/src", "/work/project-a/tests"],
    "writePaths": []
  },
  "acceptance": "返回入口路径/行号、调用关系、读取范围与未解析关系"
}
```

将包存入 `logs/v4-routing-tests/task.json` 后，以下命令分别检查文件输入、标准输入和测试。主会话顺序覆盖工作区摘要 `output.txt`，再读取结果；并行 worker 使用已分配的独占任务工作区和日志，不争写父级摘要。

```sh
node scripts/resolve-research-task.cjs logs/v4-routing-tests/task.json > output.txt 2>&1
cat output.txt
node scripts/resolve-research-task.cjs - < logs/v4-routing-tests/task.json > output.txt 2>&1
cat output.txt
node --test scripts/research-routing.test.cjs > output.txt 2>&1
cat output.txt
```

成功退出码为 0，程序 stdout 只有一个 JSON 结果，stderr 为空；失败退出码非 0，stdout 为空，stderr 有 `FAIL:`。上面为人工查看而合并两个输出流；机器调用应分别采集 stdout/stderr，并检查退出码。所有测试应通过，真实角色图测试不跳过。导入脚本不会读 stdin、加载配置/角色文件或执行全框架 validator。

## 输出、验收与升级

预检输出包含规范化的 `task`、`catalogVersion`、`catalogHash`、`caller`、`role`、`requestedTier`、`requestedModel`、`delegatedDepth`、`requiredEvidence` 和 `actualModel: null`。`task` 保留原包（包括显式提供的 `delegationAuthority`）并补默认角色/档位、Local harness 和当前配置版本/指纹，余额不变；这些是预检结果，不是执行回执。指纹为配置的递归键排序 JSON 的 SHA-256（数组顺序保留，前缀 `sha256:`），不能直接用文件字节哈希替代。旧版本或旧指纹任一不符都拒绝。

`requiredEvidence` 是该类 worker 报告必须出现的字段名。共同字段说明：

| 字段 | 返回语义 |
|---|---|
| `taskId` / `inputRevision` | 原任务 ID 与实际读取的输入版本。 |
| `status` | 交付后为 `awaiting-review`；未完成说明 `blocked` / `failed` 及缺口。 |
| `evidence` / `gaps` | 可定位的事实、检查或产物证据；未取得、未验证与超范围问题。无缺口可用空数组。 |
| `callUsage` | 实际子调用/重试与宿主可取得的用量，不能把预检当作已扣账。 |
| `requestedModel` / `actualModel` | 前者来自本次预检；后者只接受宿主可核对回执，不可见用 `null`，worker 自述不能证明身份。 |

类型特有字段直接见配置：定位返回路径/行号与关系，提取返回事实/出处/未取得项，验证返回原命令/退出码/独占日志，修改返回差异/验收/偏差，科学任务返回判断依据与不确定性，运行控制返回 run/进程身份及退出证据。预检只给证据要求，不验证真实报告，也不生成通过验收的状态。

`runState` 与任务 `status` 分开。观察报告可已交付等待验收，而训练仍 running；成功启动的报告可已交付，run 仍在运行；未知退出码写明未知，不能以空字段冒充实验成功。父级按协议核对实际产物、进程和版本后决定运行与任务各自的后续状态。

经济档可因材料复杂或验收失败升档，普通档可升 critical；换档必须有 `overrideReason`，critical 任务没有降档出口。缺模型或验收失败时保留已有报告、具体缺口和预算，重新派工并扣账；不能把一条 override 当作降档许可。升级只改变能力档位，事实提取变成科学判断、定位变成诊断/设计时应更换任务类型与角色。下一任务重新采用其配置默认值。

Investigate 和 Moderator 自身保持 read，可以将上游已授予的 `validate` 收窄传给当前深度内可调用的复现专家；不能据此自行执行或获得 edit/launch/terminate。所有执行角色都遵循适用终端日志规则；缺少必要日志范围时返回具体缺口，由父级补齐，不以工具返回输出替代强制持久证据。

没有 exec 入口的派工者读取同一 JSON 表和实际 frontmatter，逐项核对输入、动作、范围、release、当前调用边、边数、剩余额度、默认档位/理由，记录采用的配置版本、可取得的指纹及人工检查依据。不能声称运行过 CLI；无法计算指纹时明确未知，旧包带指纹却无法核验时先取得核验结果。不能为运行预检扩大工具权限。requested 与 actual 始终分别记录；本地静态检查不证明实际选模、上游身份、计费或跨 harness 兼容。

## 程序接口

`require('../scripts/resolve-research-task.cjs')` 导出：

- `resolveTask(task, { catalog, roles })`：纯函数，`roles` 是角色名到 frontmatter header 的 `Map`；成功返回上述结果，失败抛 `Error`，不修改输入或预算。
- `validateCatalog(catalog, roles?)`：检查目录 schema、档位单向升级、动作子集、输入与共同证据要求；可传真实角色 Map 核对所有配置角色存在且可调用。成功返回 `true`。
- `catalogHash(catalog)`：校验后计算稳定配置指纹。
- `loadCatalog(root?)` / `loadRoleGraph(root?)`：显式文件加载辅助函数，默认本配置仓库；角色图排除 `inactive/`。纯函数单测注入 fixture，CLI 使用实际文件，不开放伪造角色图的命令行选项。

`identity`、`topic`、`objective`、`dependencies`、`workspace`、`budget`、`report` 等协议字段继续保存在已有完整任务记录里。预检载荷用 `taskId/project/acceptance/inputs/authority/scope/depth/remainingCalls/release` 投影适用信息，复杂项通过 `inputs` 的字符串引用指回原记录；不要把完整协议包的额外顶层键直接传入本 CLI。声明通过不能替代父级验收或协议的实际授权、固定输入与单写者检查。
