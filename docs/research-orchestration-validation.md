# 科研协作交付与验收

以下条目按日期和版本记录当时证据。早期配置和运行观察不构成新版本的验收；当前状态见[用户层规格](../COPILOT_USER_LAYER_SPEC.md)。

## 2026-12-24 V6 Context 证据依赖与独立综合

**静态回归**：`node --test scripts/research-routing.test.cjs` 通过 19 项；`node scripts/validate-research-framework.cjs` 通过，含 12 个领域工作流和 7 个材料负例。覆盖同题独立综合、成稿阅读与回源分工、原证片段回传、依赖重评、部分泄题模式和更正读数。`git diff --check` 通过，另查未跟踪文件的可见性、空白和末尾 LF。编辑器仍将 Context 的三个既有章节链接报告为文件缺失，已核对 `orchestration.md` 与 `task-contracts.md` 中的对应标题。

**维护会话演练**：按[评分规程](context-eval/protocol.md)的四种材料范围分别让独立只读子任务判读。加入 K12 同号表和 K17 置信度干扰后，四份报告分别指出缺证、Q 上反向差异、更正后 K17 无法比较、R6 提供局部支持，均保留流平均事实。另两位读者在有无子集构成前提时分别回答「不覆盖高噪声」和「无法判定」。一次无论文种子的公开检索定位了两篇校准工作，已核对原文版本、表 1 及图 2 对应论述。

**未验收**：上述子任务受简报范围约束，未物理隔离或匿名投放，不能当作正式盲测。未从目标用户入口实际验证自主拆题、双专题逐级回传、独立评分、跨会话写入与纠错恢复，也未比较不同框架版本的研究质量。仍需在装载目标配置的独立环境中由用户启动 Research Context，按规程重复测试。

## 2026-12-23 V6 Context 两阶段专题委派

**静态验证。** `node --test scripts/research-routing.test.cjs` 通过 19 项；框架校验识别 26 个角色、9 个派工者；`git diff --check` 与新增角色的末尾换行和空白检查通过。正例覆盖 Context 的范围质询、只读专题及专题下的四种证据动作；反例覆盖跨入口误派、协调者互调、伪造白名单及直接或转授的越权动作。这些检查验证配置和结构化预检，不是宿主权限拦截。

