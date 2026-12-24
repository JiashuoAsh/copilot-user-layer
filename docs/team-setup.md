# 新设备安装与团队协作

## 1. 先拿到同一版框架

准备 Git、Node.js（建议 22 或更新版本）、可使用 Copilot 的 VS Code 和仓库读取权限。在要使用框架的主机上，从用户主目录克隆到**新的独立目录**。以下使用通用 HTTPS 地址，不依赖维护者的 SSH 别名：

```sh
git clone --branch refactor/research-agent-v4 https://github.com/JiashuoAsh/copilot-user-layer.git copilot-user-layer
cd copilot-user-layer
git status -sb
git rev-parse HEAD
```

已安装者先核对远端、当前分支、工作树和团队指定提交。不要把整个仓库覆盖到已有 `~/.copilot`，也不要复制别人的 `config.json`、会话数据库、日志或 VS Code 用户配置。已有同名角色时保留一个生效来源。审阅指令、技能脚本及权限后再启用。

在仓库根目录执行以下检查，无需模型凭据或训练设备：

```sh
node scripts/validate-research-framework.cjs
node --test scripts/gitignore.test.cjs scripts/research-routing.test.cjs
```

要求两条命令退出码均为 0，无失败、无跳过。Linux 主机另跑 `node --test hooks/research-observer/observe.test.cjs hooks/research-observer/summarize.test.cjs`，其他平台不把这组记为已通过。静态检查只验证受检文件及路由，不能证明工具、权限或真实嵌套已生效。

## 2. 让 VS Code 发现用户层

使用 **Local** 会话。以下按仓库放在 `~/copilot-user-layer` 举例。将相应条目合并到当前配置文件的用户设置，不覆盖其他已有路径。Remote SSH 要在目标窗口核对实际解析到的主机和目录；若目录不同，统一替换前缀。保留仓库内部相对结构，不要只复制 `.agent.md`。

```json
{
  "chat.agentFilesLocations": {
    "~/copilot-user-layer/agents/core": true,
    "~/copilot-user-layer/agents/research/entry": true,
    "~/copilot-user-layer/agents/research/coordination": true,
    "~/copilot-user-layer/agents/research/specialists": true,
    "~/copilot-user-layer/agents/research/workers": true
  },
  "chat.instructionsFilesLocations": { "~/copilot-user-layer/instructions": true },
  "chat.agentSkillsLocations": { "~/copilot-user-layer/skills": true },
  "chat.useAgentSkills": true,
  "chat.subagents.allowInvocationsFromSubagents": true
}
```

只注册上述角色目录，不注册 `docs/`、归档、题库或整个仓库。嵌套开关允许子 Agent 再派工，启用前确认团队授权；不改变现有工具审批。若宿主不支持对应设置，先记录缺项，不把角色文件存在视为已加载。

首次试用保留人工审批，不开启自动批准；只读提示是任务约束，不是权限隔离。Context 有获准编辑公共背景的能力。只想讨论用 Explore 或 Investigate；执行固定批次用 Run。明确启动 Auto 持续推进课题时，默认范围包含实现和实验，不自设总预算；事先列明禁止动作、允许资源、费用或时间上限及停止条件。

## 3. 每台机器独立核对

| 项目 | 验收方式 |
| --- | --- |
| 角色与技能 | 在实际项目窗口新建会话。确认[五个用户入口](../README.md)可选，内部 Lead 和叶子不作为用户入口。用 `Chat: Configure Skills` 核对技能，确认用户指令来自目标目录。缺项先查设置作用域、同名旧副本和目录发现。 |
| 模型 | 对照[唯一映射](../research-guides/model-routing.json)的 `tiers` 与宿主实际可用的完整显示名、渠道逐一匹配。入口主模型与派工模型分开。缺档位按[路由规则](../research-guides/orchestration.md#模型路由与成本记录)记录限制，不把 API ID 当显示名，也不把个人端点提交到共享配置。 |
| 工具 | 按任务核对角色文件的 `tools` 和宿主可用工具。文献调查常用 arXiv、Semantic Scholar、Zotero；工程或模型任务再检查 Context7、Hugging Face 及相应扩展。MCP 服务、授权和访问范围在各自宿主配置；不要求所有人安装全部工具。缺访问权不是没有证据。 |
| 可选 Hook | [安全 Hook](../hooks/safety/README.md)按其安装位置单独配置，现有命令使用用户主目录下的 `.copilot` 路径，独立克隆不会自动安装。仅需诊断时在隔离测试目录启用[观测模板](../hooks/research-observer/README.md)，不全局注册观测。 |

在获准的测试项目里先做一次只读定点查询，再按[体验指南场景 A](agent-framework-user-testing.md)提出开放问题并明确只读。区分「入口可见」「确实派出和收回子任务」「结论有原证」。记录主机类型、版本、提交号、可核的调用关系和缺项；真实嵌套要有一级接手、二级取证和逐级返回的证据，不能从答案或测试数推断。不要为了验收启动 Auto、训练或修改真实研究库。

需要排查跨会话归属时用[双会话演练](observer-eval/protocol.md)。正式研究质量盲测另按[维护者规程](context-eval/protocol.md)隔离资料；包含评分页的完整克隆不能直接作为盲测环境。

## 4. 团队一起探索和更新

- **框架版本**：讨论或报告问题时附上本仓库分支、提交号和脱敏复现步骤。工作树干净且上游正确时用 `git pull --ff-only` 更新；出现分叉或本地改动时先协调，勿强制覆盖。更新后重跑检查并新开会话。回退可用独立目录检出已知版本，切换发现路径，保留个人设置和正在进行的工作。
- **项目版本**：另行获取团队授权的项目库与数据访问权。明确项目提交、`context/README.md`、`context/<domain>/README.md`、课题记录入口和引用的证据版本。已有布局按[项目记录规范](../research-guides/project-records.md)接续；不要把真实研究材料或盲评答案装入全局指令。
- **并行协作**：同一公共正文同时只由一个获准维护者集成，其他成员用分支、评审或带出处的建议反馈。换人前结束旧写入，核对最新项目提交、证据和未决项。Git 不同步运行中的会话、进程、外部文献库或任务授权。

提交前在用户层仓库根目录核对：

```sh
git status --short -uall
git ls-files --others --ignored --exclude-standard -- agents instructions skills hooks research-guides scripts docs
git ls-files --cached --ignored --exclude-standard
git diff --cached --name-status
git diff --cached --check
```

第二条反查漏收，逐项区分本地备份与正式材料；第三条在干净团队副本应无输出。按明确路径暂存，复核暂存差异，尤其是新文档、模板、图片和本机标识。新资产被忽略时先查 `git check-ignore -v -- 路径`，核对是否为 `!` 放行规则，必要时同步修改[目录规则](../.gitignore)与[正反例](../scripts/gitignore.test.cjs)，不要强制加入整目录。`.gitignore` 不审查内容，也不会自动移除已跟踪的文件。
