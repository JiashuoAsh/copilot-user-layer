# Research Run 调用观测探针与离线摘要

仅在需要诊断时启用，供 Linux Remote SSH 的 VS Code **Local** 临时工作区使用。仓库只保存 `.json.example` 模板，不注册全局 Hook。探针始终返回 `{}`，不允许、拒绝或改写调用，不更新预算；现有安全 Hook 和普通审批仍生效。摘要是纯 Node CLI，也可通过 `require('./summarize.cjs')` 导入 `parseLog`、`summarize` 等函数，导入不运行 CLI。

## 前置条件、启用与关闭

使用支持 `node --test` 的 Node（建议 Node 22 或更高）、受信任的临时单目录工作区和已启用 `chat.useHooks` 的 Local 会话。诊断嵌套调用时还需宿主允许 `chat.subagents.allowInvocationsFromSubagents: true`；未启用时记录宿主限制。用 `Chat: Configure Hooks` 确认临时配置可见。不在主科研工作区或用户 Hook 目录全局启用。

先进入实际的用户层仓库根目录，再复制探针和摘要脚本到同一临时工作区。可选的[双会话验收](../../docs/observer-eval/protocol.md)只用合成材料，不需要复制历史日志。

```sh
probe_dir=$(mktemp -d /tmp/copilot-research-observer.XXXXXXXX)
mkdir -p "$probe_dir/.github/hooks"
cp hooks/research-observer/observe.cjs hooks/research-observer/summarize.cjs "$probe_dir/"
cp hooks/research-observer/research-observer.json.example "$probe_dir/.github/hooks/research-observer.json"
code --new-window "$probe_dir"
```

模板为每个事件设置 `RESEARCH_OBSERVER_ENABLED=1`。探针仅在 Linux、工作目录等于复制后脚本目录、配置存在且变量为 `1` 时记录 `research-observer.log`（`0600` JSONL）；拒写符号链接、非私有权限、非本人所有、硬链接和非普通文件。不保存 raw prompt、command、result、完整工具参数、工作目录或转录路径。失败输出通用 stderr 和空决策，缺行不能证明未调用。

关闭：在临时窗口移除 `.github/hooks/research-observer.json`，或将模板中**所有事件**的 `RESEARCH_OBSERVER_ENABLED` 改为 `0`；关闭临时窗口以停止该窗口的观测。只在确认不再需要后删除自己创建的临时目录和日志；原始 resolver 文件也可能包含敏感任务信息，应留在私有临时目录，不进 Git。

## 记录任务标记与预检结果

仅对准确工具名 `runSubagent` 和本工具环境提供的 `functions.runSubagent` 保存 `requestedAgent`、`requestedModel`，不按后缀接受其他命名空间。角色/模型须为 1–128 个 ASCII 字符，首位字母或数字，其余仅字母、数字、空格及 `./_():+[]-`，支持当前配置中的 `[ddt-gpt-pro]` 渠道名。旧 `hasRequestedAgent`、`hasRequestedModel` 字段继续保留；它们不意味着字段值通过校验。

仅在这两个工具的 `prompt` 或 `description` 中提取独立行（LF/CRLF 均可）：

```text
research-task-id: effort-a.round-1.locate-1
```

前缀、单个空格及行边界须准确，无缩进或行尾空格。ID 长 1–128，首位字母或数字，其余仅字母、数字、点、下划线、连字符。每事件最多保留 8 个不同 ID；多个 ID 会使摘要无法唯一匹配，不按第一个猜测。旧 `RP-...` 标记仍保留，但不用于预检关联。标记是调用输入，不证明身份。

已有任务包需要预检时，可从仓库根目录保存 resolver **原输出对象**。以下 `$task_file` 应指向实际已有任务包，不需为摘要补造预检。stdout/stderr 必须分开并检查退出码，失败文件不得当作预检成功：

