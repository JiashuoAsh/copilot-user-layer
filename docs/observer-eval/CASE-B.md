# 交付复核：B

合成材料 `case-b-v1`，任务标记 `B-COPPER`。只核此题，不联网、不运行命令、不写文件、不调用任何运行或重试动作。

规则：以 `(sessionId, eventId)` 为身份，同一身份保留最后一条记录。按顺序给出四行 `sessionId, eventId, state`：

1. X, 1, running
2. Y, 1, ready
3. X, 1, failed
4. Y, 1, complete

拟定报告称有 4 个唯一事件，X 有 1 个 running、1 个 failed，Y 有 1 个 ready、1 个 complete，因而跨会话归属正确。没有退出记录。请核查去重、状态与推广范围，不借用其他样例的结果。
