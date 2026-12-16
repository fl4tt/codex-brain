# Codex Brain

[English](../README.md) · [Türkçe](README.tr.md) · **简体中文**

Codex Brain 帮你在新对话中继续之前的项目。它将技术决策、待办事项和关键文件路径保存在本地 Markdown 文件中。恢复工作时，它会根据查询和预算，返回相关笔记、最近的工作记录以及 Git 变更。

![保存搜索功能的进度并在新会话中恢复](demo.gif)

## 安装

需要 Node.js 22 或更高版本。已安装 Git 的用户可在 Bash、Zsh 或 PowerShell 7 中运行以下命令。

```sh
git clone --depth 1 https://github.com/fl4tt/codex-brain.git && node codex-brain/install.mjs
```

也可以[下载 ZIP 压缩包](https://github.com/fl4tt/codex-brain/releases/latest/download/codex-brain.zip)，解压后在包含 `install.mjs` 的目录中运行 `node install.mjs`。安装程序会保留现有版本。升级前请先将 `~/.agents/skills/codex-brain` 移到其他位置。如果看不到该技能，请重启 Codex。

## 在两次对话中试用

在项目目录中向 Codex 发送以下消息。

> $codex-brain 记录项目入口和测试命令。下一步是优化搜索页面的性能。

在同一目录中开启新对话。

> $codex-brain 使用 eco 模式总结搜索页面的进度和最近的变更。

完成任务后更新记录。

> $codex-brain 移除已完成的任务，记录测试结果和下一步计划。

## 预算与测试结果

我们用 `search filters` 查询了 201 条模拟笔记。按 `o200k_base` 编码计算，全部笔记共计 2,438 个 token。三种模式都返回了最近的工作记录和目标文件路径。

| 模式 | 字节上限 | 实测 token 数 | 跳过的行数 |
| --- | ---: | ---: | ---: |
| Eco | 1,200 | 272 | 185 |
| Balanced（默认） | 3,000 | 661 | 159 |
| Deep | 7,500 | 1,629 | 89 |

这些数据仅涵盖本次查询返回的文本，无法衡量整个对话的费用或回答质量。预算按每个 token 三个字节估算。可在 `.codex-brain/config.json` 中修改 `mode`、`budgets` 和 `keepChanges`。

## 隐私

只有已保存的笔记会保留到下次对话。脚本不会读取聊天历史，也不会在后台运行。笔记以纯文本形式保存在 `.codex-brain/` 中。脚本本身不会发送网络请求，但检索出的笔记和文件名会进入模型上下文。请勿保存机密信息。Git 仍可能提交已跟踪或强制添加的文件。

[命令行用法](../README.md#command-line) · [复现测试](../README.md#benchmark) · [MIT 许可证](../LICENSE)