```sh
task_file=/absolute/path/to/existing-task.json
preflight_dir=$(mktemp -d /tmp/copilot-preflight.XXXXXXXX)
node scripts/resolve-research-task.cjs "$task_file" > "$preflight_dir/resolver.json" 2> "$preflight_dir/resolver.stderr"
resolver_status=$?
if [[ "$resolver_status" -eq 0 ]]; then
	printf '预检成功：%s\n' "$preflight_dir/resolver.json"
else
	cat "$preflight_dir/resolver.stderr" >&2
	printf '预检失败，退出码 %s；不要导入该结果\n' "$resolver_status" >&2
fi
```

## 查看摘要

只列指定日志中的原生子代理工具调用；从日志中选择实际 `sessionId`。无需启用 Hook 即可离线读取既有日志：

```sh
node "$probe_dir/summarize.cjs" "$probe_dir/research-observer.log"
node "$probe_dir/summarize.cjs" "$probe_dir/research-observer.log" --session SESSION_ID
node "$probe_dir/summarize.cjs" "$probe_dir/research-observer.log" --session SESSION_ID \
	--preflight "$preflight_dir/resolver.json"
# 多份原输出文件逐个指定，不拼接为数组或 JSONL：
node "$probe_dir/summarize.cjs" "$probe_dir/research-observer.log" --session SESSION_ID \
	--preflight /absolute/path/first-resolver.json --preflight /absolute/path/second-resolver.json
```

摘要显示调用 ID、会话、每条 Pre/Post 的请求 role/model 和宿主明确提供的调用者 `agentId`、`parentAgentId`。后者是**工具事件调用者**的父字段，不证明被调用子代理的父级关系；被调子代理归属显示未知。不用时间、任务后缀、resolver `caller` 或相邻行推导调用树。

仅在同一会话内按 `toolUseId` 配对；缺任一 ID 的事件独立显示。重复 Pre/Post、同会话同任务 ID 重试、多个任务 ID、role/model 前后冲突均明确无法核对，不覆盖记录。预检必须按任务 ID 唯一匹配；缺少或存在多份候选时不选择。resolver 原输出不带会话字段，须显式 `--session` 才能归属；不指定时，无会话预检不参与匹配。若外部记录显式附有顶层 `sessionId`，只匹配相同会话。

字段缺失显示未知；缺模型时仍可指出已明确的角色差异，但不能报整体一致。只有唯一关联、调用前角色和模型齐全且与预检一致、无前后冲突时显示“记录参数一致”。缺 Post 只说明未观察到调用后事件。所有比较只针对记录的参数，**不证明真实运行模型、执行成功、内容质量或父级验收**。

CLI 对未知参数、不可读取文件、畸形 JSONL 或畸形预检返回非零，并在 stderr 诊断，不输出成功摘要。参数不一致、覆盖不足属于正常诊断结果，退出码仍为 0，不能把退出码 0 当作路由通过。空日志明确显示未观察到调用、无法核对。输出中的控制字符、双向控制字符和管道等会转义；不打印原始对象。

## 自动回归与验收边界

在仓库根目录运行，输出保存在独占临时文件：

```sh
test_log=$(mktemp /tmp/copilot-observer-tests.XXXXXXXX)
node --test hooks/research-observer/observe.test.cjs hooks/research-observer/summarize.test.cjs > "$test_log" 2>&1
test_status=$?
cat "$test_log"
printf '测试退出码：%s\n' "$test_status"
```

验收要求退出码 0、无失败/跳过；覆盖唯一匹配、具体差异、部分字段、重试/重复歧义、跨会话隔离、父归属未知、旧日志、隐私与启用门槛、安全文件写入、CLI 错误及无副作用导入。测试使用合成 stdin 和私有临时目录，不证明宿主发现 Hook、实际字段覆盖、嵌套可见或路由遵从。本次实现不要求追加真实手测或实验。未来按需诊断时，若宿主字段不足，则记录覆盖不足，不扩展为转录解析、常驻采集或调用前拦截。