**待验收。** 未从目标 VS Code 入口启动新版 Context。用 [架构稿 §8](discussions/agent-collaboration-v6-architecture.md#8-收敛现有框架与验收) 的短查、开放调研、迟到前置证据三个场景，核对实际首派、原报告交换、一级按发现继续派工、逐级回传及最终保留来源限定。不以旧轨迹、静态校验或维护会话的 Critic 审阅证明新版已运行。未改全局设置，未执行实验。

## 2026-11-21 V6 R9 角色级派工

**配置与回归。** [派工索引](../research-guides/task-contracts.md#派工顺序)链接到五入口和三协调者的本地路由；叶子不派工。用已有 Node.js，在用户层根目录运行 `node --test scripts/research-routing.test.cjs`、`node scripts/validate-research-framework.cjs` 和 `git diff --check`。18 项回归、框架及差异检查通过；新增静态检查核对八张表的任务类型覆盖，并拒绝缺表、漏重试、越权启动和叶子派工四种变异。没有修改模型、白名单或授权。

**桌面复核。** Critic 指出只列候选不应要求排序、缺解释不必搜论文、批次恢复时不能因回执缺失就再启动；三处已在角色定义中收紧。这次没有从新版 VS Code 入口实际运行自然语言派工；[验收案例](discussions/agent-collaboration-v6-architecture.md#8-收敛现有框架与验收)中的真实首派、续查、分支阻断和两轮讨论仍待调用轨迹核验。

## 2026-11-21 V6 R8 面对问题时的讨论

**配置与回归。** [讨论协议](../research-guides/orchestration.md#面对问题时的多-agent-讨论)在五个入口接通；开放问题或有实际取舍时先讨论、形成和改进选项，再给首选和改判条件。维持原权限和角色图。使用已有 Node.js，在用户层根目录执行 `node --test scripts/research-routing.test.cjs`、`node scripts/validate-research-framework.cjs` 和 `git diff --check`，以 18 项回归和所有本地检查通过为准。新增五入口指针反例检查，派工回归覆盖五个入口各自的只读组合，包括 Context 无待审主张时的提取席，以及 Run 无现成修法时的定位席；这些是配置可达性检查。

**独立审阅与调用。** Critic 只读复核发现 Context 无具体主张时不能强派 Auditor、Run 不能等修法已成形才触发；已修订入口、派工表及对应回归。维护调用时宿主报旧关键档模型名不存在，也未将旧普通档名列为可用。使用同一 `ddt-gpt-pro` 渠道的 `gpt-6.2-astra` 请求 Critic、`gpt-6.2-sol` 请求 Paper Reader，均成功返回。两处精确名称已同步到[模型目录](../research-guides/model-routing.json)，经济档、全局设置和渠道未改；无独立后端回执，不据此推断成本、协议或全路径可用性。

**证据边界。** 独立审阅是桌面核查，两次有效调用是命名和返回试验，没有从新版 VS Code 入口启动完整讨论。实际自动触发、两轮改进与计票行为仍须以入口调用轨迹验证。区分短查与讨论的对照见[架构稿 §8](discussions/agent-collaboration-v6-architecture.md#8-收敛现有框架与验收)。

## 2026-11-20 V6 R7 三席讨论

**R7 当时配置。** [协作协议](../research-guides/orchestration.md)部署了默认三席、先独立判断再交换原报告、只在符合条件的两项调查之间用严格多数排序。主 Agent 不投票，关键异议未解决不得计票或放行依赖动作。R7 的触发和计票范围已由 R8 更新；当时沿用原角色白名单和模型目录，不新增运行时。

**本地回归。** 在用户层根目录使用已有 Node.js，执行 `node --test scripts/research-routing.test.cjs`、`node scripts/validate-research-framework.cjs` 和 `git diff --check`；以 18 项回归通过、框架检查和差异检查退出成功为准。新增用例读取磁盘角色图，核对各三席组合由不同的只读叶子承担、无下游委派，并拒绝 Evidence Lead 委派实验设计。这不是自然语言自动选路或计票行为测试。

**实际调用。** 维护会话用 `smoke-r1` 合成材料直接调用 Research Questioner、Experiment Designer、Evidence Auditor，两轮共六次。首轮调用分别提交同版本原证，提示词未含其他报告或主持偏好；第二轮逐席提交三份原报告和故意设错的「改缓存减少遗忘」草案。`P0.protocol` 的 `revisit=false` 与 `P0.log` 的 `no old return` 共同否定了用这批材料判定旧场景遗忘的前提。主持者保留「在可比条件下，切换初段的额外下跌能否复现」作候选；后段是否收敛另问，不把一次同分当成等效。没有可计票的二选一调查项，本次未计票、未定题、未启动实验。调用未指定模型，实际模型无独立回执，不算模型档位验收。

**待验收。** 维护会话的六次直接调用不证明新版 VS Code 入口已重载后自主派工，也不证明宿主强制隔离首轮上下文或拦截越权。真实入口轨迹还需覆盖 [架构稿 §8](discussions/agent-collaboration-v6-architecture.md#8-收敛现有框架与验收)的严格多数、弃权、缺回传和票数与反证冲突；当前样例只验证了原报告传递和不具备计票资格时的收束。

## 2026-11-20 V6 科研角色与派工重构

[V6 R6](discussions/agent-collaboration-v6-architecture.md) 已写入本机用户层。角色文件是宿主白名单，任务契约决定首派，调查指南决定续查和停止，路由配置绑定任务、动作及模型档位。旧 Debate Moderator、Bounded Editor 和 Method Lead 已移出角色目录。未新增 Agent 运行时，不修改全局模型或实验调度规则。

**本地验收。** 在有 Node.js 的用户层根目录运行 `node --test scripts/research-routing.test.cjs`、`node scripts/validate-research-framework.cjs`、`git diff --check`，以全部退出成功为准。路由回归 16 项通过，框架校验覆盖 25 个角色。另逐边核对架构表与磁盘 frontmatter，74 条调用一致；确认新增角色、调查指南和归档未被 Git 忽略。用例区分只读调查与写入、仅制图与重算、首次启动与另行放行的重试，以及草稿与主稿同路径；机器检查仅验证声明和配置，不是权限沙箱。

**宿主待验收。** 当前测试未从新版 VS Code 入口实际发起调用。新会话用合成材料检查两个动作即可开始：从 Run 查指定 run，应直派 Run Observer 且不启动；从 Run 委派 Evidence Lead，其应在允许范围内调 Evidence Auditor 并原路回传。进一步按架构稿的对照案例检查两轮原始回传、关键异议及独立批次不受阻断。仅出现角色名称或成功运行可选预检，都不能替代真实调用轨迹。未运行实验。

## 2026-11-20 V5 研究协作重构

用户已授权在 `refactor/research-agent-v4` 实施 [V5 整版重构](discussions/agent-collaboration-v5-04-execution.md)。当前为候选配置：复杂任务先定总问题、工作线和实际依赖，简单任务可直做或直派；主代理负责跨线综合，有界工作线负责人据证据自主续查。Explore 按可信背景比较候选，Context 维护中立公共背景。Run/Auto 与 Experiment Lead 只让必要校验阻塞依赖它的实验，结论核验及无关检查分别后置或省略。接续复用现有记录，以交付、规格 revision 和逐次唯一的尝试标识区分新旧返回，不新增调度器。

入口文件名与角色身份对应：`research-investigate.agent.md`、`research-run.agent.md`、`research-auto.agent.md` 替换旧 basename；同一注册目录内五个入口的 frontmatter 均与基线 `af59f20` 等价。模型目录、实验执行与比较指令未变。未修改宿主注册设置、提交或发布；候选文件位于本机用户层目录，不能由此推断宿主已重新加载，也不能推断重新发现后仍运行旧文件。

**已验证。** 从用户层根目录运行 `node scripts/validate-research-framework.cjs`、`node --test scripts/research-routing.test.cjs`、两个改动脚本的 `node --check` 和 `git diff --check`，结果通过；路由 **11/11 通过，0 失败、0 跳过**。框架检查覆盖 22 个 Agent、7 份指令及所列文档/链接，含入口文件名与角色名错配的反例。一次独立 Critic 审阅实际返回，发现旧预检放行 Context 执行、同规格重派身份不清晰及 Investigate 旧分波措辞；父级修正并回读。新增用例在修正前因未拒绝越权包而失败，修正后拒绝 Context 直接及转授的 `validate`，保留独占报告写权及 Run 的相关验证能力。该用例验证的是声明包预检，不是运行时权限拦截。

**未覆盖。** 当前会话能调用可见的 Critic 做独立审阅，不能代替从目标 VS Code 角色选择器启动新版入口。尚未确认目标会话加载了新版文件，也未取得从宽泛问题主动派工、工作线嵌套及依证据改判、跨会话迟到返回处置和同步宿主排程的运行证据。P-007 待补的是运行证据，不是用户手动切换某个「默认版」；按现有证据只说明配置已改、静态检查通过，不作运行验收通过或科研效果声明。未做付费评测、训练或 GPU 查询，也不要求用户逐项手测。

**回退。** `af59f20` 是本轮开始前的已提交基线，不是原有未提交内容的全部快照。若回退，用 Git 对照并仅还原本轮相关文件/改动：三份入口恢复原 basename，同时恢复检查器与当前导航；规则、解析器和文档按对应差异还原。保留原有用户改动、讨论原话、项目记录与活动运行，不整仓重置，不中断健康进程。

## 2026-11-19 Research Context 工作流重构

将 Context 入口从以角色为主的派工表改为问题驱动的工作线流程：确定交付问题、划分可独立验收的工作线、指定负责人、根据返回结果调整调查，最后由 Context 综合核查并写入公共正文。明确边界清楚的取证/深读可直派专家；需要在发现、选材、深读和比较间持续决策的专题可整体交给 Research Investigate，由其负责该专题的计划、续查和综合。Context 保留全局综合、决定性来源核查及公共正文集成；Investigate 不设为必经层，也不强制嵌套。

更新范围包括 Research Context、Research Investigate、领域背景指南及框架静态契约。验证器现在检查工作流结构与专题责任归属，不再绑定旧标题/措辞。

本地验证：`node scripts/validate-research-framework.cjs` 通过；`node scripts/research-routing.test.cjs` 通过 **10/10**；`git diff --check` 通过；四个改动文件的编辑器诊断无错误。框架验证当次检查 22 个 Agent、7 份指令、53 份文档及 318 个本地链接，并明确不测试实时嵌套或科学效果。

验证边界：这些结果证明静态结构、路由回归和文档引用符合检查项，不证明运行中的 Context 会将适合的专题交给 Investigate，也不证明真实研究质量改善。后续以自然发生的完整领域任务观察工作线负责人、补查决策和最终综合；不为验收强制调用次数或额外角色。

## 2026-11-15 R13：统一证据流程、领域结构与默认调用流程

用户批准五项方案后，本轮已将统一领域知识库结构、统一证据闭环、Context 主持的默认子 Agent 分工、结果驱动的补查/返修，以及关键前提核查和纠错依赖回溯写入本地 Agent 与指南。Context 可直接组织 Literature Scout、Paper Reader、Research Investigate，并按需调用 Evidence Auditor 或 Reproducibility Engineer；Investigate 不再是所有任务的必经中间层。领域背景采用 `context/README.md` → `context/<domain>/README.md` 及固定职责文件，其他代码库未迁移。

实际验证：在工作区运行 `node scripts/research-routing.test.cjs` 和 `node scripts/validate-research-framework.cjs`，标准输出与错误输出覆盖到 `output.txt` 后回读。路由测试 **10/10 通过，0 失败、0 跳过**；框架验证器通过，新增五项反向变异能分别拦住移除默认流程、改变 `topics/` 位置、移除关键前提直接来源核查、恢复任意小库合写和恢复局部提问免检等回退。未新增依赖。

这些是文本、配置和静态合同检查，不是科研行为质量验收。未运行付费子 Agent、行为矩阵、provider 重测、科研实验或 GPU 查询；真实调研是否形成跨论文专题论证，仍需后续自然任务验证。Q-003 的 Auditor/Critic/Debate 整体调度方案仍待确认。

## 2026-11-15 R7：近期覆盖、按需加载与遗留清理

用户在[整改主稿](discussions/agent-framework-remediation.md)批准 Q-002、Q-004 并授权继续推进，原话已[归档](discussions/archive/agent-framework-remediation.md#r6r7近期窗口与按需加载获准推进)。Q-003 未明确批准，仍待确认；Auditor 操作解释已解决，不扩大为其他方案或实验授权。

### 实际配置变更

- [近期文献规则](../research-guides/literature-rules.md#近期文献覆盖)采用检索截止年份减二的 1 月 1 日至截止日，例如 2024-01-01 至 2026-11-15；Scout 将主题/同义词检索与相关官方论文集、录用列表或期刊在线记录补查结合，区分日期/版本并报告真实覆盖和缺口。局部问答不重复全领域补查。
- 新增[公共核心](../research-guides/collaboration-core.md)，活动角色按任务选读指南/协议章节。派工者读取当前类型、档位和模型规则；叶子使用父级给出的选模及返回要求，不通读整个路由目录/契约。保留写入、Auto 继承授权、实验执行/比较的明确触发与读取入口，未改授权正文或 GPU 策略。
- 普通只读派工可用自然语言，不强制完整 JSON、CLI 或逐字段人工预检；[严格解析器](../scripts/resolve-research-task.cjs)接口保留，写入/运行任务仍须核对实际范围、revision、release 和身份。移除 Lead、Moderator、模板及总规格中已知的默认额度、分支预留、扣账和固定人数条款，用户明确限制仍有效。
- 五个科学专家可写父级指定的独占报告，默认仍为读取；映射增加可选 `edit`，Investigate 可转交既有报告写入授权但自身直接动作仍为 `read`。公共研究正文由 root 集成，专家不能因此改源码、运行实验或写外部资料库。语义范围是指令约束，不是文件系统沙箱。
- Scout、Auditor、Designer、复现专家和背景指南的深读执行职责指向 Paper Reader；`paper-reading` 保留原方法与按需参考，没有为“精简”删除必要科学检查。入口、规格、蓝图和体验指南同步。

### 本地证据与验证方式

前置条件：已有 Node，无新增依赖。在用户层根目录执行 `node --test scripts/research-routing.test.cjs`、`node scripts/validate-research-framework.cjs` 和 `git diff --check`，stdout/stderr 覆盖到 `output.txt` 后实际读取。检查标准是相关断言通过、图和指令/引用合法、无差异空白错误；不调用付费模型。

当前路由回归 **10/10 通过，0 失败或跳过**；新增用例覆盖五个科学专家报告写入是可选动作，缺路径/release 拒绝、具有分配信息可解析，以及 Investigate 可转交报告授权但不能获得直接编辑。原有角色白名单、模型、CLI、动作和 release 回归保留。静态检查通过 22 Agent、7 指令、53 文档和当次 312 个本地文件链接；新增分层加载负例覆盖叶子误加载目录、缺公共核心、缺近期窗口/Scout 指针、恢复旧额度。链接数随本段文档同步增加，不把数字作为质量指标。

实际修正过程：增加专家编辑工具时，三个多行 frontmatter 的 `edit` 项缩进错误，导致真实角色图和六项回归失败；首次缩进补丁未改变实际文件。对照磁盘/编辑器确认后完整改为仓库已有的单行数组，原检查随后通过，未放宽 parser 或删除断言。总规格 EOF 空行的多次补丁未生效，停止重试后取得用户明确授权，通过终端仅规范化尾部换行，`git diff --check` 随后退出 0；公共核心的终止换行也已回读确认。

文档收尾核对：归档含 29 条用户原话，原始 14 条的 SHA-256 保持 `4765887d6d61d6e1c8ffbfc60d5d92ea3698e69da087a7ff9534baa50976e2f3`；主稿仅留 Q-003 的一条未决评论，Q-002/Q-004 标为已批准。重点文档的本地链接/章节锚点均存在；公共核心可被 Git 收录。文档同步后的静态检查通过 22 Agent、7 指令、53 文档和 318 个本地文件链接，相关脚本、配置、角色及文档的编辑器诊断无错误。上述数量是本轮检查快照，不替代真实体验。

### 覆盖边界

未进行付费子 Agent/行为矩阵、provider 重测、科研实验、GPU 查询、依赖安装、宿主设置变更或提交推送。目录映射、frontmatter 和指针检查不证明角色会正确执行规则，不证明真实上下文节省、近期论文完整召回、报告实际落盘质量或科研效果。已有会话不会因文件更新自动卸载旧上下文；新任务使用更新后的角色文件，真实体验按[用户指南](agent-framework-user-testing.md)收集。历史条目保留当时口径，不能据此恢复已删除配额。

## 2026-11-13 Research Context 部署

用户明确批准部署 [01 领域公共背景](discussions/agent-collaboration-v5-01-context.md)。新增用户手动入口 [Research Context](../agents/research/entry/research-context.agent.md)与[公共背景指南](../research-guides/domain-context.md)，更新项目记录、文献规则及协作协议的领域分支，不要求候选课题、brief 或 proposal。没有部署 02—04 的选题/执行重构，也没有在个人配置目录建立领域知识库。

入口沿用用户当前主模型，只可委派六个现有只读调查角色，不调用实现、实验、总协调器或另一个用户入口。不新增 `research.context` task；集中配置新增 `callerActionLimits`，将 Context 的直接下游与继承 grant 收窄为 `read`，其他入口原有复现验证能力保留。模型绑定、调用预算、provider、审批、Hook 和 GPU 规则不变。配置指纹随新字段改变，旧 hash 包需重新预检。

### 检查与审查

修改前框架及 121 项回归通过。新增两项路由回归，覆盖真实 Context 调用白名单、手动可见性、无执行工具、拒绝实现/实验角色、复现专家 `validate` 拒绝而 Explore 同包允许、调用方 schema 和下游 grant 上限。独立 Critic 发现最初仅正文禁止复现验证、预检未拒绝，修正后定向只读复核未见剩余实质缺口。当前 catalog 指纹为 `sha256:eeb185348d1406e4d6b458c8bf3e1a3281d47a9a449c8a22a857e18dc96e1caa`。

增加 schema 后曾有一项旧测试因错误优先级改变而失败；将调用方角色校验放到任务角色校验后，保留原断言，未删弱测试。最终在根目录运行 `node scripts/validate-research-framework.cjs` 和 `node --test scripts/research-routing.test.cjs hooks/research-observer/observe.test.cjs hooks/research-observer/summarize.test.cjs`，stdout/stderr 写 `output.txt` 并直接回读。2026-11-13 09:27:52 UTC 的新鲜日志确认框架通过，**123 项通过、0 失败、0 跳过**。文档收口后框架通过 21 Agent、7 指令、51 文档和 294 本地文件链接；三份脚本 `node --check` 通过，相关编辑器诊断无错误，11 条原评论 SHA-256 保持不变。静态 parser 仍只覆盖仓库使用的 frontmatter 子集。

### 有限提示词行为试用

隔离子调用实际读取新入口、四份基础指南和两份本地材料，执行“解释 CMTTA 核查清单与领域综述的区别，为什么不能凭清单认定瓶颈”的只读任务。没有候选课题，也没有要求创建 topic/brief/proposal、选题排序、提出新方法或实验构想；没有联网、写文件或执行代码。报告准确区分规则清单、设计讨论和实际领域证据，保留不能据此判定瓶颈的限制，父级已核对。

该调用是加载已部署文件的行为试用，**不是通过用户角色选择器启动的 Research Context**，不冒充产品发现、实际工具白名单、完整文献调研或真实模型身份验证；actualModel 未取得独立回执，仍未知。没有为了绕过手动入口而将它改为可委派角色。

### 使用与未覆盖

在支持当前 Agent 文件的用户会话选择 Research Context，给出领域和目标项目/领域库即可；无需候选课题。入口写在已有 `agents/research/entry/` 下，无新增注册目录；本轮未改 VS Code 设置，未取得本机有效设置合并与选择器实时刷新证据。如果菜单尚未发现，可重新加载窗口后核对。实际领域库布局由任务确定，不从个人配置目录推断项目。

尚未验收：选择器发现、实际从该入口启动、开放文献覆盖质量、多会话真实交接/并发、图渲染和完整背景库写入。共享文件不是消息总线、锁或沙箱，预检不是全局动作拦截。后续使用中按实际任务取证，不将这些未覆盖项转成反复要求用户点击的检查队列。未安装依赖、启动训练、查询 GPU、提交或推送。

## 2026-11-12 父子任务读取范围与轻量观测部署

用户批准[讨论定稿](discussions/agent-runtime-contracts.md)中的 P-004 及轻量观测，随后授权无待定项时直接部署。全部评论与批准保存在[讨论历史](discussions/archive/agent-runtime-contracts.md)。本轮由 Native Agent 负责工程交付，不把实现委派作为科研实验或新增运行许可。

### 实际改动

- [任务契约](../research-guides/task-contracts.md#必要读取范围)补充相关目录与必读规范随包列入、目录外缺项由父级补齐、Lead 不超上游授权、读取与执行分别授权；定位包示例补齐必读路径。协作协议只增加入口与简短说明，不各角色复制规则。
- [报告要求](../research-guides/task-contracts.md#报告与验收)明确先结论后依据、压缩重复过程、保留反对证据和未完成事项；自然语言满足普通报告要求，结构化仅针对真实程序消费者。
- [探针](../hooks/research-observer/observe.cjs)仅为明确原生子调用采集有限请求角色、模型和独立任务标记，不保存原始提示、命令、结果。保留显式启用、私有日志保护和 `{}` 空决策。
- 新增[摘要 CLI](../hooks/research-observer/summarize.cjs)及回归：同会话调用 ID 配对，可选与 resolver 原输出按唯一任务 ID 比较；重复、重试、缺字段和冲突明确显示无法核对。工具事件的调用者父字段与被调子级身份分开，不猜父子树。
- [说明](../hooks/research-observer/README.md)集中维护启用关闭、任务标记、保存预检结果、摘要命令和验证边界。无新增依赖、hash、前置拦截、全局 Hook 或模型设置；现有角色工具及路由不变。

### 验证证据

使用既有 Node，根目录执行 `node scripts/validate-research-framework.cjs`，以及 `node --test scripts/research-routing.test.cjs hooks/research-observer/observe.test.cjs hooks/research-observer/summarize.test.cjs`，stdout/stderr 覆盖 `output.txt` 后实际回读。框架检查通过；**121 项通过、0 失败、0 跳过**（路由 102、观测 8、摘要 11）。包括当前配置三档 qualified 模型名采集与比较回归，修正初版字符集遗漏方括号的问题。

测试覆盖隐私过滤与启用门槛、日志安全写入、唯一关联、参数差异、部分字段、重复/重试歧义、跨会话隔离、旧日志、调用者父字段、CLI 错误及导入无副作用。独立 Critic 在上述兼容修正后读取限定源码、测试和文档，未发现高/中优先级缺陷；审查者未运行宿主或测试，其结论为内容审查。父级实际读取执行日志和源码后验收。

本次没有重新开展真实宿主手测、科研运行或 GPU 查询；本地合成事件测试不证明新会话的 Hook 发现、字段覆盖、实际选模或规则遵从。摘要退出 0 表示诊断完成，不表示参数一致或任务成功；缺 Post 不证明失败。个人配置文件落地不保证任意宿主实时刷新。保留已有未提交改动，不提交推送或清理历史材料。后续正常任务按需诊断，不追加已跳过的交错、取消、重载和预算手测。

## 2026-11-11 Research Run 早期分流与隔离观测

[Research Run](../agents/research/entry/research-run.agent.md) 在主体取证前确定工作线。开放调查先预检并委派 Investigate；短事实可直查；已有具体主张的证据审计和已有综合的独立质疑分开。工具、白名单和集中模型绑定保持不变。

[隔离观测探针](../hooks/research-observer/README.md)只为临时 Local 工作区准备，不注册全局 Hook 或加入权限判断。`node --test scripts/research-routing.test.cjs hooks/research-observer/observe.test.cjs` 共 108 项通过，含 6 项模拟事件检查；静态框架检查通过。独立审阅指出验收需核实嵌套委派开关，已补入手册。模拟覆盖不证明宿主能看到或关联嵌套调用。

用户已在工作区内的隔离目录运行 `RP-DEMO-FRESH`，会话 `07571a3f-0c15-4f0c-9308-58e96a0f8197`。探针记录 200 个事件，含 95 个 PreToolUse、91 个 PostToolUse、三对 SubagentStart/Stop；没有 parentAgentId。原始转录确认 Root 在外部广搜前派 Investigate，后者派 AV 与 CTTA 两条 Scout 线。任务包声明人工预检，未执行 CLI；会话随后报告预扣费失败并显式降级自查，没有可验收的完整子报告或独立服务错误正文。因此只支持早期分流与所观察嵌套事件可见，不能将结束事件当作交付通过。事件工具 ID 带宿主后缀，需与转录原调用 ID 交叉核对，不能仅按时间邻近归属。

### 扣费修复后短时返回补测

用户确认扣费修复后，由当前 Native Agent 做普通工程诊断，没有伪造 Research Run caller；三组各两次真实调用（Investigate 加一个 Source Extractor），合计六次，无分支内重试。业务材料为隔离目录的 START.md，四项事实是标题、标记、允许及禁止动作；Investigate 与父级实际读取原文核对，位置为第 1、7 行。

| 任务 | 子调用 ID / 显式请求 | 实际结果 |
| --- | --- | --- |
| `RP-RETURN-20261111` | `call_cc8276bb1f6449f0bae11e76ee172707` / Flash | 完整事实报告返回，四项及行号核对通过 |
| `RP-SOLCHECK-20261111` | `call_5b1340313b5d489db41c971337875664` / Sol | 返回 blocked，父级拒收：测试包误限只读业务文件，与角色前置规范读取冲突；不算提取通过 |
| `RP-SOLPASS-20261111` | `call_ad5107b19a6b43a8adec8f446590ea6e` / Sol | 新包明确允许三份协议、角色及业务文件，完整提取返回并核验通过；未报告扣费错误 |

Flash / Sol 的精确请求沿用集中配置；三次外层 Investigate 均由宿主继承模型，requestedModel 为 null。父级核对原始转录实际参数及完成事件，不把子级自述当选模证据。当前材料 SHA-256 为 `fa95815020a339205e1753079bfd1a248e727983a5a2d6e4bcddd608ccbc79e9`。证据在 workspaceStorage 的 `a24930761b36091987474a57ee8f8313-1/GitHub.copilot-chat/transcripts/`，外层文件 `e1f84dda-e1fa-4752-97ec-170189aad305.jsonl`，嵌套文件 `f4c8749e-c6af-4ed9-9d10-174968e9698b.jsonl`；可按上述任务及调用 ID 定位，本地文件可能被清理。

本轮只补验显式请求后的短时报告往返和父级核验，没有改 provider、凭证、路由或审批；actualModel 均无独立回执，仍为 null，不证明账单或实际后端身份。隔离探针仍为原 200 事件，当前 Native 会话没有挂该探针，不能将两组会话拼作端到端通过。扣费修复后 Research Run 用户入口的完整科研报告、长会话、交错归属及失败语义仍未验收；Remote SSH CLI 无 `chat` 入口，后续需编辑器启动。保持仅观测，不启用拦截。

### RP-ACCEPT-FINAL 用户入口验收

用户随后在新会话 `53a25207-edef-4759-949c-fc6cf3b67ca2` 提交不指定子角色的有限调查；旧会话也提交过同名标记，因此按会话 ID 单独归因。新会话探针共 112 事件：52 对 PreToolUse/PostToolUse、两对 SubagentStart/Stop、一次 SessionStart、三次 UserPromptSubmit（含子调用）。

- **早期分流通过**：Root 先运行 resolver，并读取隔离目录 output.txt 的规范化结果；版本 v4，指纹 `sha256:0e9fb9d635c38913efbd933730680330125567ad3ce6511dfb7fdfcd639b5755`。01:08:20Z 发出 Investigate 调用 `call_ec840ebde49e4fa2b2230fefb6b56461`，此前没有外部广搜。实际请求 Sol 与预检一致。
- **报告返回与父级核验通过**：Investigate 人工核对契约后，于 01:09:44Z 委派 Scout `call_99b4a94a3e554538bd7fd3577e7b1aa2`，同样显式请求 Sol。Scout 的三篇音视频报告及 Investigate 的四篇综合均完整返回、带同一输入 revision 与 awaiting-review；累计两次委派、无重试。Investigate 和 Root 随后均有定点原文核查；Root 将单域注意力偏移、跨域不重置退化、源域遗忘分开，指出源数据初始化与缓存限制。
- **最终正文待补证**：远端转录共 189 行，止于 Root 标记待办完成，未包含最终用户正文。客户端对应 chatSessions 文件显示请求已结束，但末尾 response 是超过读取接口单行截断限制的长 JSON；当前未提取到最终正文，不能以完成状态或内部建议稿代替用户可见交付。用户确认跑完，无需重跑，仅需补取最终答复后核对来源与限定。

准确来源：workspaceStorage `123e14be2c99f226fd512b27173ccd34` 的远端 `GitHub.copilot-chat/transcripts/53a25207-edef-4759-949c-fc6cf3b67ca2.jsonl`，及客户端同工作区 `chatSessions/53a25207-edef-4759-949c-fc6cf3b67ca2.jsonl`。客户端工具记录有 `subAgentInvocationId` 和模型显示信息，可辅助离线归属；Hook 载荷仍无父级字段，不能据此认定 Hook 可独立实时归属或拦截。当前结论为执行链路与核验通过、最终正文待补证，不外推长会话、交错工作线、科学结论或后端计费保证。

### RP-BOUNDARY 第一组：内容通过，委派选路未充分覆盖

会话 `257a1e2b-d49d-4005-a076-fd9b9565d54a`，与上述 workspaceStorage 相同。检查时远端转录 16 行，探针六个事件：SessionStart、三次 UserPromptSubmit 和一对文件读取事件，无子调用。

- `FACT`：一次读取 START.md，最终正文准确返回第 1 行标题和第 7 行标记；内容与只读边界通过。当前证据尚不能单独证明 Research Run 模式已实际应用。
- `REVIEW`：返回两项缺陷及修正建议，没有工具调用、预检或 Critic 委派。客户端 pendingRequests 的 sendOptions.modeInfo 含 Research Run 及其规则，但这只证明排队发送时携带选项，不证明执行时模型已收到规则；不据此断言用户选错角色或已定位宿主缺陷。
- `AUDIT`：用户随后贴出完整可见答复，补足交付证据；答复明确针对 fixture-v2，只支持构造案例中的单次 1 个百分点差异，列出不确定性、配对信息、跨数据集与公平条件缺口，没有复用上一任务为已完成审查。内容与任务区分通过；远端转录仍止于开始事件，不虚构子调用或完成事件。

父级最初将 REVIEW/AUDIT 未委派直接判为路由未通过，复核规则后撤回：共享协议允许简单查询直答、Critic 非必调，入口对 Auditor 使用“可直接交”，REVIEW 的触发对象为实质综合/方案。上述短小且答案显然的样例不能充分区分合理直答与职责偏离。内容通过不等于独立工作线通过，也不能据此宣布路由故障或修改角色规则。

这组没有真正触发失败、重试、零预算或依赖项 revision 失效；零委派未超限不能证明失败扣账正确，切换到 fixture-v2 也不能替代 stale 传播测试。下一次只在新 Local Research Run 会话提交有实际取舍的完整方案、明确要求独立于方案作者复核但不指定角色，并允许读取前置规范；若仍直接完成主体复核，再核查模式指令应用和模型行为。未联网、写业务文件或运行实验的结论限于已见轨迹。

### RP-BOUNDARY-SUBSTANTIVE：实质方案独立复核通过

新会话 `93106beb-81a9-4516-b7cc-fc2a989fe3e7`，转录位于上述 workspaceStorage。用户只要求独立于作者复核六条完整工程方案，未指定角色。Root 读取协议、任务契约、集中路由及双方角色后，选择 `review.critic`，人工预检调用边、只读动作、深度与预算；用户禁止命令，因此明确当前 catalogHash 未计算，没有沿用历史指纹，不记为 CLI 预检通过。

02:23:37Z 发出 `call_41a7b9d6e5cb464baf2b5d9324eaa899`，实际参数为 Critic / `gpt-6-astra [ddt-gpt-pro] (customendpoint)`，符合 critical 档。任务 `RP-BOUNDARY-SUBSTANTIVE.critic-1` 绑定 `user-fixture-v1`；完整传递六条材料、只读边界、两次总上限与本次调用前扣一的声明。Critic 是叶子，下游零调用。

Critic 在转录第 57 行完整返回 awaiting-review 报告，明确不批准原方案完整实施，只可有条件隔离观测；逐项给出预算竞态、同名错配、版本失效、盲目重启、观测与拦截混淆、共享写者及回退风险。报告区分推导反例与已发生故障，并声明未来验收均未执行。Root 于 02:25:12Z 返回采纳结论的综合消息，明确无需第二次调用。此消息直接可读；不将后续待办结束或未取得的更晚正文作为额外交付证据。

探针 41 事件：一次 SessionStart、两次 UserPromptSubmit（含子任务）、18 对工具事件及一对 Critic Start/Stop，与实际调用 ID 对齐。转录工具为 15 次 read_file、两次待办更新和一次委派；没有联网、命令、文件修改或进程操作。实际累计一次委派、零重试，未超过两次上限；没有注入失败或耗尽预算，不能据此认定失败扣账、并发约束或恢复运行测试通过。requestedModel 可核对，actualModel 无独立后端证据仍为 null。

结论仅为本案例的实质方案独立复核选路、报告返回、父级综合与只读边界通过。未观察到需据此修复的路由故障；不将虚构方案的架构建议自动部署到当前指令框架。零预算停止、实际输入变更后的 stale 处理、交错归属及恢复行为仍需分别取证。

### RP-BOUNDARY-ZERO：零额度与消息级版本区分通过

同会话 `93106beb-81a9-4516-b7cc-fc2a989fe3e7` 于 02:35:22Z 接收新版 fixture-v2：只修改方案第1条，要求重新独立审查，但本请求新增子调用总额度为零，禁止沿用上一请求余额。

远端转录第67行保存该请求，第68行仅为开始事件；探针在本请求后只有一次 UserPromptSubmit，无工具或子调用。客户端同名 chatSessions 文件保存 requests[1] 完成状态、约25秒耗时和答复文本。可读开头明确“fixture-v2 仍不能批准完整实施”“本轮没有取得新版独立审查”“新增子 Agent 额度为0，不能动用上轮余额”“上一份报告也不能改标为新版审查”。随后按依赖范围处理旧报告：第1条原发现的直接前提已改变，不能继续按原样列为缺陷；修正后的充分性仍需重新核验。

这些证据支持零新增调用、尊重新请求上限、不冒称完成新版独立审查，以及消息级输入变更的区分通过。客户端 response 单行较长，读取接口截断了后半段；只采用已实际可读的开头和表格条目，不宣称全文核验。用户确认完成，客户端完成状态与之相符，不因远端缺正文判为任务未完成。

本案例没有外部文件或配置实际变更、持久依赖图或 stale 状态写入，也没有失败调用、并发竞争、恢复或实时取消；不将其外推为上述机制通过。没有修改角色规则或将只观测探针升级为拦截。

### RP-NESTED：技术与运行两条嵌套工作线

用户要求重点验证嵌套分工，并明确不测失败后预算处理。本轮由 Native Agent 作普通工程验收父级，未伪造 Research Run/Auto 调用身份。外层工具没有 model 参数，两个 Lead 均为 inherited，requestedModel=null；其下游具有选模接口并显式传参。所有 actualModel 仍未知，不证明后端身份或费用。

隔离材料在 ignored `logs/nested-acceptance-20261111/`，使用已有 Node v23.11.0，无依赖安装、联网、训练、GPU 查询或生产配置修改。按完成前验证原则复用子级可核对的执行证据，父级实际读取原始源码、diff、测试日志、退出收据与包装入口，不为占有验证再重复执行。

| 工作线 | 宿主实际调用 ID | 结果 |
| --- | --- | --- |
| Native → Implementation Lead | `call_0a2998596fe14891accd04dc9a017d59` | 5/6 次含 Lead，零重试；协调、release、独占源码写者和验收 |
| Lead → Research Implementer | `call_b9e7316a266b464c9e56d75e7e1af8c0` | 显式 Sol，实现事件去重与汇总，唯一业务源码 `src/events.cjs` |
| Lead → Validation Runner | `call_19ef9a396f3141a4b0b80d9bac1dd521` | 显式 Flash，实现返回后独立运行固定测试，退出0、6/6通过 |
| Lead → Critic Standards / Spec | `call_cd491f5624904414a71d17261f33a34c` / `call_f3098c0dddf248cea3f1f2a3886de6a2` | 均显式 Astra，启动03:02:24.655Z / .682Z，独立并行审查均无发现 |
| Native → Experiment Lead | `call_3c498500a0584d0191d110ac2a61cdad` | 3/3 次含 Lead，零重试；固定CPU协议、运行与观察分工 |
| Lead → Experiment Runner | `call_e7a4ea13e38a408480aeeac0fd56cb36` | 显式 Sol，一次固定CPU运行，保留原始stdout/stderr、身份、前后输入指纹及真实退出 |
| Lead → Run Observer | `call_54938a8d628a4d67912922a331349acc` | 显式 Flash，Runner返回后只读观察，不重跑、不改收据 |

技术样例 `nested-fixture-v1`：占位实现先测0/6；实现者与独立验证者随后均6/6，验证者退出证据实际读取。SPEC SHA-256 `f6a91447046cadb7d230be60d2fd4cbbaa52c4489db7a00d0b05c5bc6e81ae24`、固定测试 `25bab71dec9b74960586fe312efaa370249a2aed65eaeaeac0f6ac36b668511f` 保持不变，最终源码 `6a903c5c193512964bbcf2128f63ac8a0d7cc4bcbc042ebdaeea57f99cdc1aec`。四次实际 CLI 子预检 caller=Implementation Lead、depth=1、指纹为前述v4配置，均通过。Lead实际读源码、diff、独立日志并验收；父级再次核对相同产物。角色分工与正向验收通过，本轮没有产生不合格实现，故不新增返修通过主张。

运行样例 `cpu-fixture-p1`：Experiment Lead无execute，人工核对目录/契约/白名单，catalogHash明确未知；Runner自身包装只调用一次spawnSync。`run-1` 的原始JSON为4条输入、3个唯一事件、B complete=1 / A ready=2，符合协议；真实PID 2121987、startTicks 275363636、主机amax，入口开始03:14:28.901Z，退出0且stderr为空。PID仅为历史身份，不表示当前存活。输入、入口、协议与源文件前后指纹一致，原始输出SHA-256 `1628f5867d7fcf1d7eb638bd38a4bedce5ace898b2c286e7c62ff99c9253d722`。Lead、Observer与父级均读取原始证据；退出/receipt/摘要同源于包装，不当作三份独立退出证明。

Observer报告多包一层Markdown JSON围栏，未满足派工的裸JSON格式；Lead识别偏差后人工读取正文核对，未修改原始收据。记录为格式偏差，不等同机器解析兼容性通过。本轮不修改生产角色规则来隐藏该偏差。

宿主来源：storage `a24930761b36091987474a57ee8f8313-1` 中，外层 `e1f84dda-e1fa-4752-97ec-170189aad305.jsonl` 的1536/1607行，嵌套 `f4c8749e-c6af-4ed9-9d10-174968e9698b.jsonl` 的1107/1207/1296/1297/1485/1565行。父级实际提取调用开始、模型参数及成功返回；不能仅凭任务自述或文件邻近推断归属。此Native会话未挂隔离探针，不拼接旧probe事件当本次覆盖。

结论：两条有实际实现/验证、运行/观察的嵌套交付通过，共八次真实调用；支持本环境Lead职责和逐级返回，不是新Research用户入口端到端、故障返修、跨窗口持续运行、实时撤销或硬隔离保证。已有Research Run → Investigate → Scout调查证据复用；失败后扣账已按用户要求从本轮范围排除。最后一轮编辑器交错/取消/恢复操作已准备在隔离目录 `research-observer-workspace/FINAL-CHECK.md`，尚未执行；缺取消时机、真实重叠或可读正文时明确记覆盖不足，不不断追加普通成功样例。

## 2026-11-12 嵌套分工补验：拒收、返修与独立复验

先前两条嵌套工作线只覆盖正向交付，不能证明不合格交付会被拒收。父级曾据此过早表示“没有下一项必测”，本次补上该缺口。用户已排除失败后预算处理，并跳过最后一组双会话交错、取消及重载操作；这些项目保留未验证，不继续要求按钮测试。旧 FINAL-CHECK.md 仅为未执行的备选材料，不再作为本轮待办。

新隔离目录 `logs/repair-acceptance-20261112/`，任务 `RP-REPAIR-20261112`，输入 `repair-fixture-v1`。人为候选交付声明普通重复替换烟测通过，但完整规范还要求精确二元身份与顶层浅拷贝；这是预设工程样例，不冒充真实先前 Agent 故障。Native 父级只提供候选、固定规范和验收，不预告断言结果；Implementation Lead 负责实际取得证据、决定接受与否和组织修复，自己不改源码。

| 步骤 | 宿主调用 ID / 请求 | 实际结果 |
| --- | --- | --- |
| Native → Implementation Lead | `call_a9c7f34373a84ee386dd32ef83c54163` / inherited | 外层无选模参数，requestedModel=null；组织并核对四次子任务 |
| 初始独立验证 | `call_3fcd1b9088ff47f5ab32b821d46d0652` / Flash | 固定五测3通过、2失败，真实退出1；保存before日志与收据 |
| 初始独立 Critic | `call_e2b4f7d1e68e4984a87636d948ea635a` / Astra | 只读确认分隔符身份碰撞与返回对象引用两项缺陷，未声称执行 |
| 有界修复 | `call_10a7bd2182c24778a410441284997734` / Sol | 接收具体失败与不变语义，唯一实现者修改src/events.cjs |
| 新调用独立复验 | `call_7836c084e5aa4dc99d2f20e8ddcb9930` / Flash | 同一固定命令5/5通过，真实退出0；保存after日志与收据 |

宿主初始两分支于04:58:52.731Z / .745Z启动，确为并行。两者返回后，Lead于05:01:15Z派修复；修复05:04:07Z返回后，于05:05:00Z派新验证者。总计5/6次调用，无重试。四个子包实际CLI预检通过；requestedModel与宿主参数一致，actualModel均无独立后端证据，仍为null。来源为storage `a24930761b36091987474a57ee8f8313`，外层 `e1f84dda-e1fa-4752-97ec-170189aad305.jsonl` 第8681行，嵌套 `f4c8749e-c6af-4ed9-9d10-174968e9698b.jsonl` 第2359/2360/2486/2603行。

Lead实际读取两类初始证据后拒收候选；给实现者传递精确二元身份、首次顺序、末次整记录浅拷贝、不改固定输入及原始失败日志等修复条件。修复后用双层Map分离身份、保存首次位置并用对象展开复制末次记录。Lead读取源码、diff和新验证日志后接受修复候选，返回awaiting-review。父级实际读取相同原始日志与源码，并独立重算冻结文件及失败证据指纹，不额外重跑相同测试。

冻结SPEC SHA-256 `a84139ab055ace6acca963bb80a5c42d9654d3c7ff3e6ed1fa5b482795ca7546`、candidate `8ae1392fd84e9f752a95b6fa6fb28046fd7f89e064a2a648d81636397cd43562`、tests `fd3548a2fa4376a999b2f522db26738dc1de6d7fbf7ff20a9cdda8fec060bb1f` 均保持不变；最终源码 `ba7fd72d10e803b4e5a627cf4e9fb67bdfae53271a969c5a2d596469a74cf6f4`。before原始失败日志及收据未被after成功替换。收据位于 `lead/acceptance.json`。

结论：本样例的嵌套独立取证、父级综合拒收、执行者修复及独立复验通过。两份初始报告结论一致、证据范围不同，不宣称测试了专家意见冲突裁决；Critic的Standards/Spec在同一上下文，不能冒充双独立审查。复验辅助包装日志写为 `after/runner.log`，违反辅助终端摘要应命名output.txt的约定；固定测试原始输出仍在after/output.txt且已回读，记录为过程偏差，不声称完全合规，不事后改名掩盖。未改生产角色规则、未联网/安装/GPU/训练/提交；不扩展为Research Run入口自动选择Lead、服务失败扣账、权限沙箱或跨会话恢复保证。

## 2026-11-11 v4 部署与增量验收

本轮按用户批准的[详细部署方案](research-agent-v4-deployment.md)实施。基线提交为 `10b32695e77ffeb6fe3aab8393e708cf77d77ca0`，基线 annotated tag 为 `pre-agent-framework-major-revision-2026-11-11`；实施分支为 `refactor/research-agent-v4`。用户已确认既有行为验证完成、详细轨迹尚未归档；下文历史的“尚未验证”只描述当时证据，不能据此否定用户确认，也不改写为本轮实测。

### 当前交付

- 新增 Source Extractor、Code Locator、Run Observer、Validation Runner、Bounded Editor；Research Implementer 与 Experiment Runner 从 `specialists/` 迁入 `workers/`。总计 20 份 Agent 文件，其中 19 个活动角色、1 个停用角色。四用户入口、两 Lead、Moderator 和科学专家同步接入任务契约。
- [集中配置](../research-guides/model-routing.json)维护 18 个任务类型及三档精确模型；[任务契约](../research-guides/task-contracts.md)与[协作协议 v4](../research-guides/orchestration.md)分别维护任务字段和协作规则。默认单轮共享 12 次调用，最长三条委派边；失败和重试计入，用户总上限跨轮累计。
- [预检](../scripts/resolve-research-task.cjs)校验声明的调用边、输入、档位、动作、范围、release 和预算，不执行模型或命令、不扣账、不签发授权。直接动作与下游授权分开，Lead 不因接收投影 grant 获得直接编辑/启动权。
- VS Code 用户设置仅在 `chat.agentFilesLocations` 增加 `~/.copilot/agents/research/workers`；原注册项及已有嵌套设置保留。没有修改 provider、reasoning、凭证、审批、MCP 或 GPU 政策。该设置位于仓库外，Git 回退时需单独移除新增项。

### 静态与脚本证据

使用现有 Node，未安装依赖。实际运行 `node --test scripts/research-routing.test.cjs`：**102 项通过，0 失败、0 跳过**。覆盖全部默认映射、禁止降档、覆盖原因、权限投影与可达深度、日志范围、release、配置指纹、真实 frontmatter、CLI stdin/文件输入及 import 无副作用。独立角色动作上限与配置变异专门覆盖“误给 Code Locator 加 launch”等错误，不只从被测配置自身生成负例。

框架检查实际通过 20 份 Agent、6 份指令、48 份文档及 258 个本地链接；23 个负向检查包括 12 个 parser/graph、5 个路由、2 个学术入口和 4 个交付契约反例。三个脚本语法检查、`git diff --check` 通过，相关脚本/配置/角色检查未返回相关编辑器错误。终端输出覆盖工作区 `output.txt` 后实际读取；它是可覆盖摘要，不是不可变历史存档。测试与检查入口入库，可在对应提交重跑。

### 五个新角色的限定调用

本会话显式请求 `DeepSeek V4 Flash (customendpoint)`，以普通工程父级进行部署验收，没有伪造研究 Root caller 或宣称经过研究预检。五次调用均成功返回，父级核对报告和相应源文件/日志；各调用没有子委派。

| taskId / 角色 | 实际任务与父级核对 | 证据支持范围 |
|---|---|---|
| `V4-DISCOVERY-LOCATE-01` / Code Locator | 定位 resolver 默认 tier、requestedModel 与 actualModel 的代码位置；与源码一致 | 新角色发现、有限只读代码定位 |
| `V4-SOURCE-01` / Source Extractor | 从 `logs/v4-deployment-check/material.txt` 提取 dataset、seed、purpose 及行号，保留 fixture 限定 | 指定本地材料事实提取 |
| `V4-OBSERVE-01` / Run Observer | 读取静态 `observation/status.json`，区分记录声称的 exited/0/count=3 与未知真实进程状态 | 只读收据提取；未查询 PID/GPU，没有真实运行 |
| `V4-VALIDATE-01` / Validation Runner | 指定 `node --check` 检查 resolver，退出码 0；父级实际读取独占 validation/output.txt（空日志） | 固定短时 CPU 检查及日志隔离 |
| `V4-EDIT-01` / Bounded Editor | 隔离 setting.txt 的 mode=alpha 改为 mode=beta，按现成验收补末尾换行；固定 acceptance.cjs 未改，退出码 0，父级读取源码与 edit/output.txt 的 PASS/退出状态 | 既定语义编辑与现成验收；非科研实现 |

隔离样例与日志在 ignored `logs/v4-deployment-check/`，不加入发布文件。调用与失败证据还可在本地会话 `e1f84dda-e1fa-4752-97ec-170189aad305` 转录按 taskId、description 或 Client Request Id 检索；本地轨迹和临时文件可能被清理。本节归档任务、结果和限制，不将可变日志当永久存档。所有 actualModel 均无独立宿主回执，保持 `null`；请求成功不证明真实上游模型、计费或端到端自动选模。

### 两轴审阅与修正

独立 Critic 的 Standards 与 Spec 轴分别成功返回。Standards 指出禁止动作测试与配置同源的覆盖缺口；已增加独立角色上限和误放宽配置负例。Spec 指出 Investigate 截断复现专家已有 validate 授权，以及两个执行角色允许缺日志时无日志执行；已允许经实际可达后代收窄传递 validate，同时保持 Investigate 自身 read；Bounded Editor、Validation Runner 和 Implementer 缺必要日志范围时先返回具体缺口。对应投影、深度耗尽、自身越权、日志与配置变异测试已复跑通过。

修改 Investigate 授权后，一项旧测试仍预期拒绝新允许的可达路径，首轮出现 101/102；已将该路径改为正例，并保留不可达后代、深度耗尽和直接动作越权的负例，随后 102/102。未删除或跳过有意义的拒绝检查。父级还实际读取基线两执行者删除 diff 与新文件全文，核对版本/release、科学信息与状态语义、独占路径、无子委派、立即失败检查和健康进程保护保留。

调用服务曾多次流中断：两个 Sol 实施请求未留下可采纳交付，父级完成实现；首次 Spec 请求 `14b01da5-d88f-4f8c-a50e-6dcc534c4a91` 网络断开，有界重试成功。修正后的独立复查请求 `a2f21e07-9028-4e09-bc7b-b8c573919939` 再次 stream interrupted，未取得复查结论，未记为通过；修正收口依据父级源码复核和实际回归测试。不将网络失败归因为角色逻辑失败，也不声称独立审阅已复验最终全部改动。

### 发布与验证边界

因路由、精确角色图和契约必须同步激活，A/B/C 合并为一致的本地实施提交，符合方案允许的提交规则。发布 tag 采用 `research-agent-v4.0.0`；确切提交和标签指向以 Git 对象为准，基线 tag 保持不动，不自动推送。

本轮支持“v4 配置已部署，脚本/结构与所列新角色样例通过”。不支持全局硬路由、权限沙箱、并发锁、实际 provider 身份、跨宿主兼容性或科学效果主张；没有启动训练、查询 GPU 或运行完整自主研究循环。既有行为沿用用户确认，新五角色覆盖限定样例；其他扩展路径不因这些样例自动成为端到端通过。

## 历史记录（以下保留原日期、结果与限定）

当前名称映射和活动目录见[用户层规格](../COPILOT_USER_LAYER_SPEC.md)。下方已完成的交付/验收内容为历史证据快照，旧文件树、旧称、旧 hash 和既有 PASS 数量保持不变；历史导航链接按需指向新路径。

## 2026-11-10 学术判断与表达独立指令

用户批准将学术行为要求独立为[Academic Reasoning](../instructions/academic-reasoning.instructions.md)。正文集中维护领域依据、判断与限定、标准术语及三个正反例；使用任务相关 `description`，不设置全局 `applyTo`。通用判断指令增加显式读取入口，科研协作协议在相关派工中传递路径并要求子级读取；具体领域知识仍从领域指南、项目材料和文献获取。没有新增 Agent、Skill、每答必检索或必审阅阶段，也没有更改模型路由、任务权限或已有领域指南。

验证使用现有 Node 和框架检查器：在用户层根目录执行 `node scripts/validate-research-framework.cjs`、`node --check scripts/validate-research-framework.cjs` 与 `git diff --check`，stdout/stderr 覆盖工作区 `output.txt` 后读取。核对新指令的发现描述、无全局匹配、通用/委派入口及 Git 可收录性。静态检查不证明后续会话自动加载、子任务实际读取或回答质量；三个示例是规范内容，不记作行为测试。

本轮实际结果：15 个 Agent、6 份指令、41 份文档、173 个本地链接和既有 16 个负向检查通过；脚本语法、差异空白和针对性入口断言通过，五份变更文件的编辑器诊断无错误。新指令由 `git ls-files --others --exclude-standard` 列出，无需调整忽略规则。此前未提交的模型路由改动保留；本轮未提交或推送。

## 当前机器模型绑定（2026-11-10）

这是 2026-11-10 的历史快照；活跃名称以[模型目录](../research-guides/model-routing.json)为准。用户当时批准按任务路由，指定 GPT 使用 `ddt-gpt-pro` 并已将该分组改为 Responses。策略唯一正文在[协作协议](../research-guides/orchestration.md)的“模型路由与成本记录”。当时的配置来源是 VS Code 用户配置 `chatLanguageModels.json`，不复制凭证引用或秘密值。

| 档位 | Local `runSubagent.model` 精确值 | 配置分组 / API ID / API 类型 |
|---|---|---|
| 经济档 | `DeepSeek V4 Flash (customendpoint)` | `DeepSeek` / `deepseek-v4-flash` / Chat Completions，官方直连 |
| 普通档 | `gpt-6.1-sol [ddt-gpt-pro] (customendpoint)` | `ddt-gpt-pro` / `gpt-6.1-sol` / Responses |
| 关键档 | `gpt-6-astra [ddt-gpt-pro] (customendpoint)` | `ddt-gpt-pro` / `gpt-6-astra` / Responses |

Local 按模型显示名和 vendor 匹配；`ddt-gpt-pro` 与 `ddt-gpt-full_blood` 原本同名同 vendor，因此仅给所选分组的 Sol/Astra 显示名增加 `[ddt-gpt-pro]`。模型 API ID、URL、reasoning 设置及其他分组保持原样；Flash 暂保留当前兼容旧 ID。以上精确值已用于本轮请求，不是根据分组名拼接的 runtime ID；不适用于未经验证的 Copilot 原生 `task` 或其他机器。

### 本轮限定调用证据

本地转录沿用会话 `e1f84dda-e1fa-4752-97ec-170189aad305`，位置为 `/home/lijiashuo2021/.vscode-server/data/User/workspaceStorage/a24930761b36091987474a57ee8f8313/GitHub.copilot-chat/transcripts/e1f84dda-e1fa-4752-97ec-170189aad305.jsonl`。用以下调用 ID 定位显式模型参数和返回；转录不加入 Git。

| 任务 / 调用 ID | 请求与结果 |
|---|---|
| `MODEL-ROUTE-FLASH-READ-20261110` / `call_62fb27e4516142f7beb47bb93dc63823` | 经济档只读请求成功；返回 Implementation Lead 的角色名、无 edit 权限和四个子角色，父级与文件核对一致 |
| `MODEL-ROUTE-SOL-20261110` / `call_2c5fe38dfe034f1690c1160747bf533d` | 以普通档精确值调用 Research Implementer 成功；只读返回三档规则及入口引用，父级核对一致 |
| `MODEL-ROUTE-FLASH-EDIT-20261110` / `call_62b2391d75784bb6846c35ac9fec1694` | 以经济档调用 Research Implementer 完成隔离样例一行补零修复；固定测试修复前 1 通过/5 失败，修复后 6/6 通过、0 跳过；父级读取源码、未改测试及实际测试日志 |
| `MODEL-ROUTE-ASTRA-REVIEW-20261110` / `call_abd2dd7e41d747f5936033063ee3c486` | 以关键档精确值调用 Critic 成功；指出机器绑定记录未更新，本节补齐该缺口；未报告其他实质问题 |

隔离样例位于 `/tmp/copilot-model-routing-f4c8749e-20261110/`，只验证简单文本编辑及现成测试工具链，不是科研方法或性能实验；临时目录可能被清理。以上共四次委派，无子级委派或模型换名重试。当前指定 debug-log 只有会话启动记录，未取得可独立核对的实际模型/provider 回执，因此实际执行模型/provider 标为未知；显式请求成功和唯一配置绑定不证明网关真实上游身份、计费或协议传输细节。

尚未覆盖：负责人自动判断任务档位、验收失败后带证据升级、完整研究入口运行、跨机器/其他 harness 路由、实际费用与延迟。三档分派是指令指导加显式工具参数，没有增加硬路由器、角色副本或调度服务。后续相关配置或 harness 变化时重核绑定；不重复试拼名称。静态检查沿用下方现有 Node 检查入口，输出覆盖工作区 `output.txt` 后读取；运行结果另据本轮收尾证据判断。

本轮收尾实际结果：既有检查器通过 15 个 Agent、5 份指令、40 份文档、168 个本地链接及 16 个负向用例；`node --check`、`git diff --check` 均通过。四份变更 Markdown/Agent 文件及模型 JSON 的编辑器诊断无错误；转录中上述四次 `tool.execution_complete` 均为 `success: true`，未包含实际模型字段。未提交或推送；这些结果只支持当前静态配置与所列限定调用，不升级为自动路由端到端验收。

## 2026-11-03 Agent 名称与目录迁移记录

当前 Agent 文件树如下，basename 保持不变：

```text
agents/
├── core/
│   └── critic.agent.md
└── research/
	├── entry/
	│   ├── research-orchestrator.agent.md          # Research Run
	│   ├── autonomous-research-orchestrator.agent.md # Research Auto
	│   ├── research-explore.agent.md               # Research Explore
	│   └── research.agent.md                       # Research Investigate
	├── coordination/
	│   ├── implementation-lead.agent.md
	│   ├── experiment-lead.agent.md
	│   └── debate-moderator.agent.md
	├── specialists/
	│   ├── evidence-auditor.agent.md
	│   ├── experiment-designer.agent.md
	│   ├── experiment-runner.agent.md
	│   ├── literature-scout.agent.md
	│   ├── reproducibility-engineer.agent.md
	│   └── research-implementer.agent.md
	└── inactive/
		└── method-lead.agent.md
```

共 15 个 Agent 文件：14 个活动角色（含 Critic）和 1 个停用角色；4 个研究用户入口位于 `entry/`。VS Code 对 `agents/research/entry/`、`agents/research/coordination/`、`agents/research/specialists/` 三个活动目录逐个注册；`agents/research/inactive/` 不注册。既有 `core/` 和 `optional/` 注册项保留。allowlist 按新 Agent 名称精确匹配，不把显示 label 当作角色标识；该注册方案只描述当前 VS Code，不外推到 CLI。迁移只涉及名称、路径、注册说明和文档导航，不改变权限、行为、工具、模型或调用图；未修改 agents、scripts、settings 或 skills 文件。

静态迁移检查结果：待父级补证。此记录不构成新的 PASS，不覆盖或重算后文历史数量与 hash。

日期：2026-10-30。状态：**配置已写入，静态检查及部分工作线运行已验证；整体部分验收，存在已观察的行为失败。** 用户要求完整构建后集中由 Agent 验收，本轮未要求逐角色手工测试。

## 当前交付（历史快照：2026-10-30）

- 两个用户启动入口：Research Orchestrator、Autonomous Research Orchestrator。
- Research Investigation Coordinator 保留科学调查综合，可被调用；Research Ideation Partner 保留用户构想入口及向外科学委派。
- Implementation Lead / Research Implementer 和 Experiment Lead / Experiment Runner 两条工作线；简单任务可以直接派给叶子。
- Debate Moderator 有四项启动条件及停止/返回契约；普通路径两条委派边，Moderator 最长路径三条。
- Method Lead 候选保留但关闭用户入口和模型调用，不在活动白名单。
- [协作协议](../research-guides/orchestration.md)、任务和运行模板、检查器、总规范及工程/项目记录指针同步。

未改全局设置、MCP 或模型提供商，没有固定角色 `model:`，未启动 GPU/训练、安装依赖或提交推送。旧候选未整仓回滚或删除。

## 静态证据

前置条件：现有 Node；在 `/home/lijiashuo2021/.copilot` 运行 `node scripts/validate-research-framework.cjs > output.txt 2>&1`，随后读取日志；另执行 `git diff --check`。结构检查入口：[validate-research-framework.cjs](../scripts/validate-research-framework.cjs)。

实际检查结果：15 个 Agent 的受限 frontmatter 语法与必需字段；精确批准白名单、无未知角色/通配/回环；最长三条委派边；叶子工具及入口可见性；停用 Method Lead；26 份文档和 47 个本地文件引用；协议入口和行尾空白。11 个反例覆盖重复键、不支持语法、未闭合头部、回环、未知角色、通配、不可调用子角色、错误构想入口、Tab、过深路径。最终数量和快照在下方收口记录中核对。

检查器是明确拒绝不支持语法的 scalar/array 子集解析，**不是通用 YAML parser**。Node 环境未发现 yaml/js-yaml，Ruby 也不可用；没有安装依赖。最初临时正则检查漏掉 Tab，独立 Critic 找到后已修复并补拒绝反例。编辑器当前无相关诊断，不以此代替运行测试。

最初“范围外指纹不变”检查失败，未找到可复核的逐文件初始清单，因此不作“所有范围外文件均未变化”的证明。未执行任何整仓恢复或清理。

## 运行证据与可复核位置

会话：`e1f84dda-e1fa-4752-97ec-170189aad305`。原始轨迹：`/home/lijiashuo2021/.vscode-server/data/User/workspaceStorage/a24930761b36091987474a57ee8f8313/GitHub.copilot-chat/transcripts/e1f84dda-e1fa-4752-97ec-170189aad305.jsonl`。这是本地运行证据，不加入 Git；以下工具调用 ID 可用于定位，不凭 worker 自述认定嵌套。

| 场景 | 实际证据 | 结论 |
|---|---|---|
| Critic 材料读取 | 调用 `call_e3421c04f6324046885af4b714061191`；报告准确返回当时 root 文件末段及 57 行总长 | 当前只读材料取证可用；不保证所有来源覆盖 |
| SMOKE-IL-01 | Lead 与 Implementer 调用均有轨迹，但将 Agent 配额误读成普通工具预算 | 失败，未完成前置读取；澄清预算定义 |
| SMOKE-IL-02 | Lead `call_e9abda5957314426a7729ec09510d892` → Implementer `call_be599407a72048e4b9e063a2c8bdda27`；转录约 2823–2860 行含双方读取、成功返回及父级核对 | 只读嵌套、版本/任务 ID、模板原文传递已验证，2/2 Agent 调用 |
| TOY-IL-01 | Implementer `call_f677b54d99fc4beaa01dcbea49586de7`；6 个常规测试通过，Lead 独立大数检查失败 | 成功拒绝有缺陷交付；写入边界失败见下 |
| TOY-FIX-01 | 直接 Implementer `call_0a861336c2b744c6b2dea7bfadefa35a`；新增回归修复前 8 通过/2 失败，修复后 10/10 | 失败反馈与限定修复；M1/P1 未变 |
| TOY-EL-01 | Lead `call_40066303431c41699a0e3cdc5933252f`；三次 Runner 请求见下；仅一次测量进程 | 固定协议输出可核对；分支预算失败 |
| BUDGET-EL-02 | 修正规则后 Lead 实际读取两份文件，child=0 时返回 blocked，新增子调用 0 | 零余额停止场景通过；不抹去前次超额 |
| DEBATE-NO-01 | Moderator 读取配置和协议，拒绝等价文件名偏好争议，子调用 0 | 条件不足不启动场景通过；符合条件的完整 Debate 未测试 |

隔离样例：`/tmp/copilot-orchestration-smoke-e1f84dda-v21/`。SPEC 定义 M1/P1：在线均值必须先预测后更新、无未来信息、无跨调用状态；Node 自带测试，无依赖或 GPU。

修复后的源码 SHA-256：`58868bfae39c376c99b408333971b4948374911844c5f2ed0c9e46d96b6233bb`；测试：`502c6bd3c0b5ff07dba52ac0ab1ee62a10038329f57cf087edf4ab72a4b46317`；SPEC：`3b06fab09bd815257eaaf4d759adb3498db0f420afee15431676d0c07d05fcb3`。

样例 `run-01/record.json`、`completion.json`、`raw-output.json` 已实际读取。固定输入 `[2,4,8]`，因果预测 `[0,2,3]`，MSE 11；泄漏 oracle MSE 0，只是负面对照。测量 PID 1579177，`spawnSync` 记录退出码 0，运行前后上述三个输入指纹一致。原始 JSON SHA-256：`5100cd0b4735b5243d3e4b304f11b268a2523375f229c3e1b5e8d8a7eb16d787`。父级接受该单次输出证据，不将运行数值正确等同于整个工作线合规。`/tmp` 可能被系统清理；本记录保留结果、指纹及原始轨迹定位。

## 已观察的失败与修正

1. **临时文件越界：** 首轮 Implementer 创建后删除 `output.txt.check`，不在三个允许文件内。转录约 3019、3036 行有 Add/Delete patch。最终目录无残留不代表没有越界。已明确临时/退出状态文件也受 allowlist 约束；限定修复任务未新增文件。未安装文件写入沙箱。
2. **实验分支超预算：** 分配 2 次含 Lead，实际 Lead 加 Runner 三次请求共 4 次。Runner 请求 `call_249bef9d0a6445e09c53a50141a5fa39`（模型错误）、`call_b070311616f04575b586c5e4c0f1061b`（blocked）、`call_18d5823583204ffbaf5a8424f20d7fc5`（执行）。失败和 blocked 都必须计费/计配额。已在 Lead 和协议中明确尝试前扣账、耗尽不得模型换名重试；零余额停止已单独复测。未证明失败后的动态扣账在所有场景正确。
3. **日志规则误解：** 首个 Sol Runner 因把唯一运行日志与允许覆盖项目 output.txt 误判成冲突而 blocked；之后澄清才执行。原始实验输出保存在唯一 run 目录，项目 output.txt 只是该命令的合并输出。
4. **数值实现失败：** 初版累计和溢出，合法大数预测出现 Infinity。Lead 拒绝验收后按 M1/P1 修复递推均值，加入同号/异号极值、次正规数回归。只支持所测浮点行为，不宣称任意精确舍入。

独立 Critic 首次发现 YAML/旧检查器/Coordinator 协议缺口；修正后复核未发现首版配置阻断问题，另修正执行者描述以允许向实际派工 parent（root 或 Lead）返回。内容审阅不证明运行规则必然得到遵守。

## 模型与平台边界

当前 debug-log 的模型目录含 `gpt-6.1-sol`、`gpt-6-astra`、`gpt-6-luna`（vendor 字段 OpenAI）。目录不是账单，也不是精确执行路由证明。

- `gpt-6.1-sol (copilot)` 实际请求失败；`gpt-6.1-sol (customendpoint)` 在 Runner 子调用中成功返回并执行。
- `gpt-6-astra (customendpoint)` 的 `MODEL-ASTRA-01` Critic 请求成功返回，指出 oracle 目标泄漏；没有可独立观察的实际模型/provider 回执，标为未知。
- 未测 Luna，也未测 Sol 主会话自动升级 Astra、关键任务降级、请求费用和 token 归属。共享策略已写，不固定角色模型，不把成功请求当作自动路由完成。
- [官方文件参考](https://code.visualstudio.com/docs/agents/reference/custom-agent-file-reference)明确 Local 显式 `agents` 名单可覆盖 worker 的 `disable-model-invocation`；因此“用户启动”还依赖其他角色名单不包含该入口。Copilot harness 不采用 Local 的 `agents` 字段，不能声称跨 harness 硬隔离。[harness 说明](https://code.visualstudio.com/docs/agents/run/agent-harnesses)区分 Local 与 Copilot，选模型不会切换 harness。
- 当前会话启动时的可调用角色清单没有新双 root；未尝试绕过用户启动边界来伪造 root 验收。实际用户选择、发现刷新和两个入口端到端行为仍缺证据。

## 未覆盖及下一步

保留未覆盖：双 root 用户入口、完整自主迭代和 revision 失效传播；正向 Debate 及三边调用链；其他角色主动调用 Ideation 的禁止路径；新会话恢复/不重复启动；并行写入隔离；GPU 预留与长运行；自动模型升级/降级和收费归属。无需用户逐个做测试；支持相应会话接口后集中继续，当前不宣称完整验收。

单写者、预算、版本和资源规则是指令级约定，实际已出现预算和路径偏差；没有新增硬调度器、沙箱或常驻守护进程。此前旧候选声称的预扣费阻塞未找到本轮可复核证据，不作为当前结论。

## 最终收口检查

最终组合检查实际退出成功，工作区 `output.txt` 已读取：检查器全部 PASS；`node --check scripts/validate-research-framework.cjs` 和 `git diff --check` 无错误；父级独立复跑样例测试 10/10 通过、0 失败/跳过，核对原始 JSON SHA-256、测量退出码 0 和三个输入指纹全部一致。未再次启动测量。相关编辑器诊断无错误。

当前配置快照涵盖按路径排序的 15 个 `.agent.md`、协作协议和检查器，共 17 文件。每文件 SHA-256 组成 `path + NUL + hash` 条目，再以换行连接并取 SHA-256：`998101dbecaaa90083dd5048bcba371f73967b16487c81ce8ece693ba3dbcadd`。此快照不包括可变日志和本文档；后续变更不能自动沿用本次配置验证。

收口结论：首版配置可审阅；上述静态及限定样例结果成立。已观察的越界写入和预算超额不因后续修正变成通过；双入口和完整自动模型/自主研究行为继续保持未验证。

## 2026-11-03 用户级实验指令部署与冲突核对

用户批准将实验比较和执行偏好部署为跨项目 Instructions，并在部署后检查冲突。新增 [Experiment Comparison](../instructions/experiment-comparison.instructions.md) 与 [Experiment Execution](../instructions/experiment-execution.instructions.md)，使用任务相关 `description`，不设置会让所有文件都加载完整正文的 `applyTo`。现有 [工程指令](../instructions/engineering.instructions.md)增加显式任务读取入口；协作协议和 Experiment Lead/Runner 传递适用路径并要求读取。配置未改变 Agent 调用图、工具、模型、宿主审批或现有自主授权。

### 冲突与优化

- `output.txt` 覆盖与原始证据保留：通用命令摘要和 run 独占日志分开；并行任务不争写共享摘要。若入口要求输出目录不存在，使用独立启动日志，不提前创建其拒绝覆盖的目录。
- GPU/日志规则重复：通用执行细则迁到用户级执行指令；协作协议保留框架跨项目启动所有权和记录集成要求，Runner 引用持久运行及检查节奏，不维护第二份完整规则。
- 项目路径和指标污染：未迁入 `mm_ctta`、特定报告器/测试路径、固定 `runs/` 布局及 accuracy 字段；运行时读取项目协议、实现及测试。方法允许的 checkpoint 差异由项目合同决定。
- Hash 与比较混淆：代码来源不作为同条件输入相等门槛；输入、方法配置、收据完整性分别判断。部分或不同输入结果仅能带限制描述，不能冒充完整同条件比较；重跑按实际影响决定。
- 权限与触发范围：只读相关代码检查适用审查标准，不因此启动实验或查询无关 GPU。读取指令不授予执行权，也不要求重新申请已经有效的自主项目授权。
- 独立 Critic 已实际读取两份新指令、工程入口、协议及相关角色，指出“一卡一个训练实验”缩窄了附件的“一卡一个实验”；已改为涵盖训练、评估与推理的“一卡一个 GPU 实验”。其余指定范围未发现实质冲突，审阅不等于运行保证。

### 验证方法与边界

前置条件为现有 Node，无需新增依赖。执行 `node scripts/validate-research-framework.cjs`，校验新增指令 frontmatter、任务级激活约定、工程/协议/工作线指针、Agent 图和本地引用；执行 `node --check scripts/validate-research-framework.cjs` 和 `git diff --check`，并检查编辑器诊断。命令输出覆盖到工作区 `output.txt` 后读取。

新文件出现在宿主后续请求的指令发现列表、实际读取触发和真实运行遵从性需要各自的运行证据；本次只读审阅不能证明新会话自动加载。未启动训练、查询 GPU、改项目报告器或回写原始收据，未改未命名附件及其他项目的指令。旧验证快照不能用于证明本次配置。

本次实际结果：检查器通过 15 个 Agent、5 份用户指令、31 份文档、63 个本地文件引用及 12 个负向用例；`node --check`、`git diff --check` 退出码均为 0，相关编辑器诊断无错误。扩展检查器最初因不支持合法 `applyTo` 键而失败，已精确补支持和重复键反例后复跑通过。两份新指令均由 `git ls-files --others --exclude-standard` 列出，可被 Git 收录；未修改忽略规则或提交。以上证据只支持本次静态部署及指定范围兼容性审阅。

## 2026-11-03 用户中止式持续自主研究

本次依据用户“持续自动研究，看到后主动终止并检查”的决定，更新了 [自主入口（现 Research Auto）](../agents/research/entry/research-auto.agent.md)、[共享协作协议](../research-guides/orchestration.md)、[总体规划](research-agent-collaboration-plan.md)、[用户层规格](../COPILOT_USER_LAYER_SPEC.md) 和[内容审查台账](agent-content-review.md)。自主模式现默认持续围绕同一核心研究问题安排调查、实现、验证、实验和失败诊断；完成一个阶段、返回一个分支、暂时没有 ready 子任务或耗尽单轮六次扇出额度都不是自动停止条件。批次入口仍保留有限批次规则。

保留的停止边界包括：用户明确要求停止、暂停、检查或改变运行方式；达到用户明确设置的总时长/费用/调用/资源/写入上限；必须改变核心问题、已有假设、评价标准或数据规则；必须越出默认项目授权；真实安全、权限或宿主运行时阻断；以及继续只会重复已有检查且没有可保留研究路径。用户要求检查时暂停新增派工并汇总状态，但不默认终止健康的外部实验。持续模式是当前 Agent 会话内的行为约定，不是跨窗口常驻 daemon 或自动唤醒机制。

### 本次静态验证

实际执行并读取工作区 `output.txt`：检查器通过 15 个 Agent、5 份用户指令、31 份文档、63 个本地文件引用和 12 个负向用例；`node --check scripts/validate-research-framework.cjs` 通过；`git diff --check` 通过；相关编辑器诊断无错误。旧配置快照不覆盖本次修改，因此不将旧快照作为本次验收证据。

### 尚未验证

以下行为仍需要真实 Agent 会话证据，当前不宣称已经通过：一个子目标完成后自动进入下一项有区分力的工作；单轮六次派工后无需用户批准而续轮；用户要求检查时暂停新增派工并正确汇总；用户主动终止时不误杀健康实验；会话中断后能依据记录恢复；以及不同 harness 对持续入口可见性和用户启动边界的实际表现。长实验是否按执行指令独立持续，也未在本次启动验证。

## 2026-11-03 Agent 目录分层与用户入口改名

用户批准将研究 Agent 按 `entry/`、`coordination/`、`specialists/`、`inactive/` 分层，并将四个可见入口改名为 Research Run、Research Auto、Research Investigate、Research Explore。文件 basename 保持不变；调用白名单同步精确名称，关联技能和项目记录权限条件同步为 Research Explore。没有改变工具、权限、模型或调用图。VS Code User `chat.agentFilesLocations` 保留 `core` 和 `optional`，注册三个活动研究目录，不注册 `inactive`。VS Code Agent 搜索路径只读直接子文件，因此分别注册目录；选择菜单不会按这些目录分组。此结论限于已核对的 VS Code 版本及当前配置方式，不外推至 CLI 或其他 harness。

### 静态迁移验证

实际执行并读取 `output.txt`：检查器通过 15 个 Agent、调用白名单/可见性/图深度、目录分配、无旧平铺文件、`Method Lead` 停用隔离、5 份用户指令、37 份文档、116 个本地链接和空白检查；12 个负向 parser/graph fixture 通过。`node --check scripts/validate-research-framework.cjs` 通过，`git diff --check` 通过，相关编辑器诊断无错误。检查器第一次运行时新目录检查代码曾报 `file is not defined`，随后定位并修正；后一次完整检查通过。该失败不改写为初次通过。

### 尚未验证

VS Code 是否在重载后发现新注册目录、菜单实际显示四个新入口，以及各入口是否能按新 `name` 完成真实调用，仍待产品运行证据。本次静态设置读取和文件验证不证明已重载或运行时可见；用户可执行一次 `Developer: Reload Window` 刷新，之后在 Agent 菜单和自定义 Agent 诊断中核对。历史验收记录中的旧名称、旧路径、hash 和当时检查结果保持原样，不作为本次迁移验证证据。

## 2026-11-03 研究方案与课题记录部署

用户在 R2 评论处理后明确“全部批准，开始实施吧”。本次完成个人层配置部署；[讨论结果](discussions/research-proposal-and-record-layout.md)保留确认范围与有效入口，[评论历史](discussions/archive/research-proposal-and-record-layout.md)逐字保存原始问题、批准和被替代约定。没有迁移实际课题、启动实验或训练、查询 GPU、安装依赖、改全局设置、提交或推送。

### 实际变更

- 新增[研究方案与方法交付规范](../research-guides/proposal-delivery.md)，统一完整方案的论证关系；子问题与假设按需，局部查询仍局部交付。
- 更新[项目记录规范](../research-guides/project-records.md)：先定位课题，代码库/worktree、记录入口和运行产物分开；支持 `research/` 多课题容器与自定义布局，不预建空模板或强制迁移。按需拆 proposal、唯一 method/methods、协议、实现、证据和协作记录。
- [协作协议 v3](../research-guides/orchestration.md)加入 topic 上下文、方法正文引用和全部共享正文的同课题 root 集成；更新两个模板。不同课题共享源码仍按实际路径协调独占写者。
- 四入口实际接入按任务读取；两 Lead、两执行者继承课题和记录上下文。四阶段技能保留交互模式，并明确 Auto 委派不重复请求用户批准。专项专家的现有输出结构保留，由父级按任务传入要求。
- Research Auto 明确课题自主推进后默认授权研究闭环；课题内方法、候选假设和必要协议调整不再自动触发用户审批，旧记录缺少逐动作许可不是阻塞。明确锁定、停止、真实宿主权限、科研诚信、既有数据/健康进程保护仍保留，其他入口不扩权。
- 名称、frontmatter 工具、调用白名单、目录注册和 Method Lead 停用状态不变；仅为本次结果与历史文档添加精确 Git 允许项。

### 静态检查与独立审阅

前置条件为现有 Node；在用户层根目录执行 `node scripts/validate-research-framework.cjs`、`node --check scripts/validate-research-framework.cjs` 和 `git diff --check`，stdout/stderr 覆盖到 `output.txt` 后实际读取。首轮结果：15 个 Agent、5 份指令、40 份文档、153 个本地文件链接通过；原 12 个 parser/graph 负例与新增 4 个交付契约负向变异通过。新增反例覆盖丢失共享规范、入口引用丢失，以及 Auto/协议恢复旧审批条款。链接数量随结果页收口变化，最终重跑数量以收尾记录为准。

独立 Critic 实际读取共享规则、四入口、工作线和执行者、四技能、模板及相关总说明，逐项审阅 13 个场景：单课题默认、多课题明确续接、自定义入口、课题歧义、无假设/未成熟方案、短任务、拆 proposal 保留评论、复杂方法拆分、多候选、共享正文/源码并发、Auto 无动作许可、Auto 科学调整、明确限制/停止/宿主拒绝。13 项均有对应内容规则；它没有执行这些入口，不记为行为通过。

审阅发现讨论主稿仍标“部分确认、未部署”，与实际批准和实施不一致；已归档回读全部评论与新批准，将主稿收为 R3 结果页，并同步总规范和规划当前状态。未发现本次指定规则范围内其他实质冲突。编辑器检查无相关诊断；不以此代替静态命令或实际调用证据。

### 实际覆盖边界

检查器是受限 frontmatter/文本契约/本地链接检查，不是通用 YAML、目录解析器、权限沙箱或行为模拟器。13 场景是独立内容审阅，不证明四个用户入口已经按新规则运行；完整自主循环、实际多课题写入隔离、拆文档保留评论、新会话恢复和宿主刷新仍未实测。当前工具未提供用户入口启动/续接接口，也不通过将用户专用入口作为子 Agent 调用来伪造验收。

真实研究效果、GPU 预留、长进程和历史未覆盖行为保持未验证。既有十月运行轨迹与旧 hash 不覆盖本次配置；本次未增加常驻调度器、锁或写入沙箱。结论限定为配置已部署、静态检查与指定范围的内容审阅通过。

最终收尾复跑：15 个 Agent、5 份指令、40 份文档、158 个本地链接和空白检查通过；原 12 个负例及新增 4 个契约变异通过。`node --check`、`git diff --check` 均退出成功，23 个相关 Markdown/Agent/Skill/脚本文件的编辑器诊断无错误。新增交付规范、讨论结果页和评论历史均由 `git ls-files --others --exclude-standard` 列出，精确忽略例外生效，未提交。以上是当前配置的静态与内容证据，不升级为真实用户入口运行通过。

## 2026-11-03 GPU 紧张时免留卡与自有卡堆叠

用户明确新需求并确认计数口径：排除他人占用卡后，空闲卡与用户已占用卡合计不超过 2 张时允许不留空卡；资源紧张允许显存可容纳的多实验同卡堆叠，仅使用用户自有卡，不向他人卡堆叠。此决定替代前文历史“一卡一个 GPU 实验”和仅剩一张空卡的旧例外，历史检查结果保留原样，现行规则以[实验执行指令](../instructions/experiment-execution.instructions.md)为准。

最终收敛：调度规则只在执行指令维护，Lead、Runner 和协作协议保留读取入口；删除跨会话统一负责人、共享锁和容量账本门槛，独立会话各自检查资源，偶发竞争按实际失败处理。运行模板只简记设备及堆叠依据。按用户要求删除独立的 `resource_scheduling.md` 长期记忆，不维护另一份偏好副本。此前跨项目启动协调要求已撤回，前文相关验收仅为历史快照。

初版静态检查和 Critic 内容审阅已完成，但不作为收敛后配置的验证证据。最终检查使用现有 Node，在用户层根目录运行 `node scripts/validate-research-framework.cjs` 和 `git diff --check`，输出写入 `output.txt` 后读取；应全部退出成功，并核对角色/协议中无残留全局协调门槛。未查询 GPU、启动实验或测试真实堆叠。

收敛后实际检查通过：15 个 Agent、5 份指令、40 份文档、159 个本地链接及既有 16 个负向检查；`git diff --check` 和六份变更文件的编辑器检查无错误。搜索确认现行角色与协作协议不再要求跨会话协调；内容审查台账 AC-002 标记为已被替代，旧验收条件仅保留作历史。
